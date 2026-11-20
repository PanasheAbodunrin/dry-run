import "server-only";

import { createClient } from "@/lib/supabase/server";
import { usingLiveSupabase } from "@/lib/journal";

// Trading-paused is a kill switch, not a real Alpaca disconnect — there's no
// session to drop (the connection is just static API keys), so "Disconnect"
// instead blocks new order placement while every read-only page (positions,
// charts, dashboard) keeps showing real live data.
export async function getTradingPaused(): Promise<boolean> {
  if (!usingLiveSupabase) return false;

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return false;

  const { data } = await supabase.from("user_settings").select("trading_paused").eq("user_id", auth.user.id).maybeSingle();
  return data?.trading_paused ?? false;
}

export async function setTradingPaused(paused: boolean): Promise<void> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error("Not signed in");

  const { error } = await supabase
    .from("user_settings")
    .upsert({ user_id: auth.user.id, trading_paused: paused, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
}
