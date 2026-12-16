import { Link } from "@tanstack/react-router";
import { Check, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

const ACCENT_TEXT = {
  violet: "text-violet",
  azure: "text-azure",
  amber: "text-amber",
  mint: "text-mint",
  ember: "text-ember",
};

export default function LessonRow({ lesson, done = false, showSubject = false }) {
  return (
    <Link
      to="/foundations/$subjectId/$lessonId"
      params={{ subjectId: lesson.subjectId, lessonId: lesson.id }}
      className="group flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.012] px-4 py-3 transition-colors hover:border-white/15 hover:bg-white/[0.04]"
    >
      <span
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
          done
            ? "border-mint/40 bg-mint/15 text-mint"
            : "border-white/10 text-white/20 group-hover:border-white/25"
        )}
      >
        {done ? <Check className="h-3 w-3" /> : <span className="h-1 w-1 rounded-full bg-current" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13.5px] leading-snug text-foreground/90 group-hover:text-foreground">
          {lesson.title}
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/30">
          {showSubject && (
            <span className={ACCENT_TEXT[lesson.accent] || "text-mint"}>{lesson.subjectShort}</span>
          )}
          <span className="flex items-center gap-1">
            <Clock className="h-2.5 w-2.5" />
            {lesson.minutes} min
          </span>
        </span>
        <span className="mt-1.5 block text-[12px] leading-relaxed text-foreground/45">
          {lesson.summary}
        </span>
      </span>
    </Link>
  );
}