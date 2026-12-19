import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Clock } from "lucide-react";
import { getCourse, trackOf } from "@/content/courses";
import { useProgress } from "@/lib/progress";
import { ACCENT_TEXT, iconFor } from "@/lib/icons";

import WorksCited from "@/components/citations/WorksCited";

import BeginnerRamp from "@/components/primer/BeginnerRamp";
import { COURSE_PRIMERS } from "@/content/primers";

export const Route = createFileRoute("/courses/$courseId")({
  head: ({ params }) => {
    const c = getCourse(params.courseId);
    return {
      meta: [
        { title: `${c ? c.title : "Course"} — Foundry` },
        { name: "description", content: c ? c.blurb : "A Foundry course." },
      ],
    };
  },
  component: CoursePage,
});

function CoursePage() {
  const { courseId } = Route.useParams();
  const course = getCourse(courseId);
  const { progress } = useProgress();

  if (!course) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-24 text-center">
        <p className="font-heading text-xl text-foreground">That course does not exist.</p>
        <Link to="/learn" className="mt-4 inline-block text-[13px] text-mint">
          Back to the curriculum
        </Link>
      </div>
    );
  }

  const Icon = iconFor(course.icon);
  const track = trackOf(course.track);
  const done = course.lessons.filter((l) => progress.lessons[l.id]?.done).length;
  const pct = Math.round((done / course.lessons.length) * 100);
  const next = course.lessons.find((l) => !progress.lessons[l.id]?.done) || course.lessons[0];
  const minutes = course.lessons.reduce((s, l) => s + l.minutes, 0);

  return (
    <div className="mx-auto max-w-[1100px] px-5 pb-24 pt-12 lg:px-10">
      <Link
        to="/learn"
        className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/35 hover:text-white/70"
      >
        <ArrowLeft className="h-3 w-3" /> curriculum
      </Link>

      <div className="mt-8 flex flex-wrap items-start justify-between gap-8">
        <div className="max-w-2xl">
          <div className="flex items-center gap-3">
            <Icon className={`h-5 w-5 ${ACCENT_TEXT[course.accent] || "text-mint"}`} />
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">
              {track?.label} · {course.level}
            </span>
          </div>
          <h1 className="mt-5 font-heading text-[clamp(1.8rem,3.6vw,2.9rem)] font-medium leading-[1.05] tracking-[-0.03em] text-foreground">
            {course.title}
          </h1>
          <p className="mt-4 text-[14.5px] leading-relaxed text-muted-foreground">{course.blurb}</p>
          <p className="mt-4 font-mono text-[10.5px] uppercase tracking-[0.12em] text-white/25">
            assumes · {course.prereq}
          </p>
          {course.twin && (
            <p className="mt-3 text-[12.5px] text-muted-foreground">
              Pure twin:{" "}
              {course.twin.kind === "subject" ? (
                <Link
                  to="/foundations/$subjectId"
                  params={{ subjectId: course.twin.id }}
                  className="text-mint hover:underline"
                >
                  {course.twin.label}
                </Link>
              ) : (
                <Link
                  to="/courses/$courseId"
                  params={{ courseId: course.twin.id }}
                  className="text-mint hover:underline"
                >
                  {course.twin.label}
                </Link>
              )}
            </p>
          )}

          <BeginnerRamp
            text={`${course.title} ${course.blurb} ${course.prereq}`}
            topics={COURSE_PRIMERS[course.id]}
            className="mt-6"
          />
        </div>

        <div className="w-full max-w-[260px] rounded-2xl border border-white/[0.08] bg-panel/50 p-5">
          <div className="flex items-baseline justify-between">
            <span className="font-heading text-3xl text-foreground">{pct}%</span>
            <span className="font-mono text-[10px] text-white/30">
              {done}/{course.lessons.length}
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
            <div className="h-full rounded-full bg-mint transition-all" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-3 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/30">
            <Clock className="h-3 w-3" /> {minutes} min total
          </p>
          <Link
            to="/lessons/$lessonId"
            params={{ lessonId: next.id }}
            className="mt-5 flex items-center justify-center gap-2 rounded-full bg-mint py-2.5 text-[12.5px] font-medium text-ink transition-transform hover:-translate-y-0.5"
          >
            {done === 0 ? "Start the course" : "Continue"}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div className="mt-12 grid gap-2">
        {course.lessons.map((l, i) => {
          const isDone = progress.lessons[l.id]?.done;
          return (
            <Link
              key={l.id}
              to="/lessons/$lessonId"
              params={{ lessonId: l.id }}
              className="group flex items-center gap-4 rounded-xl border border-white/[0.06] bg-white/[0.015] px-4 py-4 transition-colors hover:border-white/15 hover:bg-white/[0.04]"
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] ${
                  isDone
                    ? "border-mint/40 bg-mint/12 text-mint"
                    : "border-white/12 text-white/35"
                }`}
              >
                {isDone ? <Check className="h-3.5 w-3.5" /> : String(i + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] text-foreground/90 group-hover:text-foreground">
                  {l.title}
                </span>
                <span className="mt-0.5 block text-[12px] leading-relaxed text-muted-foreground">
                  {l.summary}
                </span>
              </span>
              <span className="shrink-0 font-mono text-[10px] text-white/25">{l.minutes} min</span>
            </Link>
          );
        })}
      </div>

      <WorksCited kind="course" entry={course} />
    </div>
  );
}