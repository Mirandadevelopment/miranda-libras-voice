-- Miranda Libras Voice - preparacao Supabase segura (v0.7.0)
-- Autor: Allan Miranda, Mirandadeveloper.
-- Este arquivo NAO cria projeto, NAO contem segredo e nao deve ser executado
-- sem revisao do responsavel pelo tratamento de dados.
-- Principios: login pelo Supabase Auth (auth.users), RLS em todas as tabelas,
-- consentimento separado por finalidade, landmarks anonimizados, sem video,
-- sem foto, sem rosto, sem nome obrigatorio e sem localizacao.

create extension if not exists pgcrypto;

-- Validacao estrutural dos landmarks: exatamente 63 numeros finitos em faixa
-- normalizada. Nenhum outro campo de midia existe nas tabelas abaixo.
create or replace function public.miranda_valid_landmarks(value jsonb)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  item jsonb;
  number_value double precision;
begin
  if value is null or jsonb_typeof(value) <> 'array' or jsonb_array_length(value) <> 63 then
    return false;
  end if;
  for item in select * from jsonb_array_elements(value)
  loop
    if jsonb_typeof(item) <> 'number' then
      return false;
    end if;
    number_value := (item #>> '{}')::double precision;
    if number_value < -2 or number_value > 2 then
      return false;
    end if;
  end loop;
  return true;
exception when others then
  return false;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  preferred_sign_language text not null default 'libras'
    check (preferred_sign_language in ('libras','asl','bsl','lsf','dgs','jsl','lsm','lse','lis','csl')),
  preferred_spoken_language text not null default 'pt-BR'
    check (preferred_spoken_language in ('pt-BR','en-US','en-GB','es-ES','es-MX','fr-FR','de-DE','it-IT','ja-JP','zh-CN')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.profiles is 'Preferencias minimas do usuario. Sem nome, documento ou localizacao.';

create table if not exists public.consents (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  purpose text not null check (purpose in ('cloud_learning','research_sharing')),
  policy_version text not null check (char_length(policy_version) between 1 and 40),
  granted boolean not null default false,
  granted_at timestamptz,
  revoked_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, purpose),
  check ((granted and granted_at is not null) or (not granted))
);
comment on table public.consents is 'Consentimento separado: nuvem privada e compartilhamento anonimizado para aprendizagem.';

create table if not exists public.consent_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  purpose text not null check (purpose in ('cloud_learning','research_sharing')),
  policy_version text not null check (char_length(policy_version) between 1 and 40),
  granted boolean not null,
  created_at timestamptz not null default now()
);
comment on table public.consent_events is 'Historico de aceite e revogacao para prestacao de contas LGPD.';

create table if not exists public.learning_samples (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  sign_language text not null
    check (sign_language in ('libras','asl','bsl','lsf','dgs','jsl','lsm','lse','lis','csl')),
  label text not null check (char_length(btrim(label)) between 1 and 80),
  features jsonb not null check (public.miranda_valid_landmarks(features)),
  source text not null check (source in ('confirmed','corrected')),
  consent_version text not null check (char_length(consent_version) between 1 and 40),
  contributed_at timestamptz,
  created_day date not null default current_date,
  created_at timestamptz not null default now()
);
comment on table public.learning_samples is 'Landmarks normalizados privados do usuario. Sem video, foto, rosto ou localizacao.';
create index if not exists learning_samples_user_lang_idx
  on public.learning_samples(user_id, sign_language, created_day desc);

create table if not exists public.confirmed_phrases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  sign_language text not null
    check (sign_language in ('libras','asl','bsl','lsf','dgs','jsl','lsm','lse','lis','csl')),
  spoken_language text not null
    check (spoken_language in ('pt-BR','en-US','en-GB','es-ES','es-MX','fr-FR','de-DE','it-IT','ja-JP','zh-CN')),
  canonical_phrase text not null check (char_length(btrim(canonical_phrase)) between 1 and 120),
  was_correct boolean not null,
  consent_version text not null check (char_length(consent_version) between 1 and 40),
  created_day date not null default current_date,
  created_at timestamptz not null default now()
);
comment on table public.confirmed_phrases is 'Frase canonica confirmada ou corrigida; nao guarda conversa livre nem audio.';
create index if not exists confirmed_phrases_user_day_idx
  on public.confirmed_phrases(user_id, created_day desc);

-- Pool para semear aprendizagem coletiva. Nao possui user_id nem horario fino.
-- So recebe copia pela RPC abaixo, com consentimento research_sharing ativo.
create table if not exists public.anonymized_learning_samples (
  id uuid primary key default gen_random_uuid(),
  sign_language text not null
    check (sign_language in ('libras','asl','bsl','lsf','dgs','jsl','lsm','lse','lis','csl')),
  label text not null check (char_length(btrim(label)) between 1 and 80),
  features jsonb not null check (public.miranda_valid_landmarks(features)),
  source text not null check (source in ('confirmed','corrected')),
  consent_version text not null check (char_length(consent_version) between 1 and 40),
  created_month date not null default date_trunc('month', current_date)::date,
  check (created_month = date_trunc('month', created_month)::date)
);
comment on table public.anonymized_learning_samples is 'Landmarks sem vinculo com usuario, para aprendizagem coletiva opt-in.';
create index if not exists anonymized_samples_lang_label_idx
  on public.anonymized_learning_samples(sign_language, label);

