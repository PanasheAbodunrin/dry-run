import "server-only";
import { isAlpacaConfigured } from "@/lib/alpaca/config";
import { getAccount, getClock, getPortfolioHistory, getDailyPortfolioHistory, type PortfolioPeriod } from "@/lib/alpaca/account";
import { getPositions as getAlpacaPositions } from "@/lib/alpaca/positions";
import { getOpenOrders, getOrderHistory } from "@/lib/alpaca/orders";
import { getSnapshots, getBars, type Candle } from "@/lib/alpaca/market-data";
import { getOrCreateWatchlist } from "@/lib/alpaca/watchlist";
import {
  account as mockAccount,
  watchlist as mockWatchlist,
  positions as mockPositions,
  openOrders as mockOpenOrders,
  orderHistory as mockOrderHistory,
  type Position,
  type Order,
  type Ticker,
} from "@/lib/data";

export const usingLiveAlpaca = isAlpacaConfigured();

/* ------------------------------ Account ------------------------------ */

export type AccountSummary = {
  equity: number;
  cash: number;
  buyingPower: number;
  todayPnlAbs: number;
  todayPnlPct: number;
  allTimePnlAbs: number;
  allTimePnlPct: number;
  isOpen: boolean;
};

export async function getAccountSummary(): Promise<AccountSummary> {
  if (!usingLiveAlpaca) {
    const a = mockAccount;
    return { equity: a.equity, cash: a.cash, buyingPower: a.buyingPower, todayPnlAbs: a.todayPnlAbs, todayPnlPct: a.todayPnlPct, allTimePnlAbs: a.allTimePnlAbs, allTimePnlPct: a.allTimePnlPct, isOpen: true };
  }
  const [acc, clock, history] = await Promise.all([getAccount(), getClock(), getPortfolioHistory("All")]);
  const todayPnlAbs = acc.equity - acc.lastEquity;
  const todayPnlPct = acc.lastEquity ? (todayPnlAbs / acc.lastEquity) * 100 : 0;
  const baseline = history.points[0]?.equity ?? acc.equity;
  const allTimePnlAbs = acc.equity - baseline;
  const allTimePnlPct = baseline ? (allTimePnlAbs / baseline) * 100 : 0;
  return { equity: acc.equity, cash: acc.cash, buyingPower: acc.buyingPower, todayPnlAbs, todayPnlPct, allTimePnlAbs, allTimePnlPct, isOpen: clock.isOpen };
}

/* ----------------------------- Positions ------------------------------ */

export async function getPositionsData(): Promise<Position[]> {
  if (!usingLiveAlpaca) return mockPositions;
  return getAlpacaPositions();
}

/* ------------------------------- Orders -------------------------------- */

export async function getOpenOrdersData(): Promise<Order[]> {
  if (!usingLiveAlpaca) return mockOpenOrders;
  return getOpenOrders();
}

export async function getOrderHistoryData(): Promise<Order[]> {
  if (!usingLiveAlpaca) return mockOrderHistory;
  return getOrderHistory();
}

/* ------------------------------ Watchlist ------------------------------- */

export async function getWatchlistData(): Promise<{ watchlistId: string | null; tickers: Ticker[] }> {
  if (!usingLiveAlpaca) return { watchlistId: null, tickers: mockWatchlist };

  const wl = await getOrCreateWatchlist();
  const symbols = (wl.assets ?? []).map((a) => a.symbol);
  const snapshots = await getSnapshots(symbols);
  const bySymbol = new Map(snapshots.map((s) => [s.symbol, s]));

  const tickers: Ticker[] = (wl.assets ?? []).map((a) => {
    const s = bySymbol.get(a.symbol);
    return {
      symbol: a.symbol,
      name: a.name,
      last: s?.last ?? 0,
      changeAbs: s?.changeAbs ?? 0,
      changePct: s?.changePct ?? 0,
      sparkSeed: hashSeed(a.symbol),
    };
  });

  return { watchlistId: wl.id, tickers };
}

function hashSeed(symbol: string) {
  let h = 0;
  for (let i = 0; i < symbol.length; i++) h = (h * 31 + symbol.charCodeAt(i)) >>> 0;
  return h % 1000;
}

/* ----------------------------- Ticker detail ------------------------------ */

