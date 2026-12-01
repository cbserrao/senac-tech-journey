-- Execute uma vez no SQL Editor do projeto Supabase.
begin;
create table if not exists public.stj_rooms (
  code text primary key check (code = '__meta__' or code ~ '^[0-9A-F]{6}$'),
  data jsonb not null,
  revision integer not null default 1 check (revision > 0),
  updated_at timestamptz not null default now()
);
alter table public.stj_rooms enable row level security;
revoke all on table public.stj_rooms from public, anon, authenticated;
grant select, insert, update, delete on table public.stj_rooms to service_role;
commit;
