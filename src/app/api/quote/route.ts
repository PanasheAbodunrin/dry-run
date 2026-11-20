import { NextRequest, NextResponse } from "next/server";
import { getTickerQuote } from "@/lib/portfolio";
import { findTicker } from "@/lib/data";

// Polled client-side by FlashingPrice while "Price flash on tick" is on.
export async function GET(req: NextRequest) {
  const symbol = req.nextUrl.searchParams.get("symbol")?.toUpperCase();
  if (!symbol) return NextResponse.json({ error: "symbol required" }, { status: 400 });

  const quote = await getTickerQuote(symbol);
  const last = quote?.last ?? findTicker(symbol)?.last ?? null;
  return NextResponse.json({ last });
}
