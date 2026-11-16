"use client";

import { Button } from "@/components/ui";
import { useOrderDrawer } from "@/lib/order-drawer";

export function TickerActions({ symbol, size = "lg" }: { symbol: string; size?: "md" | "lg" }) {
  const { open } = useOrderDrawer();
  return (
    <div className="flex items-center gap-2.5">
      <Button variant="sell-solid" size={size} onClick={() => open("sell", symbol)}>
        Sell
      </Button>
      <Button variant="buy-solid" size={size} onClick={() => open("buy", symbol)}>
        Buy
      </Button>
    </div>
  );
}
