-- Phase 6: weather cache. OpenWeather calls are rate-limited on the free
-- tier, and a destination's forecast doesn't change meaningfully within
-- an hour, so we cache the formatted response keyed by destination.

create table if not exists weather_cache (
  id uuid primary key default gen_random_uuid(),
  cache_key text unique not null,
  payload jsonb not null,
  fetched_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index if not exists idx_weather_cache_key on weather_cache (cache_key);
create index if not exists idx_weather_cache_expires on weather_cache (expires_at);

alter table weather_cache enable row level security;
-- No public policies: only the backend's service-role key touches this table.
