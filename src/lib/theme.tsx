"use client";

import { createContext, useCallback, useContext, useLayoutEffect, useState } from "react";

type ThemeChoice = "system" | "light" | "dark";

type ThemeContextValue = {
  theme: ThemeChoice;
  resolved: "light" | "dark";
  setTheme: (t: ThemeChoice) => void;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);
const STORAGE_KEY = "dryrun-theme";

function readStoredTheme(): ThemeChoice {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

function resolveTheme(t: ThemeChoice): "light" | "dark" {
  if (t !== "system") return t;
  return typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

// Server-rendered HTML always assumes the dark, system default — this
// provider's useLayoutEffect reconciles it against localStorage/the OS
// preference synchronously, before the browser paints, so switching to a
// saved "light" preference never produces a visible flash of dark UI.
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeChoice>("system");
  const [resolved, setResolved] = useState<"light" | "dark">("dark");

  const setTheme = useCallback((t: ThemeChoice) => {
    setThemeState(t);
    setResolved(resolveTheme(t));
    if (t === "system") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", t);
    try {
      localStorage.setItem(STORAGE_KEY, t);
    } catch {}
  }, []);

  const toggle = useCallback(() => setTheme(resolved === "dark" ? "light" : "dark"), [resolved, setTheme]);

  useLayoutEffect(() => {
    const saved = readStoredTheme();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydrate of theme from localStorage/OS, not a reactive sync loop
    setThemeState(saved);
    setResolved(resolveTheme(saved));
    if (saved !== "system") document.documentElement.setAttribute("data-theme", saved);

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = () => {
      if (readStoredTheme() === "system") setResolved(mq.matches ? "dark" : "light");
    };
    mq.addEventListener("change", onSystemChange);
    return () => mq.removeEventListener("change", onSystemChange);
  }, []);

  return <ThemeContext.Provider value={{ theme, resolved, setTheme, toggle }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
