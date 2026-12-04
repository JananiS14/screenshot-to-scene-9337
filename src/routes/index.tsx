import { ClientOnly, Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { AlertTriangle, ArrowRight, CheckCircle2, Scale, ShieldAlert } from "lucide-react";
import type { ComponentType } from "react";

import { RiskDonut, TypeBars } from "@/components/lex/dashboard-charts";
import { pageHead } from "@/components/lex/head";
import { DemoTag, EmptyState, PageHeader, Panel } from "@/components/lex/kit";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { JURISDICTIONS, PROVISIONS } from "@/domain/catalogue";
import type { Risk } from "@/domain/types";
import { formatDate, useWorkspace } from "@/state/store";

// The home route ships no og:image, so serve-time hosting can inject the project's social preview.
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Dashboard",
      "Regulations analysed, detected legal conflicts, high-risk obligations and recent analyses at a glance.",
    ),
  component: Dashboard,
});

function Stat({
  label,
  value,
  hint,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  hint: string;
  icon: ComponentType<{ className?: string }>;
  tone: string;
}) {
  return (
    <div className="glass animate-rise rounded-2xl p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{label}</p>
        <Icon className={`size-5 shrink-0 ${tone}`} />
      </div>
      <p className="mt-3 font-display text-4xl font-semibold text-foreground">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

const RISKS: Risk[] = ["High", "Medium", "Low"];

function Dashboard() {
  const { rows, analyses, docs, activity } = useWorkspace();
  const navigate = useNavigate();

  const open = rows.filter((r) => r.status === "Open");
  const instruments = new Set(PROVISIONS.map((p) => p.instrument));
  const riskData = RISKS.map((risk) => ({
    risk,
    value: open.filter((r) => r.risk === risk).length,
  })).filter((d) => d.value > 0);
  const types = [...new Set(rows.map((r) => r.def.type))];
  const typeData = types.map((type) => ({
    type,
    open: open.filter((r) => r.def.type === type).length,
  }));

  return (
    <>
      <PageHeader
        eyebrow="Overview"
        title="Compliance dashboard"
        description="One Product. Multiple Laws. Zero Blind Spots."
        actions={
          <Button asChild className="bg-brand glow text-primary-foreground">
            <Link to="/product-analyzer">
              Analyze a product <ArrowRight />
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Total Regulations Analyzed"
          value={instruments.size}
          hint={`${PROVISIONS.length} demo provisions tracked`}
          icon={Scale}
          tone="text-primary"
        />
        <Stat
          label="Detected Legal Conflicts"
          value={open.length}
          hint="Open in the demo rule set"
          icon={AlertTriangle}
          tone="text-risk-medium"
        />
        <Stat
          label="High Risk Obligations"
          value={open.filter((r) => r.risk === "High").length}
          hint="Open conflicts rated High"
          icon={ShieldAlert}
          tone="text-risk-high"
        />
        <Stat
          label="Resolved Conflicts"
          value={rows.length - open.length}
          hint="Marked resolved or aligned"
          icon={CheckCircle2}
          tone="text-success"
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel
          title="Open conflicts by risk"
          description="Select a segment to open the matrix filtered to that risk."
          actions={<DemoTag />}
        >
          {riskData.length === 0 ? (
            <EmptyState title="No open conflicts" />
          ) : (
            <div className="grid items-center gap-4 sm:grid-cols-[1fr_auto]">
              <ClientOnly fallback={<Skeleton className="h-[220px] w-full rounded-xl" />}>
                <RiskDonut
                  data={riskData}
                  onSelect={(risk) => navigate({ to: "/conflict-matrix", search: { risk } })}
                />
              </ClientOnly>
              <ul className="space-y-2 text-sm">
                {riskData.map((d) => (
                  <li key={d.risk}>
                    <Link
                      to="/conflict-matrix"
                      search={{ risk: d.risk }}
                      className="flex items-center justify-between gap-6 rounded-lg px-3 py-1.5 hover:bg-accent"
                    >
                      <span className="text-muted-foreground">{d.risk} risk</span>
                      <span className="font-semibold text-foreground">{d.value}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Panel>
        <Panel title="Open conflicts by type" actions={<DemoTag />}>
          <ClientOnly fallback={<Skeleton className="h-[220px] w-full rounded-xl" />}>
            <TypeBars data={typeData} />
          </ClientOnly>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel
          title="Recent Analysis History"
          className="xl:col-span-2"
          actions={
            <Button asChild variant="outline" size="sm">
              <Link to="/compliance-reports">All reports</Link>
            </Button>
          }
        >
          <ul className="divide-y divide-border">
            {analyses.slice(0, 6).map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 font-medium text-foreground">
                    {a.productName}
                    {a.demo && <DemoTag label="Sample" />}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {a.sector} · {a.jurisdictionIds.length} jurisdictions · {formatDate(a.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-muted-foreground">
                    {a.conflictIds.length} conflicts
                  </span>
                  <Button asChild variant="secondary" size="sm">
                    <Link to="/compliance-reports" search={{ analysis: a.id }}>
                      View report
                    </Link>
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Latest Regulatory Updates" description="No live regulatory feed is connected.">
          <ul className="space-y-3">
            {activity.slice(0, 6).map((item) => (
              <li key={item.id} className="rounded-xl border border-border p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-muted-foreground">{formatDate(item.at)}</p>
                  {item.demo ? <DemoTag label="Sample" /> : null}
                </div>
                <p className="mt-1 text-sm font-medium text-foreground">{item.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{item.detail}</p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel
        title="Global Regulatory Coverage"
        description="Demo provisions tracked per jurisdiction, and how many have a source document uploaded."
        className="mt-4"
        actions={<DemoTag />}
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {JURISDICTIONS.map((j) => {
            const count = PROVISIONS.filter((p) => p.jurisdictionId === j.id).length;
            const sources = docs.filter((d) => d.jurisdictionId === j.id).length;
            return (
              <div key={j.id} className="rounded-xl border border-border p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="min-w-0 truncate font-medium text-foreground">{j.name}</p>
                  <span className="font-mono text-xs text-primary">{j.short}</span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="bg-brand h-full rounded-full"
                    style={{ width: `${Math.min(100, count * 25)}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {count} provisions · {sources} source {sources === 1 ? "document" : "documents"}
                </p>
              </div>
            );
          })}
        </div>
      </Panel>
    </>
  );
}
