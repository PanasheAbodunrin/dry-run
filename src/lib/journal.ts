import "server-only";

import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { journalEntries as mockJournalEntries, type JournalEntry } from "@/lib/data";
import { getJournalOrderOverlay } from "@/lib/portfolio";

export const usingLiveSupabase = isSupabaseConfigured();

type JournalRow = {
  id: string;
  symbol: string;
  side: "buy" | "sell" | "hedge";
  qty: number | null;
  price: number | null;
  pnl_abs: number;
  thesis: string;
  review: string | null;
  tags: string[] | null;
  confidence: number;
  traded_at: string;
  order_id: string | null;
};

function rowToEntry(row: JournalRow): JournalEntry {
  return {
    id: row.id,
    symbol: row.symbol,
    side: row.side,
    date: new Date(row.traded_at).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    pnlAbs: Number(row.pnl_abs),
    thesis: row.thesis,
    review: row.review ?? undefined,
    tags: row.tags ?? [],
    confidence: row.confidence,
    qty: row.qty ?? undefined,
    price: row.price ?? undefined,
  };
}

export async function getJournalEntries(): Promise<JournalEntry[]> {
  if (!usingLiveSupabase) return mockJournalEntries;

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return [];

  const { data, error } = await supabase.from("journal_entries").select("*").order("traded_at", { ascending: false });
  if (error || !data) return [];

  // pnl_abs is stored as 0 at insert time (the trade hasn't closed yet), and
  // price is null for market orders (no limit price to log) — both are
  // overlaid here at read time from the entry's order in Alpaca's fill
  // history, so pnl_abs updates once the order's position is closed out and
  // price fills in as soon as Alpaca reports the fill.
  const overlay = await getJournalOrderOverlay().catch(() => null);
  return (data as JournalRow[]).map((row) => {
    const entry = rowToEntry(row);
    if (row.order_id) {
      const realisedPnl = overlay?.pnlByOrderId.get(row.order_id);
      if (realisedPnl !== undefined) entry.pnlAbs = realisedPnl;
      if (entry.price === undefined) entry.price = overlay?.priceByOrderId.get(row.order_id);
    }
    return entry;
  });
}

export type NewJournalEntryInput = {
  symbol: string;
  side: "buy" | "sell" | "hedge";
  qty?: number;
  price?: number;
  thesis: string;
  tags?: string[];
  confidence?: number;
  orderId?: string;
};

// pnl_abs always starts at 0 — the trade hasn't closed yet when the entry is
// logged. If orderId is set, getJournalEntries overlays the real realised
// P&L once that order's position closes (see the FIFO match above).
export async function createJournalEntry(input: NewJournalEntryInput): Promise<void> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error("Not signed in");

  const { error } = await supabase.from("journal_entries").insert({
    user_id: auth.user.id,
    symbol: input.symbol.toUpperCase(),
    side: input.side,
    qty: input.qty ?? null,
    price: input.price ?? null,
    thesis: input.thesis,
    tags: input.tags ?? [],
    confidence: input.confidence ?? 3,
    order_id: input.orderId ?? null,
  });
  if (error) throw new Error(error.message);
}
