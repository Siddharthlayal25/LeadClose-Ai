-- LeadClose-AI initial Supabase schema.
-- Run this file in Supabase SQL Editor before using the app.
create extension if not exists pgcrypto;

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  name text not null default 'My workspace',
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.agents (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 80),
  description text,
  business_brief text not null check (char_length(business_brief) between 20 and 8000),
  greeting text not null default 'Hi! What would you like to know about our business?',
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid not null references public.agents(id) on delete cascade,
  visitor_name text,
  visitor_email text,
  visitor_token text not null,
  status text not null default 'open',
  lead_temperature text not null default 'cold' check (lead_temperature in ('cold','warm','hot')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null check (char_length(content) <= 4000),
  created_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  agent_id uuid not null references public.agents(id) on delete cascade,
  conversation_id uuid not null unique references public.conversations(id) on delete cascade,
  name text not null,
  email text not null,
  offer_snippet text,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  display_name text,
  rating integer not null check (rating between 1 and 5),
  content text not null check (char_length(content) between 8 and 1200),
  is_public boolean not null default false,
  approved boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists agents_workspace_idx on public.agents(workspace_id, created_at desc);
create index if not exists conversations_agent_idx on public.conversations(agent_id, created_at desc);
create index if not exists messages_conversation_idx on public.messages(conversation_id, created_at asc);
create index if not exists leads_workspace_idx on public.leads(workspace_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end; $$;

drop trigger if exists agents_set_updated_at on public.agents;
create trigger agents_set_updated_at before update on public.agents for each row execute procedure public.set_updated_at();
drop trigger if exists conversations_set_updated_at on public.conversations;
create trigger conversations_set_updated_at before update on public.conversations for each row execute procedure public.set_updated_at();
drop trigger if exists feedback_set_updated_at on public.feedback;
create trigger feedback_set_updated_at before update on public.feedback for each row execute procedure public.set_updated_at();

-- Create one workspace for every newly registered account.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  display_name text;
  base_slug text;
begin
  display_name := coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, 'member'), '@', 1), 'My workspace');
  base_slug := lower(regexp_replace(display_name, '[^a-zA-Z0-9]+', '-', 'g'));
  insert into public.workspaces(owner_id, name, slug)
  values (new.id, display_name || 's workspace', coalesce(nullif(base_slug, ''), 'workspace') || '-' || substr(new.id::text, 1, 8))
  on conflict (owner_id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

alter table public.workspaces enable row level security;
alter table public.agents enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.leads enable row level security;
alter table public.feedback enable row level security;

create policy "Owners can read their workspace" on public.workspaces for select to authenticated using (owner_id = (select auth.uid()));
create policy "Owners can update their workspace" on public.workspaces for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

create policy "Owners manage their agents" on public.agents for all to authenticated
using (exists (select 1 from public.workspaces w where w.id = workspace_id and w.owner_id = (select auth.uid())))
with check (exists (select 1 from public.workspaces w where w.id = workspace_id and w.owner_id = (select auth.uid())));
-- Public agent pages and visitor chat are served through server routes. Do not
-- expose the agents table to anonymous Supabase REST queries; the table also
-- contains the private business brief used as the AI's knowledge source.

create policy "Owners can read conversations" on public.conversations for select to authenticated
using (exists (select 1 from public.agents a join public.workspaces w on w.id = a.workspace_id where a.id = agent_id and w.owner_id = (select auth.uid())));
create policy "Owners can read messages" on public.messages for select to authenticated
using (exists (select 1 from public.conversations c join public.agents a on a.id = c.agent_id join public.workspaces w on w.id = a.workspace_id where c.id = conversation_id and w.owner_id = (select auth.uid())));
create policy "Owners can read leads" on public.leads for select to authenticated
using (exists (select 1 from public.workspaces w where w.id = workspace_id and w.owner_id = (select auth.uid())));
create policy "Owners can update lead status" on public.leads for update to authenticated
using (exists (select 1 from public.workspaces w where w.id = workspace_id and w.owner_id = (select auth.uid())))
with check (exists (select 1 from public.workspaces w where w.id = workspace_id and w.owner_id = (select auth.uid())));

create policy "Users manage their own feedback" on public.feedback for all to authenticated
using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Only approved public feedback is visible" on public.feedback for select to anon, authenticated
using (is_public = true and approved = true);
