import { useState } from "react";
import { Stethoscope, Timer } from "lucide-react";
import PageHead from "@/components/playground/PageHead";
import { DIAGNOSES } from "@/content/playground";
import { cn } from "@/lib/utils";

/** Bench reasoning: every test costs minutes, and the cause costs your answer. */
export default function Diagnose() {
  const [index, setIndex] = useState(0);
  const [ran, setRan] = useState([]);
  const [committed, setCommitted] = useState(null);

  const scenario = DIAGNOSES[index];
  const spent = scenario.tests.filter((t) => ran.includes(t.id)).reduce((n, t) => n + t.cost, 0);
  const left = scenario.minutes - spent;
  const chosen = scenario.causes.find((c) => c.id === committed) || null;
  const best = scenario.tests
    .filter((t) => ran.includes(t.id))
    .reduce((n, t) => n + t.cost, 0);

  const reset = (next) => {
    setIndex(next);
    setRan([]);
    setCommitted(null);
  };

  const run = (test) => {
    if (committed || ran.includes(test.id) || test.cost > left) return;
    setRan((r) => [...r, test.id]);
  };

  return (
    <PageHead
      kicker="bench reasoning"
      title="Diagnostic scenarios"
      blurb="A dead board, a meter and a clock. Run tests, spend minutes, then commit to one cause. Guessing early is the expensive move."
      icon={Stethoscope}
      right={
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-white/30">
          <Timer className="h-3.5 w-3.5 text-amber" />
          {left} of {scenario.minutes} min left
        </div>
      }
    >
      <div className="flex flex-wrap gap-1.5">
        {DIAGNOSES.map((d, i) => (
          <button
            key={d.id}
            onClick={() => reset(i)}
            className={cn(
              "rounded-full border px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-colors",
              i === index
                ? "border-mint/40 bg-mint/[0.08] text-mint"
                : "border-white/[0.08] text-white/30 hover:border-white/25"
            )}
          >
            {d.title}
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-5">
          <p className="font-heading text-[16px] tracking-tight text-foreground">{scenario.title}</p>
          <p className="mt-2 text-[13px] leading-relaxed text-foreground/60">{scenario.symptom}</p>

          <div className="mt-4 grid gap-1.5">
            {scenario.tests.map((t) => {
              const done = ran.includes(t.id);
              const blocked = !done && t.cost > left;
              return (
                <button
                  key={t.id}
                  onClick={() => run(t)}
                  disabled={done || blocked || Boolean(committed)}
                  className={cn(
                    "flex items-start gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors",
                    done
                      ? "border-white/[0.07] bg-white/[0.02]"
                      : "border-white/[0.09] hover:border-mint/35 hover:bg-white/[0.03]",
                    blocked && "opacity-40"
                  )}
                >
                  <span className="mt-0.5 shrink-0 rounded border border-white/10 px-1.5 py-0.5 font-mono text-[9px] text-white/35">
                    {t.cost}m
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[12.5px] text-foreground/80">{t.label}</span>
                    {done && (
                      <span className="mt-1 block font-mono text-[11px] leading-relaxed text-mint/70">
                        {t.result}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mt-4 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
            {ran.length} tests run · {spent} minutes spent
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-4">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
            commit to a cause
          </p>
          <div className="mt-3 grid gap-1.5">
            {scenario.causes.map((c) => (
              <button
                key={c.id}
                onClick={() => setCommitted(c.id)}
                disabled={Boolean(committed)}
                className={cn(
                  "rounded-lg border px-2.5 py-2 text-left text-[12px] leading-snug transition-colors",
                  committed === c.id
                    ? c.correct
                      ? "border-mint/50 bg-mint/[0.09] text-mint"
                      : "border-ember/50 bg-ember/[0.08] text-ember"
                    : "border-white/[0.08] text-white/55 hover:border-white/25 hover:text-white/80",
                  committed && committed !== c.id && "opacity-50"
                )}
              >
                {c.label}
              </button>
            ))}
          </div>

          {chosen && (
            <div className="mt-4 border-t border-white/[0.06] pt-3">
              <p
                className={cn(
                  "font-mono text-[9.5px] uppercase tracking-[0.14em]",
                  chosen.correct ? "text-mint" : "text-ember"
                )}
              >
                {chosen.correct ? "that is the fault" : "not the fault"}
              </p>
              <p className="mt-2 text-[12px] leading-relaxed text-foreground/60">{chosen.note}</p>
              <p className="mt-3 font-mono text-[10px] text-white/30">
                {chosen.correct ? `${best} minutes used · ${left} left` : "the cause is still open"}
              </p>
              <button
                onClick={() => reset(index)}
                className="mt-3 rounded-full border border-white/12 px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/45 hover:text-white/80"
              >
                run it again
              </button>
            </div>
          )}
        </div>
      </div>
    </PageHead>
  );
}