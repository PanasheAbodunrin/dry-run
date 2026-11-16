"use client";

import Link from "next/link";
import { Button } from "@/components/ui";
import { useOrderDrawer } from "@/lib/order-drawer";

export function BuyPromptButtons() {
  const { open } = useOrderDrawer();
  return (
    <div className="flex gap-2">
      <Link href="/watchlist">
        <Button variant="primary">Build a watchlist</Button>
      </Link>
      <Button variant="secondary" onClick={() => open("buy")}>
        Place a trade
      </Button>
    </div>
  );
}
