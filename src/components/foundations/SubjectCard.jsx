import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { subjectLessons } from "@/content/foundations";
import { cn } from "@/lib/utils";

const ACCENT = {
  violet: { text: "text-violet", bar: "bg-violet", border: "hover:border-violet/30" },
  azure: { text: "text-azure", bar: "bg-azure", border: "hover:border-azure/30" },
  amber: { text: "text-amber", bar: "bg-amber", border: "hover:border-amber/30" },
  mint: { text: "text-mint", bar: "bg-mint", border: "hover:border-mint/30" },
  ember: { text: "text-ember", bar: "bg-ember", border: "hover:border-ember/30" },
};

export default function SubjectCard({ subject, doneIds = {} }) {
  const lessons = subjectLessons(subject.id);
  const done = lessons.filter((l) => doneIds[l.id]).length;
  const pct = lessons.length ? Math.round((done / lessons.length) * 100) : 0;
  const accent = ACCENT[subject.accent] || ACCENT.mint;

  return (
    <Link
      to="/foundations/$subjectId"
      params={{ subjectId: subject.id }}
      className={cn(
        "group flex h-full flex-col rounded-2xl border border-white/[0.07] bg-panel/40 p-5 transition-colors",
        accent.border
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <span className={cn("font-mono text-[9.5px] uppercase tracking-[0.18em]", accent.text)}>
          {subject.short}
        </span>
        <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/30">
          {lessons.length} lessons · {Math.round(lessons.reduce((n, l) => n + l.minutes, 0) / 60 * 10) / 10} h
        </span>
      </div>
      <p className="mt-3 font-heading text-[19px] font-medium tracking-tight text-foreground">
        {subject.title}
      </p>
      <p className="mt-2 flex-1 text-[12.5px] leading-relaxed text-foreground/55">{subject.dek}</p>

      <div className="mt-4">
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
          <div className={cn("h-full rounded-full transition-all", accent.bar)} style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-2 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">
          <span>{done} done</span>
          <span className={cn("flex items-center gap-1", accent.text)}>
            open <ArrowRight className="h-2.5 w-2.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}