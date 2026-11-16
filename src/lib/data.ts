// Mock data for the paper account. In a real build this would come from
// the Alpaca paper API + a database for orders/journal; shapes here are
// written so swapping in real fetchers later is a drop-in.

export type Ticker = {
  symbol: string;
  name: string;
  last: number;
  changeAbs: number;
  changePct: number;
  sparkSeed: number;
};

export const account = {
  equity: 128430.52,
  cash: 14208.1,
  buyingPower: 28416.2,
  todayPnlAbs: 612.18,
  todayPnlPct: 0.48,
  allTimePnlAbs: 28430.52,
  allTimePnlPct: 28.4,
};

export const watchlist: Ticker[] = [
  { symbol: "AAPL", name: "Apple Inc.", last: 234.81, changeAbs: 1.86, changePct: 0.8, sparkSeed: 4 },
  { symbol: "NVDA", name: "NVIDIA Corp.", last: 187.22, changeAbs: 5.27, changePct: 2.9, sparkSeed: 21 },
  { symbol: "TSLA", name: "Tesla Inc.", last: 248.05, changeAbs: -4.03, changePct: -1.6, sparkSeed: 7 },
  { symbol: "MSFT", name: "Microsoft Corp.", last: 421.9, changeAbs: 0.84, changePct: 0.2, sparkSeed: 31 },
  { symbol: "SPY", name: "SPDR S&P 500 ETF", last: 589.14, changeAbs: 1.77, changePct: 0.3, sparkSeed: 13 },
  { symbol: "AMZN", name: "Amazon.com Inc.", last: 198.4, changeAbs: -0.79, changePct: -0.4, sparkSeed: 18 },
];

export const WATCHLIST_MAX = 30;

export type Position = {
  symbol: string;
  qty: number;
  avgCost: number;
  last: number;
  marketValue: number;
  pnlAbs: number;
  pnlPct: number;
  weightPct: number;
};

export const positions: Position[] = [
  { symbol: "AAPL", qty: 166, avgCost: 218.4, last: 234.81, marketValue: 38978.46, pnlAbs: 2724.06, pnlPct: 7.5, weightPct: 34 },
  { symbol: "NVDA", qty: 135, avgCost: 161.9, last: 187.22, marketValue: 25274.7, pnlAbs: 3418.2, pnlPct: 15.6, weightPct: 22 },
  { symbol: "MSFT", qty: 49, avgCost: 402.1, last: 421.9, marketValue: 20673.1, pnlAbs: 970.2, pnlPct: 4.9, weightPct: 18 },
  { symbol: "TSLA", qty: 40, avgCost: 261.0, last: 248.05, marketValue: 9922.0, pnlAbs: -518.0, pnlPct: -5.0, weightPct: 9 },
  { symbol: "SPY", qty: 24, avgCost: 571.4, last: 589.14, marketValue: 14139.36, pnlAbs: 425.76, pnlPct: 3.1, weightPct: 12 },
  { symbol: "AMZN", qty: 26, avgCost: 205.5, last: 198.4, marketValue: 5158.4, pnlAbs: -184.6, pnlPct: -3.5, weightPct: 5 },
];

export type OrderStatus = "open" | "partial" | "filled" | "cancelled" | "rejected";

export type Order = {
  id: string;
  symbol: string;
  side: "buy" | "sell";
  type: "market" | "limit";
  tif: "day" | "gtc";
  qty: number;
  filledQty?: number;
  limitPrice?: number;
  avgFill?: number;
  status: OrderStatus;
  reason?: string;
  placedAt: string;
};

export const openOrders: Order[] = [
  { id: "o1", symbol: "AAPL", side: "buy", type: "limit", tif: "day", qty: 10, limitPrice: 231.0, status: "open", placedAt: "09:41" },
  { id: "o2", symbol: "TSLA", side: "sell", type: "market", tif: "day", qty: 6, filledQty: 4, status: "partial", placedAt: "09:52" },
];

export const orderHistory: Order[] = [
  { id: "h1", symbol: "NVDA", side: "buy", type: "market", tif: "day", qty: 15, avgFill: 182.1, status: "filled", placedAt: "Nov 12" },
  { id: "h2", symbol: "MSFT", side: "buy", type: "limit", tif: "gtc", qty: 5, status: "cancelled", placedAt: "Nov 10" },
  {
    id: "h3",
    symbol: "AMZN",
    side: "sell",
    type: "limit",
    tif: "day",
    qty: 8,
    status: "rejected",
    reason: "Limit price $205.00 was below the day's low; order would never have filled.",
    placedAt: "Nov 9",
  },
  { id: "h4", symbol: "SPY", side: "buy", type: "market", tif: "day", qty: 20, avgFill: 584.22, status: "filled", placedAt: "Nov 3" },
];

