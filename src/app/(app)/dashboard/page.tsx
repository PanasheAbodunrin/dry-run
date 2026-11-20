import Link from "next/link";
import { Card, CardHeader, StatCard, EmptyState, ErrorState, Skeleton, PnlText, Sparkline, TickerLogo, Tag } from "@/components/ui";
import { RetryButton } from "@/components/ui-client";
import { EquityChart } from "@/components/charts";
import { parseDemoState } from "@/lib/demo-state";
import { IconTrendingUp } from "@/components/icons";
import { BuyPromptButtons } from "./buy-prompt-buttons";
import { getAccountSummary, getWatchlistData, getEquityChartData, type AccountSummary } from "@/lib/portfolio";
import { getJournalEntries } from "@/lib/journal";
import type { Ticker, JournalEntry } from "@/lib/data";

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ demo?: string }> }) {
  const demo = parseDemoState((await searchParams).demo);

  if (demo === "loading") return <DashboardLoading />;
  if (demo === "empty") return <DashboardEmpty />;

  let account: AccountSummary;
  let movers: Ticker[];
  let equityData;
  let journalEntries: JournalEntry[];
  try {
    const [acc, wl, eq, journal] = await Promise.all([getAccountSummary(), getWatchlistData(), getEquityChartData(), getJournalEntries()]);
    account = acc;
    movers = [...wl.tickers].sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct)).slice(0, 4);
    equityData = eq ?? undefined;
    journalEntries = journal;
  } catch {
    return <DashboardError />;
  }

  if (demo === "error") return <DashboardError />;

  return (
    <div>
      <div className="mb-6">
        <div className="text-[12.5px] font-semibold tracking-wide text-text-tertiary">TOTAL EQUITY</div>
        <div className="font-mono text-[40px] font-extrabold tracking-tight tabular sm:text-[44px]">
          ${account.equity.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
        <div className="mt-2 flex flex-wrap gap-5">
          <PnlText abs={account.todayPnlAbs} pct={account.todayPnlPct} large suffix="today" />
          <PnlText abs={account.allTimePnlAbs} pct={account.allTimePnlPct} large suffix="all-time" />
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Cash" value={`$${account.cash.toLocaleString(undefined, { minimumFractionDigits: 2 })}`} sub={`${((account.cash / account.equity) * 100).toFixed(1)}% of equity`} />
        <StatCard label="Today's P&L" value={<PnlText abs={account.todayPnlAbs} showPct={false} />} sub={`${account.todayPnlPct >= 0 ? "+" : ""}${account.todayPnlPct.toFixed(2)}%`} tone="up" />
        <StatCard label="All-time P&L" value={<PnlText abs={account.allTimePnlAbs} showPct={false} />} sub={`${account.allTimePnlPct >= 0 ? "+" : ""}${account.allTimePnlPct.toFixed(1)}% all time`} tone="up" />
        <StatCard label="Buying power" value={`$${account.buyingPower.toLocaleString(undefined, { minimumFractionDigits: 2 })}`} sub="2x paper margin" />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[2fr_1fr]">
        <Card className="p-5">
          <CardHeader title="Equity vs SPY" />
          <EquityChart defaultRange="1M" data={equityData} />
        </Card>

        <Card className="p-5">
          <CardHeader title="Watchlist movers" action={<Link href="/watchlist" className="text-xs font-semibold text-text-secondary hover:text-text-primary">View all</Link>} />
          <div className="flex flex-col">
            {movers.map((t) => (
              <Link key={t.symbol} href={`/ticker/${t.symbol}`} className="flex items-center justify-between border-b border-border py-2.5 last:border-none">
                <span className="flex items-center gap-2.5">
                  <TickerLogo symbol={t.symbol} size="sm" />
                  <span>
                    <div className="text-[13.5px] font-bold">{t.symbol}</div>
                    <div className="text-xs text-text-tertiary">${t.last.toFixed(2)}</div>
                  </span>
                </span>
                <span className="flex items-center gap-2">
                  <Sparkline seed={t.sparkSeed} up={t.changePct >= 0} />
                  <PnlText abs={t.changePct} showAbs={false} pct={t.changePct} />
                </span>
              </Link>
            ))}
          </div>
        </Card>
      </div>

      <Card className="mt-5 p-5">
        <CardHeader title="Latest journal entries" action={<Link href="/journal" className="text-xs font-semibold text-text-secondary hover:text-text-primary">Open journal</Link>} />
        {journalEntries.length === 0 ? (
          <p className="py-3 text-[13px] text-text-secondary">No journal entries yet — place an order with a &ldquo;Why this trade?&rdquo; note to log one.</p>
        ) : (
          <div className="flex flex-col">
            {journalEntries.slice(0, 3).map((j) => (
              <div key={j.id} className="flex flex-col gap-0.5 border-b border-border py-3 last:border-none">
                <div className="flex justify-between">
                  <span className="text-[13.5px] font-bold">{j.symbol}</span>
                  <PnlText abs={j.pnlAbs} showPct={false} />
                </div>
                <p className="text-[13px] text-text-secondary">{j.thesis}</p>
                <div className="mt-0.5 flex gap-1.5">
                  {j.tags.map((t) => (
                    <Tag key={t}>{t}</Tag>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

function DashboardLoading() {
  return (
    <div>
      <Skeleton className="mb-6 h-[90px] w-[280px]" />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Skeleton className="h-[84px]" />
        <Skeleton className="h-[84px]" />
        <Skeleton className="h-[84px]" />
        <Skeleton className="h-[84px]" />
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Skeleton className="h-[280px]" />
        <Skeleton className="h-[280px]" />
      </div>
    </div>
  );
}

function DashboardEmpty() {
  return (
    <div>
      <div className="mb-6">
        <div className="text-[12.5px] font-semibold tracking-wide text-text-tertiary">TOTAL EQUITY</div>
        <div className="font-mono text-[40px] font-extrabold tracking-tight tabular">$100,000.00</div>
        <div className="mt-1.5 text-[13px] text-text-tertiary">Starting paper balance — no trades yet</div>
      </div>
      <Card>
        <EmptyState
          icon={<IconTrendingUp className="h-full w-full" />}
          title="Welcome to your paper account"
          description="You're starting with $100,000 in simulated cash. Add a symbol to your watchlist or place your first paper trade to see it here."
          action={<BuyPromptButtons />}
        />
      </Card>
    </div>
  );
}

function DashboardError() {
  return (
    <Card>
      <ErrorState
        title="Couldn't load your account"
        description="We lost connection to Alpaca's paper API. Your data is safe — this is just a display issue."
        action={<RetryButton />}
      />
    </Card>
  );
}
