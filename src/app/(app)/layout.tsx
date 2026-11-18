import { AppShell } from "@/components/layout";
import { getTopbarSummary } from "@/lib/portfolio";

export default async function AppGroupLayout({ children }: { children: React.ReactNode }) {
  const summary = await getTopbarSummary();
  return <AppShell summary={summary}>{children}</AppShell>;
}
