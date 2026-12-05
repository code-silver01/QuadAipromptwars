-- Enable pgvector extension for semantic similarity search on scam scripts
create extension if not exists vector;
create extension if not exists pgcrypto;

-- 1. Cases
create table if not exists public.cases (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users(id) on delete cascade,
  title text not null,
  scam_category text not null default 'unknown',
  risk_level text not null default 'medium' check (risk_level in ('low', 'medium', 'high')),
  summary text,
  tactics jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 2. Case Events (realtime enabled)
create table if not exists public.case_events (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases(id) on delete cascade,
  type text not null check (type in ('transcript', 'whisper', 'analysis', 'note', 'alert')),
  payload jsonb not null default '{}'::jsonb,
  ts timestamptz not null default now()
);

-- 3. Evidence
create table if not exists public.evidence (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases(id) on delete cascade,
  kind text not null check (kind in ('screenshot', 'url', 'chat', 'receipt', 'audio')),
  storage_path text,
  text_content text,
  created_at timestamptz not null default now()
);

-- 4. Trusted Contacts
create table if not exists public.trusted_contacts (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users(id) on delete cascade,
  name text not null,
  phone text not null,
  relationship text not null,
  share_level text not null default 'summary' check (share_level in ('summary', 'transcript', 'recording')),
  created_at timestamptz not null default now()
);

-- 5. Expiring Share Tokens for Trusted Contact read-only view
create table if not exists public.case_shares (
  id uuid primary key default gen_random_uuid(),
  token text not null unique,
  case_id uuid not null references public.cases(id) on delete cascade,
  owner uuid not null references auth.users(id) on delete cascade,
  share_level text not null check (share_level in ('summary', 'transcript', 'recording')),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- 6. Community & Seed Reports (hashed + masked identifiers only)
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  identifier_type text not null check (identifier_type in ('phone', 'upi', 'url', 'org')),
  identifier_hash text not null,
  identifier_masked text not null,
  scam_category text not null,
  script_excerpt text not null,
  source text not null default 'community' check (source in ('community', 'seed')),
  created_at timestamptz not null default now()
);
create index if not exists idx_reports_hash on public.reports(identifier_hash);

-- 7. Scam Scripts (pgvector)
create table if not exists public.scam_scripts (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  script_text text not null,
  embedding vector(768),
  source_name text not null,
  source_url text not null,
  source_date text not null
);

-- 8. Official Claims (fact verification table)
create table if not exists public.official_claims (
  id uuid primary key default gen_random_uuid(),
  org text not null,
  claim_pattern text not null,
  fact_statement text not null,
  source_name text not null,
  source_url text not null,
  source_date text not null
);

-- Vector similarity RPC for scam_scripts
create or replace function public.match_scam_scripts(
  query_embedding vector(768),
  match_count int default 3
)
returns table (
  id uuid,
  category text,
  script_text text,
  source_name text,
  source_url text,
  source_date text,
  similarity float
)
language sql stable
as $$
  select
    s.id,
    s.category,
    s.script_text,
    s.source_name,
    s.source_url,
    s.source_date,
    1 - (s.embedding <=> query_embedding) as similarity
  from public.scam_scripts s
  where s.embedding is not null
  order by s.embedding <=> query_embedding
  limit match_count;
$$;

-- Enable Row Level Security
alter table public.cases enable row level security;
alter table public.case_events enable row level security;
alter table public.evidence enable row level security;
alter table public.trusted_contacts enable row level security;
alter table public.case_shares enable row level security;
alter table public.reports enable row level security;
alter table public.scam_scripts enable row level security;
alter table public.official_claims enable row level security;

-- RLS Policies: owner = auth.uid() (works seamlessly with Supabase anonymous auth)
create policy "cases_owner_all" on public.cases
  for all using (auth.uid() = owner) with check (auth.uid() = owner);

create policy "case_events_owner_all" on public.case_events
  for all using (
    exists (select 1 from public.cases c where c.id = case_id and c.owner = auth.uid())
  ) with check (
    exists (select 1 from public.cases c where c.id = case_id and c.owner = auth.uid())
  );

create policy "evidence_owner_all" on public.evidence
  for all using (
    exists (select 1 from public.cases c where c.id = case_id and c.owner = auth.uid())
  ) with check (
    exists (select 1 from public.cases c where c.id = case_id and c.owner = auth.uid())
  );

create policy "trusted_contacts_owner_all" on public.trusted_contacts
  for all using (auth.uid() = owner) with check (auth.uid() = owner);

create policy "case_shares_owner_all" on public.case_shares
  for all using (auth.uid() = owner) with check (auth.uid() = owner);

-- Public read on masked reports, community insert for any authenticated (including anonymous) user
create policy "reports_public_read" on public.reports
  for select using (true);

create policy "reports_auth_insert" on public.reports
  for insert with check (auth.uid() is not null and source = 'community');

-- Public read on reference tables
create policy "scam_scripts_public_read" on public.scam_scripts
  for select using (true);

create policy "official_claims_public_read" on public.official_claims
  for select using (true);

-- Enable Realtime for case_events
do $$
begin
  alter publication supabase_realtime add table public.case_events;
exception when duplicate_object then
  null;
end $$;

-- Storage bucket for case evidence
insert into storage.buckets (id, name, public)
values ('case-evidence', 'case-evidence', false)
on conflict (id) do nothing;

create policy "evidence_storage_owner_insert" on storage.objects
  for insert with check (
    bucket_id = 'case-evidence' and auth.uid() is not null
  );

create policy "evidence_storage_owner_select" on storage.objects
  for select using (
    bucket_id = 'case-evidence' and auth.uid() = owner
  );
