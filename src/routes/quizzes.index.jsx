import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ListChecks, Search } from "lucide-react";
import QuizCard from "@/components/quiz/QuizCard";
import { QUIZ_STATS, QUIZ_TRACKS, searchQuizzes } from "@/content/quizzes";
import { useQuizScores } from "@/lib/quizScores";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/quizzes/")({
  head: () => ({
    meta: [
      { title: "Quizzes and exams — Foundry" },
      {
        name: "description",
        content:
          "Multiple-choice and written-answer quizzes across foundations, physics and the core courses. Written answers are graded on value, with a refresher when you miss.",
      },
    ],
  }),
  component: QuizzesPage,
});

const STATS = [
  { value: QUIZ_STATS.sets, label: "quiz sets" },
  { value: QUIZ_STATS.exams, label: "exams" },
  { value: QUIZ_STATS.questions, label: "questions" },
  { value: QUIZ_STATS.written, label: "written answers" },
];

function QuizzesPage() {
  const [query, setQuery] = useState("");
  const [track, setTrack] = useState("All");
  const scores = useQuizScores();

  const results = useMemo(() => {
    const found = searchQuizzes(query);
    return track === "All" ? found : found.filter((s) => s.track === track);
  }, [query, track]);

  return (
    <div className="mx-auto max-w-[1180px] px-5 py-14 lg:px-10">
      <div className="max-w-3xl">
        <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-mint/80">
          <ListChecks className="h-3.5 w-3.5" />
          Quizzes and exams
        </p>
        <h1 className="mt-4 font-heading text-[clamp(2rem,4vw,2.9rem)] font-medium leading-[1.06] tracking-[-0.03em] text-foreground">
          Answer it, then find out why.
        </h1>
        <p className="mt-4 text-[14.5px] leading-relaxed text-foreground/65">
          Every set mixes multiple choice with written answers. Type a number, a fraction, a
          LaTeX expression or a sentence: the grader reads value, not formatting, so{" "}
          <span className="font-mono text-[13px] text-mint/80">1/2</span>,{" "}
          <span className="font-mono text-[13px] text-mint/80">0.5</span> and{" "}
          <span className="font-mono text-[13px] text-mint/80">\frac{"{1}{2}"}</span> all count.
          Miss one and you get the worked solution plus a two-minute refresher on the idea behind
          it. Exams hold every answer until you submit.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.06] lg:grid-cols-4">
        {STATS.map((s) => (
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

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/25" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions: leakage, Nyquist, reflection…"
            className="w-full rounded-full border border-white/[0.1] bg-white/[0.03] py-2.5 pl-10 pr-4 text-[13px] text-foreground outline-none placeholder:text-white/25 focus:border-mint/40"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {QUIZ_TRACKS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTrack(t)}
              className={cn(
                "rounded-full border px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-colors",
                track === t
                  ? "border-mint/40 bg-mint/10 text-mint"
                  : "border-white/10 text-white/40 hover:text-white/70"
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {results.length === 0 ? (
        <p className="mt-12 text-[13.5px] text-muted-foreground">
          Nothing matches that. Try a broader term, or clear the filter.
        </p>
      ) : (
        <div className="mt-6 grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((set) => (
            <QuizCard key={set.id} set={set} score={scores[set.id]} />
          ))}
        </div>
      )}
    </div>
  );
}