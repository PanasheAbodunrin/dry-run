import { PageHead } from "@/components/layout";
import { Card, CardHeader, StatCard, EmptyState, ErrorState, Skeleton, Button, PnlText } from "@/components/ui";
import { EquityChart, DrawdownChart } from "@/components/charts";
import { MonthlyReturnsHeatmap } from "@/components/charts-static";
import { performanceStats as mockStats, monthlyReturns } from "@/lib/data";
import { parseDemoState } from "@/lib/demo-state";
import { IconTrendingUp } from "@/components/icons";
import { getEquityChartData, getComputedPerformanceStats, usingLiveAlpaca } from "@/lib/portfolio";

export default async function PerformancePage({ searchParams }: { searchParams: Promise<{ demo?: string }> }) {
  const demo = parseDemoState((await searchParams).demo);

  let liveError = false;
  let equityData;
  let live: Awaited<ReturnType<typeof getComputedPerformanceStats>> = null;
  let notEnoughData = false;

  if (demo === "default") {
    try {
      const [eq, stats] = await Promise.all([getEquityChartData(), getComputedPerformanceStats()]);
      equityData = eq ?? undefined;
      live = stats;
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
          <ErrorState title="Couldn't compute performance" description="Something went wrong pulling your trade history. Try again in a moment." action={<Button variant="secondary" className="mt-1">Retry</Button>} />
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
            <StatCard label="Win rate" value={`${mockStats.winRatePct}%`} sub={`${mockStats.tradesWon} of ${mockStats.tradesTotal} closed trades${live ? " · mock" : ""}`} />
            <StatCard label="Avg win" value={<PnlText abs={mockStats.avgWin} showPct={false} />} sub={`Per closed trade${live ? " · mock" : ""}`} />
            <StatCard label="Avg loss" value={<PnlText abs={mockStats.avgLoss} showPct={false} />} sub={`Per closed trade${live ? " · mock" : ""}`} />
          </div>
          {live && (
            <p className="mb-5 text-[12.5px] text-text-tertiary">
              Return, volatility, Sharpe and drawdown are computed from your real Alpaca equity history. Win rate and avg win/loss need per-trade journal data this app doesn&rsquo;t persist yet, so those stay illustrative.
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
