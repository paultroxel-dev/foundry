import { useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Check, Clock, Search } from "lucide-react";
import { ALL_LESSONS, COURSES, CURRICULUM_STATS, QUEUED_INTEGRATIONS, TRACKS } from "@/content/courses";
import { useProgress } from "@/lib/progress";
import { ACCENT_TEXT, iconFor } from "@/lib/icons";


export const Route = createFileRoute("/learn/")({
  head: () => ({
    meta: [
      { title: "Curriculum — Foundry" },
      {
        name: "description",
        content:
          `${COURSES.length} courses across code, EE core, integrations, board-level buses, debug ports, firmware reversing and side-channel analysis. Lesson by lesson, with a reader on every page.`,
      },
    ],
  }),
  component: Learn,
});

function Learn() {
  const { progress } = useProgress();
  const [query, setQuery] = useState("");

  const doneCount = (course) =>
    course.lessons.filter((l) => progress.lessons[l.id]?.done).length;

  const nextLesson = ALL_LESSONS.find((l) => !progress.lessons[l.id]?.done);
  const totalDone = ALL_LESSONS.filter((l) => progress.lessons[l.id]?.done).length;

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return ALL_LESSONS.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.summary.toLowerCase().includes(q) ||
        l.courseTitle.toLowerCase().includes(q)
    ).slice(0, 24);
  }, [query]);

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-14 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-mint/70">
            the curriculum
          </p>
          <h1 className="mt-4 max-w-2xl font-heading text-[clamp(2rem,4vw,3.2rem)] font-medium leading-[1.02] tracking-[-0.03em] text-foreground">
            {COURSES.length} courses, built as one climb.
          </h1>
          <p className="mt-4 max-w-xl text-[14px] leading-relaxed text-muted-foreground">
            Start in the foundations if you need the refreshers, or drop straight into the physics.
            Nothing is locked, and every lesson reads itself aloud.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-6">
          {[
            [CURRICULUM_STATS.lessons, "lessons"],
            [Math.round(CURRICULUM_STATS.minutes / 60), "hours"],
            [`${totalDone}`, "done"],
          ].map(([v, l]) => (
            <div key={l}>
              <p className="font-heading text-2xl text-foreground">{v}</p>
              <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
                {l}
              </p>
            </div>
          ))}
        </div>
      </div>

      {nextLesson && (
        <Link
          to="/lessons/$lessonId"
          params={{ lessonId: nextLesson.id }}
          className="group mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-mint/25 bg-gradient-to-r from-mint/[0.08] to-transparent px-6 py-5 transition-colors hover:border-mint/45"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-mint/15">
              <ArrowRight className="h-4 w-4 text-mint" />
            </div>
            <div>
              <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-mint/70">
                {totalDone === 0 ? "start here" : "continue"} · {nextLesson.courseTitle}
              </p>
              <p className="mt-1 font-heading text-[15px] text-foreground">{nextLesson.title}</p>
            </div>
          </div>
          <span className="font-mono text-[11px] text-white/35">{nextLesson.minutes} min</span>
        </Link>
      )}

      <div className="mt-12 grid gap-14">
        {TRACKS.map((track, ti) => {
          const courses = COURSES.filter((c) => c.track === track.id);
          if (!courses.length) return null;
          return (
            <section key={track.id} id={track.id} className="scroll-mt-24">
              {(ti === 0 || TRACKS[ti - 1].school !== track.school) && track.school && (
                <p className="mb-2 font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/25">
                  {track.school}
                </p>
              )}
              <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-white/[0.07] pb-4">
                <div className="flex items-baseline gap-3">
                  <h2 className="font-heading text-lg font-medium tracking-tight text-foreground">
                    {track.label}
                  </h2>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/25">
                    {courses.length} {courses.length === 1 ? "course" : "courses"}
                  </span>
                </div>
                <p className="text-[12.5px] text-muted-foreground">{track.blurb}</p>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {courses.map((c) => {
                  const Icon = iconFor(c.icon);
                  const done = doneCount(c);
                  const pct = Math.round((done / c.lessons.length) * 100);
                  return (
                    <Link
                      key={c.id}
                      to="/courses/$courseId"
                      params={{ courseId: c.id }}
                      className="group flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-panel/40 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-white/15 hover:bg-panel/70"
                    >
                      <div>
                        <div className="flex items-start justify-between">
                          <Icon className={`h-[18px] w-[18px] ${ACCENT_TEXT[c.accent] || "text-mint"}`} />
                          <span className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-white/35">
                            {c.level}
                          </span>
                        </div>
                        <h3 className="mt-6 font-heading text-[15px] leading-snug tracking-tight text-foreground">
                          {c.short}
                        </h3>
                        <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
                          {c.blurb}
                        </p>
                      </div>

                      <div className="mt-6">
                        <div className="flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/30">
                          <span className="flex items-center gap-1.5">
                            <Clock className="h-3 w-3" /> {c.lessons.length} lessons
                          </span>
                          <span>{done ? `${done}/${c.lessons.length}` : `${pct}%`}</span>
                        </div>
                        <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/[0.07]">
                          <div
                            className="h-full rounded-full bg-mint/70 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </Link>
                  );
                })}

                {track.id === "integrations" &&
                  QUEUED_INTEGRATIONS.map((q) => {
                    const QIcon = iconFor(q.icon);
                    return (
                      <div
                        key={q.id}
                        className="flex flex-col justify-between rounded-2xl border border-dashed border-white/[0.10] bg-white/[0.01] p-5 opacity-70"
                      >
                        <div>
                          <div className="flex items-start justify-between">
                            <QIcon className={`h-[18px] w-[18px] ${ACCENT_TEXT[q.accent] || "text-mint"}`} />
                            <span className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-white/35">
                              queued
                            </span>
                          </div>
                          <h3 className="mt-6 font-heading text-[15px] leading-snug tracking-tight text-foreground/80">
                            {q.short}
                          </h3>
                          <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
                            {q.blurb}
                          </p>
                        </div>
                        <p className="mt-6 font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
                          {q.twinSubject ? (
                            <Link
                              to="/foundations/$subjectId"
                              params={{ subjectId: q.twinSubject }}
                              className="text-mint/70 hover:text-mint hover:underline"
                            >
                              {q.integrates}
                            </Link>
                          ) : (
                            q.integrates
                          )}{" "}
                          → {q.payoff}
                        </p>
                      </div>
                    );
                  })}
              </div>
            </section>
          );
        })}
      </div>

      <section className="mt-16 border-t border-white/[0.07] pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-heading text-lg font-medium tracking-tight text-foreground">
              Every lesson, searchable
            </h2>
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              {ALL_LESSONS.length} lessons across {COURSES.length} courses. Type to filter.
            </p>
          </div>
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/30" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="search lessons"
              className="w-full rounded-full border border-white/10 bg-white/[0.03] py-2 pl-9 pr-4 text-[12.5px] text-foreground outline-none focus:border-mint/40"
            />
          </div>
        </div>

        <div className="mt-6 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
          {(query ? results : ALL_LESSONS).map((l) => {
            const done = progress.lessons[l.id]?.done;
            return (
              <Link
                key={l.id}
                to="/lessons/$lessonId"
                params={{ lessonId: l.id }}
                className="group flex min-w-0 items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.015] px-4 py-3 transition-colors hover:border-white/15 hover:bg-white/[0.04]"
              >
                <span
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                    done ? "border-mint bg-mint/20 text-mint" : "border-white/15 text-transparent"
                  }`}
                >
                  <Check className="h-2.5 w-2.5" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[13px] text-foreground/85 group-hover:text-foreground">
                    {l.title}
                  </span>
                  <span className="mt-0.5 block truncate font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/25">
                    {l.courseTitle} · {l.minutes} min
                  </span>
                </span>
              </Link>
            );
          })}
          {query && results.length === 0 && (
            <p className="text-[13px] text-white/30">Nothing matches that. Try a shorter word.</p>
          )}
        </div>
      </section>
    </div>
  );
}