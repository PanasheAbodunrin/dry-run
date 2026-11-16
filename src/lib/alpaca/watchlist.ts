import "server-only";
import { tradingGet, tradingPost, tradingDelete } from "./client";
import type { RawWatchlist } from "./types";

const WATCHLIST_NAME = "Dry Run";

export async function getOrCreateWatchlist(): Promise<RawWatchlist> {
  const all = await tradingGet<RawWatchlist[]>("/v2/watchlists");
  const existing = all.find((w) => w.name === WATCHLIST_NAME);
  if (existing) {
    return tradingGet<RawWatchlist>(`/v2/watchlists/${existing.id}`);
  }
  return tradingPost<RawWatchlist>("/v2/watchlists", { name: WATCHLIST_NAME, symbols: ["AAPL", "NVDA", "TSLA", "MSFT", "SPY", "AMZN"] });
}

export async function addToWatchlist(watchlistId: string, symbol: string): Promise<RawWatchlist> {
  return tradingPost<RawWatchlist>(`/v2/watchlists/${watchlistId}`, { symbol });
}

export async function removeFromWatchlist(watchlistId: string, symbol: string): Promise<void> {
  await tradingDelete<void>(`/v2/watchlists/${watchlistId}/${symbol}`);
}
