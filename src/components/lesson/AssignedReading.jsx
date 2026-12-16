import { BookOpen } from "lucide-react";
import { readingFor } from "@/content/readings";

/**
 * The book and chapter this lesson is written against. A lesson with a chapter
 * of its own names it; the rest point at their course's primary text.
 */
export default function AssignedReading({
  lessonId,
  courseId,
  subjectId,
  className = "mt-10",
}) {
  const reading = readingFor({ lessonId, courseId, subjectId });
  if (!reading) return null;

  return (
    <section className={`${className} rounded-xl border border-white/[0.08] bg-panel/30 p-4`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-mint/70">
          <BookOpen className="h-3 w-3" /> assigned reading
        </p>
        <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-white/25">
          {reading.scope === "lesson" ? "for this lesson" : "primary text for this course"}
        </span>
      </div>

      <ul className="mt-3 grid gap-2">
        {reading.items.map(([label, where, url]) => (
          <li key={label} className="text-[13px] leading-relaxed text-foreground/75">
            {url ? (
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="text-mint underline decoration-mint/30 underline-offset-2 hover:decoration-mint"
              >
                {label}
              </a>
            ) : (
              <span className="text-foreground/90">{label}</span>
            )}
            {where ? <span className="text-foreground/55"> · {where}</span> : null}
          </li>
        ))}
      </ul>

      {reading.scope === "course" ? (
        <p className="mt-3 text-[11.5px] leading-relaxed text-white/30">
          The lesson stands on its own; the book is where the same result is derived properly, with
          the figures.
        </p>
      ) : null}
    </section>
  );
}