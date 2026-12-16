import { Link } from "@tanstack/react-router";
import { ArrowRight, ListChecks } from "lucide-react";
import ProblemCard from "./ProblemCard";
import { problemsForLesson } from "@/content/practice";

// A lesson shows the first couple of problems inline and links to the rest, so
// the page stays readable and the practice hub stays the place to work.
export default function LessonPractice({ lessonId, limit = 2 }) {
  const problems = problemsForLesson(lessonId);
  if (!problems.length) return null;

  const worked = problems.filter((p) => p.kind === "worked").length;
  const shown = problems.slice(0, limit);

  return (
    <section className="mt-12">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/[0.07] pb-3">
        <div>
          <p className="flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/30">
            <ListChecks className="h-3 w-3" /> worked examples & practice
          </p>
          <p className="mt-1 text-[12.5px] text-white/40">
            {problems.length} problems for this lesson · {worked} worked through in full
          </p>
        </div>
        <Link
          to="/practice"
          className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-mint/80 hover:text-mint"
        >
          all practice <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="mt-4 grid min-w-0 gap-3">
        {shown.map((p, i) => (
          <ProblemCard key={p.id} problem={p} index={i} />
        ))}
      </div>

      {problems.length > shown.length && (
        <Link
          to="/practice"
          className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 px-4 py-2 text-[12.5px] text-foreground/70 transition-colors hover:border-mint/40 hover:text-mint"
        >
          {problems.length - shown.length} more problems in this set
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </section>
  );
}