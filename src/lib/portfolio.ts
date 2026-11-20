import "server-only";
import { isAlpacaConfigured } from "@/lib/alpaca/config";
import { getAccount, getClock, getPortfolioHistory, getDailyPortfolioHistory, type PortfolioPeriod } from "@/lib/alpaca/account";
import { getPositions as getAlpacaPositions } from "@/lib/alpaca/positions";
import { getOpenOrders, getOrderHistory, getAllFilledFills, type FilledFill } from "@/lib/alpaca/orders";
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

/* ------------------------------- Topbar -------------------------------- */
// A separate, cheaper query for the topbar shown on every page — just
// equity and market clock, skipping the full portfolio-history fetch that
// getAccountSummary does for the Dashboard's own stats.

export type TopbarSummary = {
  equity: number;
  isOpen: boolean;
  marketStatusLabel: string;
};

function formatMarketStatusLabel(clock: { isOpen: boolean; nextOpen: string; nextClose: string }): string {
  const target = new Date(clock.isOpen ? clock.nextClose : clock.nextOpen);
  const diffMs = Math.max(0, target.getTime() - Date.now());
  const hours = Math.floor(diffMs / 3_600_000);
  const minutes = Math.floor((diffMs % 3_600_000) / 60_000);
  const timeLabel = target.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" });
  const verb = clock.isOpen ? "closes" : "opens";
  return `${verb} ${timeLabel} UK · ${hours}h ${minutes}m`;
}

export async function getTopbarSummary(): Promise<TopbarSummary> {
  if (!usingLiveAlpaca) {
    return { equity: mockAccount.equity, isOpen: true, marketStatusLabel: "closes 21:00 UK · 2h 14m" };
  }
  try {
    const [acc, clock] = await Promise.all([getAccount(), getClock()]);
    return { equity: acc.equity, isOpen: clock.isOpen, marketStatusLabel: formatMarketStatusLabel(clock) };
  } catch {
    return { equity: mockAccount.equity, isOpen: true, marketStatusLabel: "closes 21:00 UK · 2h 14m" };
  }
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

/* --------------------------- Closed-trade stats ---------------------------- */
// Win rate / avg win / avg loss, computed by FIFO-matching every filled order
// against the opposite-direction lots that came before it (long or short).
// Each fill that closes some quantity of an existing lot becomes one closed
// trade, with P&L summed across however many lots it closed against.

export type ClosedTradeStats = {
  winRatePct: number;
  tradesWon: number;
  tradesTotal: number;
  avgWin: number;
  avgLoss: number;
};

const QTY_EPSILON = 1e-6;

export type ClosedTrade = { orderId: string; pnl: number };

// Shared FIFO core: walks each symbol's fills oldest-first, matching each
// fill against the opposite-direction lots queued before it. A fill becomes
// one closed trade (keyed by its order id) when it closes any quantity of an
// existing lot — the leftover, if any, opens a new lot.
export function matchFifoClosedTrades(fills: FilledFill[]): ClosedTrade[] {
  const bySymbol = new Map<string, FilledFill[]>();
  for (const f of fills) {
    if (!bySymbol.has(f.symbol)) bySymbol.set(f.symbol, []);
    bySymbol.get(f.symbol)!.push(f);
  }

  const closedTrades: ClosedTrade[] = [];

  for (const symbolFills of bySymbol.values()) {
    const lots: { qty: number; price: number; direction: "long" | "short" }[] = [];

    for (const fill of symbolFills) {
      const openDirection = fill.side === "buy" ? "long" : "short";
      const closeDirection = openDirection === "long" ? "short" : "long";
      let remaining = fill.qty;
      let closingPnl = 0;

      while (remaining > QTY_EPSILON && lots[0]?.direction === closeDirection) {
        const lot = lots[0];
        const matchQty = Math.min(remaining, lot.qty);
        closingPnl += closeDirection === "long" ? (fill.price - lot.price) * matchQty : (lot.price - fill.price) * matchQty;
        lot.qty -= matchQty;
        remaining -= matchQty;
        if (lot.qty <= QTY_EPSILON) lots.shift();
      }

      if (remaining < fill.qty - QTY_EPSILON) closedTrades.push({ orderId: fill.orderId, pnl: closingPnl });
      if (remaining > QTY_EPSILON) lots.push({ qty: remaining, price: fill.price, direction: openDirection });
    }
  }

  return closedTrades;
}

export function computeClosedTradeStats(fills: FilledFill[]): ClosedTradeStats | null {
  const closedTradePnls = matchFifoClosedTrades(fills).map((t) => t.pnl);
  if (closedTradePnls.length === 0) return null;

  const wins = closedTradePnls.filter((p) => p > QTY_EPSILON);
  const losses = closedTradePnls.filter((p) => p < -QTY_EPSILON);
  const mean = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0);

  return {
    winRatePct: (wins.length / closedTradePnls.length) * 100,
    tradesWon: wins.length,
    tradesTotal: closedTradePnls.length,
    avgWin: mean(wins),
    avgLoss: mean(losses),
  };
}

export async function getClosedTradeStats(): Promise<ClosedTradeStats | null> {
  if (!usingLiveAlpaca) return null;
  try {
    const fills = await getAllFilledFills();
    return computeClosedTradeStats(fills);
  } catch {
    return null;
  }
}

export type JournalOrderOverlay = {
  // Every order's real fill price, keyed by order id — journal entries log
  // the limit price (if any) at order time, which is null for market
  // orders, so this backfills the real price once Alpaca reports the fill.
  priceByOrderId: Map<string, number>;
  // The realised P&L an order closed, keyed by order id — set once that
  // order's position is closed out, so the journal can show its real
  // result instead of the $0 recorded when the entry was first logged.
  pnlByOrderId: Map<string, number>;
};

export async function getJournalOrderOverlay(): Promise<JournalOrderOverlay | null> {
  if (!usingLiveAlpaca) return null;
  try {
    const fills = await getAllFilledFills();
    const trades = matchFifoClosedTrades(fills);
    return {
      priceByOrderId: new Map(fills.map((f) => [f.orderId, f.price])),
      pnlByOrderId: new Map(trades.map((t) => [t.orderId, t.pnl])),
    };
  } catch {
    return null;
  }
}

/* ------------------------- Performance (computed) -------------------------- */
// Stats derivable from the equity curve itself.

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
