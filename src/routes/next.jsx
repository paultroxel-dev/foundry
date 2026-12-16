import { createFileRoute } from "@tanstack/react-router";
import { useProgress } from "@/lib/progress";
import { useQuizScores } from "@/lib/quizScores";
import { buildWorkflow } from "@/lib/nextUp";
import NextUpPanel from "@/components/next/NextUpPanel";
import NextUpStage from "@/components/next/NextUpStage";

export const Route = createFileRoute("/next")({
  head: () => ({
    meta: [
      { title: "Next up — Foundry" },
      {
        name: "description",
        content:
          "The next activity on the path, and every step after it, in the order the material depends on. All links are optional.",
      },
    ],
  }),
  component: NextUp,
});

function NextUp() {
  const { progress } = useProgress();
  const quizScores = useQuizScores();
  const { stages, current, done, total } = buildWorkflow(progress, quizScores);
  const pct = total ? Math.round((done / total) * 100) : 0;

  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-14 lg:px-10">
      <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-mint/70">suggestions</p>
      <h1 className="mt-4 max-w-2xl font-heading text-[clamp(1.9rem,3.6vw,2.8rem)] font-medium leading-[1.04] tracking-[-0.03em] text-foreground">
        The next move, in order.
      </h1>
      <p className="mt-3 max-w-xl text-[13.5px] leading-relaxed text-muted-foreground">
        Foundry has more material than any one person needs at once, so the order matters more than
        the volume. This is that order: read a lesson, put it on the bench, solve it as a puzzle,
        check it under grading. Every link is optional and none of it is locked.
      </p>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:items-start">
        <div className="min-w-0 lg:sticky lg:top-24">
          <NextUpPanel />

          <div className="mt-4 rounded-2xl border border-white/[0.07] bg-panel/40 p-4">
            <div className="flex items-baseline justify-between">
              <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
                path complete
              </p>
              <p className="font-mono text-[11px] text-mint">{pct}%</p>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
              <div className="h-full rounded-full bg-mint/70" style={{ width: `${pct}%` }} />
            </div>
            <p className="mt-2 font-mono text-[10px] text-white/25">
              {done} of {total} steps · {stages.length} stages
            </p>
          </div>
        </div>

        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3">
          {stages.map((stage) => (
            <NextUpStage key={stage.id} stage={stage} nextKey={current?.key} />
          ))}
        </div>
      </div>
    </div>
  );
}