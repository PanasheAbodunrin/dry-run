import Link from "next/link";
import { Card, CardHeader, EmptyState, ErrorState, Skeleton, PnlText, TickerLogo } from "@/components/ui";
import { RetryButton } from "@/components/ui-client";
import { CandlestickChart } from "@/components/charts";
import { findTicker, findPosition, tickerStats, type Position, type JournalEntry } from "@/lib/data";
import { parseDemoState } from "@/lib/demo-state";
import { IconBriefcase } from "@/components/icons";
import { TickerActions } from "./ticker-actions";
import { getTickerQuote, getCandleChartData, getPositionsData, usingLiveAlpaca } from "@/lib/portfolio";
import { getJournalEntries } from "@/lib/journal";
import { FlashingPrice } from "@/components/price-flash";

export default async function TickerPage({ params, searchParams }: { params: Promise<{ symbol: string }>; searchParams: Promise<{ demo?: string }> }) {
  const { symbol: raw } = await params;
  const symbol = raw.toUpperCase();
  const demo = parseDemoState((await searchParams).demo);

  let liveError = false;
  let ticker = findTicker(symbol) ?? { symbol, name: `${symbol} — company`, last: 142.5, changeAbs: 0.64, changePct: 0.45, sparkSeed: symbol.length * 7 };
  let position: Position | undefined = findPosition(symbol);
  let candleData: Awaited<ReturnType<typeof getCandleChartData>> = null;

  if (usingLiveAlpaca && demo === "default") {
    try {
      const [quote, positions, candles] = await Promise.all([getTickerQuote(symbol), getPositionsData(), getCandleChartData(symbol)]);
      if (quote) ticker = quote;
      position = positions.find((p) => p.symbol === symbol);
      candleData = candles;
    } catch {
      liveError = true;
    }
  }

  let notes: JournalEntry[] = [];
  if (demo === "default") {
    try {
      notes = (await getJournalEntries()).filter((e) => e.symbol === symbol);
    } catch {
      // Notes are best-effort — a journal fetch failure shouldn't block the rest of the page.
    }
  }

  const stats = tickerStats[symbol];

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <TickerLogo symbol={symbol} size="lg" />
          <div>
            <div className="flex items-baseline gap-2.5">
              <h1 className="text-[28px] font-bold tracking-tight sm:text-[32px]">{ticker.symbol}</h1>
              <span className="text-[13px] text-text-tertiary">{ticker.name} · NASDAQ</span>
            </div>
            <div className="mt-0.5 flex items-baseline gap-2.5">
              {usingLiveAlpaca && demo === "default" ? (
                <FlashingPrice symbol={symbol} initial={ticker.last} className="font-mono text-[22px] font-bold tabular" />
              ) : (
                <span className="font-mono text-[22px] font-bold tabular">${ticker.last.toFixed(2)}</span>
              )}
              <PnlText abs={ticker.changeAbs} pct={ticker.changePct} suffix="today" />
            </div>
          </div>
        </div>
        <TickerActions symbol={symbol} />
      </div>

      {demo === "loading" && (
        <div className="flex flex-col gap-5">
          <Skeleton className="h-64" />
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[2fr_1fr]">
            <Skeleton className="h-56" />
            <Skeleton className="h-56" />
          </div>
        </div>
      )}

      {(demo === "error" || liveError) && (
        <Card>
          <ErrorState title={`Couldn't load ${symbol}`} description="The quote and candle feed didn't respond. Your position, if any, is unaffected." action={<RetryButton />} />
        </Card>
      )}

      {(demo === "default" || demo === "empty") && !liveError && (
        <>
          <Card className="mb-5 p-5">
            <CandlestickChart defaultRange="1M" data={candleData ?? undefined} />
          </Card>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[2fr_1fr]">
            <div className="flex flex-col gap-5">
              {stats && (
                <Card className="p-5">
                  <CardHeader title="Key stats" />
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    <Stat label="Market cap" value={stats.marketCap} />
                    <Stat label="P/E (TTM)" value={stats.pe} />
                    <Stat label="52w range" value={stats.range52w} />
                    <Stat label="Avg volume" value={stats.avgVolume} />
                    <Stat label="Div yield" value={stats.divYield} />
                    <Stat label="Beta" value={stats.beta} />
                  </div>
                </Card>
              )}

              <Card className="p-5">
                <CardHeader title={`Your notes on ${symbol}`} action={<Link href="/journal" className="text-xs font-semibold text-text-secondary hover:text-text-primary">Open journal</Link>} />
                {notes.length === 0 || demo === "empty" ? (
                  <p className="text-sm text-text-secondary">No journal entries for {symbol} yet.</p>
                ) : (
                  <div className="flex flex-col">
                    {notes.map((n) => (
                      <div key={n.id} className="border-b border-border py-3 last:border-none">
                        <div className="text-xs text-text-tertiary">
                          {n.date} · {noteSummary(n)}
                        </div>
                        <p className="mt-0.5 text-[13px] text-text-secondary">{n.review ?? n.thesis}</p>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            {position && demo !== "empty" ? (
              <Card className="p-5">
                <CardHeader title="Your position" />
                <div className="flex flex-col gap-3.5">
                  <Stat label="Quantity" value={`${position.qty} sh`} big />
                  <Stat label="Avg cost" value={`$${position.avgCost.toFixed(2)}`} big />
                  <Stat label="Market value" value={`$${position.marketValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}`} big />
                  <div>
                    <div className="text-[11px] font-semibold tracking-wider text-text-tertiary uppercase">Unrealised P&amp;L</div>
                    <PnlText abs={position.pnlAbs} pct={position.pnlPct} large />
                  </div>
                </div>
              </Card>
            ) : (
              <Card>
                <EmptyState
                  icon={<IconBriefcase className="h-full w-full" />}
                  title={`You don't own ${symbol}`}
                  description="You're only watching this one. Buy some to open a position, or add it to your watchlist to keep an eye on it."
                  action={<TickerActions symbol={symbol} size="md" />}
                />
              </Card>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function noteSummary(n: JournalEntry): string {
  const verb = n.side === "buy" ? "bought" : n.side === "sell" ? "sold" : "hedged";
  if (!n.qty) return verb;
  return n.price !== undefined ? `${verb} ${n.qty} @ $${n.price.toFixed(2)}` : `${verb} ${n.qty}`;
}

function Stat({ label, value, big }: { label: string; value: string; big?: boolean }) {
  return (
    <div>
      <div className="text-[11px] font-semibold tracking-wider text-text-tertiary uppercase">{label}</div>
      <div className={`mt-1 font-mono font-bold tabular ${big ? "text-lg" : "text-[15px]"}`}>{value}</div>
    </div>
  );
}
