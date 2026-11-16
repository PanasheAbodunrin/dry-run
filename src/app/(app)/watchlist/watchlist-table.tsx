"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { PnlText, Sparkline, TextInput, TickerLogo } from "@/components/ui";
import { IconX } from "@/components/icons";
import { WATCHLIST_MAX, type Ticker } from "@/lib/data";
import { addWatchlistSymbolAction, removeWatchlistSymbolAction } from "@/lib/actions";

// Only used when there's no live Alpaca watchlist to add real symbols to.
const MOCK_ADD_POOL: Ticker[] = [
  { symbol: "GOOGL", name: "Alphabet Inc.", last: 178.22, changeAbs: 2.1, changePct: 1.2, sparkSeed: 41 },
  { symbol: "META", name: "Meta Platforms Inc.", last: 612.4, changeAbs: -3.4, changePct: -0.6, sparkSeed: 52 },
  { symbol: "AMD", name: "Advanced Micro Devices", last: 164.3, changeAbs: 4.1, changePct: 2.6, sparkSeed: 63 },
  { symbol: "NFLX", name: "Netflix Inc.", last: 912.5, changeAbs: -8.2, changePct: -0.9, sparkSeed: 74 },
];

type SortKey = "symbol" | "last" | "changePct";

export function WatchlistTable({ initial, watchlistId }: { initial: Ticker[]; watchlistId: string | null }) {
  const live = watchlistId !== null;
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [rows, setRows] = useState(initial);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "symbol", dir: 1 });

  const sorted = useMemo(() => {
    const copy = [...rows];
    copy.sort((a, b) => {
      const av = a[sort.key];
      const bv = b[sort.key];
      const cmp = typeof av === "string" ? av.localeCompare(bv as string) : (av as number) - (bv as number);
      return cmp * sort.dir;
    });
    return copy;
  }, [rows, sort]);

  function toggleSort(key: SortKey) {
    setSort((s) => (s.key === key ? { key, dir: s.dir === 1 ? -1 : 1 } : { key, dir: 1 }));
  }

  function addFromQuery() {
    const q = query.trim().toUpperCase();
    if (!q || rows.length >= WATCHLIST_MAX) return;
    setError(null);

    if (live) {
      startTransition(async () => {
        const res = await addWatchlistSymbolAction(q);
        if (!res.ok) {
          setError(res.error);
          return;
        }
        setQuery("");
        router.refresh();
      });
      return;
    }

    const candidate = MOCK_ADD_POOL.find((t) => t.symbol === q || t.name.toUpperCase().includes(q));
    if (candidate && !rows.some((r) => r.symbol === candidate.symbol)) {
      setRows((r) => [...r, candidate]);
      setQuery("");
    }
  }

  function remove(symbol: string) {
    if (live) {
      startTransition(async () => {
        const res = await removeWatchlistSymbolAction(symbol);
        if (!res.ok) {
          setError(res.error);
          return;
        }
        router.refresh();
      });
      return;
    }
    setRows((r) => r.filter((t) => t.symbol !== symbol));
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-[320px]">
          <TextInput
            placeholder={live ? "Add a symbol — e.g. GOOGL" : "Add a symbol — try GOOGL, META, AMD…"}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addFromQuery()}
            disabled={isPending}
          />
        </div>
        <span className="font-mono text-[12.5px] text-text-tertiary tabular">
          {rows.length} / {WATCHLIST_MAX} symbols
        </span>
      </div>

      {error && <p className="mb-3 text-[13px] text-loss">{error}</p>}

      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full min-w-[640px] border-collapse text-[13.5px]">
          <thead>
            <tr>
              <Th onClick={() => toggleSort("symbol")}>Ticker</Th>
              <Th align="right" onClick={() => toggleSort("last")}>Last</Th>
              <Th align="right" onClick={() => toggleSort("changePct")}>Day change</Th>
              <Th>7-day</Th>
              <Th width={40} />
            </tr>
          </thead>
          <tbody>
            {sorted.map((t) => (
              <tr key={t.symbol} className="border-b border-border last:border-none hover:bg-surface-3">
                <td className="px-4 py-2.5">
                  <Link href={`/ticker/${t.symbol}`} className="flex items-center gap-2.5">
                    <TickerLogo symbol={t.symbol} size="sm" />
                    <span>
                      <div className="text-[13.5px] font-bold">{t.symbol}</div>
                      <div className="text-xs text-text-tertiary">{t.name}</div>
                    </span>
                  </Link>
                </td>
                <td className="px-4 py-2.5 text-right font-mono tabular">{t.last.toFixed(2)}</td>
                <td className="px-4 py-2.5 text-right">
                  <PnlText abs={t.changeAbs} pct={t.changePct} />
                </td>
                <td className="px-4 py-2.5">
                  <Sparkline seed={t.sparkSeed} up={t.changePct >= 0} />
                </td>
                <td className="px-4 py-2.5">
                  <button onClick={() => remove(t.symbol)} disabled={isPending} className="rounded-md p-1.5 text-text-tertiary hover:bg-surface-4 hover:text-text-primary disabled:opacity-40" aria-label={`Remove ${t.symbol}`}>
                    <IconX className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Th({ children, align, width, onClick }: { children?: React.ReactNode; align?: "left" | "right"; width?: number; onClick?: () => void }) {
  return (
    <th
      onClick={onClick}
      style={width ? { width } : undefined}
      className={`sticky top-0 border-b border-border bg-surface-2 px-4 py-2.5 text-[11px] font-bold tracking-wider text-text-tertiary uppercase ${align === "right" ? "text-right" : "text-left"} ${onClick ? "cursor-pointer select-none hover:text-text-primary" : ""}`}
    >
      {children}
    </th>
  );
}
