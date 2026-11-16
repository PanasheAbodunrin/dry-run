// Lightweight way to preview a page's loading/empty/error states without
// building a second UI for it: append `?demo=loading`, `?demo=empty`, or
// `?demo=error` to any app route.

export type DemoState = "default" | "loading" | "empty" | "error";

export function parseDemoState(value?: string): DemoState {
  if (value === "loading" || value === "empty" || value === "error") return value;
  return "default";
}
