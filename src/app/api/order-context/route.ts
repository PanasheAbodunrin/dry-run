import { NextRequest, NextResponse } from "next/server";
import { getTickerQuote, getPositionsData, getAccountSummary } from "@/lib/portfolio";
import { findTicker } from "@/lib/data";

// Live pre-trade numbers for the order drawer (last price, existing position,
// buying power) — fetched client-side when the drawer opens, since it's a
// single provider mounted at the root layout with no server-rendered props
// for whichever symbol it's opened on.
export async function GET(req: NextRequest) {
  const symbol = req.nextUrl.searchParams.get("symbol")?.toUpperCase();
  if (!symbol) return NextResponse.json({ error: "symbol required" }, { status: 400 });

  const [quote, positions, account] = await Promise.all([getTickerQuote(symbol), getPositionsData(), getAccountSummary()]);
  const last = quote?.last ?? findTicker(symbol)?.last ?? 142.5;
  const position = positions.find((p) => p.symbol === symbol) ?? null;

  return NextResponse.json({ last, position, buyingPower: account.buyingPower });
}
