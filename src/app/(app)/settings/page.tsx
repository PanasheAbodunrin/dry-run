import { PageHead } from "@/components/layout";
import { Card, EmptyState, ErrorState, Skeleton, Button } from "@/components/ui";
import { RetryButton } from "@/components/ui-client";
import { parseDemoState } from "@/lib/demo-state";
import { IconPlug } from "@/components/icons";
import { SettingsClient } from "./settings-client";
import { AccountCard } from "./account-card";
import { isAlpacaConfigured, getMaskedApiKeyId } from "@/lib/alpaca/config";
import { getAccount } from "@/lib/alpaca/account";
import { getCurrentUserEmail } from "@/lib/auth";
import { usingLiveSupabase } from "@/lib/journal";
import { getTradingPaused } from "@/lib/user-settings";

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ demo?: string }> }) {
  const demo = parseDemoState((await searchParams).demo);

  let connection: "connected" | "not-connected" | "error" = "not-connected";
  let email: string | null = null;
  let tradingPaused = false;
  if (demo === "default") {
    email = await getCurrentUserEmail();
    if (!isAlpacaConfigured()) {
      connection = "not-connected";
    } else {
      try {
        await getAccount();
        connection = "connected";
        tradingPaused = await getTradingPaused();
      } catch {
        connection = "error";
      }
    }
  }

  return (
    <div>
      <PageHead title="Settings" sub="Connection, account reset, and appearance." />

      {demo === "default" && (
        <div className="mb-5 max-w-[720px]">
          <AccountCard email={email} live={usingLiveSupabase} />
        </div>
      )}

      {demo === "loading" && (
        <div className="flex max-w-[720px] flex-col gap-5">
          <Skeleton className="h-36" />
          <Skeleton className="h-28" />
          <Skeleton className="h-44" />
        </div>
      )}

      {(demo === "empty" || (demo === "default" && connection === "not-connected")) && (
        <div className="max-w-[720px]">
          <Card>
            <EmptyState
              icon={<IconPlug className="h-full w-full" />}
              title="Not connected to Alpaca"
              description="Add ALPACA_API_KEY_ID and ALPACA_API_SECRET_KEY to .env.local — paper keys are free at app.alpaca.markets — then restart the dev server."
              action={<Button variant="primary" className="mt-1" disabled>Connect Alpaca account</Button>}
            />
          </Card>
        </div>
      )}

      {(demo === "error" || (demo === "default" && connection === "error")) && (
        <div className="max-w-[720px]">
          <Card>
            <ErrorState title="Connection failed" description="Alpaca rejected the stored key — check ALPACA_API_KEY_ID / ALPACA_API_SECRET_KEY in .env.local, or it may have been revoked." action={<RetryButton />} />
          </Card>
        </div>
      )}

      {demo === "default" && connection === "connected" && (
        <SettingsClient
          maskedApiKey={getMaskedApiKeyId() ?? "—"}
          lastSynced={new Date().toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
          tradingPaused={tradingPaused}
          canPause={usingLiveSupabase}
        />
      )}
    </div>
  );
}
