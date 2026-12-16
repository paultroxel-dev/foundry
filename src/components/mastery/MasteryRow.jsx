import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const BAND = {
  solid: { label: "solid", text: "text-mint", bar: "bg-mint/70" },
  holding: { label: "holding", text: "text-azure", bar: "bg-azure/60" },
  shaky: { label: "shaky", text: "text-amber", bar: "bg-amber/60" },
  untouched: { label: "not started", text: "text-white/30", bar: "bg-white/15" },
};

/** One subject's score: how much is covered, and how well it held up when tested. */
export default function MasteryRow({ row }) {
  const band = BAND[row.band] || BAND.untouched;
  return (
    <div className="grid gap-3 border-t border-white/[0.06] py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-2">
          <h3 className="font-heading text-[15px] font-medium tracking-tight text-foreground">{row.title}</h3>
          <span className={cn("font-mono text-[8.5px] uppercase tracking-[0.12em]", band.text)}>{band.label}</span>
        </div>

        <div className="mt-2 flex items-center gap-3">
          <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
            <div className={cn("h-full rounded-full transition-all", band.bar)} style={{ width: `${row.score}%` }} />
          </div>
          <span className="w-9 text-right font-mono text-[11px] text-white/45">{row.score}</span>
        </div>

        <p className="mt-2 font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/25">
          {row.done}/{row.lessons} lessons
          {row.best != null ? ` · quiz ${row.best}%` : " · no quiz yet"}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 sm:justify-end">
        {row.quizId && (
          <Link
            to="/quizzes/$quizId"
            params={{ quizId: row.quizId }}
            className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/35 hover:text-mint"
          >
            re-quiz
          </Link>
        )}
        {row.next && (
          <Link
            to="/foundations/$subjectId/$lessonId"
            params={{ subjectId: row.subjectId, lessonId: row.next.id }}
            className="inline-flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-mint/80 hover:text-mint"
          >
            next lesson <ArrowRight className="h-3 w-3" />
          </Link>
        )}
      </div>
    </div>
  );
}