import { Fragment } from "react";
import { cx } from "./ui";

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function MonthlyReturnsHeatmap({ rows }: { rows: { year: number; months: (number | null)[] }[] }) {
  return (
    <div className="grid grid-cols-[52px_repeat(12,1fr)] gap-[3px] text-[11px]">
      <div />
      {MONTH_LABELS.map((m) => (
        <div key={m} className="pb-1 text-center font-semibold text-text-tertiary">
          {m}
        </div>
      ))}
      {rows.map((row) => (
        <Fragment key={row.year}>
          <div className="flex items-center font-mono font-semibold text-text-tertiary">{row.year}</div>
          {row.months.map((v, i) => {
            if (v === null) {
              return (
                <div key={i} className="flex h-[34px] items-center justify-center rounded bg-surface-3 font-mono text-text-tertiary">
                  —
                </div>
              );
            }
            const up = v >= 0;
            const pct = Math.min(Math.abs(v) * 10, 50);
            return (
              <div
                key={i}
                className={cx("flex h-[34px] items-center justify-center rounded font-mono font-semibold", up ? "text-gain" : "text-loss")}
                style={{ background: `color-mix(in srgb, var(${up ? "--gain" : "--loss"}) ${pct}%, var(--surface-2))` }}
              >
                {up ? "+" : "−"}
                {Math.abs(v).toFixed(1)}
              </div>
            );
          })}
        </Fragment>
      ))}
    </div>
  );
}

const ALLOC_COLORS = ["bg-cat-1", "bg-cat-2", "bg-cat-3", "bg-cat-other"];

export function AllocationBar({ segments }: { segments: { label: string; pct: number }[] }) {
  return (
    <div>
      <div className="flex h-2.5 overflow-hidden rounded-full bg-surface-4">
        {segments.map((s, i) => (
          <span key={s.label} className={ALLOC_COLORS[i % ALLOC_COLORS.length]} style={{ width: `${s.pct}%` }} />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-4">
        {segments.map((s, i) => (
          <span key={s.label} className="flex items-center gap-1.5 text-xs text-text-secondary">
            <span className={cx("h-2.5 w-2.5 rounded-full", ALLOC_COLORS[i % ALLOC_COLORS.length])} />
            {s.label} · {s.pct}%
          </span>
        ))}
      </div>
    </div>
  );
}