alter table public.profiles enable row level security;
alter table public.consents enable row level security;
alter table public.consent_events enable row level security;
alter table public.learning_samples enable row level security;
alter table public.confirmed_phrases enable row level security;
alter table public.anonymized_learning_samples enable row level security;

revoke all on public.profiles, public.consents, public.consent_events,
  public.learning_samples, public.confirmed_phrases,
  public.anonymized_learning_samples from anon;
revoke all on public.profiles, public.consents, public.consent_events,
  public.learning_samples, public.confirmed_phrases,
  public.anonymized_learning_samples from authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update on public.consents to authenticated;
grant select, insert on public.consent_events to authenticated;
grant select, insert, update, delete on public.learning_samples to authenticated;
grant select, insert, delete on public.confirmed_phrases to authenticated;
grant select on public.anonymized_learning_samples to authenticated;

-- Policies idempotentes para revisao/reexecucao controlada.
drop policy if exists profiles_select_own on public.profiles;
drop policy if exists profiles_insert_own on public.profiles;
drop policy if exists profiles_update_own on public.profiles;
drop policy if exists profiles_delete_own on public.profiles;
create policy profiles_select_own on public.profiles for select to authenticated
  using ((select auth.uid()) = id);
create policy profiles_insert_own on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);
create policy profiles_update_own on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy profiles_delete_own on public.profiles for delete to authenticated
  using ((select auth.uid()) = id);

drop policy if exists consents_select_own on public.consents;
drop policy if exists consents_insert_own on public.consents;
drop policy if exists consents_update_own on public.consents;
create policy consents_select_own on public.consents for select to authenticated
  using ((select auth.uid()) = user_id);
create policy consents_insert_own on public.consents for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy consents_update_own on public.consents for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists consent_events_select_own on public.consent_events;
drop policy if exists consent_events_insert_own on public.consent_events;
create policy consent_events_select_own on public.consent_events for select to authenticated
  using ((select auth.uid()) = user_id);
create policy consent_events_insert_own on public.consent_events for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists learning_samples_select_own on public.learning_samples;
drop policy if exists learning_samples_insert_consented on public.learning_samples;
drop policy if exists learning_samples_update_own on public.learning_samples;
drop policy if exists learning_samples_delete_own on public.learning_samples;
create policy learning_samples_select_own on public.learning_samples for select to authenticated
  using ((select auth.uid()) = user_id);
create policy learning_samples_insert_consented on public.learning_samples for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.consents c
      where c.user_id = (select auth.uid())
        and c.purpose = 'cloud_learning'
        and c.granted
        and c.policy_version = consent_version
    )
  );
create policy learning_samples_update_own on public.learning_samples for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy learning_samples_delete_own on public.learning_samples for delete to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists confirmed_phrases_select_own on public.confirmed_phrases;
drop policy if exists confirmed_phrases_insert_consented on public.confirmed_phrases;
drop policy if exists confirmed_phrases_delete_own on public.confirmed_phrases;
create policy confirmed_phrases_select_own on public.confirmed_phrases for select to authenticated
  using ((select auth.uid()) = user_id);
create policy confirmed_phrases_insert_consented on public.confirmed_phrases for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.consents c
      where c.user_id = (select auth.uid())
        and c.purpose = 'cloud_learning'
        and c.granted
        and c.policy_version = consent_version
    )
  );
create policy confirmed_phrases_delete_own on public.confirmed_phrases for delete to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists anonymized_samples_select_authenticated on public.anonymized_learning_samples;
create policy anonymized_samples_select_authenticated
  on public.anonymized_learning_samples for select to authenticated using (true);
-- Sem policy de insert/update/delete: escrita direta e negada por RLS.

create or replace function public.miranda_contribute_anonymized_sample(sample_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  sample public.learning_samples%rowtype;
  new_id uuid;
begin
  if (select auth.uid()) is null then
    raise exception 'authentication required';
  end if;
  select * into sample
  from public.learning_samples
  where id = sample_id and user_id = (select auth.uid()) and contributed_at is null
  for update;
  if not found then
    raise exception 'sample not found or already contributed';
  end if;
  if not exists (
    select 1 from public.consents c
    where c.user_id = (select auth.uid())
      and c.purpose = 'research_sharing'
      and c.granted
      and c.policy_version = sample.consent_version
  ) then
    raise exception 'research sharing consent required';
  end if;
  insert into public.anonymized_learning_samples
    (sign_language, label, features, source, consent_version)
  values
    (sample.sign_language, sample.label, sample.features, sample.source, sample.consent_version)
  returning id into new_id;
  update public.learning_samples set contributed_at = now() where id = sample.id;
  return new_id;
end;
$$;
revoke all on function public.miranda_contribute_anonymized_sample(uuid) from public, anon;
grant execute on function public.miranda_contribute_anonymized_sample(uuid) to authenticated;

-- Perfil minimo criado no cadastro. Senha e sessao ficam somente no Supabase Auth.
create or replace function public.miranda_handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles(id) values (new.id) on conflict (id) do nothing;
  return new;
end;
$$;
revoke all on function public.miranda_handle_new_user() from public, anon, authenticated;
drop trigger if exists miranda_on_auth_user_created on auth.users;
create trigger miranda_on_auth_user_created
  after insert on auth.users
  for each row execute function public.miranda_handle_new_user();

-- Nunca coloque service_role no navegador. O cliente usa apenas URL publica e
-- anon/publishable key, sempre limitado por RLS e pelo token do usuario.
