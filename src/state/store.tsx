import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

import { buildRows } from "@/domain/engine";
import type { Activity, Amendment, Analysis, ConflictRow, LibraryDoc } from "@/domain/types";

export interface Settings {
  orgName: string;
  analyst: string;
  reduceMotion: boolean;
  defaultJurisdictions: string[];
}

interface WorkspaceState {
  docs: LibraryDoc[];
  analyses: Analysis[];
  amendments: Record<string, Amendment>;
  resolved: string[];
  settings: Settings;
  activity: Activity[];
}

// Fixed timestamps keep server and browser renders identical.
const initialState: WorkspaceState = {
  docs: [],
  analyses: [
    {
      id: "demo-2",
      productName: "PulsePay Wallet",
      description: "Sample analysis: consumer payments wallet with account deletion.",
      featuresText: "Account deletion, transaction history, incident monitoring",
      featureIds: ["account-deletion", "financial-records", "incident-monitoring"],
      sector: "Financial services",
      jurisdictionIds: ["eu", "us", "in"],
      conflictIds: ["c-erasure-sec", "c-breach-eu-in", "c-logs-in"],
      createdAt: "2026-12-01T09:30:00.000Z",
      demo: true,
    },
    {
      id: "demo-1",
      productName: "CareLink Telehealth",
      description: "Sample analysis: telehealth platform with global analytics.",
      featuresText: "Patient records, cross-border analytics",
      featureIds: ["health-data", "global-analytics"],
      sector: "Healthcare",
      jurisdictionIds: ["eu", "us", "cn"],
      conflictIds: ["c-breach-eu-hipaa", "c-transfer-cn"],
      createdAt: "2026-11-27T14:05:00.000Z",
      demo: true,
    },
  ],
  amendments: {},
  resolved: [],
  settings: {
    orgName: "Northwind Legal Engineering",
    analyst: "Compliance Engineering",
    reduceMotion: false,
    defaultJurisdictions: ["eu", "in"],
  },
  activity: [
    {
      id: "seed-1",
      at: "2026-12-02T08:00:00.000Z",
      title: "Sample update: breach-notification deadline change",
      detail: "Illustrative placeholder. Real updates appear once a live regulatory feed is connected.",
      demo: true,
    },
    {
      id: "seed-2",
      at: "2026-11-29T08:00:00.000Z",
      title: "Sample update: new data-localisation guidance",
      detail: "Illustrative placeholder, not a real regulatory event.",
      demo: true,
    },
  ],
};

interface Workspace extends WorkspaceState {
  rows: ConflictRow[];
  addDoc: (doc: LibraryDoc) => void;
  removeDoc: (id: string) => void;
  addAnalysis: (analysis: Analysis) => void;
  setAmendment: (amendment: Amendment, label: string) => void;
  clearAmendment: (provisionId: string) => void;
  clearAllAmendments: () => void;
  toggleResolved: (conflictId: string) => void;
  updateSettings: (settings: Settings) => void;
  resetWorkspace: () => void;
}

const WorkspaceContext = createContext<Workspace | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WorkspaceState>(initialState);

  const log = useCallback((title: string, detail: string) => {
    const at = new Date().toISOString();
    setState((s) => ({
      ...s,
      activity: [{ id: `act-${at}-${s.activity.length}`, at, title, detail, demo: false }, ...s.activity],
    }));
  }, []);

  const rows = useMemo(
    () => buildRows(state.amendments, state.docs, state.resolved),
    [state.amendments, state.docs, state.resolved],
  );

  const value = useMemo<Workspace>(
    () => ({
      ...state,
      rows,
      addDoc: (doc) => {
        setState((s) => ({ ...s, docs: [doc, ...s.docs] }));
        log(`Document added: ${doc.name}`, `${doc.sections.length} sections extracted from your upload.`);
      },
      removeDoc: (id) => setState((s) => ({ ...s, docs: s.docs.filter((d) => d.id !== id) })),
      addAnalysis: (analysis) => {
        setState((s) => ({ ...s, analyses: [analysis, ...s.analyses] }));
        log(
          `Product analysed: ${analysis.productName}`,
          `${analysis.conflictIds.length} conflicts matched in the demo rule set.`,
        );
      },
      setAmendment: (amendment, label) => {
        setState((s) => ({
          ...s,
          amendments: { ...s.amendments, [amendment.provisionId]: amendment },
        }));
        log(`Simulated amendment: ${label}`, "Simulation only. Not a real change in the law.");
      },
      clearAmendment: (provisionId) =>
        setState((s) => {
          const next = { ...s.amendments };
          delete next[provisionId];
          return { ...s, amendments: next };
        }),
      clearAllAmendments: () => setState((s) => ({ ...s, amendments: {} })),
      toggleResolved: (conflictId) =>
        setState((s) => ({
          ...s,
          resolved: s.resolved.includes(conflictId)
            ? s.resolved.filter((id) => id !== conflictId)
            : [...s.resolved, conflictId],
        })),
      updateSettings: (settings) => setState((s) => ({ ...s, settings })),
      resetWorkspace: () => setState(initialState),
    }),
    [state, rows, log],
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace(): Workspace {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace must be used inside WorkspaceProvider");
  return ctx;
}

export const formatDate = (iso: string) => iso.slice(0, 10);
export const formatDateTime = (iso: string) => `${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC`;
