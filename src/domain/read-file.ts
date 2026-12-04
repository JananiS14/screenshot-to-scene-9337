import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

export const MAX_FILE_BYTES = 10 * 1024 * 1024;

export function fileKind(file: File): "PDF" | "Text" | null {
  const name = file.name.toLowerCase();
  if (file.type === "application/pdf" || name.endsWith(".pdf")) return "PDF";
  if (file.type.startsWith("text/") || name.endsWith(".txt") || name.endsWith(".md")) return "Text";
  return null;
}

/** Reads the real text of an uploaded file in the browser. Call only from an event handler. */
export async function readDocumentText(file: File, kind: "PDF" | "Text"): Promise<string> {
  if (kind === "Text") return file.text();
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const lines: string[] = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    const page = await pdf.getPage(n);
    const content = await page.getTextContent();
    let line = "";
    for (const item of content.items) {
      if (!("str" in item)) continue;
      line += item.str;
      if (item.hasEOL) {
        lines.push(line);
        line = "";
      }
    }
    if (line) lines.push(line);
  }
  return lines.join("\n");
}