export async function getTickerQuote(symbol: string): Promise<Ticker | null> {
  if (!usingLiveAlpaca) return null;
  const [snap] = await getSnapshots([symbol]);
  if (!snap) return null;
  return { symbol, name: symbol, last: snap.last, changeAbs: snap.changeAbs, changePct: snap.changePct, sparkSeed: hashSeed(symbol) };
}

const CANDLE_RANGES = ["1D", "1W", "1M", "3M", "1Y", "5Y"] as const;

export async function getCandleChartData(symbol: string): Promise<Partial<Record<(typeof CANDLE_RANGES)[number], Candle[]>> | null> {
  if (!usingLiveAlpaca) return null;
  try {
    const entries = await Promise.all(CANDLE_RANGES.map(async (r) => [r, await getBars(symbol, r)] as const));
    return Object.fromEntries(entries);
  } catch {
    return null;
  }
}

/* ------------------------------ Equity chart ------------------------------- */

const EQUITY_RANGES: PortfolioPeriod[] = ["1W", "1M", "3M", "1Y", "All"];

export type EquitySeriesMap = Partial<Record<PortfolioPeriod, { portfolio: number[]; spy: number[] }>>;

export async function getEquityChartData(): Promise<EquitySeriesMap | null> {
  if (!usingLiveAlpaca) return null;
  try {
    const entries = await Promise.all(
      EQUITY_RANGES.map(async (range) => {
        const [history, spyBars] = await Promise.all([getPortfolioHistory(range), getBars("SPY", range === "1Y" ? "1Y" : range === "All" ? "5Y" : range)]);
        const portfolio = rebase(history.points.map((p) => p.equity));
        const spy = rebase(spyBars.map((b) => b.c));
        return [range, { portfolio, spy }] as const;
      })
    );
    return Object.fromEntries(entries);
  } catch {
    return null;
  }
}

function rebase(values: number[]): number[] {
  if (values.length === 0) return [100];
  const base = values[0] || 1;
  return values.map((v) => (v / base) * 100);
}

/* ------------------------- Performance (computed) -------------------------- */
// Only the stats derivable from the equity curve itself. Win rate / avg
// win / avg loss need per-trade realised P&L, which requires a database of
// matched buy/sell lots (journal entries) that this app doesn't persist yet
// — see the README. Those stay on mock data until that's built.

export type ComputedPerformanceStats = {
  totalReturnPct: number;
  annualisedReturnPct: number;
  volatilityPct: number;
  maxDrawdownPct: number;
  sharpe: number;
  drawdownSeries: number[];
};

const RISK_FREE_RATE = 0.043;

export async function getComputedPerformanceStats(): Promise<ComputedPerformanceStats | null> {
  if (!usingLiveAlpaca) return null;
  try {
    const points = await getDailyPortfolioHistory();
    if (points.length < 2) return null;
    const equities = points.map((p) => p.equity);

    const totalReturnPct = (equities[equities.length - 1] / equities[0] - 1) * 100;

    const daysElapsed = (points[points.length - 1].t - points[0].t) / 86400;
    const years = Math.max(daysElapsed / 365, 1 / 365);
    const annualisedReturnPct = (Math.pow(equities[equities.length - 1] / equities[0], 1 / years) - 1) * 100;

    const dailyReturns = equities.slice(1).map((v, i) => (v - equities[i]) / equities[i]);
    const mean = dailyReturns.reduce((s, r) => s + r, 0) / dailyReturns.length;
    const variance = dailyReturns.reduce((s, r) => s + (r - mean) ** 2, 0) / dailyReturns.length;
    const volatilityPct = Math.sqrt(variance) * Math.sqrt(252) * 100;

    let peak = equities[0];
    let maxDd = 0;
    const drawdownSeries: number[] = [];
    for (const v of equities) {
      peak = Math.max(peak, v);
      const dd = ((v - peak) / peak) * 100;
      drawdownSeries.push(dd);
      maxDd = Math.min(maxDd, dd);
    }

    const sharpe = volatilityPct ? (annualisedReturnPct / 100 - RISK_FREE_RATE) / (volatilityPct / 100) : 0;

    return { totalReturnPct, annualisedReturnPct, volatilityPct, maxDrawdownPct: maxDd, sharpe, drawdownSeries };
  } catch {
    return null;
  }
}
