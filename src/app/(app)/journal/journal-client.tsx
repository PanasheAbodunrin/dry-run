"use client";

import { useMemo, useState } from "react";
import { Tabs, Segmented } from "@/components/ui-client";
import { Card, PnlText, Tag, ConfidenceDots } from "@/components/ui";
import { tagInsights, type JournalEntry } from "@/lib/data";

export function JournalClient({ entries, live }: { entries: JournalEntry[]; live: boolean }) {
  const [tab, setTab] = useState<"entries" | "insights">("entries");
  const [filter, setFilter] = useState<"all" | "wins" | "losses">("all");
  const [tagFilter, setTagFilter] = useState("All tags");
  const [selectedId, setSelectedId] = useState(entries[0].id);

  const allTags = useMemo(() => ["All tags", ...Array.from(new Set(entries.flatMap((e) => e.tags)))], [entries]);

  // Mock mode keeps the handcrafted tagInsights table (richer than the 4
  // sample entries it's illustrating). Live mode computes real per-tag win
  // rate / avg P&L from the user's own journal entries instead.
  const computedTagInsights = useMemo(() => {
    const byTag = new Map<string, JournalEntry[]>();
    for (const e of entries) for (const t of e.tags) {
      if (!byTag.has(t)) byTag.set(t, []);
      byTag.get(t)!.push(e);
    }
    return Array.from(byTag.entries())
      .map(([tag, es]) => ({
        tag,
        trades: es.length,
        winRate: Math.round((es.filter((e) => e.pnlAbs > 0).length / es.length) * 100),
        avgReturn: es.reduce((s, e) => s + e.pnlAbs, 0) / es.length,
      }))
      .sort((a, b) => b.trades - a.trades);
  }, [entries]);

  const insights = live ? computedTagInsights : tagInsights;

  const filtered = useMemo(() => {
    return entries.filter((e) => {
      if (filter === "wins" && e.pnlAbs <= 0) return false;
      if (filter === "losses" && e.pnlAbs >= 0) return false;
      if (tagFilter !== "All tags" && !e.tags.includes(tagFilter)) return false;
      return true;
    });
  }, [entries, filter, tagFilter]);

  const selected = filtered.find((e) => e.id === selectedId) ?? filtered[0];

  return (
    <div>
      <div className="mb-4">
        <Tabs value={tab} onChange={setTab} options={[{ value: "entries", label: "Entries" }, { value: "insights", label: "Insights" }]} />
      </div>

      {tab === "entries" ? (
        <>
          <div className="mb-4 flex flex-wrap gap-3">
            <Segmented size="sm" value={filter} onChange={setFilter} options={[{ value: "all", label: "All" }, { value: "wins", label: "Wins" }, { value: "losses", label: "Losses" }]} />
            <Segmented size="sm" value={tagFilter} onChange={setTagFilter} options={allTags.map((t) => ({ value: t, label: t }))} />
          </div>

          {filtered.length === 0 ? (
            <Card className="p-8 text-center text-sm text-text-secondary">No entries match that filter.</Card>
          ) : (
            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[320px_1fr]">
              <Card className="p-1">
                {filtered.map((e) => (
                  <button
                    key={e.id}
                    onClick={() => setSelectedId(e.id)}
                    className={`flex w-full flex-col gap-0.5 rounded-md px-3 py-3 text-left border-b border-border last:border-none ${selected?.id === e.id ? "bg-accent-wash" : "hover:bg-surface-3"}`}
                  >
                    <div className="flex justify-between">
                      <span className="text-[13.5px] font-bold">{e.symbol}</span>
                      <PnlText abs={e.pnlAbs} showPct={false} />
                    </div>
                    <p className="line-clamp-2 text-[13px] text-text-secondary">{e.thesis}</p>
                    <div className="mt-0.5 flex items-center justify-between">
                      <Tag>{e.tags[0]}</Tag>
                      <span className="text-[11px] text-text-tertiary">{e.date}</span>
                    </div>
                  </button>
                ))}
              </Card>

              {selected && (
                <Card className="p-5">
                  <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-[17px] font-semibold">
                        {selected.symbol} — {selected.side === "buy" ? "bought" : selected.side === "sell" ? "sold" : "hedged"}
                        {selected.qty ? ` ${selected.qty}${selected.price !== undefined ? ` @ $${selected.price.toFixed(2)}` : ""}` : ""}
                      </h3>
                      <div className="mt-0.5 text-xs text-text-tertiary">{selected.date}</div>
                    </div>
                    <PnlText abs={selected.pnlAbs} showPct={false} large />
                  </div>

                  <div className="mb-4 flex gap-6">
                    <div>
                      <div className="caption text-[11px] font-semibold tracking-wider text-text-tertiary uppercase">Confidence</div>
                      <div className="mt-1.5">
                        <ConfidenceDots value={selected.confidence} />
                      </div>
                    </div>
                    <div>
                      <div className="caption text-[11px] font-semibold tracking-wider text-text-tertiary uppercase">Tags</div>
                      <div className="mt-1.5 flex gap-1.5">
                        {selected.tags.map((t) => (
                          <Tag key={t}>{t}</Tag>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mb-1 text-[11px] font-semibold tracking-wider text-text-tertiary uppercase">Thesis</div>
                  <p className="mb-4 text-sm text-text-secondary">{selected.thesis}</p>

                  {selected.review && (
                    <>
                      <div className="mb-1 text-[11px] font-semibold tracking-wider text-text-tertiary uppercase">Post-trade review</div>
                      <p className="text-sm text-text-secondary">{selected.review}</p>
                    </>
                  )}
                </Card>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-[480px] border-collapse text-[13.5px]">
            <thead>
              <tr>
                <th className="border-b border-border bg-surface-2 px-4 py-2.5 text-left text-[11px] font-bold tracking-wider text-text-tertiary uppercase">Tag</th>
                <th className="border-b border-border bg-surface-2 px-4 py-2.5 text-right text-[11px] font-bold tracking-wider text-text-tertiary uppercase">Trades</th>
                <th className="border-b border-border bg-surface-2 px-4 py-2.5 text-right text-[11px] font-bold tracking-wider text-text-tertiary uppercase">Win rate</th>
                <th className="border-b border-border bg-surface-2 px-4 py-2.5 text-right text-[11px] font-bold tracking-wider text-text-tertiary uppercase">{live ? "Avg P&L" : "Avg return"}</th>
              </tr>
            </thead>
            <tbody>
              {insights.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-sm text-text-secondary">No tagged trades yet.</td>
                </tr>
              ) : (
                insights.map((row) => (
                  <tr key={row.tag} className="border-b border-border last:border-none hover:bg-surface-3">
                    <td className="px-4 py-2.5">
                      <Tag>{row.tag}</Tag>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular">{row.trades}</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular">{row.winRate}%</td>
                    <td className="px-4 py-2.5 text-right">
                      {live ? <PnlText abs={row.avgReturn} showPct={false} /> : <PnlText abs={row.avgReturn} showAbs={false} pct={row.avgReturn} />}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
