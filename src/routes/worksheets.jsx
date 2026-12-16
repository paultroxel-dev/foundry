import { createFileRoute, Link } from "@tanstack/react-router";
import { useSyncExternalStore } from "react";
import { FileText, Trash2 } from "lucide-react";
import {
  deleteWorksheet,
  getSnapshot,
  subscribe,
  WORKSHEET_FIELDS,
} from "@/lib/worksheets";
import { getLab } from "@/content/labs";
import WorksheetForm from "@/components/labs/WorksheetForm";
import ExampleWriteup from "@/components/worksheets/ExampleWriteup";

export const Route = createFileRoute("/worksheets")({
  head: () => ({
    meta: [
      { title: "Lab worksheets — Foundry" },
      {
        name: "description",
        content:
          "Every lab write-up you have filled in, in the order you ran the labs: aim, setup, observations, results, conclusion and the next thing to measure.",
      },
    ],
  }),
  component: WorksheetsPage,
});

const fmt = (iso) =>
  new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });

function WorksheetsPage() {
  const store = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const sheets = store.sheets;

  const byMonth = [];
  for (const s of sheets) {
    const key = new Date(s.created).toLocaleString("en-US", { month: "long", year: "numeric" });
    const group = byMonth.find((g) => g.key === key);
    if (group) group.items.push(s);
    else byMonth.push({ key, items: [s] });
  }

  return (
    <div className="mx-auto max-w-[1000px] px-5 pb-24 pt-14 lg:px-10">
      <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-azure/80">
        lab worksheets
      </p>
      <h1 className="mt-4 max-w-2xl font-heading text-[clamp(2rem,4vw,3rem)] font-medium leading-[1.03] tracking-[-0.03em] text-foreground">
        Every lab, written up while it was still warm.
      </h1>
      <p className="mt-4 max-w-xl text-[14px] leading-relaxed text-muted-foreground">
        The standard six-field worksheet: aim, setup, observations, results, conclusion and the next
        step. Fill one out inside any lab and it lands here in the order you ran it. Saved in this
        browser.
      </p>

      <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.06] sm:grid-cols-3">
        {[
          { value: sheets.length, label: "worksheets saved" },
          {
            value: new Set(sheets.map((s) => s.labId)).size,
            label: "distinct labs written up",
          },
          { value: WORKSHEET_FIELDS.length, label: "fields per worksheet" },
        ].map((s) => (
          <div key={s.label} className="bg-ink px-4 py-5">
            <p className="font-heading text-[26px] font-medium tracking-tight text-foreground">
              {s.value}
            </p>
            <p className="mt-1 font-mono text-[9.5px] uppercase leading-tight tracking-[0.14em] text-white/35">
              {s.label}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-10">
        <WorksheetForm />
      </div>

      <ExampleWriteup />

      {!sheets.length && (
        <div className="mt-10 rounded-2xl border border-white/[0.07] bg-panel/40 p-6">
          <p className="flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/35">
            <FileText className="h-3 w-3" /> nothing yet
          </p>
          <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-foreground/60">
            Open any lab, run the steps, and fill out the worksheet at the bottom of the page. It
            appears here with the date, the lab and everything you recorded.
          </p>
          <Link
            to="/labs"
            className="mt-4 inline-flex rounded-full bg-foreground px-4 py-2 text-[12.5px] font-medium text-ink hover:bg-foreground/90"
          >
            Open the lab bench
          </Link>
        </div>
      )}

      <div className="mt-10 grid gap-10">
        {byMonth.map((group) => (
          <section key={group.key}>
            <div className="flex items-baseline justify-between gap-3 border-b border-white/[0.07] pb-2">
              <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-mint/70">
                {group.key}
              </p>
              <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
                {group.items.length} sheets
              </span>
            </div>
            <div className="mt-4 grid gap-3">
              {group.items.map((s) => {
                const lab = getLab(s.labId);
                return (
                  <article
                    key={s.id}
                    className="rounded-2xl border border-white/[0.07] bg-panel/40 p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-heading text-[15px] font-medium tracking-tight text-foreground">
                          {s.title}
                        </p>
                        <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/30">
                          {fmt(s.created)}
                          {s.bench ? ` · ${s.bench}` : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {lab && (
                          <Link
                            to="/labs/$labId"
                            params={{ labId: lab.id }}
                            className="rounded-full border border-white/10 px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/45 hover:border-mint/40 hover:text-mint"
                          >
                            reopen lab
                          </Link>
                        )}
                        <button
                          onClick={() => deleteWorksheet(s.id)}
                          className="rounded-full p-1.5 text-white/25 hover:text-ember"
                          aria-label={`Delete ${s.title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                      {WORKSHEET_FIELDS.filter((f) => s[f.id]).map((f) => (
                        <div key={f.id} className="rounded-xl border border-white/[0.06] bg-ink/40 p-3">
                          <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-mint/60">
                            {f.label}
                          </dt>
                          <dd className="mt-1.5 whitespace-pre-wrap text-[12.5px] leading-relaxed text-foreground/70">
                            {s[f.id]}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}