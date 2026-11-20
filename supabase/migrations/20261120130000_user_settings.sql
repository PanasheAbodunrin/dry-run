-- Per-user app settings, starting with a trading-paused kill switch for the
-- Settings page's "Disconnect" button — there's no real Alpaca session to
-- disconnect from (the connection is just API keys), so "Disconnect" instead
-- blocks new order placement while leaving all read-only data live.
create table if not exists public.user_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  trading_paused boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.user_settings enable row level security;

create policy "Users can view their own settings" on public.user_settings
  for select using (auth.uid() = user_id);

create policy "Users can insert their own settings" on public.user_settings
  for insert with check (auth.uid() = user_id);

create policy "Users can update their own settings" on public.user_settings
  for update using (auth.uid() = user_id);
