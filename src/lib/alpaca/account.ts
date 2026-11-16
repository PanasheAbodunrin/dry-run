import "server-only";
import { tradingGet } from "./client";
import type { RawAccount, RawClock, RawPortfolioHistory } from "./types";

export async function getAccount() {
  const raw = await tradingGet<RawAccount>("/v2/account");
  return {
    equity: Number(raw.equity),
    lastEquity: Number(raw.last_equity),
    cash: Number(raw.cash),
    buyingPower: Number(raw.buying_power),
    portfolioValue: Number(raw.portfolio_value),
  };
}

export async function getClock() {
  const raw = await tradingGet<RawClock>("/v2/clock");
  return { isOpen: raw.is_open, nextOpen: raw.next_open, nextClose: raw.next_close };
}

export type PortfolioPeriod = "1W" | "1M" | "3M" | "1Y" | "All";

const PERIOD_PARAM: Record<PortfolioPeriod, string> = {
  "1W": "1W",
  "1M": "1M",
  "3M": "3M",
  "1Y": "1A",
  All: "all",
};
const TIMEFRAME_PARAM: Record<PortfolioPeriod, string> = {
  "1W": "15Min",
  "1M": "1D",
  "3M": "1D",
  "1Y": "1D",
  All: "1W",
};

export async function getPortfolioHistory(period: PortfolioPeriod = "1M") {
  const raw = await tradingGet<RawPortfolioHistory>(
    `/v2/account/portfolio/history?period=${PERIOD_PARAM[period]}&timeframe=${TIMEFRAME_PARAM[period]}&extended_hours=false`
  );
  const points = raw.timestamp
    .map((t, i) => ({ t, equity: raw.equity[i] }))
    .filter((p): p is { t: number; equity: number } => p.equity !== null && p.equity > 0);
  return { baseValue: raw.base_value, points };
}

// Daily-resolution history over the account's full lifetime — used for
// performance stats (volatility, drawdown, annualised return), which need
// day-over-day returns rather than the coarser samples the chart uses.
export async function getDailyPortfolioHistory() {
  const raw = await tradingGet<RawPortfolioHistory>(`/v2/account/portfolio/history?period=all&timeframe=1D&extended_hours=false`);
  return raw.timestamp
    .map((t, i) => ({ t, equity: raw.equity[i] }))
    .filter((p): p is { t: number; equity: number } => p.equity !== null && p.equity > 0);
}
