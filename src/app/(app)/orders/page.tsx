import { PageHead } from "@/components/layout";
import { Card, EmptyState, ErrorState, Skeleton } from "@/components/ui";
import { RetryButton } from "@/components/ui-client";
import { parseDemoState } from "@/lib/demo-state";
import { IconClipboard } from "@/components/icons";
import { OrdersClient } from "./orders-client";
import { getOpenOrdersData, getOrderHistoryData, usingLiveAlpaca } from "@/lib/portfolio";

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ demo?: string }> }) {
  const demo = parseDemoState((await searchParams).demo);

  let liveError = false;
  let openOrders: Awaited<ReturnType<typeof getOpenOrdersData>> = [];
  let history: Awaited<ReturnType<typeof getOrderHistoryData>> = [];
  if (demo === "default") {
    try {
      [openOrders, history] = await Promise.all([getOpenOrdersData(), getOrderHistoryData()]);
    } catch {
      liveError = true;
    }
  }

  return (
    <div>
      <PageHead title="Orders" sub="Open orders and full order history." />

      {demo === "loading" && (
        <div className="flex flex-col gap-2.5">
          <Skeleton className="mb-2 h-9 w-56" />
          <Skeleton className="h-11" />
          <Skeleton className="h-11" />
          <Skeleton className="h-11" />
        </div>
      )}

      {demo === "empty" && (
        <Card>
          <EmptyState icon={<IconClipboard className="h-full w-full" />} title="No orders yet" description="Open a ticker and hit Buy or Sell to place your first paper trade." />
        </Card>
      )}

      {(demo === "error" || liveError) && (
        <Card>
          <ErrorState title="Couldn't load orders" description="Alpaca's order API returned an error. Nothing was placed or cancelled." action={<RetryButton />} />
        </Card>
      )}

      {demo === "default" && !liveError && <OrdersClient live={usingLiveAlpaca} initialOpen={openOrders} history={history} />}
    </div>
  );
}
