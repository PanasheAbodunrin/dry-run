import type { ReactNode } from "react";
import { series, buildPath } from "@/lib/rng";
import { IconArrowDown, IconArrowUp, IconAlert } from "./icons";

export function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

/* ----------------------------- Button ----------------------------- */

type ButtonVariant = "primary" | "secondary" | "ghost" | "buy" | "buy-solid" | "sell" | "sell-solid" | "danger-ghost";
type ButtonSize = "sm" | "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-accent text-text-on-accent hover:bg-accent-hover",
  secondary: "bg-surface-3 text-text-primary border border-border-strong hover:bg-surface-4",
  ghost: "bg-transparent text-text-secondary hover:bg-surface-3 hover:text-text-primary",
  buy: "bg-gain-wash text-gain border border-gain/30 hover:bg-gain/20",
  "buy-solid": "bg-gain text-[#06231A] hover:brightness-110",
  sell: "bg-loss-wash text-loss border border-loss/30 hover:bg-loss/20",
  "sell-solid": "bg-loss text-[#2A0B08] hover:brightness-110",
  "danger-ghost": "bg-transparent text-loss hover:bg-loss-wash",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "px-2.5 py-1.5 text-xs",
  md: "px-4 py-2 text-[13.5px]",
  lg: "px-5 py-3 text-[14.5px]",
};

export function Button({
  variant = "primary",
  size = "md",
  block,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: ButtonSize; block?: boolean }) {
  return (
    <button
      className={cx(
        "inline-flex items-center justify-center gap-1.5 rounded-md font-semibold whitespace-nowrap transition active:translate-y-px disabled:opacity-40 disabled:cursor-not-allowed",
        variantClasses[variant],
        sizeClasses[size],
        block && "w-full",
        className
      )}
      {...props}
    />
  );
}

/* ------------------------------ Card ------------------------------- */

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx("rounded-lg border border-border bg-surface-2", className)}>{children}</div>;
}

export function CardHeader({ title, action }: { title: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h3 className="text-sm font-semibold">{title}</h3>
      {action}
    </div>
  );
}

/* ---------------------------- Stat card ----------------------------- */

export function StatCard({ label, value, sub, tone }: { label: string; value: ReactNode; sub?: string; tone?: "up" | "down" }) {
  return (
    <div className="rounded-lg border border-border bg-surface-2 px-5 py-4">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-text-tertiary">{label}</div>
      <div className={cx("mt-1.5 font-mono text-[22px] font-bold tracking-tight tabular", tone === "up" && "text-gain", tone === "down" && "text-loss")}>
        {value}
      </div>
      {sub && <div className="mt-1 text-xs text-text-tertiary">{sub}</div>}
    </div>
  );
}

/* ------------------------------ Badges ------------------------------ */

export function PaperBadge({ className }: { className?: string }) {
  return (
    <span
      className={cx(
        "ml-1 rounded-full border border-accent-wash-strong bg-accent-wash px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-accent",
        className
      )}
    >
      PAPER
    </span>
  );
}

export function MarketPill({ status, countdown }: { status: "open" | "closed" | "pre"; countdown?: string }) {
  const label = status === "open" ? "Open" : status === "pre" ? "Pre-market" : "Closed";
  const dotClass = status === "open" ? "bg-gain shadow-[0_0_0_3px_var(--gain-wash)]" : status === "pre" ? "bg-status-warn shadow-[0_0_0_3px_var(--status-warn-wash)]" : "bg-text-tertiary shadow-[0_0_0_3px_rgba(128,136,156,0.14)]";
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-2 px-3 py-1.5 text-[12.5px] text-text-secondary">
      <span className={cx("h-[7px] w-[7px] rounded-full", dotClass)} />
      {label}
      {countdown && <> · {countdown}</>}
    </span>
  );
}

const chipClasses: Record<string, string> = {
  filled: "bg-gain-wash text-gain",
  partial: "bg-status-warn-wash text-status-warn",
  open: "bg-status-open-wash text-status-open",
  cancelled: "bg-status-neutral-wash text-status-neutral",
  rejected: "bg-loss-wash text-loss",
};

const chipDotClasses: Record<string, string> = {
  filled: "bg-gain",
  partial: "bg-status-warn",
  open: "bg-status-open",
  cancelled: "bg-status-neutral",
  rejected: "bg-loss",
};

