const LANGS=["pt-BR","en-US","en-GB","es-ES","es-MX","fr-FR","de-DE","it-IT","ja-JP","zh-CN"];
const SPOKEN_LANGUAGES=[
{code:"pt-BR",flag:"🇧🇷",country:"Brasil",name:"Português"},
{code:"en-US",flag:"🇺🇸",country:"Estados Unidos",name:"English"},
{code:"en-GB",flag:"🇬🇧",country:"Reino Unido",name:"English (UK)"},
{code:"es-ES",flag:"🇪🇸",country:"Espanha",name:"Español"},
{code:"es-MX",flag:"🇲🇽",country:"México",name:"Español (México)"},
{code:"fr-FR",flag:"🇫🇷",country:"França",name:"Français"},
{code:"de-DE",flag:"🇩🇪",country:"Alemanha",name:"Deutsch"},
{code:"it-IT",flag:"🇮🇹",country:"Itália",name:"Italiano"},
{code:"ja-JP",flag:"🇯🇵",country:"Japão",name:"日本語"},
{code:"zh-CN",flag:"🇨🇳",country:"China",name:"中文"}];
// Cada país tem sua língua de sinais. Selecionar a origem organiza a rota,
// mas NÃO cria reconhecimento: isso exige dataset e modelo próprios por língua,
// validados com a comunidade surda daquele país.
const SIGN_LANGUAGES=[
{code:"libras",flag:"🇧🇷",country:"Brasil",name:"Libras",spoken:"pt-BR",recognition:"protótipo",note:"Gestos básicos de teste por contagem de dedos. Não é Libras completa."},
{code:"asl",flag:"🇺🇸",country:"Estados Unidos",name:"ASL",spoken:"en-US",recognition:"sem modelo",note:"Reconhecimento ASL depende de dataset/modelo ASL validado."},
{code:"bsl",flag:"🇬🇧",country:"Reino Unido",name:"BSL",spoken:"en-GB",recognition:"sem modelo",note:"Reconhecimento BSL depende de dataset/modelo BSL validado."},
{code:"lsf",flag:"🇫🇷",country:"França",name:"LSF",spoken:"fr-FR",recognition:"sem modelo",note:"Reconhecimento LSF depende de dataset/modelo LSF validado."},
{code:"dgs",flag:"🇩🇪",country:"Alemanha",name:"DGS",spoken:"de-DE",recognition:"sem modelo",note:"Reconhecimento DGS depende de dataset/modelo DGS validado."},
{code:"jsl",flag:"🇯🇵",country:"Japão",name:"JSL",spoken:"ja-JP",recognition:"sem modelo",note:"Reconhecimento JSL depende de dataset/modelo JSL validado."},
{code:"lsm",flag:"🇲🇽",country:"México",name:"LSM",spoken:"es-MX",recognition:"sem modelo",note:"Reconhecimento LSM depende de dataset/modelo LSM validado."},
{code:"lse",flag:"🇪🇸",country:"Espanha",name:"LSE",spoken:"es-ES",recognition:"sem modelo",note:"Reconhecimento LSE depende de dataset/modelo LSE validado."},
{code:"lis",flag:"🇮🇹",country:"Itália",name:"LIS",spoken:"it-IT",recognition:"sem modelo",note:"Reconhecimento LIS depende de dataset/modelo LIS validado."},
{code:"csl",flag:"🇨🇳",country:"China",name:"CSL",spoken:"zh-CN",recognition:"sem modelo",note:"Reconhecimento CSL depende de dataset/modelo CSL validado."}];
function signLanguage(code){return SIGN_LANGUAGES.find(s=>s.code===code)||null}
function spokenLanguage(code){return SPOKEN_LANGUAGES.find(s=>s.code===code)||null}
function routeInfo(signCode,spokenCode){const sign=signLanguage(signCode),spoken=spokenLanguage(spokenCode);if(!sign||!spoken)return null;return{sign,spoken,label:sign.flag+" "+sign.name+" ("+sign.country+") → "+spoken.flag+" fala em "+spoken.name,recognition:sign.recognition,recognitionNote:sign.note,registeredPhrases:true,freeSignTranslation:false}}
const SPOKEN_FALLBACK={"en-GB":"en-US","es-MX":"es-ES"};
const PHRASES=["Olá","Bom dia","Obrigado","Por favor","Preciso de ajuda","Sim","Não","Quanto custa?","Onde fica o banheiro?","Chama uma ambulância","Estou com dor","Eu te amo"];
const TOKENS=["eu","você","querer","precisar","ajuda","água","comida","banheiro","dor","casa","hoje","agora","obrigado","por favor","sim","não"];
const TRANSLATIONS={
"Olá":{"en-US":"Hello","es-ES":"Hola","fr-FR":"Bonjour","de-DE":"Hallo","it-IT":"Ciao","ja-JP":"こんにちは","zh-CN":"你好"},
"Bom dia":{"en-US":"Good morning","es-ES":"Buenos días","fr-FR":"Bonjour","de-DE":"Guten Morgen","it-IT":"Buongiorno","ja-JP":"おはようございます","zh-CN":"早上好"},
"Obrigado":{"en-US":"Thank you","es-ES":"Gracias","fr-FR":"Merci","de-DE":"Danke","it-IT":"Grazie","ja-JP":"ありがとう","zh-CN":"谢谢"},
"Por favor":{"en-US":"Please","es-ES":"Por favor","fr-FR":"S'il vous plaît","de-DE":"Bitte","it-IT":"Per favore","ja-JP":"お願いします","zh-CN":"请"},
"Preciso de ajuda":{"en-US":"I need help","es-ES":"Necesito ayuda","fr-FR":"J'ai besoin d'aide","de-DE":"Ich brauche Hilfe","it-IT":"Ho bisogno di aiuto","ja-JP":"助けが必要です","zh-CN":"我需要帮助"},
"Sim":{"en-US":"Yes","es-ES":"Sí","fr-FR":"Oui","de-DE":"Ja","it-IT":"Sì","ja-JP":"はい","zh-CN":"是的"},
"Não":{"en-US":"No","es-ES":"No","fr-FR":"Non","de-DE":"Nein","it-IT":"No","ja-JP":"いいえ","zh-CN":"不"},
"Quanto custa?":{"en-US":"How much does it cost?","es-ES":"¿Cuánto cuesta?","fr-FR":"Combien ça coûte ?","de-DE":"Wie viel kostet das?","it-IT":"Quanto costa?","ja-JP":"いくらですか？","zh-CN":"多少钱？"},
"Onde fica o banheiro?":{"en-US":"Where is the bathroom?","es-ES":"¿Dónde está el baño?","fr-FR":"Où sont les toilettes ?","de-DE":"Wo ist die Toilette?","it-IT":"Dov'è il bagno?","ja-JP":"トイレはどこですか？","zh-CN":"洗手间在哪里？"},
"Chama uma ambulância":{"en-US":"Call an ambulance","es-ES":"Llama a una ambulancia","fr-FR":"Appelez une ambulance","de-DE":"Rufen Sie einen Krankenwagen","it-IT":"Chiama un'ambulanza","ja-JP":"救急車を呼んでください","zh-CN":"叫救护车"},
"Estou com dor":{"en-US":"I am in pain","es-ES":"Tengo dolor","fr-FR":"J'ai mal","de-DE":"Ich habe Schmerzen","it-IT":"Ho dolore","ja-JP":"痛いです","zh-CN":"我很痛"},
"Eu te amo":{"en-US":"I love you","es-ES":"Te amo","fr-FR":"Je t'aime","de-DE":"Ich liebe dich","it-IT":"Ti amo","ja-JP":"愛しています","zh-CN":"我爱你"},
"eu":{"en-US":"I","es-ES":"yo","fr-FR":"je","de-DE":"ich","it-IT":"io","ja-JP":"私","zh-CN":"我"},
"você":{"en-US":"you","es-ES":"tú","fr-FR":"vous","de-DE":"du","it-IT":"tu","ja-JP":"あなた","zh-CN":"你"},
"querer":{"en-US":"want","es-ES":"querer","fr-FR":"vouloir","de-DE":"wollen","it-IT":"volere","ja-JP":"欲しい","zh-CN":"想要"},
"precisar":{"en-US":"need","es-ES":"necesitar","fr-FR":"avoir besoin","de-DE":"brauchen","it-IT":"avere bisogno","ja-JP":"必要","zh-CN":"需要"},
"ajuda":{"en-US":"help","es-ES":"ayuda","fr-FR":"aide","de-DE":"Hilfe","it-IT":"aiuto","ja-JP":"助け","zh-CN":"帮助"},
"água":{"en-US":"water","es-ES":"agua","fr-FR":"eau","de-DE":"Wasser","it-IT":"acqua","ja-JP":"水","zh-CN":"水"},
"comida":{"en-US":"food","es-ES":"comida","fr-FR":"nourriture","de-DE":"Essen","it-IT":"cibo","ja-JP":"食べ物","zh-CN":"食物"},
"banheiro":{"en-US":"bathroom","es-ES":"baño","fr-FR":"toilettes","de-DE":"Toilette","it-IT":"bagno","ja-JP":"トイレ","zh-CN":"洗手间"},
"dor":{"en-US":"pain","es-ES":"dolor","fr-FR":"douleur","de-DE":"Schmerz","it-IT":"dolore","ja-JP":"痛み","zh-CN":"疼痛"},
"casa":{"en-US":"home","es-ES":"casa","fr-FR":"maison","de-DE":"Zuhause","it-IT":"casa","ja-JP":"家","zh-CN":"家"},
"hoje":{"en-US":"today","es-ES":"hoy","fr-FR":"aujourd'hui","de-DE":"heute","it-IT":"oggi","ja-JP":"今日","zh-CN":"今天"},
"agora":{"en-US":"now","es-ES":"ahora","fr-FR":"maintenant","de-DE":"jetzt","it-IT":"adesso","ja-JP":"今","zh-CN":"现在"},
"obrigado":{"en-US":"thank you","es-ES":"gracias","fr-FR":"merci","de-DE":"danke","it-IT":"grazie","ja-JP":"ありがとう","zh-CN":"谢谢"},
"por favor":{"en-US":"please","es-ES":"por favor","fr-FR":"s'il vous plaît","de-DE":"bitte","it-IT":"per favore","ja-JP":"お願いします","zh-CN":"请"},
"sim":{"en-US":"yes","es-ES":"sí","fr-FR":"oui","de-DE":"ja","it-IT":"sì","ja-JP":"はい","zh-CN":"是"},
"não":{"en-US":"no","es-ES":"no","fr-FR":"non","de-DE":"nein","it-IT":"no","ja-JP":"いいえ","zh-CN":"不"}};
function translate(text,lang){const target=SPOKEN_FALLBACK[lang]||lang;if(target==="pt-BR")return text;if(TRANSLATIONS[text]&&TRANSLATIONS[text][target])return TRANSLATIONS[text][target];return text.split(/\s+/).map(w=>(TRANSLATIONS[w.toLowerCase()]&&TRANSLATIONS[w.toLowerCase()][target])||w).join(" ")}
// Matriz de frases cadastradas: conceito canônico em pt-BR -> fala em cada idioma.
// A língua de sinais de origem define a rota e a legenda de origem; o reconhecimento
// completo de sinais continua dependendo de dataset/modelo por língua.
function captionsFor(text,signCode,spokenCode){const route=routeInfo(signCode,spokenCode);if(!route)return null;const originLang=route.sign.spoken;return{route,origin:{flag:route.sign.flag,signName:route.sign.name,country:route.sign.country,lang:originLang,text:translate(text,originLang)},destination:{flag:route.spoken.flag,country:route.spoken.country,lang:spokenCode,name:route.spoken.name,text:translate(text,spokenCode)}}}
function reverseLookup(text){const clean=text.trim().toLowerCase();for(const key of Object.keys(TRANSLATIONS)){if(key.toLowerCase()===clean)return key;for(const lang of Object.keys(TRANSLATIONS[key])){if(TRANSLATIONS[key][lang].toLowerCase()===clean)return key}}return null}
function composeSentence(tokens){let s=tokens.join(" ").trim();if(!s)return "";s=s[0].toUpperCase()+s.slice(1);if(!/[.!?]$/.test(s))s+=".";return s}
function voiceScore(v,lang){let s=0;const n=(v.name||"").toLowerCase();if(v.lang===lang)s+=50;else if(v.lang&&v.lang.slice(0,2)===lang.slice(0,2))s+=30;if(/natural|neural|premium|enhanced|google|siri/.test(n))s+=20;if(v.default)s+=5;if(v.localService)s+=3;return s}
function rankVoices(voices,lang){return [...voices].sort((a,b)=>voiceScore(b,lang)-voiceScore(a,lang))}
const GESTURE_PHRASES={0:"Preciso de ajuda",1:"Sim",2:"Obrigado",3:"Eu te amo",5:"Olá"};
function phraseForFingers(n){return GESTURE_PHRASES[n]||null}
function countExtendedFingers(lm){if(!lm||lm.length<21)return null;const tips=[8,12,16,20],pips=[6,10,14,18];let c=tips.filter((t,i)=>lm[t].y<lm[pips[i]].y).length;const thumb=Math.abs(lm[4].x-lm[2].x)>0.08;return c+(thumb?1:0)}

