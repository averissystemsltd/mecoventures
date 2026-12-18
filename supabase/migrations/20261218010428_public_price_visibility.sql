-- Rates stay editable in the CMS even when omitted from public pages.
alter table public.site_settings
  add column if not exists show_public_prices boolean not null default false;

-- Preserve rates independently of the tour and accommodation deletion cascades.
create schema if not exists pricing_archive;
revoke all on schema pricing_archive from public, anon, authenticated;
create table if not exists pricing_archive.rates (
  source_table text not null,
  source_id uuid not null,
  rates jsonb not null,
  archived_at timestamptz not null default now(),
  primary key (source_table, source_id)
);
alter table pricing_archive.rates enable row level security;
revoke all on pricing_archive.rates from public, anon, authenticated;
