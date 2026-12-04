import { CONFLICTS, FEATURES, JURISDICTIONS, PROVISIONS } from "./catalogue";
import { headingMatches } from "./extract";
import type {
  Amendment,
  Analysis,
  ConflictDef,
  ConflictRow,
  EffectiveProvision,
  Evidence,
  LibraryDoc,
  Provision,
  ProvisionParam,
  Risk,
} from "./types";

export const SOURCE_NOT_FOUND = "SOURCE NOT FOUND";

export function jurisdictionName(id: string): string {
  return JURISDICTIONS.find((j) => j.id === id)?.name ?? id;
}

export function toHours(param: ProvisionParam): number {
  if (param.unit === "days") return param.value * 24;
  if (param.unit === "years") return param.value * 24 * 365;
  return param.value;
}

export function formatParam(param: ProvisionParam): string {
  if (param.unit === "flag") return param.value >= 1 ? "Yes" : "No";
  return `${param.value} ${param.value === 1 ? param.unit.slice(0, -1) : param.unit}`;
}

/** Mandatory-rights rule: the shortest deadline always wins; a longer one never relaxes it. */
export function strictestDeadline(provisions: Provision[]): Provision | undefined {
  let best: Provision | undefined;
  for (const p of provisions) {
    if (!p.param || p.param.unit === "flag") continue;
    if (!best?.param || toHours(p.param) < toHours(best.param)) best = p;
  }
  return best;
}

export function applyAmendments(
  provisions: Provision[],
  amendments: Record<string, Amendment>,
): EffectiveProvision[] {
  return provisions.map((p) => {
    const am = amendments[p.id];
    if (!am) return { ...p, amended: false, originalSummary: p.summary };
    const next: EffectiveProvision = {
      ...p,
      summary: am.text,
      amended: true,
      originalSummary: p.summary,
    };
    if (p.param && am.paramValue !== undefined) {
      next.param = { ...p.param, value: am.paramValue };
    }
    return next;
  });
}

/** Evidence exists only when an uploaded document for the same instrument contains the clause. */
export function findEvidence(provision: Provision, docs: LibraryDoc[]): Evidence {
  for (const doc of docs) {
    if (doc.jurisdictionId !== provision.jurisdictionId) continue;
    if (doc.instrument !== provision.instrument) continue;
    const section = doc.sections.find((s) => headingMatches(s.heading, provision.matchLabel));
    if (section) {
      const excerpt = section.text.length > 320 ? `${section.text.slice(0, 320)}…` : section.text;
      return { found: true, docName: doc.name, heading: section.heading, excerpt };
    }
  }
  return { found: false };
}

function deadlineRisk(a: number, b: number): Risk {
  const ratio = Math.max(a, b) / Math.max(1, Math.min(a, b));
  if (ratio >= 10) return "High";
  if (ratio >= 2) return "Medium";
  return "Low";
}

export function evaluateConflict(
  def: ConflictDef,
  provisions: EffectiveProvision[],
  docs: LibraryDoc[],
  resolved: string[],
): ConflictRow | undefined {
  const a = provisions.find((p) => p.id === def.a);
  const b = provisions.find((p) => p.id === def.b);
  if (!a || !b) return undefined;

  let active = true;
  let risk = def.baseRisk;
  let resolution = def.resolution;
  let explanation = def.explanation;

  if (def.kind === "deadline" && a.param && b.param) {
    const ha = toHours(a.param);
    const hb = toHours(b.param);
    active = ha !== hb;
    risk = deadlineRisk(ha, hb);
    const strict = strictestDeadline([a, b]);
    const strictText = strict?.param ? formatParam(strict.param) : "the shortest deadline";
    explanation = `${def.explanation} (${a.clause}: ${formatParam(a.param)}; ${b.clause}: ${formatParam(b.param)}.)`;
    resolution = active
      ? `Run one incident clock set to the shortest deadline (${strictText}) and notify every authority inside it. A longer deadline never extends a shorter one.`
      : `Both deadlines are now ${strictText}; one incident clock covers both.`;
  } else if (b.param) {
    active = b.param.value > 0;
    if (!active) resolution = "The conflicting duty no longer applies under the simulated amendment.";
  }

  const status = !active ? "Aligned" : resolved.includes(def.id) ? "Resolved" : "Open";
  return {
    def,
    a,
    b,
    status,
    risk,
    explanation,
    resolution,
    evidenceA: findEvidence(a, docs),
    evidenceB: findEvidence(b, docs),
  };
}

export function buildRows(
  amendments: Record<string, Amendment>,
  docs: LibraryDoc[],
  resolved: string[],
): ConflictRow[] {
  const provisions = applyAmendments(PROVISIONS, amendments);
  return CONFLICTS.flatMap((def) => {
    const row = evaluateConflict(def, provisions, docs, resolved);
    return row ? [row] : [];
  });
}

export function detectFeatures(text: string): string[] {
  const lower = text.toLowerCase();
  return FEATURES.filter((f) => f.keywords.some((k) => lower.includes(k))).map((f) => f.id);
}

