import { Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, FileQuestion } from "lucide-react";
import { cn } from "@/lib/utils";

const ACCENT = {
  violet: "text-violet",
  azure: "text-azure",
  amber: "text-amber",
  mint: "text-mint",
  ember: "text-ember",
};

export default function QuizCard({ set, score }) {
  const isExam = set.kind === "exam";
  const accent = ACCENT[set.accent] || "text-mint";

  return (
    <Link
      to="/quizzes/$quizId"
      params={{ quizId: set.id }}
      className="group flex min-w-0 flex-col rounded-2xl border border-white/[0.08] bg-panel/40 p-5 transition-colors hover:border-mint/30 hover:bg-panel/70"
    >
      <div className="flex items-center justify-between gap-3">
        <span
          className={cn(
            "font-mono text-[9.5px] uppercase tracking-[0.18em]",
            isExam ? "text-amber" : accent
          )}
        >
          {isExam ? "exam" : "quiz"} · {set.track}
        </span>
        {score ? (
          <span className="flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-mint/70">
            <CheckCircle2 className="h-3 w-3" />
            {score.percent}%
          </span>
        ) : null}
      </div>

      <h3 className="mt-2 font-heading text-[16px] font-medium leading-snug tracking-tight text-foreground">
        {set.title}
      </h3>
      <p className="mt-2 line-clamp-3 text-[12.5px] leading-relaxed text-muted-foreground">
        {set.blurb}
      </p>

      <div className="mt-auto flex items-center justify-between gap-3 pt-4">
        <span className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/30">
          <FileQuestion className="h-3 w-3" />
          {set.questions.length} questions · {set.minutes} min
        </span>
        <ArrowRight className="h-3.5 w-3.5 text-white/25 transition-colors group-hover:text-mint" />
      </div>
    </Link>
  );
}