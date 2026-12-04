import type { ConflictDef, Jurisdiction, Provision } from "./types";

/**
 * DEMO CATALOGUE. Every entry is an unverified reference with a plain-language paraphrase.
 * Nothing here is statutory text or a quotation; evidence only ever comes from documents
 * the user uploads to the Regulatory Library.
 */

export const JURISDICTIONS: Jurisdiction[] = [
  { id: "eu", name: "European Union", short: "EU" },
  { id: "us", name: "United States (Federal)", short: "US" },
  { id: "us-ca", name: "United States — California", short: "CA" },
  { id: "in", name: "India", short: "IN" },
  { id: "cn", name: "China", short: "CN" },
  { id: "sg", name: "Singapore", short: "SG" },
];

export const SECTORS = [
  "Financial services",
  "Healthcare",
  "E-commerce & retail",
  "SaaS / enterprise software",
  "Telecommunications",
  "Other",
];

export const FEATURES: { id: string; label: string; keywords: string[] }[] = [
  {
    id: "account-deletion",
    label: "Account & data deletion",
    keywords: ["delete", "deletion", "erase", "erasure", "right to be forgotten"],
  },
  {
    id: "financial-records",
    label: "Financial transaction records",
    keywords: ["payment", "transaction", "trading", "brokerage", "ledger", "invoice"],
  },
  {
    id: "health-data",
    label: "Health data processing",
    keywords: ["health", "medical", "patient", "clinical"],
  },
  {
    id: "incident-monitoring",
    label: "Security monitoring & logs",
    keywords: ["log", "logging", "monitoring", "audit trail", "siem"],
  },
  {
    id: "global-analytics",
    label: "Centralised cross-border analytics",
    keywords: ["analytics", "cross-border", "global data", "data lake", "warehouse"],
  },
];

export const COMPONENTS: { id: string; name: string; role: string }[] = [
  { id: "gateway", name: "API Gateway", role: "Entry point; tags each request with its region" },
  { id: "rights", name: "Rights & Consent Service", role: "Receives erasure and access requests" },
  { id: "deletion", name: "Deletion Orchestrator", role: "Erases data across every store" },
  { id: "retention", name: "Retention Vault", role: "Holds only what the law requires keeping" },
  { id: "regional", name: "Regional Data Stores", role: "Keeps data inside its home region" },
  { id: "transfer", name: "Transfer Gateway", role: "Checks every cross-border data movement" },
  { id: "analytics", name: "Analytics Workspace", role: "Aggregated, de-identified reporting" },
  { id: "logs", name: "Log Pipeline", role: "Security logs with per-region retention" },
  { id: "incident", name: "Incident Response Clock", role: "Tracks breach-notification deadlines" },
];

