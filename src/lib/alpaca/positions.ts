import "server-only";
import { tradingGet, tradingDelete } from "./client";
import type { RawPosition } from "./types";
import type { Position } from "@/lib/data";

export async function getPositions(): Promise<Position[]> {
  const raw = await tradingGet<RawPosition[]>("/v2/positions");
  const marketValues = raw.map((p) => Number(p.market_value));
  const total = marketValues.reduce((s, v) => s + v, 0) || 1;

  return raw.map((p, i) => {
    const qty = Number(p.qty);
    const avgCost = Number(p.avg_entry_price);
    const last = Number(p.current_price);
    const marketValue = marketValues[i];
    const pnlAbs = Number(p.unrealized_pl);
    const pnlPct = Number(p.unrealized_plpc) * 100;
    return {
      symbol: p.symbol,
      qty,
      avgCost,
      last,
      marketValue,
      pnlAbs,
      pnlPct,
      weightPct: Math.round((marketValue / total) * 100),
    };
  });
}

export async function closeAllPositions() {
  await tradingDelete<void>("/v2/positions?cancel_orders=true");
}
