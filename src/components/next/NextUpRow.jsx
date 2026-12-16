import { Link } from "@tanstack/react-router";
import { Check, Undo2 } from "lucide-react";
import { KIND } from "@/content/workflow";
import { markLesson, markLab, clearCheckpoint } from "@/lib/progress";
import { clearQuizScore } from "@/lib/quizScores";
import { cn } from "@/lib/utils";

// Only the steps the reader owns outright can be taken back. A solved
// challenge or a drill count is a record of doing the work, not a checkbox.
const UNMARK = {
  lesson: (id) => markLesson(id, false),
  lab: (id) => markLab(id, false),
  checkpoint: (id) => clearCheckpoint(id),
  quiz: (id) => clearQuizScore(id),
};

/** One step of the path: a link, with a tick when it is behind you. */
export default function NextUpRow({ step, isNext }) {
  const undo = step.done ? UNMARK[step.kind] : null;

  return (
    <div
      className={cn(
        "flex min-w-0 items-center gap-1 rounded-lg pr-1 transition-colors",
        isNext ? "bg-mint/[0.09] ring-1 ring-inset ring-mint/25" : "hover:bg-white/[0.04]",
        step.done && "opacity-55"
      )}
    >
      <Link
        to={step.to}
        params={step.params}
        className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2 py-1.5"
      >
        <span
          className={cn(
            "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
            step.done ? "border-mint bg-mint/20 text-mint" : "border-white/15 text-transparent"
          )}
        >
          <Check className="h-2.5 w-2.5" />
        </span>
        <span className="min-w-0 flex-1 truncate text-[12.5px] text-foreground/80">
          {step.title}
        </span>
        {isNext && (
          <span className="shrink-0 font-mono text-[8.5px] uppercase tracking-[0.14em] text-mint">
            next
          </span>
        )}
        {step.score ? (
          <span className="shrink-0 font-mono text-[9.5px] text-mint/70">{step.score}</span>
        ) : null}
        <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.1em] text-white/25">
          {KIND[step.kind] || step.kind}
        </span>
      </Link>

      {undo && (
        <button
          type="button"
          onClick={() => undo(step.id)}
          title="Mark as not learned"
          aria-label={`Mark ${step.title} as not learned`}
          className="shrink-0 rounded p-1 text-white/25 transition-colors hover:bg-white/[0.08] hover:text-mint"
        >
          <Undo2 className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}