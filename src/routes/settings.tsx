import { createFileRoute } from "@tanstack/react-router";
import { Lock, RotateCcw, Save } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { pageHead } from "@/components/lex/head";
import { PageHeader, Panel } from "@/components/lex/kit";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { JURISDICTIONS } from "@/domain/catalogue";
import { cn } from "@/lib/utils";
import { useWorkspace } from "@/state/store";

export const Route = createFileRoute("/settings")({
  head: () => pageHead("Settings", "Workspace details, default jurisdictions and safety controls."),
  component: SettingsPage,
});

const SAFEGUARDS = [
  "Strictest deadline always wins for breach notification",
  "Erasure rights are never narrowed by a suggested resolution",
  "Missing evidence is always shown as SOURCE NOT FOUND",
  "Demo data is always labelled",
];

function SettingsPage() {
  const { settings, updateSettings, resetWorkspace } = useWorkspace();
  const [draft, setDraft] = useState(settings);
  const [error, setError] = useState("");

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.orgName.trim()) {
      setError("Enter an organisation name.");
      return;
    }
    setError("");
    updateSettings({ ...draft, orgName: draft.orgName.trim(), analyst: draft.analyst.trim() });
    toast.success("Settings saved");
  };

  return (
    <>
      <PageHeader
        eyebrow="Configure"
        title="Settings"
        description="Changes apply to this visit only; nothing is stored after the page is reloaded."
      />
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Workspace">
          <form onSubmit={save} className="space-y-4" noValidate>
            <div className="space-y-2">
              <Label htmlFor="org">Organisation name</Label>
              <Input
                id="org"
                value={draft.orgName}
                onChange={(e) => setDraft({ ...draft, orgName: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="analyst">Team or analyst</Label>
              <Input
                id="analyst"
                value={draft.analyst}
                onChange={(e) => setDraft({ ...draft, analyst: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Default jurisdictions for new analyses</Label>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Default jurisdictions">
                {JURISDICTIONS.map((j) => {
                  const on = draft.defaultJurisdictions.includes(j.id);
                  return (
                    <button
                      key={j.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() =>
                        setDraft({
                          ...draft,
                          defaultJurisdictions: on
                            ? draft.defaultJurisdictions.filter((x) => x !== j.id)
                            : [...draft.defaultJurisdictions, j.id],
                        })
                      }
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-sm transition-colors",
                        on
                          ? "border-primary bg-primary/20 text-foreground"
                          : "border-border text-muted-foreground hover:bg-accent",
                      )}
                    >
                      {j.name}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-border p-3">
              <Label htmlFor="motion">Reduce animations</Label>
              <Switch
                id="motion"
                checked={draft.reduceMotion}
                onCheckedChange={(on) => setDraft({ ...draft, reduceMotion: on })}
              />
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" className="bg-brand glow text-primary-foreground">
              <Save /> Save settings
            </Button>
          </form>
        </Panel>

        <div className="space-y-4">
          <Panel title="Legal safeguards" description="Always on. These cannot be switched off.">
            <ul className="space-y-2">
              {SAFEGUARDS.map((s) => (
                <li
                  key={s}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border p-3 text-sm"
                >
                  <span className="flex min-w-0 items-center gap-2 text-foreground">
                    <Lock className="size-4 shrink-0 text-success" /> {s}
                  </span>
                  <Switch checked disabled aria-label={s} />
                </li>
              ))}
            </ul>
          </Panel>
          <Panel
            title="Reset workspace"
            description="Removes uploaded documents, your analyses, simulations and resolved marks."
          >
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">
                  <RotateCcw /> Reset workspace
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Reset the workspace?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Everything you added in this visit is removed and the sample data is restored.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => {
                      resetWorkspace();
                      toast.success("Workspace reset");
                    }}
                  >
                    Reset
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </Panel>
        </div>
      </div>
    </>
  );
}
