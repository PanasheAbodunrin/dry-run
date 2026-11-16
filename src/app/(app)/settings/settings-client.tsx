"use client";

import { useState } from "react";
import { Card, CardHeader, Chip, Button } from "@/components/ui";
import { Switch } from "@/components/ui-client";
import { useTheme } from "@/lib/theme";

export function SettingsClient() {
  const { theme, setTheme } = useTheme();
  const [priceFlash, setPriceFlash] = useState(true);
  const [emailFill, setEmailFill] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);
  const [resetConfirming, setResetConfirming] = useState(false);

  return (
    <div className="flex max-w-[720px] flex-col gap-5">
      <Card className="p-5">
        <CardHeader title="Alpaca connection" action={<Chip tone="filled">Connected</Chip>} />
        <div className="flex flex-col gap-2.5 text-[13px]">
          <Row label="Environment" value="Paper" />
          <Row label="API key" value="PK7F•••••••••K22A" />
          <Row label="Last synced" value="just now" />
        </div>
        <div className="mt-4 flex gap-2">
          <Button variant="secondary" size="sm">Reconnect</Button>
          <Button variant="danger-ghost" size="sm">Disconnect</Button>
        </div>
      </Card>

      <Card className="p-5">
        <CardHeader title="Reset paper account" />
        <p className="mb-4 text-[13px] text-text-secondary">
          Resets your cash balance back to $100,000 and permanently deletes every open position, order and journal entry. This can&rsquo;t be undone.
        </p>
        {resetConfirming ? (
          <div className="flex items-center gap-2">
            <Button variant="sell-solid" size="sm" onClick={() => setResetConfirming(false)}>
              Confirm reset
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setResetConfirming(false)}>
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
        <ToggleRow label="Email on order fill" checked={emailFill} onChange={setEmailFill} />
        <ToggleRow label="Weekly performance digest" checked={weeklyDigest} onChange={setWeeklyDigest} />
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

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-[13px]">{label}</span>
      <Switch checked={checked} onChange={onChange} />
    </div>
  );
}
