-- Ties a journal entry to the Alpaca order placed for it, so realised P&L
-- (FIFO-matched from order history) can be looked up once that order's
-- position closes, instead of leaving pnl_abs at its insert-time 0 forever.
alter table public.journal_entries add column if not exists order_id text;

create index if not exists journal_entries_order_id_idx on public.journal_entries (order_id);