/** Demo rule set: a conflict applies when both jurisdictions are selected and a feature matches. */
export function matchConflicts(jurisdictionIds: string[], featureIds: string[]): string[] {
  return CONFLICTS.filter((def) => {
    const a = PROVISIONS.find((p) => p.id === def.a);
    const b = PROVISIONS.find((p) => p.id === def.b);
    if (!a || !b) return false;
    if (!jurisdictionIds.includes(a.jurisdictionId) || !jurisdictionIds.includes(b.jurisdictionId))
      return false;
    return def.features === "any" || def.features.some((f) => featureIds.includes(f));
  }).map((def) => def.id);
}

export type DiffPart = { type: "same" | "added" | "removed"; text: string };

export function wordDiff(before: string, after: string): DiffPart[] {
  const a = before.split(/\s+/).filter(Boolean);
  const b = after.split(/\s+/).filter(Boolean);
  const dp: number[][] = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0),
  );
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      dp[i]![j] =
        a[i] === b[j]
          ? (dp[i + 1]?.[j + 1] ?? 0) + 1
          : Math.max(dp[i + 1]?.[j] ?? 0, dp[i]?.[j + 1] ?? 0);
    }
  }
  const parts: DiffPart[] = [];
  const push = (type: DiffPart["type"], word: string) => {
    const last = parts[parts.length - 1];
    if (last && last.type === type) last.text += ` ${word}`;
    else parts.push({ type, text: word });
  };
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      push("same", a[i]!);
      i++;
      j++;
    } else if ((dp[i + 1]?.[j] ?? 0) >= (dp[i]?.[j + 1] ?? 0)) {
      push("removed", a[i]!);
      i++;
    } else {
      push("added", b[j]!);
      j++;
    }
  }
  while (i < a.length) push("removed", a[i++]!);
  while (j < b.length) push("added", b[j++]!);
  return parts;
}

export const DISCLAIMER =
  "LEXFORGE provides compliance-engineering drafts for informational and technical planning purposes only. It does not provide formal legal counsel. All legal interpretations require appropriate human legal review.";

function evidenceLine(label: string, e: Evidence): string {
  return e.found
    ? `- ${label}: found in uploaded document "${e.docName}" under "${e.heading}" — "${e.excerpt}"`
    : `- ${label}: ${SOURCE_NOT_FOUND}`;
}

export function buildReport(analysis: Analysis, rows: ConflictRow[], orgName: string): string {
  const mine = rows.filter((r) => analysis.conflictIds.includes(r.def.id));
  const open = mine.filter((r) => r.status === "Open");
  const count = (risk: Risk) => open.filter((r) => r.risk === risk).length;
  const lines: string[] = [
    `# LEXFORGE Compliance Report — ${analysis.productName}`,
    "",
    `Prepared for: ${orgName}`,
    `Analysis date: ${analysis.createdAt.slice(0, 10)}`,
    `Sector: ${analysis.sector}`,
    `Jurisdictions: ${analysis.jurisdictionIds.map(jurisdictionName).join(", ")}`,
    "",
    "> DEMO DATA: findings come from LEXFORGE's built-in demo rule set. Clause references are",
    "> unverified paraphrases, not statutory text, unless a source excerpt from an uploaded",
    "> document is shown.",
    "",
    "## 1. Regulatory findings",
    ...(mine.length === 0
      ? ["No conflicts in the demo rule set match this product."]
      : mine.map(
          (r, i) =>
            `${i + 1}. [${r.status} · ${r.risk} risk] ${r.def.type}: ${r.a.instrument} ${r.a.clause} vs ${r.b.instrument} ${r.b.clause}. ${r.explanation}`,
        )),
    "",
    "## 2. Source citations",
    ...mine.flatMap((r) => [
      evidenceLine(`${r.a.instrument}, ${r.a.clause}`, r.evidenceA),
      evidenceLine(`${r.b.instrument}, ${r.b.clause}`, r.evidenceB),
    ]),
    "",
    "## 3. Conflict matrix",
    "| Jurisdiction A | Clause A | Jurisdiction B | Clause B | Conflict type | Risk | Status |",
    "| --- | --- | --- | --- | --- | --- | --- |",
    ...mine.map(
      (r) =>
        `| ${jurisdictionName(r.a.jurisdictionId)} | ${r.a.clause} | ${jurisdictionName(r.b.jurisdictionId)} | ${r.b.clause} | ${r.def.type} | ${r.risk} | ${r.status} |`,
    ),
    "",
    "## 4. Risk assessment",
    `Open conflicts: ${open.length} (High: ${count("High")}, Medium: ${count("Medium")}, Low: ${count("Low")}).`,
    `Resolved or aligned: ${mine.length - open.length}.`,
    "",
    "## 5. Proposed solutions",
    ...mine.flatMap((r) => [
      `### ${r.def.type} — ${r.a.clause} / ${r.b.clause}`,
      `- Resolution: ${r.resolution}`,
      `- Technical recommendation: ${r.def.solution.recommendation}`,
      `- Data flow: ${r.def.solution.dataFlow}`,
      `- Security policy: ${r.def.solution.securityPolicy}`,
      `- Storage strategy: ${r.def.solution.storageStrategy}`,
      "",
    ]),
    "## Disclaimer",
    DISCLAIMER,
    "",
  ];
  return lines.join("\n");
}
