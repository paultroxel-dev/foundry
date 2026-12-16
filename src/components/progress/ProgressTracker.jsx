import { Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { KIND } from "@/content/workflow";
import { buildWorkflow } from "@/lib/nextUp";
import { useProgress } from "@/lib/progress";
import { useQuizScores } from "@/lib/quizScores";
import { CTF } from "@/content/ctf";
import { DRILLS } from "@/content/drills";
import { CHECKPOINTS } from "@/content/checkpoints";
import MilestoneLine from "@/components/progress/MilestoneLine";
import { cn } from "@/lib/utils";

// Points for a solved challenge, the same formula the arena uses.
function ctfPoints(challenge, state) {
  if (!state?.solved || state.revealed) return 0;
  return Math.round(challenge.points * Math.max(0.2, 1 - 0.2 * (state.hints || 0)));
}

/**
 * The path as a tracker: where you are, what is behind you, and the score for
 * anything that keeps one. One line per stage, so it reads top to bottom.
 */
export default function ProgressTracker({ windowSize = 5, className = "" }) {
  const { progress } = useProgress();
  const quizScores = useQuizScores();
  const { stages, done, total, current } = buildWorkflow(progress, quizScores);

  const pct = total ? Math.round((done / total) * 100) : 0;
  const currentStage = stages.find((s) => s.id === current?.stage) || null;

  const quizList = Object.values(quizScores || {});
  const quizAvg = quizList.length
    ? Math.round(quizList.reduce((n, q) => n + (q?.percent || 0), 0) / quizList.length)
    : null;
  const points = CTF.reduce((n, c) => n + ctfPoints(c, progress.ctf?.[c.id]), 0);
  const passed = Object.values(progress.checkpoints || {}).filter((c) => c?.passed).length;
  const bestDrill = DRILLS.reduce(
    (n, d) => Math.max(n, progress.drills?.[d.id]?.best || 0),
    0
  );

  const stats = [
    ["quiz average", quizAvg === null ? "—" : `${quizAvg}%`],
    ["ctf points", points ? `${points}` : "—"],
    ["checkpoints", `${passed}/${CHECKPOINTS.length}`],
    ["drill best", bestDrill ? `${bestDrill}` : "—"],
  ];

  const start = current ? Math.max(0, stages.findIndex((s) => s.id === current.stage)) : 0;
  const shown = stages.slice(start, start + windowSize);

  return (
    <section
      className={cn("rounded-2xl border border-white/[0.09] bg-panel/40 p-5", className)}
      aria-label="Progress along the path"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-mint/80">
          your progress
        </p>
        <span className="font-mono text-[10px] text-white/35">
          {done}/{total} steps · {pct}%
        </span>
      </div>

      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
        <div className="h-full rounded-full bg-mint/70" style={{ width: `${pct}%` }} />
      </div>

      <MilestoneLine stage={currentStage} className="mt-2" />

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="rounded-lg border border-white/[0.07] px-2.5 py-2">
            <p className="font-heading text-[15px] leading-none tracking-tight text-foreground">
              {value}
            </p>
            <p className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.1em] text-white/30">
              {label}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-2">
        {shown.map((stage) => {
          const isNow = Boolean(current) && stage.id === current.stage;
          const scores = stage.steps
            .filter((s) => s.score)
            .map((s) => `${(KIND[s.kind] || s.kind).toLowerCase()} ${s.score}`);
          const stagePct = stage.total ? Math.round((stage.doneCount / stage.total) * 100) : 0;
          return (
            <div
              key={stage.id}
              className={cn(
                "min-w-0 rounded-xl border px-3 py-2.5",
                isNow ? "border-mint/30 bg-mint/[0.05]" : "border-white/[0.07] bg-white/[0.015]"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="flex min-w-0 items-center gap-1.5">
                  <span
                    className={cn(
                      "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                      stage.complete
                        ? "border-mint bg-mint/20 text-mint"
                        : "border-white/15 text-transparent"
                    )}
                  >
                    <Check className="h-2.5 w-2.5" />
                  </span>
                  <span className="truncate font-heading text-[13px] tracking-tight text-foreground">
                    {stage.label}
                  </span>
                </p>
                <span className="shrink-0 font-mono text-[9.5px] text-white/35">
                  {stage.doneCount}/{stage.total}
                </span>
              </div>
              <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/[0.07]">
                <div
                  className={cn("h-full rounded-full", isNow ? "bg-mint/80" : "bg-mint/45")}
                  style={{ width: `${stagePct}%` }}
                />
              </div>
              <p className="mt-1.5 truncate font-mono text-[9px] uppercase tracking-[0.1em] text-white/25">
                {scores.length ? scores.join(" · ") : isNow ? "next up" : "not started"}
              </p>
            </div>
          );
        })}
      </div>

      <Link
        to="/next"
        className="mt-4 inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-mint/60 hover:text-mint"
      >
        see the whole path <ArrowRight className="h-3 w-3" />
      </Link>
    </section>
  );
}