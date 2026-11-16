import "server-only";
import { tradingGet, tradingPost, tradingDelete } from "./client";
import type { RawOrder } from "./types";
import type { Order, OrderStatus } from "@/lib/data";

function mapStatus(raw: string): OrderStatus {
  switch (raw) {
    case "filled":
      return "filled";
    case "partially_filled":
      return "partial";
    case "rejected":
      return "rejected";
    case "canceled":
    case "expired":
    case "done_for_day":
    case "stopped":
    case "suspended":
      return "cancelled";
    default:
      return "open";
  }
}

function mapOrder(raw: RawOrder): Order {
  return {
    id: raw.id,
    symbol: raw.symbol,
    side: raw.side,
    type: raw.type === "limit" ? "limit" : "market",
    tif: raw.time_in_force === "gtc" ? "gtc" : "day",
    qty: Number(raw.qty ?? raw.filled_qty ?? 0),
    filledQty: Number(raw.filled_qty) || undefined,
    limitPrice: raw.limit_price ? Number(raw.limit_price) : undefined,
    avgFill: raw.filled_avg_price ? Number(raw.filled_avg_price) : undefined,
    status: mapStatus(raw.status),
    placedAt: new Date(raw.submitted_at).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
  };
}

export async function getOpenOrders(): Promise<Order[]> {
  const raw = await tradingGet<RawOrder[]>("/v2/orders?status=open&limit=50&direction=desc");
  return raw.map(mapOrder);
}

export async function getOrderHistory(): Promise<Order[]> {
  const raw = await tradingGet<RawOrder[]>("/v2/orders?status=closed&limit=50&direction=desc");
  return raw.map(mapOrder);
}

export type PlaceOrderInput = {
  symbol: string;
  side: "buy" | "sell";
  type: "market" | "limit";
  qty?: number;
  notional?: number;
  limitPrice?: number;
  tif: "day" | "gtc";
};

export async function placeOrder(input: PlaceOrderInput) {
  const raw = await tradingPost<RawOrder>("/v2/orders", {
    symbol: input.symbol,
    side: input.side,
    type: input.type,
    time_in_force: input.tif,
    ...(input.qty ? { qty: input.qty } : { notional: input.notional }),
    ...(input.type === "limit" ? { limit_price: input.limitPrice } : {}),
  });
  return mapOrder(raw);
}

export async function cancelOrder(id: string) {
  await tradingDelete<void>(`/v2/orders/${id}`);
}
