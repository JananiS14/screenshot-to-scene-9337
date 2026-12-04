import { Link, createFileRoute } from "@tanstack/react-router";
import { Check, RotateCcw, Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { pageHead } from "@/components/lex/head";
import {
  ClauseRef,
  DemoTag,
  EmptyState,
  EvidenceBlock,
  PageHeader,
  Panel,
  RiskBadge,
  StatusBadge,
} from "@/components/lex/kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { JURISDICTIONS } from "@/domain/catalogue";
import { jurisdictionName } from "@/domain/engine";
import type { ConflictRow, ConflictStatus, Risk } from "@/domain/types";
import { useWorkspace } from "@/state/store";

type MatrixSearch = { q?: string; risk?: Risk; status?: ConflictStatus; jurisdiction?: string };

const RISKS: Risk[] = ["High", "Medium", "Low"];
const STATUSES: ConflictStatus[] = ["Open", "Resolved", "Aligned"];

function parseSearch(search: Record<string, unknown>): MatrixSearch {
  const out: MatrixSearch = {};
  const q = search["q"];
  if (typeof q === "string" && q) out.q = q;
  const risk = RISKS.find((r) => r === search["risk"]);
  if (risk) out.risk = risk;
  const status = STATUSES.find((s) => s === search["status"]);
  if (status) out.status = status;
  const jurisdiction = JURISDICTIONS.find((j) => j.id === search["jurisdiction"]);
  if (jurisdiction) out.jurisdiction = jurisdiction.id;
  return out;
}

export const Route = createFileRoute("/conflict-matrix")({
  validateSearch: parseSearch,
  head: () =>
    pageHead(
      "Conflict Matrix",
      "Side-by-side comparison of colliding provisions with evidence, risk level and suggested resolution.",
    ),
  component: ConflictMatrix,
});

function RowActions({ row }: { row: ConflictRow }) {
  const { toggleResolved } = useWorkspace();
  return (
    <div className="flex flex-wrap gap-2">
      {row.status !== "Aligned" && (
        <Button
          size="sm"
          variant={row.status === "Open" ? "secondary" : "outline"}
          onClick={() => {
            toggleResolved(row.def.id);
            toast.success(row.status === "Open" ? "Marked as resolved" : "Reopened");
          }}
        >
          {row.status === "Open" ? <Check /> : <RotateCcw />}
          {row.status === "Open" ? "Mark resolved" : "Reopen"}
        </Button>
      )}
      <Button asChild size="sm" variant="ghost">
        <Link to="/solution-architect">Solution</Link>
      </Button>
    </div>
  );
}

function ConflictMatrix() {
  const { rows } = useWorkspace();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [text, setText] = useState(search.q ?? "");

  const update = (patch: Record<string, string>) =>
    navigate({ to: ".", replace: true, search: (prev) => parseSearch({ ...prev, ...patch }) });

  const needle = (search.q ?? "").toLowerCase();
  const filtered = rows.filter((r) => {
    if (search.risk && r.risk !== search.risk) return false;
    if (search.status && r.status !== search.status) return false;
    if (
      search.jurisdiction &&
      r.a.jurisdictionId !== search.jurisdiction &&
      r.b.jurisdictionId !== search.jurisdiction
    )
      return false;
    if (!needle) return true;
    return [
      r.def.type,
      r.explanation,
      r.resolution,
      r.a.clause,
      r.a.instrument,
      r.b.clause,
      r.b.instrument,
      jurisdictionName(r.a.jurisdictionId),
      jurisdictionName(r.b.jurisdictionId),
    ]
      .join(" ")
      .toLowerCase()
      .includes(needle);
  });
  const hasFilters = Boolean(search.q || search.risk || search.status || search.jurisdiction);

  return (
    <>
      <PageHeader
        eyebrow="Compare"
        title="Conflict Matrix"
        description="Each row pairs two provisions that pull in different directions. Evidence is shown only when the clause is found in a document you uploaded."
        actions={<DemoTag label="Demo rule set" />}
      />
      <Panel>
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto_auto_auto_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search conflicts"
              placeholder="Search clauses, jurisdictions, conflict types…"
              className="pl-9"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                update({ q: e.target.value });
              }}
            />
          </div>
          <Select value={search.risk ?? "all"} onValueChange={(v) => update({ risk: v === "all" ? "" : v })}>
            <SelectTrigger aria-label="Filter by risk" className="md:w-36">
              <SelectValue>{search.risk ? `${search.risk} risk` : "All risks"}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All risks</SelectItem>
              {RISKS.map((r) => (
                <SelectItem key={r} value={r}>
                  {r} risk
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={search.status ?? "all"}
            onValueChange={(v) => update({ status: v === "all" ? "" : v })}
          >
            <SelectTrigger aria-label="Filter by status" className="md:w-36">
              <SelectValue>{search.status ?? "All statuses"}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={search.jurisdiction ?? "all"}
            onValueChange={(v) => update({ jurisdiction: v === "all" ? "" : v })}
          >
            <SelectTrigger aria-label="Filter by jurisdiction" className="md:w-52">
              <SelectValue>
                {search.jurisdiction ? jurisdictionName(search.jurisdiction) : "All jurisdictions"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All jurisdictions</SelectItem>
              {JURISDICTIONS.map((j) => (
                <SelectItem key={j.id} value={j.id}>
                  {j.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            disabled={!hasFilters}
            onClick={() => {
              setText("");
              navigate({ to: ".", replace: true, search: {} });
            }}
          >
            Clear
          </Button>
        </div>
        <p className="mt-3 text-xs text-muted-foreground" aria-live="polite">
          Showing {filtered.length} of {rows.length} conflicts
        </p>
      </Panel>

      {filtered.length === 0 ? (
        <Panel className="mt-4">
          <EmptyState title="No conflicts match these filters">Change or clear the filters.</EmptyState>
        </Panel>
      ) : (
        <>
          <Panel className="mt-4 hidden p-0 2xl:block">
            <div className="overflow-x-auto">
              <Table className="min-w-[1320px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Jurisdiction A</TableHead>
                    <TableHead className="w-[210px]">Statutory Clause A</TableHead>
                    <TableHead>Jurisdiction B</TableHead>
                    <TableHead className="w-[210px]">Statutory Clause B</TableHead>
                    <TableHead>Conflict Type</TableHead>
                    <TableHead className="w-[230px]">Conflict Explanation</TableHead>
                    <TableHead className="w-[220px]">Evidence</TableHead>
                    <TableHead>Risk Level</TableHead>
                    <TableHead className="w-[250px]">Suggested Resolution</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((r) => (
                    <TableRow key={r.def.id} className="align-top">
                      <TableCell className="font-medium">{jurisdictionName(r.a.jurisdictionId)}</TableCell>
                      <TableCell className="whitespace-normal">
                        <ClauseRef provision={r.a} />
                      </TableCell>
                      <TableCell className="font-medium">{jurisdictionName(r.b.jurisdictionId)}</TableCell>
                      <TableCell className="whitespace-normal">
                        <ClauseRef provision={r.b} />
                      </TableCell>
                      <TableCell className="whitespace-normal text-sm">{r.def.type}</TableCell>
                      <TableCell className="whitespace-normal text-xs text-muted-foreground">
                        {r.explanation}
                      </TableCell>
                      <TableCell className="space-y-2 whitespace-normal">
                        <EvidenceBlock label={`A · ${r.a.clause}`} evidence={r.evidenceA} />
                        <EvidenceBlock label={`B · ${r.b.clause}`} evidence={r.evidenceB} />
                      </TableCell>
                      <TableCell>
                        <RiskBadge risk={r.risk} />
                      </TableCell>
                      <TableCell className="whitespace-normal text-xs text-foreground/90">
                        {r.resolution}
                      </TableCell>
                      <TableCell className="space-y-2">
                        <StatusBadge status={r.status} />
                        <RowActions row={r} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Panel>

          <div className="mt-4 space-y-4 2xl:hidden">
            {filtered.map((r) => (
              <Panel key={r.def.id}>
                <div className="flex flex-wrap items-center gap-2">
                  <RiskBadge risk={r.risk} />
                  <StatusBadge status={r.status} />
                  <p className="text-sm font-semibold text-foreground">{r.def.type}</p>
                </div>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div>
                    <p className="mb-1 text-xs uppercase tracking-wide text-muted-foreground">
                      Jurisdiction A · {jurisdictionName(r.a.jurisdictionId)}
                    </p>
                    <ClauseRef provision={r.a} />
                  </div>
                  <div>
                    <p className="mb-1 text-xs uppercase tracking-wide text-muted-foreground">
                      Jurisdiction B · {jurisdictionName(r.b.jurisdictionId)}
                    </p>
                    <ClauseRef provision={r.b} />
                  </div>
                </div>
                <p className="mt-4 text-xs uppercase tracking-wide text-muted-foreground">
                  Conflict explanation
                </p>
                <p className="text-sm text-foreground/90">{r.explanation}</p>
                <div className="mt-3 grid gap-2 md:grid-cols-2">
                  <EvidenceBlock label={`Evidence A · ${r.a.clause}`} evidence={r.evidenceA} />
                  <EvidenceBlock label={`Evidence B · ${r.b.clause}`} evidence={r.evidenceB} />
                </div>
                <p className="mt-4 text-xs uppercase tracking-wide text-muted-foreground">
                  Suggested resolution
                </p>
                <p className="mb-3 text-sm text-foreground/90">{r.resolution}</p>
                <RowActions row={r} />
              </Panel>
            ))}
          </div>
        </>
      )}
    </>
  );
}
