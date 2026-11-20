"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { cx } from "@/components/ui";
import { Segmented, RadioRow, Stepper, useToast } from "@/components/ui-client";
import { IconInfo, IconX, IconAlert } from "@/components/icons";
import type { Position } from "@/lib/data";
import { placeOrderAction } from "@/lib/actions";

type Side = "buy" | "sell";

type OrderDrawerContextValue = {
  open: (side?: Side, symbol?: string) => void;
  close: () => void;
};

const OrderDrawerContext = createContext<OrderDrawerContextValue | null>(null);

export function useOrderDrawer() {
  const ctx = useContext(OrderDrawerContext);
  if (!ctx) throw new Error("useOrderDrawer must be used within OrderDrawerProvider");
  return ctx;
}

export function OrderDrawerProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const [side, setSide] = useState<Side>("buy");
  const [symbol, setSymbol] = useState("AAPL");
  const [orderType, setOrderType] = useState<"market" | "limit">("market");
  const [amountMode, setAmountMode] = useState<"shares" | "dollars">("shares");
  const [qty, setQty] = useState(25);
  const [limitPrice, setLimitPrice] = useState(233.5);
  const [tif, setTif] = useState<"day" | "gtc">("day");
  const [note, setNote] = useState("");
  const [step, setStep] = useState<"build" | "confirm">("build");

  const { show, node: toastNode } = useToast();
  const [isPending, startTransition] = useTransition();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const router = useRouter();

  const openDrawer = useCallback((s: Side = "buy", sym: string = "AAPL") => {
    setSide(s);
    setSymbol(sym);
    setStep("build");
    setNote("");
    setOpen(true);
  }, []);
  const closeDrawer = useCallback(() => setOpen(false), []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea") return;
      if (e.key.toLowerCase() === "b") openDrawer("buy");
      if (e.key.toLowerCase() === "s") openDrawer("sell");
      if (e.key === "Escape") closeDrawer();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openDrawer, closeDrawer]);

  const [orderCtx, setOrderCtx] = useState<{ symbol: string; last: number; position: Position | null; buyingPower: number } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    fetch(`/api/order-context?symbol=${encodeURIComponent(symbol)}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setOrderCtx({ symbol, ...data });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isOpen, symbol]);

  // Stale context from the previous symbol (while the new one is still
  // loading) reads as not-yet-loaded rather than flashing wrong numbers.
  const ctx = orderCtx?.symbol === symbol ? orderCtx : null;
  const last = ctx?.last ?? 234.81;
  const position = ctx?.position ?? null;
  const buyingPower = ctx?.buyingPower ?? 0;

  const estCost = useMemo(() => {
    const price = orderType === "limit" ? limitPrice : last;
    return amountMode === "dollars" ? qty : qty * price;
  }, [amountMode, qty, orderType, limitPrice, last]);

  const sharesForPreview = amountMode === "dollars" ? estCost / (orderType === "limit" ? limitPrice : last) : qty;
  const buyingPowerAfter = side === "buy" ? buyingPower - estCost : buyingPower + estCost;
  const existingQty = position?.qty ?? 0;
  const existingCost = position ? position.avgCost * position.qty : 0;
  const positionAfterQty = side === "buy" ? existingQty + sharesForPreview : Math.max(0, existingQty - sharesForPreview);
  const positionAfterAvg = side === "buy" && positionAfterQty > 0 ? (existingCost + sharesForPreview * (orderType === "limit" ? limitPrice : last)) / positionAfterQty : position?.avgCost ?? last;

  function placeOrder() {
    setSubmitError(null);
    startTransition(async () => {
      const res = await placeOrderAction({
        symbol,
        side,
        type: orderType,
        tif,
        ...(amountMode === "shares" ? { qty } : { notional: qty }),
        ...(orderType === "limit" ? { limitPrice } : {}),
        ...(note ? { note } : {}),
      });
      if (!res.ok) {
        setSubmitError(res.error);
        return;
      }
      setOpen(false);
      setNote("");
      show("Order filled", `${side === "buy" ? "Bought" : "Sold"} ${Math.round(sharesForPreview)} ${symbol} @ $${(orderType === "limit" ? limitPrice : last).toFixed(2)} (paper)`);
      if (!res.mock) router.refresh();
    });
  }

  return (
    <OrderDrawerContext.Provider value={{ open: openDrawer, close: closeDrawer }}>
      {children}

      <div className={cx("fixed inset-0 z-[90] bg-black/55 transition-opacity", isOpen ? "opacity-100" : "pointer-events-none opacity-0")} onClick={closeDrawer} />

      <div
        className={cx(
          "fixed top-0 right-0 z-[91] flex h-full w-[420px] max-w-[92vw] flex-col border-l border-border-strong bg-surface-2 shadow-raised transition-transform",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        {step === "build" ? (
          <>
            <div className="flex flex-none items-center justify-between border-b border-border px-5 py-5">
              <h3 className="text-[17px] font-semibold">
                {side === "buy" ? "Buy" : "Sell"} {symbol}
              </h3>
              <button className="rounded-md p-2 text-text-secondary hover:bg-surface-3 hover:text-text-primary" onClick={closeDrawer}>
                <IconX className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 py-5">
              <div className="flex w-full gap-1 rounded-md border border-border bg-surface-2 p-1">
                {(["buy", "sell"] as Side[]).map((s) => (
                  <button
                    key={s}
                    onClick={() => setSide(s)}
                    className={cx(
                      "flex-1 rounded-[6px] py-2.5 text-[13.5px] font-bold capitalize",
                      side === s ? (s === "buy" ? "bg-gain text-[#06231A]" : "bg-loss text-[#2A0B08]") : "text-text-secondary"
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                {(["market", "limit"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setOrderType(t)}
                    className={cx("flex-1 rounded-md border px-3.5 py-2 text-[13px] font-semibold capitalize", orderType === t ? "border-accent bg-accent-wash text-accent" : "border-border-strong text-text-secondary")}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <RadioRow value={amountMode} onChange={setAmountMode} options={[{ value: "shares", label: "Shares" }, { value: "dollars", label: "Dollar amount" }]} />

              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-text-secondary">{amountMode === "shares" ? "Shares" : "Dollars"}</span>
                <Stepper value={qty} onChange={setQty} step={amountMode === "shares" ? 1 : 50} prefix={amountMode === "dollars" ? "$" : undefined} />
              </div>

              {orderType === "limit" && (
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-text-secondary">Limit price</span>
                  <Stepper value={limitPrice} onChange={setLimitPrice} step={0.5} prefix="$" />
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-text-secondary">Time in force</span>
                <Segmented value={tif} onChange={setTif} options={[{ value: "day", label: "Day" }, { value: "gtc", label: "GTC" }]} />
              </div>

              <div className="flex flex-col gap-1 rounded-lg border border-border bg-surface-1 px-4 py-3">
                <Row label="Estimated cost" value={ctx ? `$${estCost.toLocaleString(undefined, { maximumFractionDigits: 2 })}` : "…"} />
                <Row label="Buying power after" value={ctx ? `$${buyingPowerAfter.toLocaleString(undefined, { maximumFractionDigits: 2 })}` : "…"} />
                <Row label="Position after" value={ctx ? `${positionAfterQty.toFixed(0)} sh · avg $${positionAfterAvg.toFixed(2)}` : "…"} />
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-text-secondary">
                  Why this trade? <span className="font-medium text-text-tertiary">(optional, but you&rsquo;ll thank yourself)</span>
                </span>
                <textarea
                  className="w-full rounded-md border border-border-strong bg-surface-2 px-3 py-2.5 text-sm text-text-primary placeholder:text-text-tertiary focus:border-accent focus:outline-none focus:ring-3 focus:ring-accent-wash"
                  rows={3}
                  placeholder="e.g. Services beat, margin guide ahead of plan…"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>
            </div>

            <div className="flex-none border-t border-border px-5 py-5">
              <button
                onClick={() => setStep("confirm")}
                className={cx("w-full rounded-md py-3 text-[14.5px] font-bold", side === "buy" ? "bg-gain text-[#06231A] hover:brightness-110" : "bg-loss text-[#2A0B08] hover:brightness-110")}
              >
                Review {side} order
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-none items-center justify-between border-b border-border px-5 py-5">
              <h3 className="text-[17px] font-semibold capitalize">Confirm {side} order</h3>
              <button className="rounded-md p-2 text-text-secondary hover:bg-surface-3 hover:text-text-primary" onClick={closeDrawer}>
                <IconX className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 py-5">
              <div className="flex flex-col gap-2.5 rounded-lg border border-border bg-surface-1 px-4 py-3">
                <Row label="Order" value={`${side === "buy" ? "Buy" : "Sell"} ${qty} ${symbol} · ${orderType === "market" ? "Market" : "Limit"} · ${tif === "day" ? "Day" : "GTC"}`} />
                <Row label="Estimated cost" value={`$${estCost.toLocaleString(undefined, { maximumFractionDigits: 2 })}`} />
                <Row label="Buying power after" value={`$${buyingPowerAfter.toLocaleString(undefined, { maximumFractionDigits: 2 })}`} />
              </div>
              {note && (
                <div className="rounded-lg border border-accent-wash-strong bg-accent-wash px-4 py-3">
                  <p className="text-[13px] text-text-secondary">&ldquo;{note}&rdquo;</p>
                </div>
              )}
              <p className="flex items-start gap-1.5 text-[13px] text-text-tertiary">
                <IconInfo className="mt-0.5 h-3.5 w-3.5 flex-none" />
                This is a simulated order placed with paper money. No real funds will move.
              </p>
              {submitError && (
                <div className="flex items-start gap-2 rounded-md border border-loss-wash bg-loss-wash px-3 py-2.5 text-[13px] text-loss">
                  <IconAlert className="mt-0.5 h-4 w-4 flex-none" />
                  <span>{submitError}</span>
                </div>
              )}
            </div>
            <div className="flex flex-none gap-2 border-t border-border px-5 py-5">
              <button className="flex-1 rounded-md border border-border-strong bg-surface-3 py-2.5 text-[13.5px] font-semibold hover:bg-surface-4" onClick={() => setStep("build")} disabled={isPending}>
                Back
              </button>
              <button
                className={cx("flex-[2] rounded-md py-2.5 text-[13.5px] font-bold disabled:opacity-60", side === "buy" ? "bg-gain text-[#06231A] hover:brightness-110" : "bg-loss text-[#2A0B08] hover:brightness-110")}
                onClick={placeOrder}
                disabled={isPending}
              >
                {isPending ? "Placing…" : "Place paper order"}
              </button>
            </div>
          </>
        )}
      </div>

      {toastNode}
    </OrderDrawerContext.Provider>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-1">
      <span className="text-[13px] text-text-secondary">{label}</span>
      <span className="font-mono text-[13px] font-semibold tabular">{value}</span>
    </div>
  );
}