export const PROVISIONS: Provision[] = [
  {
    id: "gdpr-17",
    jurisdictionId: "eu",
    instrument: "GDPR (Regulation (EU) 2016/679)",
    clause: "Art. 17",
    matchLabel: "article 17",
    topic: "Right to erasure",
    summary:
      "People can require their personal data to be erased without undue delay, subject to listed exceptions such as a legal obligation to keep it.",
    components: ["rights", "deletion"],
  },
  {
    id: "gdpr-33",
    jurisdictionId: "eu",
    instrument: "GDPR (Regulation (EU) 2016/679)",
    clause: "Art. 33",
    matchLabel: "article 33",
    topic: "Breach notification",
    summary:
      "A personal data breach is reported to the supervisory authority without undue delay and, where feasible, within the stated deadline after becoming aware of it.",
    param: { label: "Notify authority within", unit: "hours", value: 72 },
    components: ["incident", "logs"],
  },
  {
    id: "gdpr-44",
    jurisdictionId: "eu",
    instrument: "GDPR (Regulation (EU) 2016/679)",
    clause: "Art. 44",
    matchLabel: "article 44",
    topic: "International transfers",
    summary:
      "Personal data may leave the EU/EEA only where a recognised transfer basis and safeguards are in place.",
    components: ["transfer", "regional"],
  },
  {
    id: "gdpr-5",
    jurisdictionId: "eu",
    instrument: "GDPR (Regulation (EU) 2016/679)",
    clause: "Art. 5(1)(e)",
    matchLabel: "article 5",
    topic: "Storage limitation",
    summary:
      "Personal data is kept in identifiable form no longer than necessary for the purpose it was collected for.",
    components: ["logs", "deletion"],
  },
  {
    id: "sec-17a4",
    jurisdictionId: "us",
    instrument: "SEC Rule 17a-4",
    clause: "17 CFR § 240.17a-4",
    matchLabel: "section 240.17a-4",
    topic: "Record retention",
    summary:
      "Broker-dealers preserve specified books and records for prescribed periods, in a form that cannot be altered.",
    param: { label: "Retain records for up to", unit: "years", value: 6 },
    components: ["retention"],
  },
  {
    id: "hipaa-404",
    jurisdictionId: "us",
    instrument: "HIPAA Breach Notification Rule",
    clause: "45 CFR § 164.404",
    matchLabel: "section 164.404",
    topic: "Breach notification",
    summary:
      "Affected individuals are notified of a breach of unsecured health information without unreasonable delay and no later than the stated deadline.",
    param: { label: "Notify individuals within", unit: "days", value: 60 },
    components: ["incident"],
  },
  {
    id: "ccpa-105",
    jurisdictionId: "us-ca",
    instrument: "CCPA / CPRA",
    clause: "Cal. Civ. Code § 1798.105",
    matchLabel: "section 1798.105",
    topic: "Right to delete",
    summary:
      "Consumers can ask a business to delete personal information collected from them, subject to listed exceptions.",
    components: ["rights", "deletion"],
  },
  {
    id: "certin-ii",
    jurisdictionId: "in",
    instrument: "CERT-In Directions (28 April 2022)",
    clause: "Direction (ii)",
    matchLabel: "direction ii",
    topic: "Incident reporting",
    summary:
      "Specified cyber security incidents are reported to CERT-In within the stated deadline of noticing them.",
    param: { label: "Report incident within", unit: "hours", value: 6 },
    components: ["incident", "logs"],
  },
  {
    id: "certin-iv",
    jurisdictionId: "in",
    instrument: "CERT-In Directions (28 April 2022)",
    clause: "Direction (iv)",
    matchLabel: "direction iv",
    topic: "Log retention",
    summary:
      "System logs are kept securely for a rolling period and maintained within Indian jurisdiction.",
    param: { label: "Keep logs for", unit: "days", value: 180 },
    components: ["logs", "regional"],
  },
  {
    id: "pipl-40",
    jurisdictionId: "cn",
    instrument: "Personal Information Protection Law (PIPL)",
    clause: "Art. 40",
    matchLabel: "article 40",
    topic: "Data localisation",
    summary:
      "Certain operators store personal information collected in mainland China domestically; sending it abroad needs a security assessment.",
    param: { label: "Local storage required", unit: "flag", value: 1 },
    components: ["regional", "transfer", "analytics"],
  },
  {
    id: "pdpa-26d",
    jurisdictionId: "sg",
    instrument: "Personal Data Protection Act 2012",
    clause: "s. 26D",
    matchLabel: "section 26d",
    topic: "Breach notification",
    summary:
      "A notifiable data breach is reported to the Commission as soon as practicable and no later than the stated deadline after assessment.",
    param: { label: "Notify Commission within", unit: "days", value: 3 },
    components: ["incident"],
  },
];

