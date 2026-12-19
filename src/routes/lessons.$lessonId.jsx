import { useMemo } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Clock } from "lucide-react";
import { slugify } from "@/components/Markdown";
import LessonBody from "@/components/lesson/LessonBody";
import BeginnerRamp from "@/components/primer/BeginnerRamp";
import { COURSE_PRIMERS } from "@/content/primers";
import Sources from "@/components/lesson/Sources";
import AssignedReading from "@/components/lesson/AssignedReading";
import LessonPractice from "@/components/practice/LessonPractice";
import QuizRunner from "@/components/quiz/QuizRunner";
import { quizForCourse, quizForLesson } from "@/content/quizzes";
import Reader from "@/components/Reader";
import { getLesson, getCourse, lessonNeighbours } from "@/content/courses";
import { useProgress } from "@/lib/progress";
import VideoEmbed from "@/components/media/VideoEmbed";
import { courseVideo, lessonVideo } from "@/content/media";

export const Route = createFileRoute("/lessons/$lessonId")({
  head: ({ params }) => {
    const l = getLesson(params.lessonId);
    return {
      meta: [
        { title: `${l ? l.title : "Lesson"} — Foundry` },
        { name: "description", content: l ? l.summary : "A Foundry lesson." },
      ],
    };
  },
  component: LessonPage,
});