export type JournalEntry = {
  id: string;
  symbol: string;
  side: "buy" | "sell" | "hedge";
  date: string;
  pnlAbs: number;
  thesis: string;
  review?: string;
  tags: string[];
  confidence: number; // 1-5
  qty?: number;
  price?: number;
};

export const journalEntries: JournalEntry[] = [
  {
    id: "j1",
    symbol: "AAPL",
    side: "buy",
    date: "Nov 12",
    pnlAbs: 340.0,
    thesis:
      "Services revenue beat and gross margin guide both came in ahead of plan. Expecting multiple expansion into the holiday quarter print; sizing small since it's already a large position.",
    review:
      "Thesis played out faster than expected — closed into strength rather than letting it run. Next time: scale out in tranches instead of selling the full position at once.",
    tags: ["earnings", "core"],
    confidence: 4,
    qty: 25,
    price: 221.6,
  },
  {
    id: "j2",
    symbol: "TSLA",
    side: "sell",
    date: "Nov 9",
    pnlAbs: -128.4,
    thesis: "Momentum entry off delivery-number optimism.",
    review: "Cut the position early — delivery thesis broke before the print even landed.",
    tags: ["momentum", "mistake"],
    confidence: 2,
  },
  {
    id: "j3",
    symbol: "SPY",
    side: "hedge",
    date: "Nov 3",
    pnlAbs: 0,
    thesis: "Opened a core hedge position, no immediate view either way.",
    tags: ["hedge"],
    confidence: 3,
  },
  {
    id: "j4",
    symbol: "NVDA",
    side: "buy",
    date: "Oct 28",
    pnlAbs: 890.1,
    thesis: "Riding the data-centre capex cycle.",
    tags: ["momentum"],
    confidence: 5,
  },
];

export const tagInsights = [
  { tag: "earnings", trades: 12, winRate: 67, avgReturn: 4.8 },
  { tag: "momentum", trades: 18, winRate: 61, avgReturn: 3.1 },
  { tag: "hedge", trades: 8, winRate: 50, avgReturn: 0.2 },
  { tag: "core", trades: 22, winRate: 64, avgReturn: 2.6 },
  { tag: "mistake", trades: 13, winRate: 31, avgReturn: -3.4 },
];

export const performanceStats = {
  totalReturnPct: 28.4,
  annualisedReturnPct: 24.1,
  volatilityPct: 16.8,
  sharpe: 1.42,
  maxDrawdownPct: -9.8,
  winRatePct: 58,
  tradesWon: 42,
  tradesTotal: 73,
  avgWin: 486.2,
  avgLoss: -241.7,
};

// % return by calendar month, two years. `null` = no data yet (future).
export const monthlyReturns: { year: number; months: (number | null)[] }[] = [
  { year: 2024, months: [3.1, 1.8, -0.9, 2.4, 1.1, -1.6, 4.2, -2.1, 1.5, 0.6, 3.8, 1.2] },
  { year: 2025, months: [2.0, -1.4, 0.8, -3.5, 2.9, 1.6, 0.4, -0.7, 2.2, 1.0, 0.9, null] },
];

export function findTicker(symbol: string): Ticker | undefined {
  return watchlist.find((t) => t.symbol.toUpperCase() === symbol.toUpperCase());
}

export function findPosition(symbol: string): Position | undefined {
  return positions.find((p) => p.symbol.toUpperCase() === symbol.toUpperCase());
}

export const tickerStats: Record<string, { marketCap: string; pe: string; range52w: string; avgVolume: string; divYield: string; beta: string }> = {
  AAPL: { marketCap: "$3.58T", pe: "31.4", range52w: "164.08 – 239.20", avgVolume: "58.2M", divYield: "0.44%", beta: "1.21" },
};

export const tickerNotes: Record<string, { date: string; summary: string; note: string }[]> = {
  AAPL: [
    { date: "Nov 12", summary: "bought 25 @ $221.60", note: "Services revenue beat, margin guide ahead of plan. Sizing small — already a large position." },
    { date: "Aug 2", summary: "trimmed 20 @ $228.40", note: "Took some profit into strength ahead of the print, kept a core position." },
  ],
};
