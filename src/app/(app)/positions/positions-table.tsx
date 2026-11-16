"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PnlText, TickerLogo } from "@/components/ui";
import type { Position } from "@/lib/data";

type SortKey = keyof Pick<Position, "symbol" | "qty" | "avgCost" | "last" | "marketValue" | "pnlAbs" | "weightPct">;

const COLUMNS: { key: SortKey; label: string; align?: "right" }[] = [
  { key: "symbol", label: "Ticker" },
  { key: "qty", label: "Qty", align: "right" },
  { key: "avgCost", label: "Avg cost", align: "right" },
  { key: "last", label: "Last", align: "right" },
  { key: "marketValue", label: "Market value", align: "right" },
  { key: "pnlAbs", label: "Unrealised P&L", align: "right" },
  { key: "weightPct", label: "Weight", align: "right" },
];

export function PositionsTable({ positions }: { positions: Position[] }) {
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "weightPct", dir: -1 });

  const sorted = useMemo(() => {
    const copy = [...positions];
    copy.sort((a, b) => {
      const av = a[sort.key];
      const bv = b[sort.key];
      const cmp = typeof av === "string" ? av.localeCompare(bv as string) : (av as number) - (bv as number);
      return cmp * sort.dir;
    });
    return copy;
  }, [positions, sort]);

  function toggleSort(key: SortKey) {
    setSort((s) => (s.key === key ? { key, dir: s.dir === 1 ? -1 : 1 } : { key, dir: key === "symbol" ? 1 : -1 }));
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-[720px] border-collapse text-[13.5px]">
        <thead>
          <tr>
            {COLUMNS.map((c) => (
              <th
                key={c.key}
                onClick={() => toggleSort(c.key)}
                className={`sticky top-0 cursor-pointer border-b border-border bg-surface-2 px-4 py-2.5 text-[11px] font-bold tracking-wider text-text-tertiary uppercase select-none hover:text-text-primary ${c.align === "right" ? "text-right" : "text-left"}`}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((p) => (
            <tr key={p.symbol} className="border-b border-border last:border-none hover:bg-surface-3">
              <td className="px-4 py-2.5">
                <Link href={`/ticker/${p.symbol}`} className="flex items-center gap-2.5">
                  <TickerLogo symbol={p.symbol} size="sm" />
                  <span className="text-[13.5px] font-bold">{p.symbol}</span>
                </Link>
              </td>
              <td className="px-4 py-2.5 text-right font-mono tabular">{p.qty}</td>
              <td className="px-4 py-2.5 text-right font-mono tabular">{p.avgCost.toFixed(2)}</td>
              <td className="px-4 py-2.5 text-right font-mono tabular">{p.last.toFixed(2)}</td>
              <td className="px-4 py-2.5 text-right font-mono tabular">{p.marketValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td className="px-4 py-2.5 text-right">
                <PnlText abs={p.pnlAbs} pct={p.pnlPct} />
              </td>
              <td className="px-4 py-2.5 text-right font-mono tabular">{p.weightPct}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
