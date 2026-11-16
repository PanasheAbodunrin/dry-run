# Dry Run

Practise the trade before you make it — a personal paper-trading terminal for US stocks and ETFs, built on Next.js, Tailwind, and Alpaca's paper trading API.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without any further setup, every screen runs on mock data and sign-in is a mock flow — safe to click around, nothing is wired to a real account yet.

## Connecting your real paper account

1. Create a free account at [app.alpaca.markets/signup](https://app.alpaca.markets/signup) if you don't have one.
2. Generate paper trading keys at [app.alpaca.markets/paper/dashboard/overview](https://app.alpaca.markets/paper/dashboard/overview).
3. Copy `.env.example` to `.env.local` and paste in `ALPACA_API_KEY_ID` and `ALPACA_API_SECRET_KEY`.
4. Restart `npm run dev`.

Once those are set, the app switches to live data automatically — Settings will show "Connected", and Dashboard/Watchlist/Positions/Orders/Ticker detail all start reading and writing to your real Alpaca paper account. Every page still falls back to its built-in mock data if the keys are absent, so you can develop against either mode.

**What's still mock-only, even when connected to Alpaca:** a few performance stats (win rate, avg win/avg loss) — these need per-trade realised P&L matched across fills, which this project doesn't compute yet. Everything else (equity, cash, positions, orders, watchlist, quotes, candlesticks, return/volatility/Sharpe/drawdown) is real once configured.

You can preview any screen's loading/empty/error state regardless of connection by adding `?demo=loading`, `?demo=empty`, or `?demo=error` to its URL.

## Connecting real sign-in and the journal

1. Create a free project at [supabase.com/dashboard](https://supabase.com/dashboard) if you don't have one.
2. Copy its Project URL and anon key from Project Settings > API.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env.local`.
4. Apply the schema: `supabase link --project-ref <your-ref>` then `supabase db push` (migration lives in `supabase/migrations/`).
5. Restart `npm run dev`.

Once those are set, the sign-in screen sends real magic-link emails via Supabase Auth, middleware (`src/middleware.ts`) protects every page behind a session, and the Journal reads and writes real rows in a `journal_entries` table (one row per user, enforced by Postgres row-level security). Placing an order with a "Why this trade?" note logs a journal entry automatically. Without these env vars set, sign-in falls back to a mock timeout and the Journal falls back to its built-in sample entries, same as Alpaca's mock fallback.

**What's still mock-only, even when connected to Supabase:** per-tag win-rate/return insights on the Journal's "Insights" tab, and journal entries always start with $0 realised P&L — both need the same closed-trade P&L matching mentioned above.

## Stack

Next.js (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Alpaca Trading & Market Data API (plain `fetch`, no SDK) · Supabase (Auth + Postgres)

## Deploy

Standard Next.js app — deploys to [Vercel](https://vercel.com/new) with no extra config. Set `ALPACA_API_KEY_ID`, `ALPACA_API_SECRET_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, and `NEXT_PUBLIC_SUPABASE_ANON_KEY` as environment variables in the project settings there too.
