import { NextResponse } from "next/server";
import { getWatchlistData, getPositionsData } from "@/lib/portfolio";

// Symbols the ⌘K search bar can suggest while typing — the user's watchlist
// plus anything they hold a position in, deduped. Typing any other symbol
// and pressing Enter still navigates straight to its ticker page.
export async function GET() {
  const [wl, positions] = await Promise.all([getWatchlistData(), getPositionsData()]);

  const bySymbol = new Map<string, { symbol: string; name: string }>();
  for (const t of wl.tickers) bySymbol.set(t.symbol, { symbol: t.symbol, name: t.name });
  for (const p of positions) if (!bySymbol.has(p.symbol)) bySymbol.set(p.symbol, { symbol: p.symbol, name: p.symbol });

  return NextResponse.json({ tickers: Array.from(bySymbol.values()) });
}
