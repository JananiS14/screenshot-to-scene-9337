import { Link, createFileRoute } from "@tanstack/react-router";
import { AlertCircle, Loader2, ScanSearch } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { pageHead } from "@/components/lex/head";
import { DemoTag, EmptyState, PageHeader, Panel, RiskBadge, StatusBadge } from "@/components/lex/kit";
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
import { Textarea } from "@/components/ui/textarea";
import { FEATURES, JURISDICTIONS, SECTORS } from "@/domain/catalogue";
import { detectFeatures, matchConflicts } from "@/domain/engine";
import type { Analysis } from "@/domain/types";
import { cn } from "@/lib/utils";
import { useWorkspace } from "@/state/store";

export const Route = createFileRoute("/product-analyzer")({
  head: () =>
    pageHead(
      "Product Analyzer",
      "Describe a product, its features and jurisdictions to see which legal obligations collide.",
    ),
  component: ProductAnalyzer,
});

function Chip({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1.5 text-sm transition-colors",
        pressed
          ? "border-primary bg-primary/20 text-foreground"
          : "border-border text-muted-foreground hover:bg-accent hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

const toggle = (list: string[], id: string) =>
  list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

function ProductAnalyzer() {
  const { settings, addAnalysis, rows } = useWorkspace();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [featuresText, setFeaturesText] = useState("");
  const [featureIds, setFeatureIds] = useState<string[]>([]);
  const [sector, setSector] = useState("");
  const [jurisdictions, setJurisdictions] = useState<string[]>(settings.defaultJurisdictions);
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Analysis | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const problems: string[] = [];
    if (!name.trim()) problems.push("Enter a product name.");
    if (description.trim().length < 10) problems.push("Describe the product in at least 10 characters.");
    const allFeatures = [...new Set([...featureIds, ...detectFeatures(featuresText)])];
    if (allFeatures.length === 0)
      problems.push("Pick at least one feature area, or describe features the rule set recognises.");
    if (!sector) problems.push("Choose an industry sector.");
    if (jurisdictions.length < 2) problems.push("Select at least two jurisdictions to compare.");
    setErrors(problems);
    if (problems.length > 0) return;

    setLoading(true);
    setResult(null);
    timer.current = setTimeout(() => {
      const createdAt = new Date().toISOString();
      const analysis: Analysis = {
        id: `an-${createdAt}`,
        productName: name.trim(),
        description: description.trim(),
        featuresText: featuresText.trim(),
        featureIds: allFeatures,
        sector,
        jurisdictionIds: jurisdictions,
        conflictIds: matchConflicts(jurisdictions, allFeatures),
        createdAt,
        demo: false,
      };
      addAnalysis(analysis);
      setResult(analysis);
      setLoading(false);
      toast.success(`Analysis complete: ${analysis.conflictIds.length} conflicts matched`);
    }, 1100);
  };

  const resultRows = result ? rows.filter((r) => result.conflictIds.includes(r.def.id)) : [];

  return (
    <>
      <PageHeader
        eyebrow="Analyze"
        title="Product Analyzer"
        description="Describe your product and where it will operate. LEXFORGE checks it against the demo rule set and lists the obligations that collide."
      />
      <div className="grid gap-4 xl:grid-cols-5">
        <Panel title="Product details" className="xl:col-span-3">
          <form onSubmit={onSubmit} className="space-y-5" noValidate>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Product Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. PulsePay Wallet"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sector">Industry Sector</Label>
                <Select value={sector} onValueChange={setSector}>
                  <SelectTrigger id="sector">
                    <SelectValue placeholder="Choose a sector" />
                  </SelectTrigger>
                  <SelectContent>
                    {SECTORS.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Product Description</Label>
              <Textarea
                id="description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What the product does and whose data it handles"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="features">Proposed Product Features</Label>
              <Textarea
                id="features"
                rows={3}
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
                placeholder="e.g. users can delete their account; payments ledger; central analytics"
              />
              <div className="flex flex-wrap gap-2 pt-1" role="group" aria-label="Feature areas">
                {FEATURES.map((f) => (
                  <Chip
                    key={f.id}
                    pressed={featureIds.includes(f.id)}
                    onClick={() => setFeatureIds((l) => toggle(l, f.id))}
                  >
                    {f.label}
                  </Chip>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Applicable Jurisdictions</Label>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Applicable Jurisdictions">
                {JURISDICTIONS.map((j) => (
                  <Chip
                    key={j.id}
                    pressed={jurisdictions.includes(j.id)}
                    onClick={() => setJurisdictions((l) => toggle(l, j.id))}
                  >
                    {j.name}
                  </Chip>
                ))}
              </div>
            </div>
            {errors.length > 0 && (
              <div
                role="alert"
                className="rounded-xl border border-destructive/50 bg-destructive/10 p-3 text-sm text-foreground"
              >
                <p className="flex items-center gap-2 font-medium">
                  <AlertCircle className="size-4 text-destructive" /> Please fix the following
                </p>
                <ul className="mt-1 list-disc pl-6 text-muted-foreground">
                  {errors.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              </div>
            )}
            <Button type="submit" disabled={loading} className="bg-brand glow text-primary-foreground">
              {loading ? <Loader2 className="animate-spin" /> : <ScanSearch />}
              {loading ? "Analyzing…" : "Analyze Product"}
            </Button>
          </form>
        </Panel>

        <Panel title="Analysis result" className="xl:col-span-2" actions={<DemoTag label="Demo rule set" />}>
          {loading ? (
            <div className="space-y-3" aria-live="polite">
              <p className="text-sm text-muted-foreground">Comparing obligations across jurisdictions…</p>
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-16 animate-pulse rounded-xl bg-muted" />
              ))}
            </div>
          ) : !result ? (
            <EmptyState title="No analysis yet">
              Fill in the form and choose Analyze Product. Results come from a fixed demo rule set, not
              from a legal database.
            </EmptyState>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">{result.productName}</span> ·{" "}
                {resultRows.length} matched {resultRows.length === 1 ? "conflict" : "conflicts"}
              </p>
              {resultRows.length === 0 ? (
                <EmptyState title="No conflicts matched">
                  The demo rule set has no conflict for this combination. That is not a finding that
                  the product is compliant.
                </EmptyState>
              ) : (
                <ul className="space-y-2">
                  {resultRows.map((r) => (
                    <li key={r.def.id} className="rounded-xl border border-border p-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <RiskBadge risk={r.risk} />
                        <StatusBadge status={r.status} />
                      </div>
                      <p className="mt-2 text-sm font-medium text-foreground">{r.def.type}</p>
                      <p className="font-mono text-xs text-muted-foreground">
                        {r.a.clause} ↔ {r.b.clause}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
              <div className="flex flex-wrap gap-2">
                <Button asChild variant="secondary">
                  <Link to="/conflict-matrix">Open Conflict Matrix</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/compliance-reports" search={{ analysis: result.id }}>
                    View report
                  </Link>
                </Button>
              </div>
            </div>
          )}
        </Panel>
      </div>
    </>
  );
}
