"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { IconSearch, IconX } from "./icons";

type SearchTicker = { symbol: string; name: string };

export function SearchBar() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [tickers, setTickers] = useState<SearchTicker[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  function openPalette() {
    setQuery("");
    setOpen(true);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openPalette();
      }
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    fetch("/api/search-tickers")
      .then((r) => r.json())
      .then((data) => setTickers(data.tickers ?? []))
      .catch(() => {});
    inputRef.current?.focus();
  }, [open]);

  const q = query.trim().toUpperCase();
  const results = (q ? tickers.filter((t) => t.symbol.includes(q) || t.name.toUpperCase().includes(q)) : tickers).slice(0, 8);
  const exactMatch = results.some((t) => t.symbol === q);

  function go(symbol: string) {
    setOpen(false);
    router.push(`/ticker/${symbol.toUpperCase()}`);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (results[0]) go(results[0].symbol);
    else if (q) go(q);
  }

  return (
    <>
      <button
        onClick={openPalette}
        className="hidden w-[260px] items-center gap-2 rounded-md border border-border bg-surface-2 px-3 py-1.5 text-[13px] text-text-tertiary hover:border-border-strong sm:flex"
      >
        <IconSearch className="h-3.5 w-3.5 flex-none" />
        <span>Search ticker…</span>
        <span className="ml-auto rounded border border-border bg-surface-3 px-1.5 py-0.5 font-mono text-[11px] text-text-tertiary">⌘K</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-[95] flex items-start justify-center bg-black/55 pt-[15vh]" onClick={() => setOpen(false)}>
          <div className="w-full max-w-[480px] rounded-lg border border-border-strong bg-surface-2 shadow-raised" onClick={(e) => e.stopPropagation()}>
            <form onSubmit={onSubmit} className="flex items-center gap-2 border-b border-border px-4 py-3">
              <IconSearch className="h-4 w-4 flex-none text-text-tertiary" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to a ticker…"
                className="w-full bg-transparent text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none"
              />
              <button type="button" onClick={() => setOpen(false)} className="flex-none rounded p-1 text-text-tertiary hover:bg-surface-3 hover:text-text-primary">
                <IconX className="h-3.5 w-3.5" />
              </button>
            </form>

            <div className="max-h-[320px] overflow-y-auto p-1.5">
              {results.map((t) => (
                <button key={t.symbol} onClick={() => go(t.symbol)} className="flex w-full items-center justify-between rounded-md px-3 py-2.5 text-left hover:bg-surface-3">
                  <span className="text-[13.5px] font-bold">{t.symbol}</span>
                  <span className="truncate pl-3 text-xs text-text-tertiary">{t.name}</span>
                </button>
              ))}

              {q && !exactMatch && (
                <button onClick={() => go(q)} className="flex w-full items-center gap-1.5 rounded-md px-3 py-2.5 text-left text-sm hover:bg-surface-3">
                  Go to <span className="font-mono font-bold">{q}</span>
                </button>
              )}

              {results.length === 0 && !q && <p className="px-3 py-4 text-center text-[13px] text-text-tertiary">Type a symbol, or pick from your watchlist.</p>}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
