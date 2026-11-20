import { PageHead } from "@/components/layout";
import { Card, EmptyState, ErrorState, Skeleton, TextInput } from "@/components/ui";
import { RetryButton } from "@/components/ui-client";
import { parseDemoState } from "@/lib/demo-state";
import { IconStar } from "@/components/icons";
import { WatchlistTable } from "./watchlist-table";
import { getWatchlistData } from "@/lib/portfolio";

export default async function WatchlistPage({ searchParams }: { searchParams: Promise<{ demo?: string }> }) {
  const demo = parseDemoState((await searchParams).demo);

  let liveError = false;
  let data: Awaited<ReturnType<typeof getWatchlistData>> | null = null;
  if (demo === "default") {
    try {
      data = await getWatchlistData();
    } catch {
      liveError = true;
    }
  }

  return (
    <div>
      <PageHead title="Watchlist" sub="Track symbols without owning them." />

      {demo === "loading" && (
        <div className="flex flex-col gap-2.5">
          <Skeleton className="h-11" />
          <Skeleton className="h-11" />
          <Skeleton className="h-11" />
          <Skeleton className="h-11" />
        </div>
      )}

      {demo === "empty" && (
        <>
          <div className="mb-4 max-w-[320px]">
            <TextInput placeholder="Add a symbol — ticker or company name" />
          </div>
          <Card>
            <EmptyState icon={<IconStar className="h-full w-full" />} title="No symbols yet" description="Search for a ticker above to start tracking it — up to 30 symbols." />
          </Card>
        </>
      )}

      {(demo === "error" || liveError) && (
        <Card>
          <ErrorState title="Prices aren't updating" description="We couldn't reach the live quote feed. Last known prices are shown above." action={<RetryButton />} />
        </Card>
      )}

      {demo === "default" && !liveError && data && <WatchlistTable initial={data.tickers} watchlistId={data.watchlistId} />}
    </div>
  );
}
