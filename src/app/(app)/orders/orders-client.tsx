"use client";

import { Fragment, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Tabs } from "@/components/ui-client";
import { Chip, Button, EmptyState } from "@/components/ui";
import { IconClipboard } from "@/components/icons";
import type { Order, OrderStatus } from "@/lib/data";
import { cancelOrderAction } from "@/lib/actions";

const STATUS_LABEL: Record<OrderStatus, string> = {
  open: "Open",
  partial: "Partial",
  filled: "Filled",
  cancelled: "Cancelled",
  rejected: "Rejected",
};
const STATUS_TONE: Record<OrderStatus, "open" | "partial" | "filled" | "cancelled" | "rejected"> = {
  open: "open",
  partial: "partial",
  filled: "filled",
  cancelled: "cancelled",
  rejected: "rejected",
};

export function OrdersClient({ live, initialOpen, history }: { live: boolean; initialOpen: Order[]; history: Order[] }) {
  const [tab, setTab] = useState<"open" | "history">("open");
  const [open, setOpen] = useState(initialOpen);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const router = useRouter();

  function cancel(id: string) {
    setError(null);
    setOpen((rows) => rows.filter((r) => r.id !== id));
    if (live) {
      startTransition(async () => {
        const res = await cancelOrderAction(id);
        if (!res.ok) setError(res.error);
        router.refresh();
      });
    }
  }

  return (
    <div>
      {error && <p className="mb-3 text-[13px] text-loss">{error}</p>}
      <div className="mb-4">
        <Tabs value={tab} onChange={setTab} options={[{ value: "open", label: "Open", count: open.length }, { value: "history", label: "History", count: history.length }]} />
      </div>

      {tab === "open" ? (
        open.length === 0 ? (
          <div className="rounded-lg border border-border bg-surface-2">
            <EmptyState icon={<IconClipboard className="h-full w-full" />} title="No open orders" description="Orders you place will show up here until they're filled or cancelled." />
          </div>
        ) : (
          <OrderTable rows={open} onCancel={cancel} />
        )
      ) : (
        <OrderTable rows={history} />
      )}
    </div>
  );
}

function OrderTable({ rows, onCancel }: { rows: Order[]; onCancel?: (id: string) => void }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-[680px] border-collapse text-[13.5px]">
        <thead>
          <tr>
            {(["Ticker", "Side", "Type", "Qty", "Price", "Status", onCancel ? "Placed" : "Date", ...(onCancel ? [""] : [])] as string[]).map((h, i) => (
              <th key={i} className={`sticky top-0 border-b border-border bg-surface-2 px-4 py-2.5 text-[11px] font-bold tracking-wider text-text-tertiary uppercase ${i >= 3 && i <= 4 ? "text-right" : "text-left"}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((o) => (
            <Fragment key={o.id}>
              <tr className="border-b border-border last:border-none hover:bg-surface-3">
                <td className="px-4 py-2.5 font-bold">{o.symbol}</td>
                <td className="px-4 py-2.5">
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${o.side === "buy" ? "bg-gain-wash text-gain" : "bg-loss-wash text-loss"}`}>{o.side === "buy" ? "Buy" : "Sell"}</span>
                </td>
                <td className="px-4 py-2.5 text-text-secondary">
                  {o.type === "market" ? "Market" : "Limit"} · {o.tif === "day" ? "Day" : "GTC"}
                </td>
                <td className="px-4 py-2.5 text-right font-mono tabular">{o.qty}</td>
                <td className="px-4 py-2.5 text-right font-mono tabular">{o.limitPrice?.toFixed(2) ?? o.avgFill?.toFixed(2) ?? "—"}</td>
                <td className="px-4 py-2.5">
                  <Chip tone={STATUS_TONE[o.status]}>
                    {STATUS_LABEL[o.status]}
                    {o.status === "partial" && o.filledQty !== undefined ? ` · ${o.filledQty}/${o.qty}` : ""}
                  </Chip>
                </td>
                <td className="px-4 py-2.5 text-xs text-text-tertiary">{o.placedAt}</td>
                {onCancel && (
                  <td className="px-4 py-2.5">
                    <Button variant="ghost" size="sm" onClick={() => onCancel(o.id)}>
                      Cancel
                    </Button>
                  </td>
                )}
              </tr>
              {o.status === "rejected" && o.reason && (
                <tr className="border-b border-border last:border-none">
                  <td colSpan={7} className="px-4 py-2 text-xs text-text-tertiary">
                    Rejected — reason: {o.reason}
                  </td>
                </tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
