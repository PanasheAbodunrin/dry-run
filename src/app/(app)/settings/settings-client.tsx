"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader, Chip, Button } from "@/components/ui";
import { Switch } from "@/components/ui-client";
import { useTheme } from "@/lib/theme";
import { setTradingPausedAction, resetAccountAction } from "@/lib/actions";
import { readPriceFlashEnabled, writePriceFlashEnabled } from "@/components/price-flash";

export function SettingsClient({
  maskedApiKey,
  lastSynced,
  tradingPaused,
  canPause,
}: {
  maskedApiKey: string;
  lastSynced: string;
  tradingPaused: boolean;
  canPause: boolean;
}) {
  const { theme, setTheme } = useTheme();
  const [priceFlash, setPriceFlashState] = useState(true);
  const [emailFill, setEmailFill] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydrate from localStorage, not a reactive sync loop
    setPriceFlashState(readPriceFlashEnabled());
  }, []);

  function setPriceFlash(enabled: boolean) {
    setPriceFlashState(enabled);
    writePriceFlashEnabled(enabled);
  }

  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [isPausing, startPauseTransition] = useTransition();
  const router = useRouter();

  const [resetConfirming, setResetConfirming] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [isResetting, startResetTransition] = useTransition();

  function setPaused(paused: boolean) {
    setConnectionError(null);
    startPauseTransition(async () => {
      const res = await setTradingPausedAction(paused);
      if (!res.ok) setConnectionError(res.error);
      router.refresh();
    });
  }

  function confirmReset() {
    setResetError(null);
    startResetTransition(async () => {
      const res = await resetAccountAction();
      if (!res.ok) {
        setResetError(res.error);
        return;
      }
      setResetConfirming(false);
      router.refresh();
    });
  }

  return (
    <div className="flex max-w-[720px] flex-col gap-5">
      <Card className="p-5">
        <CardHeader title="Alpaca connection" action={<Chip tone={tradingPaused ? "cancelled" : "filled"}>{tradingPaused ? "Trading paused" : "Connected"}</Chip>} />
        <div className="flex flex-col gap-2.5 text-[13px]">
          <Row label="Environment" value="Paper" />
          <Row label="API key" value={maskedApiKey} />
          <Row label="Last synced" value={lastSynced} />
        </div>
        {tradingPaused && (
          <p className="mt-3 text-[13px] text-text-secondary">
            New orders are blocked. Positions, orders, and charts still show your real live data — this only stops you from placing trades.
          </p>
        )}
        {connectionError && <p className="mt-3 text-[13px] text-loss">{connectionError}</p>}
        <div className="mt-4 flex gap-2">
          {canPause ? (
            <>
              <Button variant="secondary" size="sm" disabled={!tradingPaused || isPausing} onClick={() => setPaused(false)}>
                Reconnect
              </Button>
              <Button variant="danger-ghost" size="sm" disabled={tradingPaused || isPausing} onClick={() => setPaused(true)}>
                Disconnect
              </Button>
            </>
          ) : (
            <>
              <Button variant="secondary" size="sm" disabled title="Requires Supabase to persist — add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local">
                Reconnect
              </Button>
              <Button variant="danger-ghost" size="sm" disabled title="Requires Supabase to persist — add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local">
                Disconnect
              </Button>
            </>
          )}
        </div>
      </Card>

      <Card className="p-5">
        <CardHeader title="Reset paper account" />
        <p className="mb-4 text-[13px] text-text-secondary">
          Cancels every open order, closes every position at the market (immediately if it&rsquo;s open, otherwise queued for next session), and
          permanently deletes every journal entry. This can&rsquo;t be undone, and it won&rsquo;t reset your cash balance — Alpaca only exposes that
          from its own dashboard.
        </p>
        {resetError && <p className="mb-3 text-[13px] text-loss">{resetError}</p>}
        {resetConfirming ? (
          <div className="flex items-center gap-2">
            <Button variant="sell-solid" size="sm" onClick={confirmReset} disabled={isResetting}>
              {isResetting ? "Resetting…" : "Confirm reset"}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setResetConfirming(false)} disabled={isResetting}>
              Cancel
            </Button>
          </div>
        ) : (
          <Button variant="sell" onClick={() => setResetConfirming(true)}>
            Reset account
          </Button>
        )}
      </Card>

      <Card className="p-5">
        <CardHeader title="Appearance" />
        <div className="mb-4 flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-text-secondary">Theme</span>
          <div className="inline-flex gap-0.5 rounded-md border border-border bg-surface-2 p-[3px]">
            {(["light", "dark", "system"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                className={`rounded-md px-3.5 py-1.5 text-[12.5px] font-semibold capitalize ${theme === t ? "bg-surface-4 text-text-primary" : "text-text-secondary hover:text-text-primary"}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <ToggleRow label="Price flash on tick" checked={priceFlash} onChange={setPriceFlash} />
        <ToggleRow label="Email on order fill" checked={emailFill} onChange={setEmailFill} note="Not yet implemented" />
        <ToggleRow label="Weekly performance digest" checked={weeklyDigest} onChange={setWeeklyDigest} note="Not yet implemented" />
      </Card>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-text-secondary">{label}</span>
      <span className="font-mono tabular">{value}</span>
    </div>
  );
}

function ToggleRow({ label, checked, onChange, note }: { label: string; checked: boolean; onChange: (v: boolean) => void; note?: string }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-[13px]">
        {label}
        {note && <span className="ml-2 text-[11px] text-text-tertiary">{note}</span>}
      </span>
      <Switch checked={checked} onChange={onChange} disabled={Boolean(note)} />
    </div>
  );
}
