import { createFileRoute } from "@tanstack/react-router";
import { AlertCircle, ChevronDown, FileText, Loader2, Search, Trash2, UploadCloud } from "lucide-react";
import { Fragment, useRef, useState, type DragEvent } from "react";
import { toast } from "sonner";

import { pageHead } from "@/components/lex/head";
import { EmptyState, PageHeader, Panel } from "@/components/lex/kit";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { JURISDICTIONS, PROVISIONS } from "@/domain/catalogue";
import { jurisdictionName } from "@/domain/engine";
import { extractSections } from "@/domain/extract";
import { MAX_FILE_BYTES, fileKind, readDocumentText } from "@/domain/read-file";
import type { DocStatus, LibraryDoc } from "@/domain/types";
import { cn } from "@/lib/utils";
import { formatDateTime, useWorkspace } from "@/state/store";

type LibrarySearch = { q?: string };
const OTHER = "Other document";

function parseSearch(search: Record<string, unknown>): LibrarySearch {
  const q = search["q"];
  return typeof q === "string" && q ? { q } : {};
}

export const Route = createFileRoute("/regulatory-library")({
  validateSearch: parseSearch,
  head: () =>
    pageHead(
      "Regulatory Library",
      "Upload PDF and text statutes; LEXFORGE extracts their sections and uses them as evidence.",
    ),
  component: RegulatoryLibrary,
});

const statusClass: Record<DocStatus, string> = {
  Extracted: "border-success/50 bg-success/15 text-success",
  "No sections found": "border-risk-medium/50 bg-risk-medium/15 text-risk-medium",
  Failed: "border-destructive/50 bg-destructive/15 text-destructive",
};