export const CONFLICTS: ConflictDef[] = [
  {
    id: "c-erasure-sec",
    a: "gdpr-17",
    b: "sec-17a4",
    kind: "erasure-retention",
    type: "Erasure vs. mandatory retention",
    baseRisk: "High",
    features: ["account-deletion", "financial-records"],
    explanation:
      "A deletion request can cover records that a separate rule requires the firm to keep for a fixed period.",
    resolution:
      "Erase everything not under a retention duty straight away. Move only the legally required minimum to a restricted vault, block every other use, and erase it automatically when the period ends. Tell the requester what was kept and why.",
    solution: {
      recommendation:
        "Tag every field at write time as 'erasable' or 'legally retained' so a deletion request runs without manual review.",
      dataFlow:
        "Rights & Consent Service → Deletion Orchestrator → erase operational stores → move retained fields to Retention Vault → schedule expiry purge.",
      securityPolicy:
        "Retention Vault is write-once, readable only by the compliance role, and every read is logged.",
      storageStrategy:
        "Store a retention-expiry date on each vaulted record and purge automatically on that date.",
      workaround:
        "Pseudonymise vaulted records so they no longer link to the live customer profile.",
    },
  },
  {
    id: "c-breach-eu-in",
    a: "gdpr-33",
    b: "certin-ii",
    kind: "deadline",
    type: "Divergent notification deadlines",
    baseRisk: "High",
    features: "any",
    explanation:
      "One incident can start two reporting clocks of very different lengths, so a process built around the longer one misses the shorter one.",
    resolution: "",
    solution: {
      recommendation:
        "Run a single incident clock per event that tracks every authority's deadline and escalates against the shortest.",
      dataFlow:
        "Log Pipeline → detection alert → Incident Response Clock → per-authority notification drafts.",
      securityPolicy:
        "On-call rota with authority-ready report templates; escalation at 50% and 80% of the shortest deadline.",
      storageStrategy:
        "Keep an immutable incident timeline (detected, assessed, notified) for each authority.",
      workaround:
        "Send an initial notification with known facts inside the shortest deadline and follow up with details later.",
    },
  },
  {
    id: "c-breach-eu-hipaa",
    a: "gdpr-33",
    b: "hipaa-404",
    kind: "deadline",
    type: "Divergent notification deadlines",
    baseRisk: "Medium",
    features: ["health-data"],
    explanation:
      "Health-data breaches trigger notifications to different recipients on very different timelines.",
    resolution: "",
    solution: {
      recommendation:
        "Model recipients separately (authority vs. affected individuals) and attach a deadline to each in the incident clock.",
      dataFlow:
        "Incident Response Clock → recipient matrix → authority notice and individual notices on their own timers.",
      securityPolicy:
        "Encrypt health data at rest and in transit so fewer incidents qualify as notifiable breaches.",
      storageStrategy: "Keep a per-incident register of who was notified, when and how.",
      workaround:
        "Notify individuals on the authority timeline as well, so the shortest deadline covers everyone.",
    },
  },
  {
    id: "c-transfer-cn",
    a: "gdpr-44",
    b: "pipl-40",
    kind: "transfer-localisation",
    type: "Cross-border transfer vs. localisation",
    baseRisk: "High",
    features: ["global-analytics"],
    explanation:
      "A single global data store needs data to leave each region, while both regimes restrict exports and one requires local storage.",
    resolution:
      "Keep personal data in its home region. Send only aggregated, de-identified results to the central workspace, and route any remaining transfer through an approved transfer check.",
    solution: {
      recommendation:
        "Replace the central data lake with regional processing and a federated query layer.",
      dataFlow:
        "Regional Data Stores → in-region aggregation → Transfer Gateway check → Analytics Workspace (aggregates only).",
      securityPolicy:
        "Transfer Gateway denies by default; each allowed flow names its legal basis and an owner.",
      storageStrategy:
        "One store per region with region-held encryption keys; no cross-region replicas of personal data.",
      workaround:
        "Compute metrics inside each region and export only counts and averages above a minimum group size.",
    },
  },
  {
    id: "c-logs-in",
    a: "gdpr-5",
    b: "certin-iv",
    kind: "erasure-retention",
    type: "Storage limitation vs. log retention",
    baseRisk: "Medium",
    features: ["incident-monitoring"],
    explanation:
      "Security logs containing personal data must be kept for a set period under one regime while another limits how long identifiable data is kept.",
    resolution:
      "Keep the required logs for exactly the required period, strip or pseudonymise personal identifiers that the logging duty does not need, and purge automatically at the end of the period.",
    solution: {
      recommendation:
        "Split logs by region and apply each region's retention period instead of one global setting.",
      dataFlow: "API Gateway → Log Pipeline (region tag) → region-specific log store → timed purge.",
      securityPolicy: "Log access is role-based and reviewed quarterly; exports are approved.",
      storageStrategy: "Per-region log buckets with lifecycle rules matching each retention period.",
      workaround: "Hash user identifiers in logs and keep the lookup key in a separately controlled store.",
    },
  },
  {
    id: "c-delete-ca-sec",
    a: "ccpa-105",
    b: "sec-17a4",
    kind: "erasure-retention",
    type: "Erasure vs. mandatory retention",
    baseRisk: "Medium",
    features: ["account-deletion", "financial-records"],
    explanation:
      "A consumer deletion request can reach records that a federal rule requires the firm to preserve.",
    resolution:
      "Delete everything outside the retention duty immediately, keep only the required records in a restricted vault for the required period, and explain the exception to the consumer.",
    solution: {
      recommendation: "Reuse the erasable / legally-retained field tagging for every deletion regime.",
      dataFlow:
        "Rights & Consent Service → Deletion Orchestrator → Retention Vault for the retained minimum.",
      securityPolicy: "Deletion requests and their outcomes are logged and auditable.",
      storageStrategy: "Single retention schedule table that drives purge jobs for every regime.",
      workaround: "Remove the consumer from all marketing and analytics uses on the day of the request.",
    },
  },
  {
    id: "c-breach-sg-in",
    a: "pdpa-26d",
    b: "certin-ii",
    kind: "deadline",
    type: "Divergent notification deadlines",
    baseRisk: "Medium",
    features: "any",
    explanation:
      "The same incident starts reporting clocks of different lengths in the two jurisdictions.",
    resolution: "",
    solution: {
      recommendation: "Register both authorities in the incident clock and escalate against the shortest.",
      dataFlow: "Detection alert → Incident Response Clock → authority-specific report drafts.",
      securityPolicy: "Incident severity triage within the first hour of detection.",
      storageStrategy: "Immutable incident timeline shared by both reports.",
      workaround: "File the earlier report first and reuse its facts for the later one.",
    },
  },
];
