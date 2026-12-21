create table if not exists users (
  id text primary key,
  email text not null,
  password_hash text not null,
  created_at timestamptz not null default now()
);

create unique index if not exists users_email_key on users (email);

create table if not exists command_os_workspaces (
  user_id text primary key references users (id) on delete cascade,
  document jsonb not null,
  updated_at timestamptz not null default now()
);
