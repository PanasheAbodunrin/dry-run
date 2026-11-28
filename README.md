# Dry Run

[![CI](https://github.com/PanasheAbodunrin/dry-run/actions/workflows/ci.yml/badge.svg)](https://github.com/PanasheAbodunrin/dry-run/actions/workflows/ci.yml)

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

Win rate and avg win/avg loss on the Performance page are computed from your real order history too — every filled order is FIFO-matched against the opposite-direction lots that came before it (handles partial closes and short positions), and each closing fill becomes one win or loss. They show as illustrative mock numbers until your account has at least one closed round-trip trade.

You can preview any screen's loading/empty/error state regardless of connection by adding `?demo=loading`, `?demo=empty`, or `?demo=error` to its URL.

## Connecting real sign-in and the journal

1. Create a free project at [supabase.com/dashboard](https://supabase.com/dashboard) if you don't have one.
2. Copy its Project URL and anon key from Project Settings > API.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env.local`.
4. Apply the schema: `supabase link --project-ref <your-ref>` then `supabase db push` (migration lives in `supabase/migrations/`).
5. Restart `npm run dev`.

Once those are set, the sign-in screen sends real magic-link emails via Supabase Auth, a proxy (`src/proxy.ts`) protects every page behind a session, and the Journal reads and writes real rows in a `journal_entries` table (one row per user, enforced by Postgres row-level security). Placing an order with a "Why this trade?" note logs a journal entry automatically and records the Alpaca order id against it. Journal entries start at $0 realised P&L and pick up their real result once that order's position is closed — the FIFO closed-trade matching described above runs per-entry too. The Journal's "Insights" tab then computes real per-tag win rate and avg P&L from your own entries instead of the illustrative mock table. Without these env vars set, sign-in falls back to a mock timeout and the Journal falls back to its built-in sample entries, same as Alpaca's mock fallback.

## Stack

Next.js (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Alpaca Trading & Market Data API (plain `fetch`, no SDK) · Supabase (Auth + Postgres)

## Deploy

Standard Next.js app — deploys to [Vercel](https://vercel.com/new) with no extra config. Set `ALPACA_API_KEY_ID`, `ALPACA_API_SECRET_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, and `NEXT_PUBLIC_SUPABASE_ANON_KEY` as environment variables in the project settings there too.

## CI

Every push and PR runs lint and the Vitest suite via GitHub Actions (`.github/workflows/ci.yml`). A ruleset on `main` requires the `lint-and-test` check to pass before anything merges in.
