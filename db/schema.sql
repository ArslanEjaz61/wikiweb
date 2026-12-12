-- Pearson Estimating database schema (PostgreSQL 13+). Safe to run repeatedly.

-- ───────────── Quote requests (submitted from the public website) ─────────────
create table if not exists quote_requests (
  id            uuid primary key,
  created_at    timestamptz not null default now(),
  name          text not null,
  email         text not null,
  phone         text not null default '',
  company       text not null default '',
  project_type  text not null,
  trade         text not null,
  plan          text not null,
  zip           text not null default '',
  deadline      date,
  message       text not null default '',
  ip            text not null default '',
  status        text not null default 'new'
);

alter table quote_requests add column if not exists quoted_amount numeric(12, 2);
alter table quote_requests add column if not exists admin_notes text not null default '';
alter table quote_requests add column if not exists updated_at timestamptz not null default now();

create index if not exists quote_requests_created_at_idx on quote_requests (created_at desc);
create index if not exists quote_requests_status_idx on quote_requests (status);

create table if not exists quote_files (
  id             bigserial primary key,
  quote_id       uuid not null references quote_requests (id) on delete cascade,
  original_name  text not null,
  stored_name    text not null,
  size_bytes     bigint not null,
  created_at     timestamptz not null default now()
);

create index if not exists quote_files_quote_id_idx on quote_files (quote_id);

-- ───────────── Admin accounts & sessions ─────────────
create table if not exists admin_users (
  id             uuid primary key default gen_random_uuid(),
  email          text not null unique,
  name           text not null,
  password_hash  text not null,
  created_at     timestamptz not null default now(),
  last_login_at  timestamptz
);

create table if not exists admin_sessions (
  token_hash  text primary key,
  user_id     uuid not null references admin_users (id) on delete cascade,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null
);

create index if not exists admin_sessions_user_idx on admin_sessions (user_id);
create index if not exists admin_sessions_expires_idx on admin_sessions (expires_at);

-- ───────────── Portfolio (sample PDF markup + Excel estimate per project) ─────────────
create table if not exists portfolio_projects (
  id                uuid primary key default gen_random_uuid(),
  title             text not null,
  project           text not null,
  category          text not null default 'commercial',
  trade_scope       text not null,
  pdf_deliverable   text not null default 'Color-Coded Markup Plans',
  xlsx_deliverable  text not null default 'Itemized Cost & Quantity Sheet',
  pdf_file          text,
  pdf_original      text,
  pdf_size          bigint,
  xlsx_file         text,
  xlsx_original     text,
  xlsx_size         bigint,
  published         boolean not null default true,
  sort_order        integer not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index if not exists portfolio_projects_order_idx on portfolio_projects (published, sort_order, created_at desc);

-- ───────────── Editable site settings (key → JSON value) ─────────────
create table if not exists site_settings (
  key         text primary key,
  value       jsonb not null,
  updated_at  timestamptz not null default now()
);
