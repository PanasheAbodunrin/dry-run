import "server-only";
import { ALPACA_TRADING_BASE_URL, ALPACA_DATA_BASE_URL, alpacaAuthHeaders } from "./config";

export class AlpacaError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "AlpacaError";
    this.status = status;
  }
}

async function request<T>(baseUrl: string, path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: { ...alpacaAuthHeaders(), "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    let message = body;
    try {
      message = JSON.parse(body).message ?? body;
    } catch {}
    throw new AlpacaError(res.status, message || `Alpaca request failed with ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export function tradingGet<T>(path: string) {
  return request<T>(ALPACA_TRADING_BASE_URL, path);
}
export function tradingPost<T>(path: string, body: unknown) {
  return request<T>(ALPACA_TRADING_BASE_URL, path, { method: "POST", body: JSON.stringify(body) });
}
export function tradingDelete<T>(path: string) {
  return request<T>(ALPACA_TRADING_BASE_URL, path, { method: "DELETE" });
}
export function dataGet<T>(path: string) {
  return request<T>(ALPACA_DATA_BASE_URL, path);
}
