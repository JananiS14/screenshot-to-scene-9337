export type Risk = "High" | "Medium" | "Low";
export type ConflictStatus = "Open" | "Resolved" | "Aligned";
export type Unit = "hours" | "days" | "years" | "flag";
export type ConflictKind = "deadline" | "erasure-retention" | "transfer-localisation";

export interface Jurisdiction {
  id: string;
  name: string;
  short: string;
}

export interface ProvisionParam {
  label: string;
  unit: Unit;
  value: number;
}

/** A demo reference to a legal provision. `summary` is a paraphrase, never statutory text. */
export interface Provision {
  id: string;
  jurisdictionId: string;
  instrument: string;
  clause: string;
  /** Normalised heading to look for in an uploaded source document, e.g. "article 17". */
  matchLabel: string;
  topic: string;
  summary: string;
  param?: ProvisionParam;
  components: string[];
}

export interface Solution {
  recommendation: string;
  dataFlow: string;
  securityPolicy: string;
  storageStrategy: string;
  workaround: string;
}

export interface ConflictDef {
  id: string;
  a: string;
  b: string;
  kind: ConflictKind;
  type: string;
  baseRisk: Risk;
  features: string[] | "any";
  explanation: string;
  resolution: string;
  solution: Solution;
}

export interface DocSection {
  heading: string;
  text: string;
}

export type DocStatus = "Extracted" | "No sections found" | "Failed";

export interface LibraryDoc {
  id: string;
  name: string;
  kind: "PDF" | "Text";
  sizeKb: number;
  jurisdictionId: string;
  instrument: string;
  status: DocStatus;
  sections: DocSection[];
  error?: string;
  uploadedAt: string;
}

export type Evidence =
  | { found: false }
  | { found: true; docName: string; heading: string; excerpt: string };

export interface Amendment {
  provisionId: string;
  text: string;
  paramValue?: number;
  createdAt: string;
}

export interface EffectiveProvision extends Provision {
  amended: boolean;
  originalSummary: string;
}

export interface ConflictRow {
  def: ConflictDef;
  a: EffectiveProvision;
  b: EffectiveProvision;
  status: ConflictStatus;
  risk: Risk;
  explanation: string;
  resolution: string;
  evidenceA: Evidence;
  evidenceB: Evidence;
}

export interface Analysis {
  id: string;
  productName: string;
  description: string;
  featuresText: string;
  featureIds: string[];
  sector: string;
  jurisdictionIds: string[];
  conflictIds: string[];
  createdAt: string;
  demo: boolean;
}

export interface Activity {
  id: string;
  at: string;
  title: string;
  detail: string;
  demo: boolean;
}
