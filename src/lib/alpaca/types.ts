// Minimal types for the subset of Alpaca's API responses this app uses.
// Fields are snake_case because that's what the API returns.

export type RawAccount = {
  equity: string;
  last_equity: string;
  cash: string;
  buying_power: string;
  portfolio_value: string;
};

export type RawClock = {
  timestamp: string;
  is_open: boolean;
  next_open: string;
  next_close: string;
};

export type RawPosition = {
  symbol: string;
  qty: string;
  avg_entry_price: string;
  current_price: string;
  market_value: string;
  unrealized_pl: string;
  unrealized_plpc: string;
  asset_id: string;
};

export type RawOrder = {
  id: string;
  symbol: string;
  side: "buy" | "sell";
  type: "market" | "limit" | "stop" | "stop_limit";
  time_in_force: "day" | "gtc" | "opg" | "cls" | "ioc" | "fok";
  qty: string | null;
  notional: string | null;
  filled_qty: string;
  limit_price: string | null;
  filled_avg_price: string | null;
  status: string;
  submitted_at: string;
  filled_at: string | null;
  failed_at: string | null;
  canceled_at: string | null;
};

export type RawPortfolioHistory = {
  timestamp: number[];
  equity: (number | null)[];
  profit_loss: (number | null)[];
  profit_loss_pct: (number | null)[];
  base_value: number;
  timeframe: string;
};

export type RawBar = {
  t: string;
  o: number;
  h: number;
  l: number;
  c: number;
  v: number;
};

export type RawSnapshot = {
  latestTrade?: { p: number; t: string };
  dailyBar?: { o: number; h: number; l: number; c: number; v: number };
  prevDailyBar?: { c: number };
};

export type RawWatchlist = {
  id: string;
  name: string;
  assets?: { symbol: string; name: string }[];
};
