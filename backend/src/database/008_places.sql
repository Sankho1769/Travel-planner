-- Phase 9: cache for Google Places nearby-search results. Place listings
-- for a given destination/category barely change hour to hour, so this
-- gets a much longer TTL than flights/hotels.

create table if not exists places_cache (
  id uuid primary key default gen_random_uuid(),
  cache_key text unique not null,
  payload jsonb not null,
  fetched_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index if not exists idx_places_cache_key on places_cache (cache_key);
create index if not exists idx_places_cache_expires on places_cache (expires_at);

alter table places_cache enable row level security;
-- No public policies: only the backend's service-role key touches this table.
