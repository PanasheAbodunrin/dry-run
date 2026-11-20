import { PageHead } from "@/components/layout";
import { Card, CardHeader, EmptyState, ErrorState, Skeleton } from "@/components/ui";
import { RetryButton } from "@/components/ui-client";
import { AllocationBar } from "@/components/charts-static";
import { parseDemoState } from "@/lib/demo-state";
import { IconBriefcase } from "@/components/icons";
import { PositionsTable } from "./positions-table";
import { getPositionsData } from "@/lib/portfolio";

export default async function PositionsPage({ searchParams }: { searchParams: Promise<{ demo?: string }> }) {
  const demo = parseDemoState((await searchParams).demo);

  let liveError = false;
  let positions: Awaited<ReturnType<typeof getPositionsData>> = [];
  if (demo === "default") {
    try {
      positions = await getPositionsData();
    } catch {
      liveError = true;
    }
  }

  const totalValue = positions.reduce((s, p) => s + p.marketValue, 0);
  const topThree = [...positions].sort((a, b) => b.weightPct - a.weightPct).slice(0, 3);
  const otherPct = 100 - topThree.reduce((s, p) => s + p.weightPct, 0);
  const otherCount = positions.length - 3;
  const allocSegments = [...topThree.map((p) => ({ label: p.symbol, pct: p.weightPct })), ...(otherCount > 0 ? [{ label: `Other (${otherCount})`, pct: otherPct }] : [])];

  return (
    <div>
      <PageHead title="Positions" sub={`${positions.length} holdings · $${totalValue.toLocaleString(undefined, { maximumFractionDigits: 2 })} invested`} />

      {demo === "loading" && (
        <div className="flex flex-col gap-5">
          <Skeleton className="h-24" />
          <div className="flex flex-col gap-2.5">
            <Skeleton className="h-11" />
            <Skeleton className="h-11" />
            <Skeleton className="h-11" />
          </div>
        </div>
      )}

      {demo === "empty" && (
        <Card>
          <EmptyState icon={<IconBriefcase className="h-full w-full" />} title="You don't hold anything yet" description="Place a paper trade from any ticker page to open your first position." />
        </Card>
      )}

      {(demo === "error" || liveError) && (
        <Card>
          <ErrorState title="Positions are out of date" description="Live prices stopped syncing 4 minutes ago. Values below may be stale." action={<RetryButton />} />
        </Card>
      )}

      {demo === "default" && !liveError && positions.length === 0 && (
        <Card>
          <EmptyState icon={<IconBriefcase className="h-full w-full" />} title="You don't hold anything yet" description="Place a paper trade from any ticker page to open your first position." />
        </Card>
      )}

      {demo === "default" && !liveError && positions.length > 0 && (
        <>
          <Card className="mb-5 p-5">
            <CardHeader title="Allocation" action={<span className="text-xs text-text-tertiary">by market value</span>} />
            <AllocationBar segments={allocSegments} />
          </Card>
          <PositionsTable positions={positions} />
        </>
      )}
    </div>
  );
}
