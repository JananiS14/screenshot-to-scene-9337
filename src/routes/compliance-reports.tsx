import { createFileRoute } from "@tanstack/react-router";
import { Download, Printer } from "lucide-react";
import { toast } from "sonner";

import { pageHead } from "@/components/lex/head";
import {
  DemoTag,
  EmptyState,
  EvidenceBlock,
  PageHeader,
  Panel,
  RiskBadge,
  StatusBadge,
} from "@/components/lex/kit";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DISCLAIMER, buildReport, jurisdictionName } from "@/domain/engine";
import type { Risk } from "@/domain/types";
import { formatDate, useWorkspace } from "@/state/store";

type ReportSearch = { analysis?: string };

export const Route = createFileRoute("/compliance-reports")({
  validateSearch: (search: Record<string, unknown>): ReportSearch => {
    const analysis = search["analysis"];
    return typeof analysis === "string" && analysis ? { analysis } : {};
  },
  head: () =>
    pageHead(
      "Compliance Reports",
      "Reports with regulatory findings, source citations, conflict matrices, risk assessments and proposed solutions.",
    ),
  component: ComplianceReports,
});

const RISKS: Risk[] = ["High", "Medium", "Low"];

function ComplianceReports() {
  const { analyses, rows, settings } = useWorkspace();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const analysis = analyses.find((a) => a.id === search.analysis) ?? analyses[0];

  if (!analysis) {
    return (
      <Panel>
        <EmptyState title="No analyses yet">Run the Product Analyzer to create a report.</EmptyState>
      </Panel>
    );
  }

  const mine = rows.filter((r) => analysis.conflictIds.includes(r.def.id));
  const open = mine.filter((r) => r.status === "Open");

  const download = () => {
    const blob = new Blob([buildReport(analysis, rows, settings.orgName)], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lexforge-report-${analysis.productName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Report downloaded");
  };

  return (
    <>
      <PageHeader
        eyebrow="Report"
        title="Compliance Reports"
        description="A structured report for each analysis, ready to hand to legal reviewers."
        actions={
          <>
            <Button variant="secondary" onClick={download}>
              <Download /> Download report
            </Button>
            <Button variant="outline" onClick={() => window.print()}>
              <Printer /> Print
            </Button>
          </>
        }
      />
      <Panel className="mb-4">
        <div className="grid gap-3 md:grid-cols-[minmax(0,24rem)_1fr] md:items-center">
          <Select
            value={analysis.id}
            onValueChange={(id) => navigate({ to: ".", search: { analysis: id } })}
          >
            <SelectTrigger aria-label="Choose analysis">
              <SelectValue>
                {analysis.productName} · {formatDate(analysis.createdAt)}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {analyses.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.productName} · {formatDate(a.createdAt)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-sm text-muted-foreground">
            {analysis.sector} · {analysis.jurisdictionIds.map(jurisdictionName).join(", ")}
          </p>
        </div>
      </Panel>

      <Panel
        title={`Compliance report — ${analysis.productName}`}
        description={`Prepared for ${settings.orgName} · ${formatDate(analysis.createdAt)}`}
        actions={<DemoTag label={analysis.demo ? "Sample analysis" : "Demo rule set"} />}
      >
        <p className="rounded-xl border border-violet/40 bg-violet/10 p-3 text-sm text-muted-foreground">
          Findings come from LEXFORGE's built-in demo rule set. Clause references are unverified
          paraphrases, not statutory text, unless a source excerpt from an uploaded document is shown.
        </p>

        <h3 className="mt-6 text-base font-semibold text-foreground">1. Regulatory findings</h3>
        {mine.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">
            No conflicts in the demo rule set match this product. That is not a finding of compliance.
          </p>
        ) : (
          <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
            {mine.map((r) => (
              <li key={r.def.id}>
                <span className="font-medium text-foreground">{r.def.type}.</span> {r.explanation}
              </li>
            ))}
          </ol>
        )}

        <h3 className="mt-6 text-base font-semibold text-foreground">2. Source citations</h3>
        <div className="mt-2 grid gap-2 md:grid-cols-2">
          {mine.flatMap((r) => [
            <EvidenceBlock
              key={`${r.def.id}-a`}
              label={`${r.a.instrument}, ${r.a.clause}`}
              evidence={r.evidenceA}
            />,
            <EvidenceBlock
              key={`${r.def.id}-b`}
              label={`${r.b.instrument}, ${r.b.clause}`}
              evidence={r.evidenceB}
            />,
          ])}
        </div>

        <h3 className="mt-6 text-base font-semibold text-foreground">3. Conflict matrix</h3>
        <div className="mt-2 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Jurisdiction A</TableHead>
                <TableHead>Clause A</TableHead>
                <TableHead>Jurisdiction B</TableHead>
                <TableHead>Clause B</TableHead>
                <TableHead>Conflict type</TableHead>
                <TableHead>Risk</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mine.map((r) => (
                <TableRow key={r.def.id}>
                  <TableCell>{jurisdictionName(r.a.jurisdictionId)}</TableCell>
                  <TableCell className="font-mono text-xs">{r.a.clause}</TableCell>
                  <TableCell>{jurisdictionName(r.b.jurisdictionId)}</TableCell>
                  <TableCell className="font-mono text-xs">{r.b.clause}</TableCell>
                  <TableCell>{r.def.type}</TableCell>
                  <TableCell>
                    <RiskBadge risk={r.risk} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={r.status} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <h3 className="mt-6 text-base font-semibold text-foreground">4. Risk assessment</h3>
        <div className="mt-2 grid gap-3 sm:grid-cols-4">
          {RISKS.map((risk) => (
            <div key={risk} className="rounded-xl border border-border p-3">
              <p className="text-xs text-muted-foreground">Open · {risk}</p>
              <p className="font-display text-2xl font-semibold text-foreground">
                {open.filter((r) => r.risk === risk).length}
              </p>
            </div>
          ))}
          <div className="rounded-xl border border-border p-3">
            <p className="text-xs text-muted-foreground">Resolved or aligned</p>
            <p className="font-display text-2xl font-semibold text-foreground">
              {mine.length - open.length}
            </p>
          </div>
        </div>

        <h3 className="mt-6 text-base font-semibold text-foreground">5. Proposed solutions</h3>
        <ul className="mt-2 space-y-3">
          {mine.map((r) => (
            <li key={r.def.id} className="rounded-xl border border-border p-4 text-sm">
              <p className="font-medium text-foreground">
                {r.def.type}{" "}
                <span className="font-mono text-xs text-muted-foreground">
                  {r.a.clause} ↔ {r.b.clause}
                </span>
              </p>
              <p className="mt-1 text-muted-foreground">{r.resolution}</p>
              <p className="mt-1 text-muted-foreground">{r.def.solution.recommendation}</p>
            </li>
          ))}
        </ul>

        <p className="mt-6 border-t border-border pt-4 text-xs text-muted-foreground">{DISCLAIMER}</p>
      </Panel>
    </>
  );
}
