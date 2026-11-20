import { describe, it, expect } from "vitest";
import { computeClosedTradeStats, matchFifoClosedTrades } from "./portfolio";
import type { FilledFill } from "./alpaca/orders";

function fill(partial: Partial<FilledFill> & Pick<FilledFill, "orderId" | "symbol" | "side" | "qty" | "price">): FilledFill {
  return { filledAt: 0, ...partial };
}

describe("matchFifoClosedTrades", () => {
  it("closes a simple long position: buy 10 @ 100, sell 4 @ 110 -> +40 on the sell", () => {
    const fills = [
      fill({ orderId: "buy1", symbol: "MSFT", side: "buy", qty: 10, price: 100, filledAt: 1 }),
      fill({ orderId: "sell1", symbol: "MSFT", side: "sell", qty: 4, price: 110, filledAt: 2 }),
    ];
    expect(matchFifoClosedTrades(fills)).toEqual([{ orderId: "sell1", pnl: 40 }]);
  });

  it("matches FIFO across multiple lots: buy 5@100, buy 5@120, sell 8@110 -> net +20", () => {
    // Closes the 5@100 lot first (+10*5=50), then 3 of the 5@120 lot (-10*3=-30).
    const fills = [
      fill({ orderId: "buyA", symbol: "NVDA", side: "buy", qty: 5, price: 100, filledAt: 1 }),
      fill({ orderId: "buyB", symbol: "NVDA", side: "buy", qty: 5, price: 120, filledAt: 2 }),
      fill({ orderId: "sellA", symbol: "NVDA", side: "sell", qty: 8, price: 110, filledAt: 3 }),
    ];
    expect(matchFifoClosedTrades(fills)).toEqual([{ orderId: "sellA", pnl: 20 }]);
  });

  it("treats a sell with no prior lot as opening a short, not a closed trade", () => {
    const fills = [fill({ orderId: "sellOnly", symbol: "AMZN", side: "sell", qty: 2, price: 200, filledAt: 1 })];
    expect(matchFifoClosedTrades(fills)).toEqual([]);
  });

  it("treats a still-open buy as no closed trade", () => {
    const fills = [fill({ orderId: "buyOpen", symbol: "MSFT", side: "buy", qty: 1, price: 421.9, filledAt: 1 })];
    expect(matchFifoClosedTrades(fills)).toEqual([]);
  });

  it("closes a short position: sell 10 @ 100 (open short), buy 10 @ 90 (close) -> +100", () => {
    const fills = [
      fill({ orderId: "shortOpen", symbol: "TSLA", side: "sell", qty: 10, price: 100, filledAt: 1 }),
      fill({ orderId: "shortClose", symbol: "TSLA", side: "buy", qty: 10, price: 90, filledAt: 2 }),
    ];
    expect(matchFifoClosedTrades(fills)).toEqual([{ orderId: "shortClose", pnl: 100 }]);
  });

  it("keeps separate symbols' lots independent", () => {
    const fills = [
      fill({ orderId: "buyMsft", symbol: "MSFT", side: "buy", qty: 1, price: 100, filledAt: 1 }),
      fill({ orderId: "sellNvda", symbol: "NVDA", side: "sell", qty: 1, price: 50, filledAt: 2 }),
    ];
    expect(matchFifoClosedTrades(fills)).toEqual([]);
  });
});

describe("computeClosedTradeStats", () => {
  it("returns null when there are no closed trades", () => {
    const fills = [fill({ orderId: "buyOpen", symbol: "MSFT", side: "buy", qty: 1, price: 100, filledAt: 1 })];
    expect(computeClosedTradeStats(fills)).toBeNull();
  });

  it("aggregates win rate and avg win/loss across closed trades", () => {
    const fills: FilledFill[] = [
      fill({ orderId: "buy1", symbol: "AAPL", side: "buy", qty: 10, price: 100, filledAt: 1 }),
      fill({ orderId: "sell1", symbol: "AAPL", side: "sell", qty: 10, price: 110, filledAt: 2 }), // +100 win
      fill({ orderId: "buy2", symbol: "AAPL", side: "buy", qty: 10, price: 100, filledAt: 3 }),
      fill({ orderId: "sell2", symbol: "AAPL", side: "sell", qty: 10, price: 90, filledAt: 4 }), // -100 loss
      fill({ orderId: "buy3", symbol: "AAPL", side: "buy", qty: 10, price: 100, filledAt: 5 }),
      fill({ orderId: "sell3", symbol: "AAPL", side: "sell", qty: 10, price: 120, filledAt: 6 }), // +200 win
    ];
    const stats = computeClosedTradeStats(fills);
    expect(stats).toEqual({
      winRatePct: (2 / 3) * 100,
      tradesWon: 2,
      tradesTotal: 3,
      avgWin: 150, // (100 + 200) / 2
      avgLoss: -100,
    });
  });
});
