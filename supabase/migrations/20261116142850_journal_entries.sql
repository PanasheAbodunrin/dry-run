create table if not exists public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  symbol text not null,
  side text not null check (side in ('buy', 'sell', 'hedge')),
  qty numeric,
  price numeric,
  pnl_abs numeric not null default 0,
  thesis text not null default '',
  review text,
  tags text[] not null default '{}',
  confidence smallint not null default 3 check (confidence between 1 and 5),
  traded_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists journal_entries_user_id_idx on public.journal_entries (user_id, traded_at desc);

alter table public.journal_entries enable row level security;

create policy "Users can view their own journal entries" on public.journal_entries
  for select using (auth.uid() = user_id);

create policy "Users can insert their own journal entries" on public.journal_entries
  for insert with check (auth.uid() = user_id);

create policy "Users can update their own journal entries" on public.journal_entries
  for update using (auth.uid() = user_id);

create policy "Users can delete their own journal entries" on public.journal_entries
  for delete using (auth.uid() = user_id);
