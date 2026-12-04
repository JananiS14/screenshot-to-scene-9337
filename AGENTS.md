<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Legal logic lives in `src/domain/` as pure functions (`engine.ts`, `extract.ts`) with tests in `src/test/engine.test.ts`; UI never computes risk, status or evidence itself. Why: the legal safety rules must be testable in one place.
- Evidence is shown only via `findEvidence` (text from a document the user uploaded, matched by jurisdiction, instrument and clause heading); otherwise render `SOURCE_NOT_FOUND`. Catalogue entries are paraphrases, never quotations. Why: no invented citations.
- Deadline conflicts resolve through `strictestDeadline`; never write a resolution that lengthens a deadline or narrows an erasure right. Why: mandatory statutory rights.
- Workspace state (documents, analyses, amendments, settings) is in-memory in `src/state/store.tsx`; seed data uses fixed timestamps so server and browser renders match. Why: no backend yet.
- Shared page pieces come from `src/components/lex/kit.tsx`; colours come from tokens in `src/styles.css` (single dark theme). Why: one consistent look.
- PDF text is read in the browser by `src/domain/read-file.ts` (pdfjs-dist, dynamically imported inside the handler). Why: pdfjs cannot load during server rendering.
