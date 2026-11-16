import "server-only";
import { dataGet } from "./client";
import type { RawBar, RawSnapshot } from "./types";

export type Snapshot = { symbol: string; last: number; changeAbs: number; changePct: number };

export async function getSnapshots(symbols: string[]): Promise<Snapshot[]> {
  if (symbols.length === 0) return [];
  const raw = await dataGet<{ [symbol: string]: RawSnapshot }>(`/v2/stocks/snapshots?symbols=${symbols.join(",")}&feed=iex`);
  return symbols
    .map((symbol) => {
      const s = raw[symbol];
      if (!s) return null;
      const last = s.latestTrade?.p ?? s.dailyBar?.c ?? 0;
      const prevClose = s.prevDailyBar?.c ?? last;
      const changeAbs = last - prevClose;
      const changePct = prevClose ? (changeAbs / prevClose) * 100 : 0;
      return { symbol, last, changeAbs, changePct };
    })
    .filter((s): s is Snapshot => s !== null);
}

export type Candle = { t: string; o: number; h: number; l: number; c: number; v: number };

const TIMEFRAME_FOR_RANGE: Record<string, { timeframe: string; days: number }> = {
  "1D": { timeframe: "5Min", days: 1 },
  "1W": { timeframe: "30Min", days: 7 },
  "1M": { timeframe: "1Day", days: 30 },
  "3M": { timeframe: "1Day", days: 90 },
  "1Y": { timeframe: "1Day", days: 365 },
  "5Y": { timeframe: "1Week", days: 365 * 5 },
};

export async function getBars(symbol: string, range: keyof typeof TIMEFRAME_FOR_RANGE = "1M"): Promise<Candle[]> {
  const { timeframe, days } = TIMEFRAME_FOR_RANGE[range];
  const start = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
  const res = await dataGet<{ bars: RawBar[] }>(`/v2/stocks/${symbol}/bars?timeframe=${timeframe}&start=${start}&limit=500&feed=iex&adjustment=raw`);
  return (res.bars ?? []).map((b) => ({ t: b.t, o: b.o, h: b.h, l: b.l, c: b.c, v: b.v }));
}
