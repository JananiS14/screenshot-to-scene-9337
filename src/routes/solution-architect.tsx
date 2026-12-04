import { createFileRoute } from "@tanstack/react-router";
import { ChevronRight, Copy, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { pageHead } from "@/components/lex/head";
import { DemoTag, EmptyState, PageHeader, Panel, RiskBadge } from "@/components/lex/kit";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { COMPONENTS } from "@/domain/catalogue";
import type { ConflictRow, Solution } from "@/domain/types";
import { cn } from "@/lib/utils";
import { useWorkspace } from "@/state/store";

export const Route = createFileRoute("/solution-architect")({
  head: () =>
    pageHead(
      "AI Solution Architect",
      "Technical recommendations, data-flow architecture, security policies and storage strategies for each conflict.",
    ),
  component: SolutionArchitect,
});

const LANES: { title: string; ids: string[] }[] = [
  { title: "Entry", ids: ["gateway"] },
  { title: "Rights & deletion", ids: ["rights", "deletion", "retention"] },
  { title: "Data & transfers", ids: ["regional", "transfer", "analytics"] },
  { title: "Operations", ids: ["logs", "incident"] },
];

const TABS: { id: keyof Solution; label: string; heading: string }[] = [
  { id: "recommendation", label: "Recommendations", heading: "Technical recommendations" },
  { id: "securityPolicy", label: "Security policies", heading: "Security policies" },
  { id: "storageStrategy", label: "Data storage", heading: "Data storage strategies" },
  { id: "workaround", label: "Workarounds", heading: "Compliant technical workarounds" },
];

const touches = (row: ConflictRow, componentId: string) =>
  row.a.components.includes(componentId) || row.b.components.includes(componentId);

function SolutionArchitect() {
  const { rows } = useWorkspace();
  const open = rows.filter((r) => r.status === "Open");
  const [selected, setSelected] = useState("incident");
  const selectedComponent = COMPONENTS.find((c) => c.id === selected);
  const selectedRows = open.filter((r) => touches(r, selected));

  const copyAll = async () => {
    const text = open
      .map(
        (r) =>
          `${r.def.type} (${r.a.clause} / ${r.b.clause})\n- ${r.def.solution.recommendation}\n- ${r.def.solution.dataFlow}\n- ${r.def.solution.securityPolicy}\n- ${r.def.solution.storageStrategy}\n- ${r.def.solution.workaround}`,
      )
      .join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Architecture brief copied");
    } catch {
      toast.error("Copying is blocked in this browser. Use Compliance Reports to download instead.");
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Design"
        title="AI Solution Architect"
        description="Engineering drafts for every open conflict. These are produced by a fixed demo rule set, not a live AI model, and need legal review before use."
        actions={
          <Button variant="secondary" onClick={copyAll} disabled={open.length === 0}>
            <Copy /> Copy architecture brief
          </Button>
        }
      />

      <div className="glass mb-4 flex items-start gap-3 rounded-2xl p-4 text-sm">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-success" />
        <p className="text-muted-foreground">
          <span className="font-semibold text-foreground">Mandatory rights stay intact.</span> No draft
          here shortens an erasure right or extends a breach-notification deadline: the strictest rule
          always applies.
        </p>
      </div>

      {open.length === 0 ? (
        <Panel>
          <EmptyState title="No open conflicts">
            Every conflict is resolved or aligned, so there is nothing to design for.
          </EmptyState>
        </Panel>
      ) : (
        <>
          <Panel
            title="Data-flow architecture"
            description="Select a building block to see which conflicts shape it and how data should move."
            actions={<DemoTag label="Demo draft" />}
          >
            <div className="grid gap-3 lg:grid-cols-[repeat(4,minmax(0,1fr))]">
              {LANES.map((lane, i) => (
                <div key={lane.title} className="relative rounded-xl border border-border p-3">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {lane.title}
                  </p>
                  <div className="space-y-2">
                    {lane.ids.map((id) => {
                      const comp = COMPONENTS.find((c) => c.id === id);
                      if (!comp) return null;
                      const count = open.filter((r) => touches(r, id)).length;
                      return (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={selected === id}
                          onClick={() => setSelected(id)}
                          className={cn(
                            "w-full rounded-lg border p-3 text-left transition-colors",
                            selected === id
                              ? "border-primary bg-primary/15"
                              : "border-border hover:bg-accent",
                          )}
                        >
                          <span className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium text-foreground">{comp.name}</span>
                            {count > 0 && (
                              <span className="rounded-full bg-violet/25 px-2 text-xs font-semibold text-foreground">
                                {count}
                              </span>
                            )}
                          </span>
                          <span className="mt-0.5 block text-xs text-muted-foreground">{comp.role}</span>
                        </button>
                      );
                    })}
                  </div>
                  {i < LANES.length - 1 && (
                    <ChevronRight className="absolute -right-3.5 top-1/2 z-10 hidden size-5 -translate-y-1/2 text-primary lg:block" />
                  )}
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-xl border border-border p-4">
              <p className="text-sm font-semibold text-foreground">
                {selectedComponent?.name}: {selectedRows.length} open{" "}
                {selectedRows.length === 1 ? "conflict" : "conflicts"}
              </p>
              {selectedRows.length === 0 ? (
                <p className="mt-1 text-sm text-muted-foreground">
                  No open conflict changes this building block.
                </p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {selectedRows.map((r) => (
                    <li key={r.def.id} className="text-sm">
                      <span className="font-mono text-xs text-primary">
                        {r.a.clause} ↔ {r.b.clause}
                      </span>
                      <p className="text-muted-foreground">{r.def.solution.dataFlow}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Panel>

          <Tabs defaultValue="recommendation" className="mt-4">
            <TabsList className="h-auto flex-wrap justify-start">
              {TABS.map((t) => (
                <TabsTrigger key={t.id} value={t.id}>
                  {t.label}
                </TabsTrigger>
              ))}
            </TabsList>
            {TABS.map((t) => (
              <TabsContent key={t.id} value={t.id}>
                <Panel title={t.heading} actions={<DemoTag label="Demo draft" />}>
                  <ul className="grid gap-3 md:grid-cols-2">
                    {open.map((r) => (
                      <li key={r.def.id} className="rounded-xl border border-border p-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <RiskBadge risk={r.risk} />
                          <span className="font-mono text-xs text-muted-foreground">
                            {r.a.clause} ↔ {r.b.clause}
                          </span>
                        </div>
                        <p className="mt-2 text-sm font-medium text-foreground">{r.def.type}</p>
                        <p className="mt-1 text-sm text-muted-foreground">{r.def.solution[t.id]}</p>
                      </li>
                    ))}
                  </ul>
                </Panel>
              </TabsContent>
            ))}
          </Tabs>
        </>
      )}
    </>
  );
}
