// Supabase project created for Dry Run — https://supabase.com/dashboard/project/talecalgytsbojybbvod
// Without these set, sign-in and the journal fall back to mock data/entries,
// same as the Alpaca integration does when its keys are absent.

export function isSupabaseConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}
