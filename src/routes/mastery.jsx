import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Layers, RotateCcw, Sparkles } from "lucide-react";
import MasteryRow from "@/components/mastery/MasteryRow";
import { masteryRows, reviewQueue } from "@/lib/mastery";
import { useProgress } from "@/lib/progress";
import { useQuizScores } from "@/lib/quizScores";
import { useFlashcards } from "@/lib/flashcards";

export const Route = createFileRoute("/mastery")({
  head: () => ({
    meta: [
      { title: "Mastery — Foundry" },
      {
        name: "description",
        content:
          "A per-subject score built from what you covered and how it held up when tested, with the three things worth reviewing this week.",
      },
    ],
  }),
  component: MasteryPage,
});

function MasteryPage() {
  const { foundationDone } = useProgress();
  const scores = useQuizScores();
  const { snapshot } = useFlashcards();

  const rows = masteryRows({ foundationDone, scores });
  const { weak, due, lagging } = reviewQueue({ rows, scores, flashSnapshot: snapshot });
  const touched = rows.filter((r) => r.done > 0 || r.best != null);
  const overall = touched.length ? Math.round(touched.reduce((n, r) => n + r.score, 0) / touched.length) : 0;
  const empty = touched.length === 0 && due.length === 0;

  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-12 lg:px-10">
      <div className="max-w-3xl">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mint/70">you · mastery</p>
        <h1 className="mt-3 font-heading text-[clamp(1.9rem,4vw,2.9rem)] font-medium leading-[1.06] tracking-[-0.03em] text-foreground">
          What you can actually do.
        </h1>
        <p className="mt-4 text-[14.5px] leading-relaxed text-foreground/65">
          Half of each score is coverage, half is how it held up when a quiz asked you to use it. Sorted
          weakest first, because that is the order worth working in. Overall{" "}
          <span className="font-mono text-foreground/80">{overall}</span> across{" "}
          {touched.length} subjects.
        </p>
      </div>

      <section className="mt-8 rounded-2xl border border-mint/20 bg-mint/[0.04] p-5">
        <p className="flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.18em] text-mint/70">
          <Sparkles className="h-3.5 w-3.5" /> this week
        </p>

        {empty ? (
          <div className="mt-3">
            <p className="text-[13.5px] leading-relaxed text-foreground/60">
              Nothing recorded yet. Finish one foundation lesson and take its quiz, and this page fills
              itself in.
            </p>
            <Link
              to="/foundations"
              className="mt-3 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-mint hover:underline"
            >
              start with the ground floor <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        ) : (
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/[0.07] bg-background/40 p-3">
              <p className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-white/30">read next</p>
              {lagging ? (
                <Link
                  to="/foundations/$subjectId/$lessonId"
                  params={{ subjectId: lagging.subjectId, lessonId: lagging.next.id }}
                  className="mt-1.5 block text-[13px] leading-snug text-foreground/80 hover:text-mint"
                >
                  {lagging.next.title}
                  <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.1em] text-white/30">
                    {lagging.title}
                  </span>
                </Link>
              ) : (
                <p className="mt-1.5 text-[13px] text-white/40">every lesson covered</p>
              )}
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-background/40 p-3">
              <p className="flex items-center gap-1 font-mono text-[8.5px] uppercase tracking-[0.14em] text-white/30">
                <RotateCcw className="h-2.5 w-2.5" /> retake
              </p>
              {weak.length ? (
                <Link
                  to="/quizzes/$quizId"
                  params={{ quizId: weak[0].id }}
                  className="mt-1.5 block text-[13px] leading-snug text-foreground/80 hover:text-mint"
                >
                  {weak[0].title}
                  <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.1em] text-white/30">
                    best {weak[0].percent}%
                  </span>
                </Link>
              ) : (
                <p className="mt-1.5 text-[13px] text-white/40">no quiz under 75%</p>
              )}
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-background/40 p-3">
              <p className="flex items-center gap-1 font-mono text-[8.5px] uppercase tracking-[0.14em] text-white/30">
                <Layers className="h-2.5 w-2.5" /> due recall
              </p>
              {due.length ? (
                <Link to="/flashcards" className="mt-1.5 block text-[13px] leading-snug text-foreground/80 hover:text-mint">
                  {due[0].category}
                  <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.1em] text-white/30">
                    {due[0].due} of {due[0].total} cards due
                  </span>
                </Link>
              ) : (
                <p className="mt-1.5 text-[13px] text-white/40">nothing due today</p>
              )}
            </div>
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/30">by subject · weakest first</h2>
        <div className="mt-2">
          {rows.map((row) => (
            <MasteryRow key={row.subjectId} row={row} />
          ))}
        </div>
      </section>

      {weak.length > 0 && (
        <section className="mt-10">
          <h2 className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/30">quizzes to retake</h2>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {weak.map((q) => (
              <Link
                key={q.id}
                to="/quizzes/$quizId"
                params={{ quizId: q.id }}
                className="rounded-full border border-amber/25 px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-amber/70 hover:border-amber/50 hover:text-amber"
              >
                {q.title} · {q.percent}%
              </Link>
            ))}
          </div>
        </section>
      )}

      <p className="mt-12 border-t border-white/[0.06] pt-5 text-[12.5px] leading-relaxed text-white/30">
        Scores are kept in this browser, alongside your progress. Sign in from the account button to
        carry them between devices.
      </p>
    </div>
  );
}