export function Chip({ tone, children }: { tone: keyof typeof chipClasses; children: ReactNode }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-bold tracking-wide", chipClasses[tone])}>
      <span className={cx("h-1.5 w-1.5 rounded-full", chipDotClasses[tone])} />
      {children}
    </span>
  );
}

export function Tag({ children }: { children: ReactNode }) {
  return <span className="rounded-full border border-border bg-surface-3 px-1.5 py-0.5 text-[10.5px] font-bold text-text-secondary">{children}</span>;
}

/* ----------------------------- P&L text ------------------------------ */

export function PnlText({ abs, pct, showAbs = true, showPct = true, suffix, large }: { abs: number; pct?: number; showAbs?: boolean; showPct?: boolean; suffix?: string; large?: boolean }) {
  const up = abs > 0;
  const flat = abs === 0;
  const sign = up ? "+" : flat ? "" : "−";
  const absDisplay = Math.abs(abs).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (
    <span className={cx("inline-flex items-center gap-1 font-mono font-semibold tabular", large && "text-xl", flat ? "text-text-tertiary" : up ? "text-gain" : "text-loss")}>
      {!flat && (up ? <IconArrowUp className="h-2.5 w-2.5" /> : <IconArrowDown className="h-2.5 w-2.5" />)}
      {showAbs && `${sign}$${absDisplay}`}
      {showAbs && pct !== undefined && showPct && " "}
      {pct !== undefined &&
        showPct &&
        (showAbs ? `(${pct >= 0 ? "+" : "−"}${Math.abs(pct).toFixed(2)}%)` : `${pct >= 0 ? "+" : "−"}${Math.abs(pct).toFixed(2)}%`)}
      {suffix && ` ${suffix}`}
    </span>
  );
}

/* ---------------------------- Text input ----------------------------- */

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement> & { mono?: boolean }) {
  const { className, mono, ...rest } = props;
  return (
    <input
      className={cx(
        "w-full rounded-md border border-border-strong bg-surface-2 px-3 py-2.5 text-sm text-text-primary placeholder:text-text-tertiary focus:border-accent focus:outline-none focus:ring-3 focus:ring-accent-wash",
        mono && "font-mono tabular",
        className
      )}
      {...rest}
    />
  );
}

export function Field({ label, hint, children }: { label: ReactNode; hint?: ReactNode; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold text-text-secondary">
        {label} {hint && <span className="font-medium text-text-tertiary">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

/* ------------------------------ States -------------------------------- */

export function EmptyState({ icon, title, description, action }: { icon: ReactNode; title: string; description: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 px-5 py-16 text-center">
      <div className="mb-2 h-11 w-11 text-text-tertiary">{icon}</div>
      <h3 className="text-base font-semibold">{title}</h3>
      <p className="max-w-[360px] text-sm text-text-secondary">{description}</p>
      {action}
    </div>
  );
}

export function ErrorState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 px-5 py-12 text-center">
      <IconAlert className="mb-1 h-10 w-10 text-loss" />
      <h3 className="text-[15px] font-semibold">{title}</h3>
      <p className="max-w-[360px] text-sm text-text-secondary">{description}</p>
      {action}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx("skel", className)} />;
}

/* ----------------------------- Sparkline -------------------------------- */

export function Sparkline({ seed, up = true }: { seed: number; up?: boolean }) {
  const vals = series(16, seed, 3, up ? 0.35 : -0.35);
  const w = 72,
    h = 28,
    pad = 2;
  const built = buildPath(vals, w, h, pad);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} preserveAspectRatio="none" className="block" aria-hidden>
      <path d={built.d} fill="none" stroke={up ? "var(--gain)" : "var(--loss)"} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ------------------------------ Misc ---------------------------------- */

export function TickerLogo({ symbol, size = "md" }: { symbol: string; size?: "sm" | "md" | "lg" }) {
  const dims = size === "lg" ? "h-10 w-10 text-sm rounded-[10px]" : size === "sm" ? "h-[26px] w-[26px] text-[10px] rounded-md" : "h-7 w-7 text-[11px] rounded-md";
  return (
    <span className={cx("inline-flex flex-none items-center justify-center bg-surface-4 font-extrabold text-text-secondary", dims)}>
      {symbol.slice(0, 2).toUpperCase()}
    </span>
  );
}

export function ConfidenceDots({ value }: { value: number }) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} className={cx("h-[7px] w-[7px] rounded-full", i < value ? "bg-accent" : "bg-surface-4")} />
      ))}
    </div>
  );
}
