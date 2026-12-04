import { createFileRoute } from "@tanstack/react-router";
import { AlertCircle, ArrowRight, GitCompareArrows, Loader2, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { pageHead } from "@/components/lex/head";
import {
  EmptyState,
  EvidenceBlock,
  PageHeader,
  Panel,
  RiskBadge,
  StatusBadge,
} from "@/components/lex/kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { COMPONENTS, JURISDICTIONS, PROVISIONS } from "@/domain/catalogue";
import { buildRows, findEvidence, formatParam, wordDiff } from "@/domain/engine";
import { cn } from "@/lib/utils";
import { useWorkspace } from "@/state/store";

export const Route = createFileRoute("/amendment-simulator")({
  head: () =>
    pageHead(
      "Amendment Simulator",
      "Inject a simulated regulatory amendment, compare old and new provisions and see what it changes.",
    ),
  component: AmendmentSimulator,
});

const provisionLabel = (id: string) => {
  const p = PROVISIONS.find((x) => x.id === id);
  if (!p) return id;
  const j = JURISDICTIONS.find((x) => x.id === p.jurisdictionId);
  return `${j?.short ?? ""} · ${p.instrument} · ${p.clause}`;
};

function AmendmentSimulator() {
  const { amendments, setAmendment, clearAmendment, docs, resolved } = useWorkspace();
  const [provisionId, setProvisionId] = useState("gdpr-33");
  const base = PROVISIONS.find((p) => p.id === provisionId);
  const [text, setText] = useState(base?.summary ?? "");
  const [paramValue, setParamValue] = useState(String(base?.param?.value ?? ""));
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const selectProvision = (id: string) => {
    const p = PROVISIONS.find((x) => x.id === id);
    const existing = amendments[id];
    setProvisionId(id);
    setText(existing?.text ?? p?.summary ?? "");
    setParamValue(String(existing?.paramValue ?? p?.param?.value ?? ""));
    setError("");
  };

  const active = amendments[provisionId];
  const comparison = useMemo(() => {
    if (!active) return null;
    const without = { ...amendments };
    delete without[provisionId];
    const before = buildRows(without, docs, resolved);
    const after = buildRows(amendments, docs, resolved);
    const affected = after
      .filter((r) => r.def.a === provisionId || r.def.b === provisionId)
      .map((r) => ({ after: r, before: before.find((b) => b.def.id === r.def.id) }));
    const componentIds = new Set<string>(base?.components ?? []);
    for (const { after: r } of affected) {
      for (const id of [...r.a.components, ...r.b.components]) componentIds.add(id);
    }
    return { affected, components: COMPONENTS.filter((c) => componentIds.has(c.id)) };
  }, [active, amendments, provisionId, docs, resolved, base]);

  if (!base) return null;
  const param = base.param;

  const inject = () => {
    if (text.trim().length < 10) {
      setError("Enter the simulated amended provision (at least 10 characters).");
      return;
    }
    let value: number | undefined;
    if (param) {
      value = Number(paramValue);
      if (paramValue.trim() === "" || !Number.isFinite(value) || value < 0) {
        setError(`Enter a valid number for "${param.label}".`);
        return;
      }
    }
    if (text.trim() === base.summary && (!param || value === param.value)) {
      setError("Change the provision text or its value before injecting.");
      return;
    }
    setError("");
    setLoading(true);
    timer.current = setTimeout(() => {
      setAmendment(
        {
          provisionId,
          text: text.trim(),
          createdAt: new Date().toISOString(),
          ...(value !== undefined ? { paramValue: value } : {}),
        },
        `${base.instrument} ${base.clause}`,
      );
      setLoading(false);
      toast.success("Amendment injected and conflicts re-analysed");
    }, 900);
  };

  return (
    <>
      <PageHeader
        eyebrow="Simulate"
        title="Amendment Simulator"
        description="Test a what-if change to a provision. Simulations affect every page until cleared, and never represent the law in force."
      />
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Inject a simulated amendment">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="provision">Provision to amend</Label>
              <Select value={provisionId} onValueChange={selectProvision}>
                <SelectTrigger id="provision">
                  <SelectValue>{provisionLabel(provisionId)}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {PROVISIONS.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {provisionLabel(p.id)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="rounded-xl border border-border p-3">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Current provision · demo paraphrase, not statutory text
              </p>
              <p className="mt-1 text-sm text-foreground">{base.summary}</p>
              {param && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {param.label}: <span className="font-mono text-foreground">{formatParam(param)}</span>
                </p>
              )}
              <div className="mt-3">
                <EvidenceBlock label="Source text for this clause" evidence={findEvidence(base, docs)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="amended">Simulated amended provision</Label>
              <Textarea id="amended" rows={4} value={text} onChange={(e) => setText(e.target.value)} />
            </div>
            {param &&
              (param.unit === "flag" ? (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-border p-3">
                  <Label htmlFor="flag">{param.label}</Label>
                  <Switch
                    id="flag"
                    checked={paramValue === "1"}
                    onCheckedChange={(on) => setParamValue(on ? "1" : "0")}
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <Label htmlFor="param">
                    {param.label} ({param.unit})
                  </Label>
                  <Input
                    id="param"
                    type="number"
                    min={0}
                    value={paramValue}
                    onChange={(e) => setParamValue(e.target.value)}
                  />
                </div>
              ))}
            {error && (
              <p role="alert" className="flex items-center gap-2 text-sm text-destructive">
                <AlertCircle className="size-4 shrink-0" /> {error}
              </p>
            )}
            <Button onClick={inject} disabled={loading} className="bg-brand glow text-primary-foreground">
              {loading ? <Loader2 className="animate-spin" /> : <GitCompareArrows />}
              {loading ? "Re-analysing…" : "Inject amendment & re-analyse"}
            </Button>
          </div>
        </Panel>

        <Panel title="Old vs. new provision">
          {loading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-16 animate-pulse rounded-xl bg-muted" />
              ))}
            </div>
          ) : !active || !comparison ? (
            <EmptyState title="No simulation for this provision">
              Edit the provision on the left and inject it to see the comparison.
            </EmptyState>
          ) : (
            <div className="space-y-4">
              <p className="rounded-xl border border-border p-3 text-sm leading-relaxed">
                {wordDiff(base.summary, active.text).map((part, i) => (
                  <span
                    key={i}
                    className={cn(
                      part.type === "added" && "rounded bg-success/20 px-0.5 text-success",
                      part.type === "removed" && "rounded bg-risk-high/15 px-0.5 text-risk-high line-through",
                    )}
                  >
                    {part.text}{" "}
                  </span>
                ))}
              </p>
              {param && active.paramValue !== undefined && (
                <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                  {param.label}:
                  <span className="font-mono text-foreground">{formatParam(param)}</span>
                  <ArrowRight className="size-4" />
                  <span className="font-mono text-primary">
                    {formatParam({ ...param, value: active.paramValue })}
                  </span>
                </p>
              )}
              <div>
                <p className="mb-2 text-sm font-semibold text-foreground">Re-analysis</p>
                {comparison.affected.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No conflict references this provision.</p>
                ) : (
                  <ul className="space-y-2">
                    {comparison.affected.map(({ before, after }) => (
                      <li key={after.def.id} className="rounded-xl border border-border p-3">
                        <p className="text-sm font-medium text-foreground">{after.def.type}</p>
                        <p className="font-mono text-xs text-muted-foreground">
                          {after.a.clause} ↔ {after.b.clause}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          {before && (
                            <>
                              <StatusBadge status={before.status} />
                              <RiskBadge risk={before.risk} />
                              <ArrowRight className="size-4 text-muted-foreground" />
                            </>
                          )}
                          <StatusBadge status={after.status} />
                          <RiskBadge risk={after.risk} />
                        </div>
                        <p className="mt-2 text-xs text-muted-foreground">{after.resolution}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div>
                <p className="mb-2 text-sm font-semibold text-foreground">
                  Affected architecture components
                </p>
                <ul className="flex flex-wrap gap-2">
                  {comparison.components.map((c) => (
                    <li
                      key={c.id}
                      className="rounded-full border border-violet/50 bg-violet/15 px-3 py-1 text-xs text-foreground"
                    >
                      {c.name}
                    </li>
                  ))}
                </ul>
              </div>
              <p className="text-xs text-muted-foreground">
                Keep live erasure and breach-notification controls at the strictest rule in force until
                legal review confirms the amendment has taken effect.
              </p>
            </div>
          )}
        </Panel>
      </div>

      <Panel title="Active simulations" className="mt-4">
        {Object.keys(amendments).length === 0 ? (
          <EmptyState title="No simulated amendments" />
        ) : (
          <ul className="divide-y divide-border">
            {Object.values(amendments).map((am) => (
              <li key={am.provisionId} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <button
                  type="button"
                  className="min-w-0 text-left text-sm text-foreground hover:text-primary"
                  onClick={() => selectProvision(am.provisionId)}
                >
                  {provisionLabel(am.provisionId)}
                </button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    clearAmendment(am.provisionId);
                    toast.success("Simulation removed");
                  }}
                >
                  <Trash2 /> Remove
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
