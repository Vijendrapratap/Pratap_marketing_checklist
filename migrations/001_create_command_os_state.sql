create table if not exists command_os_state (
  id text primary key,
  document jsonb not null,
  updated_at timestamptz not null default now()
);