function RegulatoryLibrary() {
  const { docs, addDoc, removeDoc } = useWorkspace();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [text, setText] = useState(search.q ?? "");
  const [jurisdictionId, setJurisdictionId] = useState("eu");
  const [instrument, setInstrument] = useState(OTHER);
  const [processing, setProcessing] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const instruments = [
    ...new Set(PROVISIONS.filter((p) => p.jurisdictionId === jurisdictionId).map((p) => p.instrument)),
    OTHER,
  ];

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    const kind = fileKind(file);
    if (!kind) {
      setError(`"${file.name}" is not supported. Upload a PDF or a text file (.txt, .md).`);
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError(`"${file.name}" is larger than 10 MB.`);
      return;
    }
    setError("");
    setProcessing(file.name);
    const uploadedAt = new Date().toISOString();
    const doc: LibraryDoc = {
      id: `doc-${uploadedAt}`,
      name: file.name,
      kind,
      sizeKb: Math.max(1, Math.round(file.size / 1024)),
      jurisdictionId,
      instrument,
      status: "Failed",
      sections: [],
      uploadedAt,
    };
    try {
      const sections = extractSections(await readDocumentText(file, kind));
      doc.sections = sections;
      doc.status = sections.length > 0 ? "Extracted" : "No sections found";
      toast.success(
        sections.length > 0
          ? `${sections.length} sections extracted from ${file.name}`
          : `${file.name} added, but no numbered sections were recognised`,
      );
    } catch (e) {
      console.error(e);
      doc.error = "The file could not be read. It may be scanned, encrypted or damaged.";
      toast.error(`Could not read ${file.name}`);
    }
    addDoc(doc);
    setExpanded(doc.id);
    setProcessing(null);
    if (input.current) input.current.value = "";
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    void handleFile(e.dataTransfer.files[0]);
  };

  const needle = (search.q ?? "").toLowerCase();
  const filtered = docs.filter(
    (d) =>
      !needle ||
      [d.name, d.instrument, jurisdictionName(d.jurisdictionId), d.status]
        .join(" ")
        .toLowerCase()
        .includes(needle) ||
      d.sections.some((s) => `${s.heading} ${s.text}`.toLowerCase().includes(needle)),
  );

  return (
    <>
      <PageHeader
        eyebrow="Sources"
        title="Regulatory Library"
        description="Upload the statutes you rely on. Only text found in these documents is ever shown as evidence; everything else is marked SOURCE NOT FOUND."
      />
      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Upload a document">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="jurisdiction">Jurisdiction</Label>
              <Select
                value={jurisdictionId}
                onValueChange={(v) => {
                  setJurisdictionId(v);
                  setInstrument(OTHER);
                }}
              >
                <SelectTrigger id="jurisdiction">
                  <SelectValue>{jurisdictionName(jurisdictionId)}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {JURISDICTIONS.map((j) => (
                    <SelectItem key={j.id} value={j.id}>
                      {j.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="instrument">Which law is this document?</Label>
              <Select value={instrument} onValueChange={setInstrument}>
                <SelectTrigger id="instrument">
                  <SelectValue>{instrument}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {instruments.map((i) => (
                    <SelectItem key={i} value={i}>
                      {i}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={cn(
                "rounded-xl border-2 border-dashed p-6 text-center transition-colors",
                dragging ? "border-primary bg-primary/10" : "border-border",
              )}
            >
              {processing ? (
                <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" /> Reading {processing}…
                </p>
              ) : (
                <>
                  <UploadCloud className="mx-auto size-8 text-primary" />
                  <p className="mt-2 text-sm text-foreground">Drop a PDF or text file here</p>
                  <p className="text-xs text-muted-foreground">Up to 10 MB · read in your browser</p>
                  <Button variant="secondary" className="mt-3" onClick={() => input.current?.click()}>
                    Choose file
                  </Button>
                </>
              )}
              <input
                ref={input}
                type="file"
                aria-label="Document file"
                accept=".pdf,.txt,.md,application/pdf,text/plain"
                className="sr-only"
                onChange={(e) => void handleFile(e.target.files?.[0])}
              />
            </div>
            {error && (
              <p role="alert" className="flex items-start gap-2 text-sm text-destructive">
                <AlertCircle className="mt-0.5 size-4 shrink-0" /> {error}
              </p>
            )}
          </div>
        </Panel>

        <Panel
          title="Documents"
          description="Authentic sources you uploaded. LEXFORGE does not check that a file is the official or current text."
          className="xl:col-span-2"
        >
          <div className="relative mb-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search documents"
              placeholder="Search documents and extracted sections…"
              className="pl-9"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                navigate({ to: ".", replace: true, search: parseSearch({ q: e.target.value }) });
              }}
            />
          </div>
          {docs.length === 0 ? (
            <EmptyState title="No documents yet">
              Until you upload a source, every clause in the app shows SOURCE NOT FOUND.
            </EmptyState>
          ) : filtered.length === 0 ? (
            <EmptyState title="No documents match your search" />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Document</TableHead>
                    <TableHead>Jurisdiction</TableHead>
                    <TableHead>Upload status</TableHead>
                    <TableHead>Sections</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((d) => (
                    <Fragment key={d.id}>
                      <TableRow>
                        <TableCell>
                          <p className="flex items-center gap-2 font-medium text-foreground">
                            <FileText className="size-4 shrink-0 text-primary" /> {d.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {d.kind} · {d.sizeKb} KB · {d.instrument} · {formatDateTime(d.uploadedAt)}
                          </p>
                        </TableCell>
                        <TableCell>{jurisdictionName(d.jurisdictionId)}</TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              "inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                              statusClass[d.status],
                            )}
                          >
                            {d.status}
                          </span>
                        </TableCell>
                        <TableCell>{d.sections.length}</TableCell>
                        <TableCell>
                          <div className="flex justify-end gap-2">
                            <Button
                              size="sm"
                              variant="secondary"
                              aria-expanded={expanded === d.id}
                              onClick={() => setExpanded(expanded === d.id ? null : d.id)}
                            >
                              <ChevronDown
                                className={cn("transition-transform", expanded === d.id && "rotate-180")}
                              />
                              Sections
                            </Button>
                            <Button
                              size="icon"
                              variant="outline"
                              aria-label={`Remove ${d.name}`}
                              onClick={() => {
                                removeDoc(d.id);
                                toast.success(`${d.name} removed`);
                              }}
                            >
                              <Trash2 />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                      {expanded === d.id && (
                        <TableRow className="hover:bg-transparent">
                          <TableCell colSpan={5} className="whitespace-normal">
                            {d.error ? (
                              <p className="text-sm text-destructive">{d.error}</p>
                            ) : d.sections.length === 0 ? (
                              <p className="text-sm text-muted-foreground">
                                No headings such as “Article 17” or “Section 26D” were recognised in this
                                file.
                              </p>
                            ) : (
                              <ul className="max-h-80 space-y-2 overflow-y-auto pr-2">
                                {d.sections.map((s, i) => (
                                  <li key={i} className="rounded-lg border border-border p-3">
                                    <p className="font-mono text-xs font-semibold text-primary">
                                      {s.heading}
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                      {s.text.length > 400 ? `${s.text.slice(0, 400)}…` : s.text}
                                    </p>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </TableCell>
                        </TableRow>
                      )}
                    </Fragment>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </Panel>
      </div>
    </>
  );
}
