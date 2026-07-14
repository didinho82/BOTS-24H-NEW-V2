-- BOTS 24H — schema inicial
-- Rode este arquivo no SQL Editor do Supabase.

create table if not exists public.bots (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  runtime text not null default 'node' check (runtime in ('node', 'python')),
  start_command text not null,
  repo_url text,
  env_vars jsonb not null default '{}'::jsonb,
  status text not null default 'stopped' check (status in ('offline', 'starting', 'online', 'stopped', 'error')),
  desired_state text not null default 'stopped' check (desired_state in ('running', 'stopped')),
  cpu_percent double precision,
  memory_mb double precision,
  uptime_seconds bigint,
  restarts integer not null default 0,
  last_heartbeat timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.bot_commands (
  id bigint generated always as identity primary key,
  bot_id uuid not null references public.bots (id) on delete cascade,
  command text not null check (command in ('start', 'stop', 'restart')),
  status text not null default 'pending' check (status in ('pending', 'done', 'failed')),
  created_at timestamptz not null default now()
);

create table if not exists public.bot_logs (
  id bigint generated always as identity primary key,
  bot_id uuid not null references public.bots (id) on delete cascade,
  level text not null default 'info' check (level in ('info', 'warn', 'error')),
  message text not null,
  created_at timestamptz not null default now()
);

create index if not exists bot_logs_bot_id_created_at_idx on public.bot_logs (bot_id, created_at desc);
create index if not exists bot_commands_pending_idx on public.bot_commands (status) where status = 'pending';

-- RLS: painel usa a anon key; runner usa a service_role key (que ignora RLS).
alter table public.bots enable row level security;
alter table public.bot_commands enable row level security;
alter table public.bot_logs enable row level security;

-- ATENÇÃO: estas políticas liberam acesso a qualquer pessoa com a anon key.
-- Para proteger o painel com login, ative o Supabase Auth e troque
-- "true" por "auth.role() = 'authenticated'".
create policy "painel pode tudo em bots" on public.bots
  for all using (true) with check (true);
create policy "painel pode tudo em bot_commands" on public.bot_commands
  for all using (true) with check (true);
create policy "painel pode ler logs" on public.bot_logs
  for select using (true);

-- Limpeza automática de logs antigos (mantém 7 dias) — opcional
-- select cron.schedule('limpar-logs', '0 3 * * *', $$delete from public.bot_logs where created_at < now() - interval '7 days'$$);
