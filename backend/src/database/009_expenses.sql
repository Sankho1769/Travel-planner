-- Phase 10: expense tracking. trips.budget_breakdown (Phase 5) is the
-- AI's upfront estimate; this table is what the user actually spent,
-- so the two can be compared category by category.

create table if not exists expenses (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references trips(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,

  category text not null check (category in ('hotel', 'food', 'transport', 'activities', 'other')),
  description text,
  amount numeric(10, 2) not null check (amount >= 0),
  expense_date date not null default current_date,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_expenses_trip_id on expenses (trip_id);
create index if not exists idx_expenses_user_id on expenses (user_id);

alter table expenses enable row level security;
create policy "Users can view their own expenses"
  on expenses for select
  using (auth.uid() = user_id);

create trigger trg_expenses_updated_at
  before update on expenses
  for each row execute function set_updated_at();
