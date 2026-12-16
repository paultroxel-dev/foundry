import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { TEXTBOOKS } from "@/content/syllabus";
import { getFoundationLessonIn } from "@/content/foundations";
import { cn } from "@/lib/utils";

/** One week of a course: what is examined, what to read, what to do here. */
export default function WeekRow({ week, done, isLessonDone }) {
  return (
    <div className="grid min-w-0 gap-3 border-t border-white/[0.06] py-5 sm:grid-cols-[3rem_minmax(0,1fr)]">
      <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/25">
        w{String(week.week).padStart(2, "0")}
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-heading text-[16px] font-medium tracking-tight text-foreground">{week.topic}</h3>
          {done && (
            <span className="rounded-full border border-mint/30 bg-mint/10 px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-mint">
              covered
            </span>
          )}
        </div>
        <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-foreground/55">{week.note}</p>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {week.reading.map((r) => (
            <span
              key={`${r.book}-${r.chapter}`}
              className="rounded-full border border-white/10 bg-white/[0.02] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.1em] text-white/45"
            >
              {TEXTBOOKS[r.book]?.short || r.book} · {r.chapter}
            </span>
          ))}
          {week.set && (
            <Link
              to="/problem-sets"
              search={{ set: week.set }}
              className="inline-flex items-center gap-1 rounded-full border border-mint/30 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.1em] text-mint hover:bg-mint/10"
            >
              problem set <ArrowUpRight className="h-2.5 w-2.5" />
            </Link>
          )}
        </div>

        <div className="mt-3 grid gap-1.5">
          {week.lessons.map((ref) => {
            const lesson = getFoundationLessonIn(ref.subjectId, ref.lessonId);
            const finished = isLessonDone(ref.lessonId);
            return (
              <Link
                key={`${ref.subjectId}-${ref.lessonId}`}
                to="/foundations/$subjectId/$lessonId"
                params={{ subjectId: ref.subjectId, lessonId: ref.lessonId }}
                className="group flex items-baseline gap-2 text-[13px] text-foreground/70 hover:text-mint"
              >
                <span className={cn("h-1.5 w-1.5 shrink-0 translate-y-[-2px] rounded-full", finished ? "bg-mint" : "bg-white/20")} />
                <span className="min-w-0">{lesson?.title || ref.lessonId}</span>
                <span className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-white/20">{lesson?.subjectShort}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}