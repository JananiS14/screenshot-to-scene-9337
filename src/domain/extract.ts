import type { DocSection } from "./types";

const HEADING =
  /^\s*(article|art\.?|section|sec\.?|§+|direction|rule|clause|regulation|s\.)\s*\(?[0-9ivxlc]+[0-9a-z.\-()]*\)?.{0,140}$/i;

/** Lower-cases a heading and maps common abbreviations to one form so labels can be compared. */
export function normaliseHeading(heading: string): string {
  return heading
    .toLowerCase()
    .replace(/§+/g, "section ")
    .replace(/\bart\.?(?=\s|\d)/g, "article")
    .replace(/\bsec\.?(?=\s|\d)/g, "section")
    .replace(/\bs\.(?=\s|\d)/g, "section")
    .replace(/[()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Splits real document text into sections at headings such as "Article 17" or "Section 26D". */
export function extractSections(text: string): DocSection[] {
  const sections: DocSection[] = [];
  let current: { heading: string; lines: string[] } | null = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (HEADING.test(line) && line.length <= 160) {
      if (current) sections.push({ heading: current.heading, text: current.lines.join(" ") });
      current = { heading: line, lines: [] };
    } else if (current) {
      current.lines.push(line);
    }
  }
  if (current) sections.push({ heading: current.heading, text: current.lines.join(" ") });
  return sections;
}

export function headingMatches(heading: string, label: string): boolean {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|\\s)${escaped}(?![\\w.])`).test(normaliseHeading(heading) + " ");
}
