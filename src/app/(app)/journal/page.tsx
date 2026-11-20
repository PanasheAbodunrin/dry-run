import { PageHead } from "@/components/layout";
import { Card, EmptyState, ErrorState, Skeleton } from "@/components/ui";
import { RetryButton } from "@/components/ui-client";
import { parseDemoState } from "@/lib/demo-state";
import { IconBook } from "@/components/icons";
import { JournalClient } from "./journal-client";
import { getJournalEntries, usingLiveSupabase } from "@/lib/journal";

export default async function JournalPage({ searchParams }: { searchParams: Promise<{ demo?: string }> }) {
  const demo = parseDemoState((await searchParams).demo);

  let liveError = false;
  let entries: Awaited<ReturnType<typeof getJournalEntries>> = [];
  if (demo === "default") {
    try {
      entries = await getJournalEntries();
    } catch {
      liveError = true;
    }
  }

  return (
    <div>
      <PageHead title="Journal" sub="Why you made every trade — and whether you were right." />

      {demo === "loading" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[320px_1fr]">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
      )}

      {(demo === "empty" || (demo === "default" && !liveError && entries.length === 0)) && (
        <Card>
          <EmptyState icon={<IconBook className="h-full w-full" />} title="No journal entries yet" description={'Every order ticket has a "Why this trade?" field — fill it in and it shows up here.'} />
        </Card>
      )}

      {(demo === "error" || liveError) && (
        <Card>
          <ErrorState title="Couldn't load your journal" description="Entries are stored locally and synced — sync failed this time." action={<RetryButton />} />
        </Card>
      )}

      {demo === "default" && !liveError && entries.length > 0 && <JournalClient entries={entries} live={usingLiveSupabase} />}
    </div>
  );
}