// Aprendizado local com consentimento: só landmarks normalizados da mão.
// Nunca vídeo, foto, rosto, nome ou localização. Nada sai do aparelho sem exportação manual.
const LEARNING_SCHEMA="miranda-libras-voice-learning-v1";
function normalizeLandmarks(lm){if(!Array.isArray(lm)||lm.length!==21)return null;const pts=lm.map(p=>({x:+p.x,y:+p.y,z:+(p.z||0)}));if(pts.some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.y)||!Number.isFinite(p.z)))return null;const o=pts[0];let scale=0;pts.forEach(p=>{scale=Math.max(scale,Math.hypot(p.x-o.x,p.y-o.y,p.z-o.z))});if(!scale)return null;const f=[];pts.forEach(p=>{f.push(+((p.x-o.x)/scale).toFixed(4),+((p.y-o.y)/scale).toFixed(4),+((p.z-o.z)/scale).toFixed(4))});return f}
function makeLearningSample(label,signLang,features,source){const clean=String(label||"").trim().slice(0,80);if(!clean||!Array.isArray(features)||features.length!==63||features.some(v=>!Number.isFinite(v)))return null;return{id:Math.random().toString(36).slice(2,10),label:clean,signLang:signLanguage(signLang)?signLang:"libras",features:features.map(v=>+Number(v).toFixed(4)),source:source==="corrected"?"corrected":"confirmed",createdDay:new Date().toISOString().slice(0,10)}}
function distance(a,b){let s=0;for(let i=0;i<63;i++){const d=a[i]-b[i];s+=d*d}return Math.sqrt(s)}
function predictLearning(samples,features,signLang,k){const pool=(samples||[]).filter(x=>x.signLang===signLang&&Array.isArray(x.features)&&x.features.length===63);if(!pool.length||!features)return null;const near=pool.map(x=>({label:x.label,d:distance(features,x.features)})).sort((a,b)=>a.d-b.d).slice(0,Math.max(1,k||3));const votes={};near.forEach(n=>{votes[n.label]=(votes[n.label]||0)+1/(0.05+n.d)});const label=Object.keys(votes).sort((a,b)=>votes[b]-votes[a])[0];const total=Object.values(votes).reduce((a,b)=>a+b,0);return{label,confidence:+(votes[label]/total).toFixed(3),distance:+near[0].d.toFixed(4),neighbors:near.length}}
function learningMetrics(samples,feedback){const byLabel={};(samples||[]).forEach(x=>{byLabel[x.label]=(byLabel[x.label]||0)+1});const total=(feedback||[]).length,correct=(feedback||[]).filter(x=>x.correct).length;return{samples:(samples||[]).length,labels:Object.keys(byLabel).length,byLabel,feedback:total,correct,accuracy:total?+(correct/total).toFixed(3):null}}
function exportLearningDataset(samples,feedback){return{schema:LEARNING_SCHEMA,exportedDay:new Date().toISOString().slice(0,10),privacy:"Landmarks normalizados da mão. Sem vídeo, foto, rosto, nome ou localização.",samples:samples||[],feedback:feedback||[]}}
function importLearningDataset(data){if(!data||data.schema!==LEARNING_SCHEMA||!Array.isArray(data.samples))return null;const samples=data.samples.slice(0,5000).map(x=>makeLearningSample(x.label,x.signLang,x.features,x.source)).filter(Boolean);const feedback=Array.isArray(data.feedback)?data.feedback.slice(0,5000).filter(x=>x&&typeof x.predicted==="string"&&typeof x.final==="string").map(x=>({predicted:x.predicted.slice(0,80),final:x.final.slice(0,80),correct:!!x.correct})) :[];return{samples,feedback}}
const APP_VERSION="0.7.0";
const PWA_CACHE="miranda-libras-voice-v0.7.0";
// Personalização local: tema, legenda, movimento e voz ficam só neste aparelho.
const THEMES=[{code:"azul",name:"Azul Miranda"},{code:"noite",name:"Noite"},{code:"claro",name:"Claro"},{code:"contraste",name:"Alto contraste"}];
const DEFAULT_PREFERENCES={theme:"azul",captionScale:1,reduceMotion:false,voiceRate:1,voicePitch:1,voiceName:"",showCaptions:true};
function clampNumber(v,min,max,fallback){const n=Number(v);return Number.isFinite(n)?Math.min(max,Math.max(min,n)):fallback}
function normalizePreferences(input){const p=input&&typeof input==="object"?input:{};return{theme:THEMES.some(t=>t.code===p.theme)?p.theme:DEFAULT_PREFERENCES.theme,captionScale:+clampNumber(p.captionScale,0.8,1.6,1).toFixed(2),reduceMotion:p.reduceMotion===true,voiceRate:+clampNumber(p.voiceRate,0.5,1.5,1).toFixed(2),voicePitch:+clampNumber(p.voicePitch,0.5,1.5,1).toFixed(2),voiceName:String(p.voiceName||"").slice(0,120),showCaptions:p.showCaptions!==false}}
// Guia de primeiro uso: instalar, posicionar webcam, luz e enquadramento.
const GUIDE_STEPS=[
{title:"1. Instale o aplicativo",text:"Toque em Instalar Miranda Libras Voice. No iPhone, use Safari, Compartilhar, Adicionar à Tela de Início. Depois abra pelo ícone, como um app comum."},
{title:"2. Escolha os idiomas",text:"Selecione sua língua de sinais, por exemplo Libras do Brasil, e o idioma da fala e da legenda, por exemplo inglês para conversar com um americano."},
{title:"3. Posicione a webcam",text:"Deixe a webcam na altura dos olhos, bem na frente, a cerca de um braço de distância. Apoie o celular ou notebook para não tremer."},
{title:"4. Acerte a luz",text:"Fique de frente para uma janela ou luz suave. Evite janela forte atrás de você, sombra no rosto e fundo muito movimentado."},
{title:"5. Confira o enquadramento",text:"Rosto, ombros e as duas mãos precisam aparecer dentro da moldura, com espaço acima da cabeça e dos lados para sinalizar sem sair da tela."},
{title:"6. Teste voz e legenda",text:"Ligue a câmera, permita o acesso e toque em Testar voz e legenda. Ajuste tema, tamanho da legenda e voz no painel Personalizar do seu jeito."},
{title:"7. Converse e ensine",text:"Use frases rápidas ou mostre um gesto. Se ativar o aprendizado, confirme ou corrija: só pontos da mão ficam neste aparelho, sem vídeo e sem rosto."}];
function guideStep(index){const i=Math.min(GUIDE_STEPS.length-1,Math.max(0,Number(index)||0));return{index:i,total:GUIDE_STEPS.length,...GUIDE_STEPS[i],first:i===0,last:i===GUIDE_STEPS.length-1}}
function isStandalone(win){const w=win||(typeof window!=="undefined"?window:{});return !!(w.matchMedia&&w.matchMedia("(display-mode: standalone)").matches)||w.navigator&&w.navigator.standalone===true}
function installInstructions(platform){const p=String(platform||"").toLowerCase();if(/iphone|ipad|ios/.test(p))return"No Safari: Compartilhar, Adicionar à Tela de Início, Adicionar.";if(/android/.test(p))return"No Chrome: Instalar app ou menu, Adicionar à tela inicial.";if(/mac/.test(p))return"No Chrome/Edge: Instalar página como app. No Safari: Compartilhar, Adicionar ao Dock.";if(/win/.test(p))return"No Chrome/Edge: Instalar ou ícone na barra de endereço.";return"Use o botão Instalar ou o menu do navegador para adicionar à tela inicial."}
if(typeof module!=="undefined")module.exports={APP_VERSION,PWA_CACHE,THEMES,DEFAULT_PREFERENCES,normalizePreferences,GUIDE_STEPS,guideStep,isStandalone,installInstructions,PHRASES,TOKENS,LANGS,SPOKEN_LANGUAGES,SIGN_LANGUAGES,signLanguage,spokenLanguage,routeInfo,captionsFor,reverseLookup,TRANSLATIONS,translate,composeSentence,voiceScore,rankVoices,GESTURE_PHRASES,phraseForFingers,countExtendedFingers,LEARNING_SCHEMA,normalizeLandmarks,makeLearningSample,predictLearning,learningMetrics,exportLearningDataset,importLearningDataset};
if(typeof document!=="undefined"){
const $=id=>document.getElementById(id);let stream=null,lastGesture="",lastAt=0,chosenTokens=[],captionTimer=null;
let preferences=normalizePreferences(null);
try{preferences=normalizePreferences(JSON.parse(localStorage.getItem("librasPrefs")||"null"))}catch(e){}
function savePreferences(){try{localStorage.setItem("librasPrefs",JSON.stringify(preferences))}catch(e){}}
function applyPreferences(){document.documentElement.dataset.theme=preferences.theme;document.documentElement.style.setProperty("--caption-scale",preferences.captionScale);document.body.classList.toggle("reduce-motion",preferences.reduceMotion);if($("themeSelect"))$("themeSelect").value=preferences.theme;if($("captionSize"))$("captionSize").value=preferences.captionScale;if($("captionSizeValue"))$("captionSizeValue").textContent=Math.round(preferences.captionScale*100)+"%";if($("reduceMotion"))$("reduceMotion").checked=preferences.reduceMotion;if($("rate"))$("rate").value=preferences.voiceRate;if($("pitch"))$("pitch").value=preferences.voicePitch;if($("showCaptions"))$("showCaptions").checked=preferences.showCaptions;const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content={azul:"#07111f",noite:"#050508",claro:"#f4f7fb",contraste:"#000000"}[preferences.theme]}
function updatePreferences(patch){preferences=normalizePreferences({...preferences,...patch});savePreferences();applyPreferences()}
if($("themeSelect"))$("themeSelect").onchange=e=>updatePreferences({theme:e.target.value});
if($("captionSize"))$("captionSize").oninput=e=>updatePreferences({captionScale:e.target.value});
if($("reduceMotion"))$("reduceMotion").onchange=e=>updatePreferences({reduceMotion:e.target.checked});
if($("resetPrefs"))$("resetPrefs").onclick=()=>{preferences=normalizePreferences(null);savePreferences();applyPreferences();if($("voice"))$("voice").selectedIndex=0;$("prefsStatus").textContent="Personalização voltou ao padrão."};
if($("pitch"))$("pitch").oninput=e=>updatePreferences({voicePitch:e.target.value});
applyPreferences();
// Guia passo a passo acessível: botões grandes, progresso anunciado e foco no título.
let guideIndex=0;
function renderGuide(focus){const step=guideStep(guideIndex);guideIndex=step.index;if(!$("guideTitle"))return;$("guideTitle").textContent=step.title;$("guideText").textContent=step.text;$("guideProgress").textContent="Passo "+(step.index+1)+" de "+step.total;$("guideBar").value=step.index+1;$("guideBar").max=step.total;$("guidePrev").disabled=step.first;$("guideNext").textContent=step.last?"Concluir guia":"Próximo passo";document.querySelectorAll("#guideDots li").forEach((li,i)=>{li.classList.toggle("active",i===step.index);li.setAttribute("aria-current",i===step.index?"step":"false")});if(focus)$("guideTitle").focus()}
function finishGuide(){try{localStorage.setItem("librasGuideDone","1")}catch(e){}$("guideCard").hidden=true;$("guideReopen").hidden=false;$("guideReopen").focus()}
if($("guideNext"))$("guideNext").onclick=()=>{if(guideStep(guideIndex).last)finishGuide();else{guideIndex++;renderGuide(true)}};
if($("guidePrev"))$("guidePrev").onclick=()=>{guideIndex--;renderGuide(true)};
if($("guideSkip"))$("guideSkip").onclick=finishGuide;
if($("guideReopen"))$("guideReopen").onclick=()=>{guideIndex=0;$("guideCard").hidden=false;$("guideReopen").hidden=true;renderGuide(true);$("guideCard").scrollIntoView({behavior:preferences.reduceMotion?"auto":"smooth"})};
try{if(localStorage.getItem("librasGuideDone")==="1"){$("guideCard").hidden=true;$("guideReopen").hidden=false}}catch(e){}
renderGuide(false);
// PWA instalável: offline para frases/legenda/voz do aparelho. Câmera pede permissão;
// modelo de mão online continua precisando de internet na primeira carga.
if("serviceWorker" in navigator&&location.protocol!=="file:"){window.addEventListener("load",()=>{navigator.serviceWorker.register("sw.js").catch(()=>{})})}
let deferredInstall=null;
function refreshInstall(){const btn=$("installBtn"),status=$("installStatus");if(!btn||!status)return;if(isStandalone(window)){btn.hidden=true;status.textContent="Aplicativo instalado e aberto neste aparelho. Frases, legenda e voz funcionam offline depois da primeira abertura.";return}btn.hidden=!deferredInstall;status.textContent=deferredInstall?"Pronto para instalar neste aparelho.":installInstructions(navigator.userAgent)+" Se o botão não aparecer, abra as instruções abaixo."}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;refreshInstall()});
window.addEventListener("appinstalled",()=>{deferredInstall=null;refreshInstall()});
if($("installBtn"))$("installBtn").onclick=async()=>{if(!deferredInstall){$("installHelp").open=true;refreshInstall();return}deferredInstall.prompt();try{await deferredInstall.userChoice}catch(e){}deferredInstall=null;refreshInstall()};
if($("installHelpBtn"))$("installHelpBtn").onclick=()=>{$("installHelp").open=true;$("installHelp").scrollIntoView({behavior:"smooth"})};
refreshInstall();
function currentLang(){return $("lang").value}
function currentSign(){return $("signLang").value}
SIGN_LANGUAGES.forEach(s=>{const o=document.createElement("option");o.value=s.code;o.textContent=s.flag+" "+s.country+" - "+s.name;$("signLang").appendChild(o)});
SPOKEN_LANGUAGES.forEach(s=>{const o=document.createElement("option");o.value=s.code;o.textContent=s.flag+" "+s.country+" - "+s.name;$("lang").appendChild(o)});
try{$("signLang").value=localStorage.getItem("librasSignLang")||"libras";$("lang").value=localStorage.getItem("librasSpokenLang")||"pt-BR"}catch(e){}
function refreshRoute(){const r=routeInfo(currentSign(),currentLang());if(!r)return;$("routeLabel").textContent=r.label;$("routeNote").textContent="Reconhecimento: "+r.recognition+". "+r.recognitionNote+" Frases cadastradas traduzem na matriz; sinal livre completo ainda não.";try{localStorage.setItem("librasSignLang",currentSign());localStorage.setItem("librasSpokenLang",currentLang())}catch(e){}}
function renderCaptions(cap,highlightIndex){const show=$("showCaptions").checked;$("captionCard").style.display=show?"":"none";if(!show||!cap)return;$("captionRoute").textContent=cap.route.label;$("captionOriginLabel").textContent=cap.origin.flag+" Origem: "+cap.origin.signName+" ("+cap.origin.country+")";$("captionOrigin").textContent=cap.origin.text;$("captionOrigin").lang=cap.origin.lang;$("captionDestLabel").textContent=cap.destination.flag+" Destino: fala em "+cap.destination.name;$("captionDest").lang=cap.destination.lang;const words=cap.destination.text.split(/\s+/);$("captionDest").innerHTML="";words.forEach((w,i)=>{const span=document.createElement("span");span.textContent=w;if(i===highlightIndex)span.className="caption-word-active";$("captionDest").appendChild(span);$("captionDest").appendChild(document.createTextNode(" "))});$("bigText").textContent=cap.destination.text}
function stopCaptionHighlight(cap){if(captionTimer)clearInterval(captionTimer);captionTimer=null;renderCaptions(cap,-1);$("captionStatus").textContent=""}
function refreshVoices(){const sel=$("voice");sel.innerHTML="";if(!("speechSynthesis" in window)){sel.innerHTML="<option>Sem voz neste aparelho</option>";return}const vs=rankVoices(speechSynthesis.getVoices(),currentLang());vs.forEach((v,i)=>{const o=document.createElement("option");o.value=v.name;o.textContent=v.name+" ("+v.lang+")";sel.appendChild(o)});if(preferences.voiceName&&vs.some(v=>v.name===preferences.voiceName))sel.value=preferences.voiceName;if(!vs.length)sel.innerHTML="<option>Voz padrão do aparelho</option>"}
if("speechSynthesis" in window){speechSynthesis.onvoiceschanged=refreshVoices}
$("voice").onchange=e=>updatePreferences({voiceName:e.target.value});$("rate").oninput=e=>updatePreferences({voiceRate:e.target.value});$("lang").onchange=()=>{refreshVoices();refreshRoute()};$("signLang").onchange=refreshRoute;$("showCaptions").onchange=()=>{updatePreferences({showCaptions:$("showCaptions").checked});const cap=captionsFor("Olá",currentSign(),currentLang());renderCaptions(cap,-1)};refreshVoices();refreshRoute();renderCaptions(captionsFor("Olá",currentSign(),currentLang()),-1);
function speak(text){const cap=captionsFor(text,currentSign(),currentLang());if(!cap)return;const out=cap.destination.text;renderCaptions(cap,0);addHistory(cap.origin.text+" → "+out+" ["+cap.route.label+"]");const words=out.split(/\s+/).filter(Boolean);let idx=0;if(captionTimer)clearInterval(captionTimer);$("captionStatus").textContent="Falando e legendando ao vivo...";captionTimer=setInterval(()=>{idx++;if(idx>=words.length){stopCaptionHighlight(cap)}else renderCaptions(cap,idx)},Math.max(220,420/parseFloat($("rate").value)));if(!("speechSynthesis" in window)){return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(out);u.lang=currentLang();u.rate=parseFloat($("rate").value);u.pitch=preferences.voicePitch;const v=speechSynthesis.getVoices().find(v=>v.name===$("voice").value);if(v)u.voice=v;u.onend=()=>stopCaptionHighlight(cap);u.onerror=()=>stopCaptionHighlight(cap);speechSynthesis.speak(u)}
function addHistory(text){const li=document.createElement("li");li.textContent=new Date().toLocaleTimeString("pt-BR")+" - "+text;$("history").prepend(li);try{const h=JSON.parse(localStorage.getItem("librasHistory")||"[]");h.unshift(li.textContent);localStorage.setItem("librasHistory",JSON.stringify(h.slice(0,100)))}catch(e){}}
try{JSON.parse(localStorage.getItem("librasHistory")||"[]").reverse().forEach(t=>{const li=document.createElement("li");li.textContent=t;$("history").prepend(li)})}catch(e){}
PHRASES.forEach(p=>{const b=document.createElement("button");b.textContent=p;b.onclick=()=>speak(p);$("phrases").appendChild(b)});
TOKENS.forEach(t=>{const b=document.createElement("button");b.textContent=t;b.onclick=()=>{chosenTokens.push(t);$("editor").value=composeSentence(chosenTokens)};$("tokens").appendChild(b)});
$("speakEditor").onclick=()=>{const t=$("editor").value.trim();if(t)speak(t)};
$("clearEditor").onclick=()=>{chosenTokens=[];$("editor").value=""};
$("backToken").onclick=()=>{chosenTokens.pop();$("editor").value=composeSentence(chosenTokens)};
$("testVoice").onclick=()=>speak("Olá");
$("speakCustom").onclick=()=>{const t=$("custom").value.trim();if(t)speak(t)};
$("showListener").onclick=()=>{const t=$("listener").value.trim();if(!t)return;const canonical=reverseLookup(t);if(canonical){const cap=captionsFor(canonical,currentSign(),currentLang());renderCaptions(cap,-1);addHistory("Ouvinte: "+cap.origin.text+" → "+cap.destination.text)}else{$("bigText").textContent=t;$("captionDest").textContent=t;$("captionOrigin").textContent=t;$("captionStatus").textContent="Texto livre do ouvinte: legenda nos dois lados sem tradução automática.";addHistory("Ouvinte: "+t)}};
$("clearHistory").onclick=()=>{$("history").innerHTML="";try{localStorage.removeItem("librasHistory")}catch(e){}};

let lastLandmarks=null,lastPrediction="",learningSamples=[],learningFeedback=[];
try{const saved=JSON.parse(localStorage.getItem("librasLearning")||"null");const parsed=importLearningDataset(saved);if(parsed){learningSamples=parsed.samples;learningFeedback=parsed.feedback}$("learningConsent").checked=localStorage.getItem("librasLearningConsent")==="1"}catch(e){}
PHRASES.concat(TOKENS).forEach(p=>{const o=document.createElement("option");o.value=p;o.textContent=p;$("correctLabel").appendChild(o)});
function saveLearning(){try{localStorage.setItem("librasLearning",JSON.stringify(exportLearningDataset(learningSamples,learningFeedback)))}catch(e){}}
function refreshLearning(){const m=learningMetrics(learningSamples,learningFeedback);$("learningMetrics").textContent="Exemplos salvos: "+m.samples+" • sinais: "+m.labels+" • confirmações/correções: "+m.feedback+" • acerto nas confirmações: "+(m.accuracy===null?"ainda sem dados":Math.round(m.accuracy*100)+"%");$("learningStatus").textContent=lastPrediction?("Último sinal reconhecido: "+lastPrediction+". Confirme ou corrija para ensinar."):"Ligue a câmera e mostre um sinal para confirmar ou corrigir."}
$("learningConsent").onchange=()=>{try{localStorage.setItem("librasLearningConsent",$("learningConsent").checked?"1":"0")}catch(e){}refreshLearning()};
function teach(finalLabel,source){if(!$("learningConsent").checked){$("learningStatus").textContent="Ative o consentimento para salvar o aprendizado neste aparelho.";return}const features=normalizeLandmarks(lastLandmarks);if(!features){$("learningStatus").textContent="Nenhuma mão detectada agora. Mostre o sinal para a câmera e tente de novo.";return}const sample=makeLearningSample(finalLabel,currentSign(),features,source);if(!sample)return;learningSamples.push(sample);if(lastPrediction)learningFeedback.push({predicted:lastPrediction,final:finalLabel,correct:lastPrediction===finalLabel});saveLearning();refreshLearning();$("learningStatus").textContent="Aprendido neste aparelho: "+finalLabel+". Sem vídeo e sem rosto."}
$("confirmSign").onclick=()=>{if(lastPrediction)teach(lastPrediction,"confirmed");else $("learningStatus").textContent="Nenhum sinal reconhecido ainda para confirmar."};
$("correctSign").onclick=()=>teach($("customLabel").value.trim()||$("correctLabel").value,"corrected");
$("exportLearning").onclick=()=>{const blob=new Blob([JSON.stringify(exportLearningDataset(learningSamples,learningFeedback),null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="miranda-libras-voice-aprendizado.json";a.click();URL.revokeObjectURL(a.href)};
$("importLearning").onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const parsed=importLearningDataset(JSON.parse(await file.text()));if(!parsed)throw new Error("formato");learningSamples=parsed.samples;learningFeedback=parsed.feedback;saveLearning();refreshLearning();$("learningStatus").textContent="Dataset importado neste aparelho."}catch(err){$("learningStatus").textContent="Arquivo inválido. Importe um dataset exportado por este sistema."}};
$("deleteLearning").onclick=()=>{learningSamples=[];learningFeedback=[];try{localStorage.removeItem("librasLearning")}catch(e){}refreshLearning();$("learningStatus").textContent="Dados de aprendizado apagados deste aparelho."};
refreshLearning();
const cloudClient=(typeof MirandaSupabase!=="undefined")?MirandaSupabase.createSupabaseClient(typeof MIRANDA_SUPABASE_CONFIG!=="undefined"?MIRANDA_SUPABASE_CONFIG:null):null;
if($("cloudStatus")){$("cloudStatus").textContent=cloudClient&&cloudClient.enabled?"Supabase configurado. Login e consentimento ainda precisam ser concluidos antes de qualquer envio.":"Conta e nuvem desligadas neste aparelho. O uso local continua sem login e nada e enviado.";$("cloudLogin").disabled=!(cloudClient&&cloudClient.enabled);$("cloudConsent").disabled=!(cloudClient&&cloudClient.enabled)}
async function loadMediaPipe(){try{await import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs");return true}catch(e){return false}}
$("startCam").onclick=async()=>{try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user"},audio:false});$("cam").srcObject=stream;$("gestureStatus").textContent="Câmera ligada. Carregando reconhecimento de mão...";const ok=await loadMediaPipe();$("gestureStatus").textContent=ok?"Câmera ligada. Mostre a mão. Se não reconhecer, use frases rápidas.":"Câmera ligada, mas modelo online não carregou. Frases rápidas e voz funcionam offline.";if(ok)startRecognition()}catch(e){$("gestureStatus").textContent="Sem permissão de câmera. Frases rápidas e voz continuam funcionando."}};
$("stopCam").onclick=()=>{if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;$("cam").srcObject=null;$("gestureStatus").textContent="Câmera desligada."};
async function startRecognition(){try{const vision=await import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs");const files=await vision.FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm");const landmarker=await vision.HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:"https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task"},runningMode:"VIDEO",numHands:1});const loop=()=>{if(!stream)return;const r=landmarker.detectForVideo($("cam"),performance.now());const lm=r.landmarks&&r.landmarks[0];if(lm){lastLandmarks=lm;const n=countExtendedFingers(lm);const learned=predictLearning(learningSamples,normalizeLandmarks(lm),currentSign(),3);const phrase=(learned&&learned.confidence>=0.55&&learned.distance<1.2)?learned.label:phraseForFingers(n);if(phrase&&phrase!==lastPrediction){lastPrediction=phrase;refreshLearning()}$("gestureStatus").textContent="Dedos detectados: "+n+(phrase?" - "+phrase:"");if(phrase&&$("autoSpeak").checked&&(phrase!==lastGesture||Date.now()-lastAt>4000)){lastGesture=phrase;lastAt=Date.now();speak(phrase)}}requestAnimationFrame(loop)};loop()}catch(e){$("gestureStatus").textContent="Modelo de mão não carregou. Use frases rápidas."}}
}
