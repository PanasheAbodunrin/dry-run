import "server-only";

// Alpaca's paper-trading keys are free — create an account at
// https://app.alpaca.markets/signup, then generate paper keys at
// https://app.alpaca.markets/paper/dashboard/overview and put them in
// .env.local (see .env.local.example). Nothing here ever runs on the client.

export const ALPACA_TRADING_BASE_URL = process.env.ALPACA_BASE_URL ?? "https://paper-api.alpaca.markets";
export const ALPACA_DATA_BASE_URL = process.env.ALPACA_DATA_URL ?? "https://data.alpaca.markets";

export function isAlpacaConfigured(): boolean {
  return Boolean(process.env.ALPACA_API_KEY_ID && process.env.ALPACA_API_SECRET_KEY);
}

export function getMaskedApiKeyId(): string | null {
  const key = process.env.ALPACA_API_KEY_ID;
  if (!key) return null;
  if (key.length <= 8) return key;
  return `${key.slice(0, 4)}${"•".repeat(key.length - 8)}${key.slice(-4)}`;
}

export function alpacaAuthHeaders(): Record<string, string> {
  const key = process.env.ALPACA_API_KEY_ID;
  const secret = process.env.ALPACA_API_SECRET_KEY;
  if (!key || !secret) {
    throw new Error("Alpaca is not configured — set ALPACA_API_KEY_ID and ALPACA_API_SECRET_KEY in .env.local");
  }
  return { "APCA-API-KEY-ID": key, "APCA-API-SECRET-KEY": secret };
}
