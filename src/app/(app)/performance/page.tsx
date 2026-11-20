import { PageHead } from "@/components/layout";
import { Card, CardHeader, StatCard, EmptyState, ErrorState, Skeleton, PnlText } from "@/components/ui";
import { RetryButton } from "@/components/ui-client";
import { EquityChart, DrawdownChart } from "@/components/charts";
import { MonthlyReturnsHeatmap } from "@/components/charts-static";
import { performanceStats as mockStats, monthlyReturns } from "@/lib/data";
import { parseDemoState } from "@/lib/demo-state";
import { IconTrendingUp } from "@/components/icons";
import { getEquityChartData, getComputedPerformanceStats, getClosedTradeStats, usingLiveAlpaca } from "@/lib/portfolio";

export default async function PerformancePage({ searchParams }: { searchParams: Promise<{ demo?: string }> }) {
  const demo = parseDemoState((await searchParams).demo);

  let liveError = false;
  let equityData;
  let live: Awaited<ReturnType<typeof getComputedPerformanceStats>> = null;
  let liveTrades: Awaited<ReturnType<typeof getClosedTradeStats>> = null;
  let notEnoughData = false;

  if (demo === "default") {
    try {
      const [eq, stats, tradeStats] = await Promise.all([getEquityChartData(), getComputedPerformanceStats(), getClosedTradeStats()]);
      equityData = eq ?? undefined;
      live = stats;
      liveTrades = tradeStats;
      if (usingLiveAlpaca && !stats) notEnoughData = true;
    } catch {
      liveError = true;
    }
  }

  const s = {
    totalReturnPct: live?.totalReturnPct ?? mockStats.totalReturnPct,
    annualisedReturnPct: live?.annualisedReturnPct ?? mockStats.annualisedReturnPct,
    volatilityPct: live?.volatilityPct ?? mockStats.volatilityPct,
    sharpe: live?.sharpe ?? mockStats.sharpe,
    maxDrawdownPct: live?.maxDrawdownPct ?? mockStats.maxDrawdownPct,
    winRatePct: liveTrades?.winRatePct ?? mockStats.winRatePct,
    tradesWon: liveTrades?.tradesWon ?? mockStats.tradesWon,
    tradesTotal: liveTrades?.tradesTotal ?? mockStats.tradesTotal,
    avgWin: liveTrades?.avgWin ?? mockStats.avgWin,
    avgLoss: liveTrades?.avgLoss ?? mockStats.avgLoss,
  };

  return (
    <div>
      <PageHead title="Performance" sub="How your paper account is actually doing." />

      {demo === "loading" && (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
          <Skeleton className="h-64" />
          <Skeleton className="h-52" />
        </div>
      )}

      {(demo === "empty" || notEnoughData) && (
        <Card>
          <EmptyState icon={<IconTrendingUp className="h-full w-full" />} title="Not enough data yet" description="20 trading days needed to calculate volatility, Sharpe and drawdown reliably. You're on day 6." />
        </Card>
      )}

      {(demo === "error" || liveError) && (
        <Card>
          <ErrorState title="Couldn't compute performance" description="Something went wrong pulling your trade history. Try again in a moment." action={<RetryButton />} />
        </Card>
      )}

      {demo === "default" && !liveError && !notEnoughData && (
        <>
          <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard label="Total return" value={<PnlText abs={s.totalReturnPct} showAbs={false} pct={s.totalReturnPct} />} sub="Since account opened" />
            <StatCard label="Annualised return" value={<PnlText abs={s.annualisedReturnPct} showAbs={false} pct={s.annualisedReturnPct} />} sub="CAGR" />
            <StatCard label="Volatility" value={`${s.volatilityPct.toFixed(1)}%`} sub="Annualised, daily returns" />
            <StatCard label="Sharpe ratio" value={s.sharpe.toFixed(2)} sub="Rf = 4.3%" />
          </div>
          <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard label="Max drawdown" value={<PnlText abs={s.maxDrawdownPct} showAbs={false} pct={s.maxDrawdownPct} />} sub="Peak to trough" />
            <StatCard label="Win rate" value={`${s.winRatePct.toFixed(0)}%`} sub={`${s.tradesWon} of ${s.tradesTotal} closed trades${liveTrades ? "" : live ? " · mock" : ""}`} />
            <StatCard label="Avg win" value={<PnlText abs={s.avgWin} showPct={false} />} sub={`Per closed trade${liveTrades ? "" : live ? " · mock" : ""}`} />
            <StatCard label="Avg loss" value={<PnlText abs={s.avgLoss} showPct={false} />} sub={`Per closed trade${liveTrades ? "" : live ? " · mock" : ""}`} />
          </div>
          {live && (
            <p className="mb-5 text-[12.5px] text-text-tertiary">
              Return, volatility, Sharpe and drawdown are computed from your real Alpaca equity history
              {liveTrades ? ", and win rate / avg win / avg loss from your real closed trades (FIFO-matched)." : ". Win rate and avg win/loss stay illustrative until you have at least one closed round-trip trade."}
            </p>
          )}

          <Card className="mb-5 p-5">
            <CardHeader title="Equity vs SPY" />
            <EquityChart defaultRange="1Y" data={equityData} />
          </Card>

          <Card className="mb-5 p-5">
            <CardHeader title="Drawdown" action={<span className="text-xs text-text-tertiary">% below peak equity</span>} />
            <DrawdownChart data={live?.drawdownSeries} />
          </Card>

          <Card className="p-5">
            <CardHeader title="Monthly returns" action={<span className="text-xs text-text-tertiary">% change, by calendar month{live ? " · mock" : ""}</span>} />
            <MonthlyReturnsHeatmap rows={monthlyReturns} />
          </Card>
        </>
      )}
    </div>
  );
}
