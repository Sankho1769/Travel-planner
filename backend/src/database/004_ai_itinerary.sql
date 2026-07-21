-- Phase 5: AI-generated itinerary storage.

alter table trips add column if not exists budget_breakdown jsonb;
alter table trips add column if not exists packing_list jsonb;
alter table trips add column if not exists ai_generated_at timestamptz;

create table if not exists trip_days (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references trips(id) on delete cascade,
  day_number integer not null,
  day_date date,
  morning text,
  afternoon text,
  evening text,
  estimated_cost numeric(10, 2),
  travel_time text,
  created_at timestamptz not null default now(),

  unique (trip_id, day_number)
);

create index if not exists idx_trip_days_trip_id on trip_days (trip_id);

alter table trip_days enable row level security;
create policy "Users can view days for their own trips"
  on trip_days for select
  using (exists (select 1 from trips where trips.id = trip_days.trip_id and trips.user_id = auth.uid()));
