import { createFileRoute } from "@tanstack/react-router";
import WeekRow from "@/components/syllabus/WeekRow";
import { SYLLABUS_STATS, TERMS, TEXTBOOKS } from "@/content/syllabus";
import { useProgress } from "@/lib/progress";

export const Route = createFileRoute("/syllabus")({
  head: () => ({
    meta: [
      { title: "Syllabus map — Foundry" },
      {
        name: "description",
        content:
          "Three terms of circuit theory, devices, digital and measurement, each week mapped to the chapter you are examined on and the lessons here that cover it.",
      },
    ],
  }),
  component: SyllabusPage,
});

function SyllabusPage() {
  const { foundationDone } = useProgress();
  const covered = TERMS.flatMap((t) => t.weeks).filter((w) => w.lessons.every((l) => foundationDone(l.lessonId))).length;

  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-12 lg:px-10">
      <div className="max-w-3xl">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mint/70">
          learn · {SYLLABUS_STATS.terms} terms · {SYLLABUS_STATS.weeks} weeks
        </p>
        <h1 className="mt-3 font-heading text-[clamp(1.9rem,4vw,2.9rem)] font-medium leading-[1.06] tracking-[-0.03em] text-foreground">
          Mapped to the course you are actually taking.
        </h1>
        <p className="mt-4 text-[14.5px] leading-relaxed text-foreground/65">
          Each week names the chapter an exam will pull from, the lessons here that cover the same
          ground, and the problem set that checks it. Read the chapter, do the lesson, then attempt the
          set without the working open. {covered} of {SYLLABUS_STATS.weeks} weeks are covered.
        </p>
      </div>

      <div className="mt-7 flex flex-wrap gap-2 border-y border-white/[0.06] py-3">
        <span className="mr-1 font-mono text-[9px] uppercase tracking-[0.18em] text-white/25">reading list</span>
        {Object.entries(TEXTBOOKS).map(([id, book]) => (
          <span key={id} className="rounded-full border border-white/10 px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/40">
            {book.short} · {book.title}
          </span>
        ))}
      </div>

      <div className="mt-10 grid gap-14">
        {TERMS.map((term) => {
          const termCovered = term.weeks.filter((w) => w.lessons.every((l) => foundationDone(l.lessonId))).length;
          return (
            <section key={term.id} className="min-w-0">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/[0.07] pb-3">
                <div>
                  <h2 className="font-heading text-[22px] font-medium tracking-tight text-foreground">{term.title}</h2>
                  <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-foreground/50">{term.blurb}</p>
                </div>
                <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
                  {termCovered}/{term.weeks.length} covered
                </span>
              </div>
              <div className="mt-1">
                {term.weeks.map((week) => (
                  <WeekRow
                    key={week.id}
                    week={week}
                    done={week.lessons.every((l) => foundationDone(l.lessonId))}
                    isLessonDone={foundationDone}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <p className="mt-12 border-t border-white/[0.06] pt-5 text-[12.5px] leading-relaxed text-white/30">
        The chapters are the ones those editions examine. Page numbers move between printings, so the
        chapter is the reference, not the page.
      </p>
    </div>
  );
}