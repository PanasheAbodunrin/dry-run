"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx, PaperBadge, MarketPill } from "./ui";
import {
  IconGrid,
  IconStar,
  IconClipboard,
  IconBriefcase,
  IconTrendingUp,
  IconBook,
  IconGear,
  IconSearch,
  IconSun,
  IconMoon,
} from "./icons";
import { useTheme } from "@/lib/theme";
import type { TopbarSummary } from "@/lib/portfolio";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: IconGrid },
  { href: "/watchlist", label: "Watchlist", icon: IconStar },
  { href: "/orders", label: "Orders", icon: IconClipboard },
  { href: "/positions", label: "Positions", icon: IconBriefcase },
  { href: "/performance", label: "Performance", icon: IconTrendingUp },
  { href: "/journal", label: "Journal", icon: IconBook },
  { href: "/settings", label: "Settings", icon: IconGear },
];

const MOBILE_TABS = [
  { href: "/dashboard", label: "Dashboard", icon: IconGrid },
  { href: "/watchlist", label: "Watchlist", icon: IconStar },
  { href: "/orders", label: "Orders", icon: IconClipboard },
  { href: "/positions", label: "Positions", icon: IconBriefcase },
  { href: "/settings", label: "More", icon: IconGear },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <nav className="sticky top-0 hidden h-screen w-56 flex-none flex-col border-r border-border bg-surface-1 px-3 py-4 md:flex">
      <Link href="/dashboard" className="mb-6 flex items-center gap-2 px-2">
        <span className="flex h-7 w-7 flex-none items-center justify-center rounded-md bg-accent">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 16l5-6 4 3 7-9" />
          </svg>
        </span>
        <span className="text-[15px] font-bold tracking-tight">Dry Run</span>
        <PaperBadge />
      </Link>

      <ul className="flex flex-col gap-0.5">
        {NAV_ITEMS.map((item) => {
          const active = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cx(
                  "flex items-center gap-3 rounded-md px-2 py-2 text-[13.5px] font-medium transition",
                  active ? "bg-accent-wash text-accent" : "text-text-secondary hover:bg-surface-3 hover:text-text-primary"
                )}
              >
                <Icon className={cx("h-4 w-4 flex-none opacity-90", active && "text-accent")} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="mt-auto border-t border-border pt-4">
        <div className="flex items-center gap-2 px-2">
          <span className="flex h-[30px] w-[30px] items-center justify-center rounded-full border border-accent-wash-strong bg-accent-wash text-xs font-bold text-accent">
            EA
          </span>
          <div className="min-w-0">
            <div className="text-[12.5px] font-semibold">Emiola</div>
            <div className="text-[11px] text-text-tertiary">Practice account</div>
          </div>
        </div>
      </div>
    </nav>
  );
}

function ThemeToggleButton() {
  const { resolved, toggle } = useTheme();
  return (
    <button
      onClick={toggle}
      aria-label="Toggle theme"
      className="flex h-8 w-8 flex-none items-center justify-center rounded-md border border-border bg-surface-2 text-text-secondary hover:border-border-strong hover:text-text-primary"
    >
      {resolved === "dark" ? <IconMoon className="h-[15px] w-[15px]" /> : <IconSun className="h-[15px] w-[15px]" />}
    </button>
  );
}

export function Topbar({ summary }: { summary: TopbarSummary }) {
  return (
    <div className="sticky top-0 z-20 flex h-14 flex-none items-center gap-4 border-b border-border bg-surface-1 px-5">
      <div className="hidden w-[260px] cursor-text items-center gap-2 rounded-md border border-border bg-surface-2 px-3 py-1.5 text-[13px] text-text-tertiary hover:border-border-strong sm:flex">
        <IconSearch className="h-3.5 w-3.5 flex-none" />
        <span>Search ticker…</span>
        <span className="ml-auto rounded border border-border bg-surface-3 px-1.5 py-0.5 font-mono text-[11px] text-text-tertiary">⌘K</span>
      </div>
      <MarketPill status={summary.isOpen ? "open" : "closed"} countdown={summary.marketStatusLabel} />
      <div className="ml-auto flex items-center gap-4">
        <div className="hidden text-right sm:block">
          <div className="font-mono text-sm font-semibold tabular">${summary.equity.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          <div className="text-[10.5px] text-text-tertiary">Account equity</div>
        </div>
        <ThemeToggleButton />
        <span className="flex h-[30px] w-[30px] items-center justify-center rounded-full border border-accent-wash-strong bg-accent-wash text-xs font-bold text-accent">
          EA
        </span>
      </div>
    </div>
  );
}

export function MobileTabBar() {
  const pathname = usePathname();
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 flex justify-around border-t border-border bg-surface-1 pt-2 pb-2.5 md:hidden">
      {MOBILE_TABS.map((t) => {
        const active = pathname.startsWith(t.href);
        const Icon = t.icon;
        return (
          <Link key={t.href} href={t.href} className={cx("flex flex-col items-center gap-0.5 text-[10px] font-semibold", active ? "text-accent" : "text-text-tertiary")}>
            <Icon className="h-[19px] w-[19px]" />
            {t.label}
          </Link>
        );
      })}
    </div>
  );
}

export function AppShell({ children, summary }: { children: React.ReactNode; summary: TopbarSummary }) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="min-w-0 flex-1">
        <Topbar summary={summary} />
        <div className="mx-auto max-w-[1280px] px-5 pt-6 pb-24 md:px-6 md:pb-10">{children}</div>
      </main>
      <MobileTabBar />
    </div>
  );
}

export function PageHead({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4">
      <div>
        <h1 className="text-[28px] font-bold tracking-tight sm:text-[32px]">{title}</h1>
        {sub && <p className="mt-1 text-[13px] text-text-secondary">{sub}</p>}
      </div>
      {action}
    </div>
  );
}
