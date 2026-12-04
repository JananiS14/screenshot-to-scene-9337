import { FileCheck2, FlaskConical, SearchX } from "lucide-react";
import type { ReactNode } from "react";

import { SOURCE_NOT_FOUND } from "@/domain/engine";
import type { ConflictStatus, EffectiveProvision, Evidence, Risk } from "@/domain/types";
import { cn } from "@/lib/utils";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="animate-rise mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">{eyebrow}</p>
        <h1 className="mt-1 text-3xl font-semibold text-foreground md:text-4xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{description}</p>
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function Panel({
  title,
  description,
  actions,
  className,
  children,
}: {
  title?: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("glass animate-rise min-w-0 rounded-2xl p-5", className)}>
      {title ? (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-foreground">{title}</h2>
            {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
          </div>
          {actions}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function DemoTag({ className, label = "Demo data" }: { className?: string; label?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full border border-violet/50 bg-violet/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-foreground",
        className,
      )}
    >
      <FlaskConical className="size-3" aria-hidden />
      {label}
    </span>
  );
}

const riskClass: Record<Risk, string> = {
  High: "border-risk-high/50 bg-risk-high/15 text-risk-high",
  Medium: "border-risk-medium/50 bg-risk-medium/15 text-risk-medium",
  Low: "border-risk-low/50 bg-risk-low/15 text-risk-low",
};

export function RiskBadge({ risk }: { risk: Risk }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        riskClass[risk],
      )}
    >
      {risk}
    </span>
  );
}

const statusClass: Record<ConflictStatus, string> = {
  Open: "border-primary/50 bg-primary/15 text-primary",
  Resolved: "border-success/50 bg-success/15 text-success",
  Aligned: "border-border bg-muted text-muted-foreground",
};

export function StatusBadge({ status }: { status: ConflictStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        statusClass[status],
      )}
    >
      {status}
    </span>
  );
}

/** Evidence is shown only when it was found in a document the user uploaded. */
export function EvidenceBlock({ label, evidence }: { label: string; evidence: Evidence }) {
  if (!evidence.found) {
    return (
      <div className="rounded-lg border border-dashed border-risk-medium/60 bg-risk-medium/10 p-2.5">
        <p className="text-[11px] text-muted-foreground">{label}</p>
        <p className="mt-0.5 flex items-center gap-1.5 font-mono text-xs font-semibold text-risk-medium">
          <SearchX className="size-3.5 shrink-0" aria-hidden />
          {SOURCE_NOT_FOUND}
        </p>
      </div>
    );
  }
  return (
    <div className="rounded-lg border border-success/40 bg-success/10 p-2.5">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-success">
        <FileCheck2 className="size-3.5 shrink-0" aria-hidden />
        <span className="min-w-0 break-words">
          {evidence.docName} · {evidence.heading}
        </span>
      </p>
      <p className="mt-1 text-xs text-foreground">“{evidence.excerpt}”</p>
      <p className="mt-1 text-[11px] text-muted-foreground">
        Text from your uploaded document. Confirm it is the authentic, current version.
      </p>
    </div>
  );
}

export function ClauseRef({ provision }: { provision: EffectiveProvision }) {
  return (
    <div className="min-w-0">
      <p className="font-mono text-sm font-semibold text-foreground">{provision.clause}</p>
      <p className="text-xs text-muted-foreground">{provision.instrument}</p>
      <p className="mt-1 text-xs text-foreground/90">{provision.summary}</p>
      <p className="mt-1 text-[11px] text-muted-foreground">
        {provision.amended ? "Simulated amendment — not the law in force" : "Demo paraphrase — not statutory text"}
      </p>
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-border p-8 text-center">
      <p className="font-medium text-foreground">{title}</p>
      {children ? <div className="mt-2 text-sm text-muted-foreground">{children}</div> : null}
    </div>
  );
}
