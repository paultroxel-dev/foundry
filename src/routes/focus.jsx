import { useEffect, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Shuffle, X } from "lucide-react";
import { KIND } from "@/content/workflow";
import { buildWorkflow } from "@/lib/nextUp";
import { useProgress } from "@/lib/progress";
import { useQuizScores } from "@/lib/quizScores";
import MilestoneLine from "@/components/progress/MilestoneLine";
import SessionTimer from "@/components/focus/SessionTimer";

export const Route = createFileRoute("/focus")({
  head: () => ({
    meta: [
      { title: "Focus mode — Foundry" },
      {
        name: "description",
        content:
          "One activity at a time, with a session timer and a soft stop. Everything else on the site is hidden while you work.",
      },
    ],
  }),
  component: FocusPage,
});

function FocusPage() {
  const { progress } = useProgress();
  const quizScores = useQuizScores();
  const { current, alternates, done, total, stage } = buildWorkflow(progress, quizScores);
  const [pick, setPick] = useState(0);

  // Hide the site chrome while this page is open, and put it back on the way out.
  useEffect(() => {
    document.body.classList.add("focus-mode");
    return () => document.body.classList.remove("focus-mode");
  }, []);

  const pool = current ? [current, ...alternates] : [];
  const step = pool.length ? pool[pick % pool.length] : null;
  const pct = total ? Math.round((done / total) * 100) : 0;

  return (
    <div className="relative min-h-screen bg-ink">
      <div className="pointer-events-none absolute inset-0 grid-lines opacity-40" />
      <div className="relative mx-auto flex min-h-full max-w-[720px] flex-col px-5 py-8 lg:py-14">
        <div className="flex items-center justify-between gap-3">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-mint/80">
            focus mode
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/45 transition-colors hover:text-foreground"
          >
            <X className="h-3 w-3" /> leave
          </Link>
        </div>

        <p className="mt-6 text-[13px] leading-relaxed text-muted-foreground">
          Everything else is hidden. One activity, one timer, and nothing that asks you to choose.
        </p>

        {step ? (
          <>
            <div className="mt-6 rounded-2xl border border-mint/25 bg-mint/[0.05] p-6">
              <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/35">
                {step.stageLabel} · {KIND[step.kind] || step.kind}
              </p>
              <h1 className="mt-2 font-heading text-[clamp(1.5rem,4vw,2.1rem)] font-medium leading-tight tracking-[-0.02em] text-foreground">
                {step.title}
              </h1>
              <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">{step.why}</p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to={step.to}
                  params={step.params}
                  className="inline-flex items-center gap-2 rounded-full bg-mint px-5 py-2.5 text-[13px] font-medium text-ink transition-transform hover:-translate-y-0.5"
                >
                  Start · {step.minutes} min <ArrowRight className="h-4 w-4" />
                </Link>
                {pool.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setPick((p) => p + 1)}
                    className="inline-flex items-center gap-2 rounded-full border border-white/12 px-4 py-2.5 text-[13px] text-foreground/80 transition-colors hover:border-mint/40"
                  >
                    <Shuffle className="h-3.5 w-3.5" /> Something else
                  </button>
                )}
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <SessionTimer />
              <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-4">
                <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
                  where this sits
                </p>
                <MilestoneLine stage={stage} className="mt-2" />
                <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/[0.07]">
                  <div className="h-full rounded-full bg-mint/70" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-2 font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/25">
                  {done}/{total} steps · {pct}%
                </p>
                <Link
                  to="/next"
                  className="mt-3 inline-block font-mono text-[9.5px] uppercase tracking-[0.14em] text-mint/60 hover:text-mint"
                >
                  see the whole path →
                </Link>
              </div>
            </div>
          </>
        ) : (
          <div className="mt-8 rounded-2xl border border-white/[0.08] bg-panel/40 p-6">
            <h1 className="font-heading text-[22px] tracking-tight text-foreground">
              Nothing left on the path.
            </h1>
            <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
              Every step is recorded. Run the capstone again on a new device, or take a course you
              rushed.
            </p>
            <Link
              to="/capstone"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-mint px-4 py-2 text-[12.5px] font-medium text-ink"
            >
              Capstone engagement <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}