function LessonPage() {
  const { lessonId } = Route.useParams();
  const lesson = getLesson(lessonId);
  const { progress, markLesson } = useProgress();

  const headings = useMemo(() => {
    if (!lesson) return [];
    const out = [];
    const re = /^##\s+(.+)$/gm;
    let m;
    while ((m = re.exec(lesson.body))) {
      const text = m[1].trim();
      out.push({ text, id: slugify(text) });
    }
    return out;
  }, [lesson]);

  if (!lesson) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-24 text-center">
        <p className="font-heading text-xl text-foreground">That lesson does not exist.</p>
        <Link to="/learn" className="mt-4 inline-block text-[13px] text-mint">
          Back to the curriculum
        </Link>
      </div>
    );
  }

  const course = getCourse(lesson.courseId);
  const lessonQuiz = quizForLesson(lesson.id);
  const courseQuiz = lessonQuiz ? null : quizForCourse(lesson.courseId);
  const { prev, next } = lessonNeighbours(lesson.id);
  const done = Boolean(progress.lessons[lesson.id]?.done);
  // A lesson can name its own lecture; otherwise a seeded per-lesson lecture,
  // otherwise the course's one. Never a wrong default.
  const lecture = lesson.video || lessonVideo(lesson.id) || courseVideo(course);

  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-10 lg:px-10">
      <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-white/30">
        <Link to="/learn" className="hover:text-white/60">
          curriculum
        </Link>
        <span>/</span>
        <Link
          to="/courses/$courseId"
          params={{ courseId: lesson.courseId }}
          className="hover:text-white/60"
        >
          {course ? course.short : lesson.courseTitle}
        </Link>
      </div>

      <div className="mt-7 grid gap-12 lg:grid-cols-[minmax(0,1fr)_240px]">
        <article className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-mint/70">
            lesson {String(lesson.index + 1).padStart(2, "0")} · {lesson.minutes} min
          </p>
          <h1 className="mt-4 font-heading text-[clamp(1.75rem,3.4vw,2.6rem)] font-medium leading-[1.08] tracking-[-0.03em] text-foreground">
            {lesson.title}
          </h1>
          <p className="mt-4 max-w-2xl text-[14.5px] leading-relaxed text-muted-foreground">
            {lesson.summary}
          </p>

          <BeginnerRamp
            text={`${lesson.title} ${lesson.summary} ${lesson.body}`}
            topics={COURSE_PRIMERS[lesson.courseId]}
          />

          <div className="mt-7">
            <Reader text={lesson.body} label={`Read “${lesson.title}” aloud`} />
          </div>

          {lecture && (
            <VideoEmbed
              url={lecture.url}
              caption={`External lecture · ${lecture.channel} — ${lecture.title}`}
              className="mt-8 max-w-md"
            />
          )}

          <div className="mt-8">
            <LessonBody body={lesson.body} lessonId={lesson.id} />
          </div>

          <AssignedReading lessonId={lesson.id} courseId={lesson.courseId} />

          <Sources ids={lesson.sources} />

          <LessonPractice lessonId={lesson.id} />

          {lessonQuiz ? (
            <div className="mt-10">
              <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/30">
                test yourself · multiple choice and written answers
              </p>
              <div className="mt-3">
                <QuizRunner key={lessonQuiz.id} set={lessonQuiz} compact />
              </div>
            </div>
          ) : courseQuiz ? (
            <Link
              to="/quizzes/$quizId"
              params={{ quizId: courseQuiz.id }}
              className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-panel/40 px-5 py-4 transition-colors hover:border-mint/30"
            >
              <span className="min-w-0">
                <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
                  test yourself
                </span>
                <span className="mt-1 block text-[13.5px] text-foreground/85">
                  {courseQuiz.title} · {courseQuiz.questions.length} questions, with a refresher for
                  every miss
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-mint" />
            </Link>
          ) : null}

          <div className="mt-12 flex flex-wrap items-center gap-3 border-t border-white/[0.07] pt-8">
            <button
              onClick={() => markLesson(lesson.id, !done)}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-medium transition-colors ${
                done
                  ? "border border-mint/40 bg-mint/12 text-mint"
                  : "bg-foreground text-ink hover:bg-foreground/90"
              }`}
            >
              <Check className="h-4 w-4" />
              {done ? "Completed" : "Mark as complete"}
            </button>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-white/25">
              progress saves in this browser
            </span>
          </div>

          <div className="mt-10 grid gap-3 sm:grid-cols-2">
            {prev ? (
              <Link
                to="/lessons/$lessonId"
                params={{ lessonId: prev.id }}
                className="group rounded-xl border border-white/[0.07] bg-white/[0.015] px-4 py-3 transition-colors hover:border-white/15 hover:bg-white/[0.04]"
              >
                <span className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
                  <ArrowLeft className="h-3 w-3" /> previous
                </span>
                <span className="mt-1.5 block text-[13px] text-foreground/85">{prev.title}</span>
              </Link>
            ) : (
              <div />
            )}
            {next && (
              <Link
                to="/lessons/$lessonId"
                params={{ lessonId: next.id }}
                className="group rounded-xl border border-white/[0.07] bg-white/[0.015] px-4 py-3 text-right transition-colors hover:border-mint/30 hover:bg-mint/[0.05]"
              >
                <span className="flex items-center justify-end gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-mint/60">
                  next <ArrowRight className="h-3 w-3" />
                </span>
                <span className="mt-1.5 block text-[13px] text-foreground/85">{next.title}</span>
              </Link>
            )}
          </div>
        </article>

        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/30">
              in this lesson
            </p>
            <nav className="mt-3 grid gap-1.5 border-l border-white/[0.08] pl-3">
              {headings.length ? (
                headings.map((h) => (
                  <a
                    key={h.id}
                    href={`#${h.id}`}
                    className="text-[12px] leading-snug text-white/40 transition-colors hover:text-mint"
                  >
                    {h.text}
                  </a>
                ))
              ) : (
                <span className="text-[12px] text-white/25">—</span>
              )}
            </nav>

            <div className="mt-8 rounded-xl border border-white/[0.07] bg-panel/40 p-4">
              <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
                this course
              </p>
              <p className="mt-1.5 text-[12.5px] leading-snug text-foreground/80">
                {course ? course.title : lesson.courseTitle}
              </p>
              <Link
                to="/courses/$courseId"
                params={{ courseId: lesson.courseId }}
                className="mt-3 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.12em] text-mint/80 hover:text-mint"
              >
                all lessons <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="mt-3 flex items-center gap-2 px-1 font-mono text-[10px] text-white/25">
              <Clock className="h-3 w-3" /> {lesson.minutes} min read
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}