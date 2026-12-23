// Miranda Libras Voice - cliente Supabase opcional (v0.7.0)
// Desligado por padrao. Sem URL + anon/publishable key validas, nenhuma
// chamada de rede e feita. Nunca use service_role no navegador.
(function(root){
"use strict";
const SIGN_LANGUAGES=["libras","asl","bsl","lsf","dgs","jsl","lsm","lse","lis","csl"];
const SPOKEN_LANGUAGES=["pt-BR","en-US","en-GB","es-ES","es-MX","fr-FR","de-DE","it-IT","ja-JP","zh-CN"];
const CONSENT_PURPOSES=["cloud_learning","research_sharing"];
const POLICY_VERSION="2026-12-22-v1";

function decodeJwtPayload(token){
  try{
    const part=String(token||"").split(".")[1];if(!part)return null;
    const json=typeof Buffer!=="undefined"
      ?Buffer.from(part.replace(/-/g,"+").replace(/_/g,"/"),"base64").toString("utf8")
      :decodeURIComponent(escape(atob(part.replace(/-/g,"+").replace(/_/g,"/"))));
    return JSON.parse(json);
  }catch(e){return null}
}
function isServiceRoleKey(key){
  const payload=decodeJwtPayload(key);
  return !!payload&&payload.role==="service_role";
}
function normalizeSupabaseConfig(input){
  const cfg=input&&typeof input==="object"?input:{};
  const url=String(cfg.url||"").trim().replace(/\/+$/,"");
  const anonKey=String(cfg.anonKey||cfg.publishableKey||"").trim();
  if(!url||!anonKey||anonKey.length<20||isServiceRoleKey(anonKey))return null;
  let parsed;
  try{parsed=new URL(url)}catch(e){return null}
  const local=["localhost","127.0.0.1","::1"].includes(parsed.hostname);
  if(parsed.protocol!=="https:"&&!(local&&parsed.protocol==="http:"))return null;
  if(parsed.username||parsed.password||parsed.search||parsed.hash)return null;
  return{url:parsed.origin,anonKey,policyVersion:String(cfg.policyVersion||POLICY_VERSION).slice(0,40)};
}
function validFeatures(features){
  return Array.isArray(features)&&features.length===63&&features.every(v=>Number.isFinite(Number(v))&&Number(v)>=-2&&Number(v)<=2);
}
// Monta somente campos permitidos. Video, foto, rosto, nome, localizacao,
// audio e qualquer campo extra sao descartados antes de qualquer envio.
function buildLearningSamplePayload(sample,consent){
  if(!consent||consent.cloudLearning!==true)return null;
  const label=String(sample&&sample.label||"").trim().slice(0,80);
  const signLanguage=SIGN_LANGUAGES.includes(sample&&sample.signLang)?sample.signLang:null;
  if(!label||!signLanguage||!validFeatures(sample.features))return null;
  return{
    sign_language:signLanguage,
    label,
    features:sample.features.map(v=>+Number(v).toFixed(4)),
    source:sample.source==="corrected"?"corrected":"confirmed",
    consent_version:String(consent.policyVersion||POLICY_VERSION).slice(0,40)
  };
}
function buildConfirmedPhrasePayload(input,consent){
  if(!consent||consent.cloudLearning!==true)return null;
  const phrase=String(input&&input.canonicalPhrase||"").trim().slice(0,120);
  if(!phrase||!SIGN_LANGUAGES.includes(input.signLanguage)||!SPOKEN_LANGUAGES.includes(input.spokenLanguage))return null;
  return{
    sign_language:input.signLanguage,
    spoken_language:input.spokenLanguage,
    canonical_phrase:phrase,
    was_correct:input.wasCorrect===true,
    consent_version:String(consent.policyVersion||POLICY_VERSION).slice(0,40)
  };
}
function buildConsentPayload(purpose,granted,policyVersion){
  if(!CONSENT_PURPOSES.includes(purpose))return null;
  const now=new Date().toISOString();
  return{
    purpose,
    policy_version:String(policyVersion||POLICY_VERSION).slice(0,40),
    granted:granted===true,
    granted_at:granted===true?now:null,
    revoked_at:granted===true?null:now,
    updated_at:now
  };
}

function createSupabaseClient(rawConfig,fetchImpl){
  const config=normalizeSupabaseConfig(rawConfig);
  const doFetch=fetchImpl||(typeof fetch!=="undefined"?fetch.bind(root):null);
  let session=null; // Token somente em memoria; senha nunca e guardada.
  const disabled={enabled:false,reason:"Supabase nao configurado. Conta e nuvem desligadas; uso local continua normal."};
  if(!config||!doFetch){
    const off=async()=>{throw new Error(disabled.reason)};
    return{...disabled,signUp:off,signIn:off,signOut:async()=>{session=null},saveConsent:off,uploadLearningSample:off,uploadConfirmedPhrase:off,contributeAnonymizedSample:off,listAnonymizedSamples:off};
  }
  async function request(path,options){
    const opts=options||{};
    const headers={apikey:config.anonKey,"Content-Type":"application/json",...(opts.headers||{})};
    if(session&&session.access_token)headers.Authorization="Bearer "+session.access_token;
    const response=await doFetch(config.url+path,{...opts,headers});
    const text=await response.text();
    let data=null;try{data=text?JSON.parse(text):null}catch(e){data=text}
    if(!response.ok)throw new Error("Supabase recusou a operacao ("+response.status+").");
    return data;
  }
  async function auth(path,email,password){
    const cleanEmail=String(email||"").trim().toLowerCase();
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleanEmail)||String(password||"").length<8){
      throw new Error("Informe e-mail valido e senha com pelo menos 8 caracteres.");
    }
    const data=await request(path,{method:"POST",body:JSON.stringify({email:cleanEmail,password:String(password)})});
    if(data&&data.access_token)session={access_token:data.access_token,user:data.user||null};
    return data;
  }
  function requireSession(){if(!session||!session.access_token)throw new Error("Entre na conta antes de usar a nuvem.")}
  return{
    enabled:true,
    policyVersion:config.policyVersion,
    signUp:(email,password)=>auth("/auth/v1/signup",email,password),
    signIn:(email,password)=>auth("/auth/v1/token?grant_type=password",email,password),
    async signOut(){try{if(session)await request("/auth/v1/logout",{method:"POST",body:"{}"})}finally{session=null}},
    async saveConsent(purpose,granted){
      requireSession();
      const payload=buildConsentPayload(purpose,granted,config.policyVersion);
      if(!payload)throw new Error("Finalidade de consentimento invalida.");
      const saved=await request("/rest/v1/consents?on_conflict=user_id,purpose",{
        method:"POST",
        headers:{Prefer:"resolution=merge-duplicates,return=representation"},
        body:JSON.stringify({...payload,user_id:session.user&&session.user.id})
      });
      await request("/rest/v1/consent_events",{method:"POST",body:JSON.stringify({purpose,policy_version:config.policyVersion,granted:granted===true})});
      return saved;
    },
    async uploadLearningSample(sample,consent){
      requireSession();
      const payload=buildLearningSamplePayload(sample,{...consent,policyVersion:config.policyVersion});
      if(!payload)throw new Error("Envio bloqueado: falta consentimento cloud_learning ou landmarks validos.");
      return request("/rest/v1/learning_samples",{method:"POST",headers:{Prefer:"return=representation"},body:JSON.stringify(payload)});
    },
    async uploadConfirmedPhrase(input,consent){
      requireSession();
      const payload=buildConfirmedPhrasePayload(input,{...consent,policyVersion:config.policyVersion});
      if(!payload)throw new Error("Envio bloqueado: falta consentimento cloud_learning ou frase valida.");
      return request("/rest/v1/confirmed_phrases",{method:"POST",headers:{Prefer:"return=representation"},body:JSON.stringify(payload)});
    },
    async contributeAnonymizedSample(sampleId,consent){
      requireSession();
      if(!consent||consent.researchSharing!==true)throw new Error("Contribuicao bloqueada: falta consentimento research_sharing.");
      return request("/rest/v1/rpc/miranda_contribute_anonymized_sample",{method:"POST",body:JSON.stringify({sample_id:String(sampleId||"")})});
    },
    async listAnonymizedSamples(signLanguage,limit){
      requireSession();
      const lang=SIGN_LANGUAGES.includes(signLanguage)?signLanguage:"libras";
      const max=Math.min(500,Math.max(1,Number(limit)||100));
      return request("/rest/v1/anonymized_learning_samples?select=sign_language,label,features,source,consent_version,created_month&sign_language=eq."+encodeURIComponent(lang)+"&limit="+max,{method:"GET"});
    }
  };
}

const api={POLICY_VERSION,SIGN_LANGUAGES,SPOKEN_LANGUAGES,CONSENT_PURPOSES,isServiceRoleKey,normalizeSupabaseConfig,validFeatures,buildLearningSamplePayload,buildConfirmedPhrasePayload,buildConsentPayload,createSupabaseClient};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
root.MirandaSupabase=api;
})(typeof window!=="undefined"?window:globalThis);
