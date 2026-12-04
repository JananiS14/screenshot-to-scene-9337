import { describe, expect, it } from "vitest";

import { PROVISIONS } from "@/domain/catalogue";
import { buildReport, buildRows, findEvidence, strictestDeadline } from "@/domain/engine";
import { extractSections } from "@/domain/extract";
import type { Analysis, LibraryDoc, Provision } from "@/domain/types";

const provision = (id: string): Provision => {
  const p = PROVISIONS.find((x) => x.id === id);
  if (!p) throw new Error(`missing ${id}`);
  return p;
};

const doc = (text: string): LibraryDoc => ({
  id: "d1",
  name: "gdpr.txt",
  kind: "Text",
  sizeKb: 1,
  jurisdictionId: "eu",
  instrument: provision("gdpr-17").instrument,
  status: "Extracted",
  sections: extractSections(text),
  uploadedAt: "2026-12-04T00:00:00.000Z",
});

describe("legal safety rules", () => {
  it("never relaxes breach notification: the shortest deadline wins", () => {
    const strict = strictestDeadline([provision("gdpr-33"), provision("certin-ii")]);
    expect(strict?.id).toBe("certin-ii");
    const row = buildRows({}, [], []).find((r) => r.def.id === "c-breach-eu-in");
    expect(row?.resolution).toContain("6 hours");
  });

  it("shows no evidence when no source document has been uploaded", () => {
    expect(findEvidence(provision("gdpr-17"), [])).toEqual({ found: false });
    const analysis: Analysis = {
      id: "a",
      productName: "P",
      description: "",
      featuresText: "",
      featureIds: [],
      sector: "Other",
      jurisdictionIds: ["eu", "in"],
      conflictIds: ["c-breach-eu-in"],
      createdAt: "2026-12-04T00:00:00.000Z",
      demo: false,
    };
    expect(buildReport(analysis, buildRows({}, [], []), "Org")).toContain("SOURCE NOT FOUND");
  });

  it("uses only the uploaded document's own text as evidence, for the exact clause", () => {
    const wrong = doc("Article 170\nSomething unrelated.");
    expect(findEvidence(provision("gdpr-17"), [wrong]).found).toBe(false);
    const right = doc("Article 17\nText supplied by the user.\nArticle 18\nOther.");
    expect(findEvidence(provision("gdpr-17"), [right])).toMatchObject({
      found: true,
      excerpt: "Text supplied by the user.",
    });
    const otherLaw = { ...right, instrument: "Some other law" };
    expect(findEvidence(provision("gdpr-17"), [otherLaw]).found).toBe(false);
  });

  it("re-analysis marks a deadline conflict aligned only when both deadlines are equal", () => {
    const amended = buildRows(
      { "gdpr-33": { provisionId: "gdpr-33", text: "x", paramValue: 6, createdAt: "" } },
      [],
      [],
    );
    expect(amended.find((r) => r.def.id === "c-breach-eu-in")?.status).toBe("Aligned");
    expect(buildRows({}, [], []).find((r) => r.def.id === "c-breach-eu-in")?.status).toBe("Open");
  });
});
