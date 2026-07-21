-- Phase 11: chatbot message history. trip_id is nullable — a null trip_id
-- is the user's "general" conversation, not tied to any specific trip.

create table if not exists chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  trip_id uuid references trips(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_chat_messages_user_trip on chat_messages (user_id, trip_id, created_at);

alter table chat_messages enable row level security;
create policy "Users can view their own chat messages"
  on chat_messages for select
  using (auth.uid() = user_id);
