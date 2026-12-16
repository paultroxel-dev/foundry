import { useMemo, useState } from "react";
import { Check, FileText, Plus, Trash2 } from "lucide-react";
import {
  addWorksheet,
  blankSheet,
  deleteWorksheet,
  getServerSnapshot,
  getSnapshot,
  subscribe,
  WORKSHEET_FIELDS,
} from "@/lib/worksheets";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

// The standard lab write-up, filled in inside the lab it belongs to and saved
// in chronological order on the worksheets page.
export default function WorksheetForm({ lab, rows = [] }) {
  // The server snapshot must be the empty store, never the browser copy: the
  // hydration render has to reproduce the markup the server sent.
  const store = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [sheet, setSheet] = useState(() => blankSheet(lab));

  // No lab means the blank template on the worksheets page: same six sections,
  // filed as an unfiled write-up.
  const labId = lab?.id || "";
  const mine = useMemo(
    () => store.sheets.filter((s) => (s.labId || "") === labId),
    [store.sheets, labId]
  );

  const set = (id, value) => setSheet((s) => ({ ...s, [id]: value }));

  const fillResults = () => {
    const template = rows.map((r) => `${r.label} (${r.unit}): `).join("\n");
    set("results", sheet.results ? `${sheet.results}\n${template}` : template);
  };

  const save = () => {
    addWorksheet(sheet);
    setSheet(blankSheet(lab || null));
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  };

  return (
    <section className="mt-8 rounded-2xl border border-white/[0.08] bg-panel/40 p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-azure/70">
          <FileText className="h-3 w-3" />{" "}
          {lab ? "lab worksheet · the write-up" : "blank template · any lab"}
        </p>
        <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
          {lab ? `${mine.length} saved for this lab` : `${mine.length} unfiled write-ups`}
        </span>
      </div>

      <p className="mt-2 max-w-2xl text-[12.5px] leading-relaxed text-muted-foreground">
        {lab
          ? "Six fields, filled in while the bench is still warm. Saved in this browser and listed in order on the worksheets page, so a lab you ran twice shows both runs."
          : "The same six sections a write-up needs, whether or not you ran the lab inside Foundry. Save it here and it joins the list on this page."}
      </p>

      {!open && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-[12.5px] font-medium text-ink hover:bg-foreground/90"
          >
            <Plus className="h-3.5 w-3.5" /> Fill out a worksheet
          </button>
          {rows.length > 0 && (
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/25">
              {rows.length} measured quantities ready to paste in
            </span>
          )}
        </div>
      )}

      {open && (
        <div className="mt-4 grid gap-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1.5">
              <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/35">
                title
              </span>
              <input
                value={sheet.title}
                onChange={(e) => set("title", e.target.value)}
                className="rounded-lg border border-white/10 bg-ink/60 px-3 py-2 text-[13px] text-foreground outline-none focus:border-mint/40"
              />
            </label>
            <label className="grid gap-1.5">
              <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/35">
                bench / date
              </span>
              <input
                value={sheet.bench}
                onChange={(e) => set("bench", e.target.value)}
                placeholder="Bench 2, afternoon, 21 °C"
                className="rounded-lg border border-white/10 bg-ink/60 px-3 py-2 text-[13px] text-foreground outline-none focus:border-mint/40"
              />
            </label>
          </div>

          {WORKSHEET_FIELDS.map((f) => (
            <label key={f.id} className="grid gap-1.5">
              <span className="flex flex-wrap items-baseline gap-2">
                <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/35">
                  {f.label}
                </span>
                <span className="text-[11px] text-white/25">{f.hint}</span>
              </span>
              <textarea
                value={sheet[f.id] || ""}
                onChange={(e) => set(f.id, e.target.value)}
                rows={f.id === "results" || f.id === "observations" ? 4 : 2}
                className="w-full resize-y rounded-lg border border-white/10 bg-ink/60 px-3 py-2 font-mono text-[12px] leading-relaxed text-foreground/85 outline-none focus:border-mint/40"
              />
            </label>
          ))}

          <div className="flex flex-wrap items-center gap-2">
            {rows.length > 0 && (
              <button
                onClick={fillResults}
                className="rounded-full border border-white/12 px-3.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/50 hover:text-white/85"
              >
                paste the measurement table
              </button>
            )}
            <button
              onClick={save}
              className="inline-flex items-center gap-1.5 rounded-full bg-mint px-4 py-1.5 text-[12.5px] font-medium text-ink hover:bg-mint/85"
            >
              <Check className="h-3.5 w-3.5" /> Save worksheet
            </button>
            <button
              onClick={() => setOpen(false)}
              className="rounded-full border border-white/12 px-3.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/45 hover:text-white/80"
            >
              close
            </button>
            {saved && (
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-mint">
                saved · in the worksheet list
              </span>
            )}
          </div>
        </div>
      )}

      {mine.length > 0 && (
        <div className="mt-5 grid gap-2 border-t border-white/[0.06] pt-4">
          {mine.map((s) => (
            <div
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-ink/40 px-3 py-2"
            >
              <span className="min-w-0">
                <span className="block truncate text-[12.5px] text-foreground/80">{s.title}</span>
                <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
                  {new Date(s.created).toLocaleString("en-US", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </span>
              </span>
              <button
                onClick={() => deleteWorksheet(s.id)}
                className={cn(
                  "rounded-full p-1.5 text-white/25 transition-colors hover:text-ember"
                )}
                aria-label={`Delete ${s.title}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}