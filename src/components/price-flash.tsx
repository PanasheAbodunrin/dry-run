"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "./ui";

const STORAGE_KEY = "dryrun-price-flash";
const POLL_MS = 4000;
const FLASH_MS = 700;

export function readPriceFlashEnabled(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

export function writePriceFlashEnabled(enabled: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? "on" : "off");
  } catch {}
}

// Polls /api/quote while the "Price flash on tick" setting is on, flashing
// green/red for a moment whenever the price actually moves. Reads the
// setting once per mount — toggling it in Settings takes effect on the
// next page visit, not live across tabs.
export function FlashingPrice({ symbol, initial, className }: { symbol: string; initial: number; className?: string }) {
  const [price, setPrice] = useState(initial);
  const [flash, setFlash] = useState<"up" | "down" | null>(null);
  const prevRef = useRef(initial);

  useEffect(() => {
    if (!readPriceFlashEnabled()) return;
    let cancelled = false;
    let flashTimeout: ReturnType<typeof setTimeout> | undefined;

    const id = setInterval(async () => {
      try {
        const res = await fetch(`/api/quote?symbol=${encodeURIComponent(symbol)}`);
        const data = await res.json();
        if (cancelled || typeof data.last !== "number") return;
        if (data.last !== prevRef.current) {
          setFlash(data.last > prevRef.current ? "up" : "down");
          prevRef.current = data.last;
          setPrice(data.last);
          clearTimeout(flashTimeout);
          flashTimeout = setTimeout(() => setFlash(null), FLASH_MS);
        }
      } catch {
        // A missed poll just tries again next tick.
      }
    }, POLL_MS);

    return () => {
      cancelled = true;
      clearInterval(id);
      clearTimeout(flashTimeout);
    };
  }, [symbol]);

  return <span className={cx("transition-colors duration-500", flash === "up" && "text-gain", flash === "down" && "text-loss", className)}>${price.toFixed(2)}</span>;
}
