import "server-only";

import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { journalEntries as mockJournalEntries, type JournalEntry } from "@/lib/data";
import { getClosedTradePnlByOrderId } from "@/lib/portfolio";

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

  // pnl_abs is stored as 0 at insert time (the trade hasn't closed yet) and
  // never written back — realised P&L is overlaid here at read time by
  // FIFO-matching the entry's order against closed-trade history, so it
  // updates automatically once that order's position is closed out.
  const pnlByOrderId = await getClosedTradePnlByOrderId().catch(() => null);
  return (data as JournalRow[]).map((row) => {
    const entry = rowToEntry(row);
    const realisedPnl = row.order_id ? pnlByOrderId?.get(row.order_id) : undefined;
    if (realisedPnl !== undefined) entry.pnlAbs = realisedPnl;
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
