"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { cx, Button } from "./ui";
import { IconCheckCircle } from "./icons";

/* ------------------------------ Retry button ----------------------------- */
// ErrorState's "Retry" action across every page — re-requests the server
// component's data rather than a full reload.

export function RetryButton() {
  const router = useRouter();
  return (
    <Button variant="secondary" className="mt-1" onClick={() => router.refresh()}>
      Retry
    </Button>
  );
}

/* --------------------------- Segmented control --------------------------- */

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  size = "md",
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  size?: "sm" | "md";
}) {
  return (
    <div className="inline-flex gap-0.5 rounded-md border border-border bg-surface-2 p-[3px]">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={cx(
            "rounded-md font-semibold text-text-secondary transition",
            size === "sm" ? "px-2.5 py-1 text-[11.5px]" : "px-3.5 py-1.5 text-[12.5px]",
            value === opt.value ? "bg-surface-4 text-text-primary" : "hover:text-text-primary"
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

/* --------------------------------- Tabs ---------------------------------- */

export function Tabs<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex gap-6 border-b border-border">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={cx(
            "relative top-px border-b-2 px-0.5 py-2.5 text-[13.5px] font-semibold",
            value === opt.value ? "border-accent text-text-primary" : "border-transparent text-text-tertiary hover:text-text-primary"
          )}
        >
          {opt.label}
          {opt.count !== undefined && <span className="ml-1 font-medium text-text-tertiary">{opt.count}</span>}
        </button>
      ))}
    </div>
  );
}

/* --------------------------------- Switch --------------------------------- */

export function Switch({ checked, onChange, disabled }: { checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      disabled={disabled}
      aria-pressed={checked}
      className={cx(
        "relative h-[21px] w-9 flex-none rounded-full border transition disabled:cursor-not-allowed disabled:opacity-40",
        checked ? "border-accent bg-accent-wash-strong" : "border-border-strong bg-surface-4"
      )}
    >
      <span
        className={cx(
          "absolute top-0.5 left-0.5 h-[15px] w-[15px] rounded-full transition-transform",
          checked ? "translate-x-[15px] bg-accent" : "bg-text-secondary"
        )}
      />
    </button>
  );
}

/* -------------------------------- Stepper ---------------------------------- */

export function Stepper({ value, onChange, step = 1, prefix }: { value: number; onChange: (v: number) => void; step?: number; prefix?: string }) {
  return (
    <div className="flex items-stretch overflow-hidden rounded-md border border-border-strong bg-surface-2">
      <button className="w-[34px] flex-none text-text-secondary hover:bg-surface-3 hover:text-text-primary" onClick={() => onChange(Math.max(0, value - step))}>
        −
      </button>
      <input
        className="min-w-0 flex-1 bg-transparent px-1 py-2.5 text-center font-mono text-[15px] text-text-primary tabular focus:outline-none"
        value={prefix ? `${prefix}${value}` : String(value)}
        onChange={(e) => {
          const n = parseFloat(e.target.value.replace(/[^0-9.]/g, ""));
          if (!Number.isNaN(n)) onChange(n);
        }}
      />
      <button className="w-[34px] flex-none text-text-secondary hover:bg-surface-3 hover:text-text-primary" onClick={() => onChange(value + step)}>
        +
      </button>
    </div>
  );
}

/* --------------------------------- Toast ----------------------------------- */

export function useToast() {
  const [toast, setToast] = useState<{ title: string; message: string } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  return {
    show: (title: string, message: string) => setToast({ title, message }),
    node: toast ? (
      <div className="fixed bottom-6 left-6 z-[95] flex max-w-[340px] items-start gap-2.5 rounded-md border border-border-strong bg-surface-3 px-3.5 py-3 text-sm shadow-pop">
        <IconCheckCircle className="mt-0.5 h-[18px] w-[18px] flex-none text-gain" />
        <div>
          <div className="mb-0.5 font-bold">{toast.title}</div>
          <div className="text-[12.5px] text-text-secondary">{toast.message}</div>
        </div>
      </div>
    ) : null,
  };
}

/* --------------------------- Radio-style options ----------------------------- */

export function RadioRow<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex gap-2">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={cx(
            "flex-1 rounded-md border px-2.5 py-2 text-center text-[12.5px] font-semibold",
            value === opt.value ? "border-accent bg-accent-wash text-accent" : "border-border-strong bg-surface-2 text-text-secondary"
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
