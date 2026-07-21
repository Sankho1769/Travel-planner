-- Phase 4: trips table. trip_days (day-by-day itinerary) is added in
-- Phase 5 once AI itinerary generation exists — a trip can be planned
-- and saved before it has a generated itinerary.

create table if not exists trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,

  destination text not null,
  start_date date not null,
  end_date date not null,
  budget numeric(12, 2),
  travelers integer not null default 1 check (travelers >= 1),
  interests text[] not null default '{}',
  transport_preference text check (
    transport_preference in ('flight', 'train', 'car', 'bus', 'mixed')
  ),

  status text not null default 'draft' check (status in ('draft', 'planned', 'completed')),
  share_token text unique,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint trips_dates_valid check (end_date >= start_date)
);

create index if not exists idx_trips_user_id on trips (user_id);
create index if not exists idx_trips_start_date on trips (start_date);
create index if not exists idx_trips_share_token on trips (share_token);

alter table trips enable row level security;
-- Backend uses the service-role key and enforces ownership in the
-- service layer; RLS here guards against any future direct client access.
create policy "Users can view their own trips"
  on trips for select
  using (auth.uid() = user_id);

create trigger trg_trips_updated_at
  before update on trips
  for each row execute function set_updated_at();
