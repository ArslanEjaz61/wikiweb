-- Pearson Estimating database schema (PostgreSQL). Safe to run repeatedly.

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
