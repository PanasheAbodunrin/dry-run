"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAlpacaConfigured } from "@/lib/alpaca/config";
import { placeOrder as alpacaPlaceOrder, cancelOrder as alpacaCancelOrder, cancelAllOrders as alpacaCancelAllOrders, type PlaceOrderInput } from "@/lib/alpaca/orders";
import { closeAllPositions as alpacaCloseAllPositions } from "@/lib/alpaca/positions";
import { getOrCreateWatchlist, addToWatchlist, removeFromWatchlist } from "@/lib/alpaca/watchlist";
import { usingLiveSupabase, createJournalEntry } from "@/lib/journal";
import { getTradingPaused, setTradingPaused } from "@/lib/user-settings";
import { createClient } from "@/lib/supabase/server";

// Every action below is a no-op against Alpaca (but still succeeds) when no
// API keys are configured, so the UI's mock-data mode keeps working exactly
// as it did before this file existed — these only start touching your real
// paper account once ALPACA_API_KEY_ID / ALPACA_API_SECRET_KEY are set.

export async function placeOrderAction(input: PlaceOrderInput & { note?: string }) {
  const { note, ...orderInput } = input;

  if (!isAlpacaConfigured()) return { ok: true as const, mock: true as const };
  if (await getTradingPaused()) return { ok: false as const, error: "Trading is paused — reconnect in Settings to place orders." };
  try {
    const order = await alpacaPlaceOrder(orderInput);

    if (note && usingLiveSupabase) {
      await createJournalEntry({
        symbol: orderInput.symbol,
        side: orderInput.side,
        qty: orderInput.qty,
        price: orderInput.limitPrice ?? order.avgFill,
        thesis: note,
        orderId: order.id,
      }).catch(() => {
        // Journal logging is best-effort — never block the order on it.
      });
      revalidatePath("/journal");
    }

    revalidatePath("/orders");
    revalidatePath("/positions");
    revalidatePath("/dashboard");
    revalidatePath(`/ticker/${orderInput.symbol}`);
    return { ok: true as const, mock: false as const, order };
  } catch (e) {
    return { ok: false as const, error: e instanceof Error ? e.message : "Order failed" };
  }
}

export async function signOutAction() {
  if (usingLiveSupabase) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/sign-in");
}

export async function cancelOrderAction(id: string) {
  if (!isAlpacaConfigured()) return { ok: true as const, mock: true as const };
  try {
    await alpacaCancelOrder(id);
    revalidatePath("/orders");
    return { ok: true as const, mock: false as const };
  } catch (e) {
    return { ok: false as const, error: e instanceof Error ? e.message : "Cancel failed" };
  }
}

export async function addWatchlistSymbolAction(symbol: string) {
  if (!isAlpacaConfigured()) return { ok: true as const, mock: true as const };
  try {
    const wl = await getOrCreateWatchlist();
    await addToWatchlist(wl.id, symbol);
    revalidatePath("/watchlist");
    return { ok: true as const, mock: false as const };
  } catch (e) {
    return { ok: false as const, error: e instanceof Error ? e.message : "Couldn't add symbol" };
  }
}

export async function removeWatchlistSymbolAction(symbol: string) {
  if (!isAlpacaConfigured()) return { ok: true as const, mock: true as const };
  try {
    const wl = await getOrCreateWatchlist();
    await removeFromWatchlist(wl.id, symbol);
    revalidatePath("/watchlist");
    return { ok: true as const, mock: false as const };
  } catch (e) {
    return { ok: false as const, error: e instanceof Error ? e.message : "Couldn't remove symbol" };
  }
}

// Cancels every open order and submits market orders to close every
// position (instantly if the market's open, queued for next session
// otherwise — Alpaca has no API to force an immediate fill), then
// permanently deletes every journal entry. Can't reset cash to $100,000:
// Alpaca doesn't expose that over the API, only through its own dashboard.
export async function resetAccountAction() {
  try {
    if (isAlpacaConfigured()) {
      await alpacaCloseAllPositions();
      await alpacaCancelAllOrders();
    }
    if (usingLiveSupabase) {
      const supabase = await createClient();
      const { data: auth } = await supabase.auth.getUser();
      if (auth.user) {
        const { error } = await supabase.from("journal_entries").delete().eq("user_id", auth.user.id);
        if (error) throw new Error(error.message);
      }
    }
    revalidatePath("/dashboard");
    revalidatePath("/orders");
    revalidatePath("/positions");
    revalidatePath("/journal");
    revalidatePath("/performance");
    revalidatePath("/settings");
    return { ok: true as const };
  } catch (e) {
    return { ok: false as const, error: e instanceof Error ? e.message : "Reset failed" };
  }
}

export async function setTradingPausedAction(paused: boolean) {
  try {
    await setTradingPaused(paused);
    revalidatePath("/settings");
    return { ok: true as const };
  } catch (e) {
    return { ok: false as const, error: e instanceof Error ? e.message : "Couldn't update connection" };
  }
}
