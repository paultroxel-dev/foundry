import { useMemo } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, FlaskConical } from "lucide-react";
import { slugify } from "@/components/Markdown";
import LessonBody from "@/components/lesson/LessonBody";
import AssignedReading from "@/components/lesson/AssignedReading";
import BeginnerRamp from "@/components/primer/BeginnerRamp";
import { SUBJECT_PRIMERS } from "@/content/primers";
import Reader from "@/components/Reader";
import EssentialCut from "@/components/foundations/EssentialCut";
import LessonPractice from "@/components/practice/LessonPractice";
import ResourceList from "@/components/practice/ResourceList";
import { LESSON_RESOURCES } from "@/content/foundations/resources";
import { PHYSICS_RESOURCES } from "@/content/foundations/physics-resources";
import QuizRunner from "@/components/quiz/QuizRunner";
import { quizForLesson, quizForSubject } from "@/content/quizzes";
import {
  foundationNeighbours,
  getFoundationLesson,
  getFoundationLessonIn,
  getSubject,
  subjectLessons,
} from "@/content/foundations";
import { getLab } from "@/content/labs";
import { useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/foundations/$subjectId_/$lessonId")({
  head: ({ params }) => {
    const l = getFoundationLessonIn(params.subjectId, params.lessonId);
    return {
      meta: [
        { title: `${l ? l.title : "Lesson"} — Foundry Foundations` },
        { name: "description", content: l ? l.summary : "A Foundations lesson." },
      ],
    };
  },
  component: FoundationLesson,
});

const ACCENT_TEXT = {
  violet: "text-violet",
  azure: "text-azure",
  amber: "text-amber",
  mint: "text-mint",
  ember: "text-ember",
};

function FoundationLesson() {
  const { subjectId, lessonId } = Route.useParams();
  const lesson = getFoundationLessonIn(subjectId, lessonId);
  const subject = getSubject(subjectId);
  const { progress, markFoundation } = useProgress();

  const headings = useMemo(() => {
    if (!lesson) return [];
    const out = [];
    const re = /^##\s+(.+)$/gm;
    let m;
    while ((m = re.exec(lesson.body))) out.push({ text: m[1].trim(), id: slugify(m[1].trim()) });
    return out;
  }, [lesson]);

  if (!lesson || !subject || lesson.subjectId !== subject.id) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-24 text-center">
        <p className="font-heading text-xl text-foreground">That lesson does not exist.</p>
        <Link to="/foundations" className="mt-4 inline-block text-[13px] text-mint">
          Back to Foundations
        </Link>
      </div>
    );
  }

  const done = Boolean(progress.foundations?.[lesson.id]?.done);
  const { prev, next } = foundationNeighbours(lesson.id);
  const siblings = subjectLessons(subject.id);
  const accent = ACCENT_TEXT[subject.accent] || "text-mint";
  const labs = (lesson.applies || []).map((id) => getLab(id)).filter(Boolean);
  const quiz = quizForLesson(lesson.id);
  const subjectQuiz = quiz ? null : quizForSubject(lesson.subjectId);
  const resources = LESSON_RESOURCES[lesson.id] || PHYSICS_RESOURCES[lesson.id] || [];

  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-10 lg:px-10">
      <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-white/30">
        <Link to="/foundations" className="hover:text-white/60">
          foundations
        </Link>
        <span>/</span>
        <Link
          to="/foundations/$subjectId"
          params={{ subjectId: subject.id }}
          className="hover:text-white/60"
        >
          {subject.short}
        </Link>
      </div>

      <div className="mt-7 grid gap-12 lg:grid-cols-[minmax(0,1fr)_240px]">
        <article className="min-w-0">
          <p className={cn("font-mono text-[10px] uppercase tracking-[0.18em]", accent)}>
            {lesson.moduleTitle} · {lesson.minutes} min
          </p>
          <h1 className="mt-4 font-heading text-[clamp(1.75rem,3.4vw,2.6rem)] font-medium leading-[1.08] tracking-[-0.03em] text-foreground">
            {lesson.title}
          </h1>
          <p className="mt-4 max-w-2xl text-[14.5px] leading-relaxed text-muted-foreground">
            {lesson.summary}
          </p>

          <EssentialCut lesson={lesson} />

          <BeginnerRamp
            text={`${lesson.title} ${lesson.summary} ${lesson.body}`}
            topics={SUBJECT_PRIMERS[lesson.subjectId]}
            className="mt-6"
          />

          <div className="mt-6">
            <Reader text={`${lesson.summary}. ${lesson.body}`} label={`Read “${lesson.title}” aloud`} />
          </div>

          <div className="mt-8">
            <LessonBody body={lesson.body} lessonId={lesson.id} subjectId={subjectId} />
          </div>

          <AssignedReading lessonId={lesson.id} subjectId={lesson.subjectId || subjectId} />

          <LessonPractice lessonId={lesson.id} />

          {quiz && (
            <div className="mt-10">
              <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/30">
                test yourself · multiple choice and written answers
              </p>
              <div className="mt-3">
                <QuizRunner key={quiz.id} set={quiz} compact />
              </div>
            </div>
          )}

          {subjectQuiz && (
            <Link
              to="/quizzes/$quizId"
              params={{ quizId: subjectQuiz.id }}
              className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-panel/40 px-5 py-4 transition-colors hover:border-mint/30"
            >
              <span className="min-w-0">
                <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
                  test yourself
                </span>
                <span className="mt-1 block text-[13.5px] text-foreground/85">
                  {subjectQuiz.title} · {subjectQuiz.questions.length} questions, with a refresher
                  for every miss
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-mint" />
            </Link>
          )}

          <ResourceList
            resources={resources}
            title="lectures, textbooks and problem sets for this lesson"
          />

          {labs.length > 0 && (
            <div className="mt-10 rounded-2xl border border-white/[0.07] bg-panel/40 p-5">
              <p className="flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/30">
                <FlaskConical className="h-3 w-3" /> where this shows up on the bench
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {labs.map((lab) => (
                  <Link
                    key={lab.id}
                    to="/labs/$labId"
                    params={{ labId: lab.id }}
                    className="rounded-full border border-white/10 px-3 py-1.5 text-[12px] text-foreground/75 transition-colors hover:border-mint/40 hover:text-mint"
                  >
                    {lab.title}
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-white/[0.07] pt-8">
            <button
              onClick={() => markFoundation(lesson.id, !done)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-medium transition-colors",
                done
                  ? "border border-mint/40 bg-mint/12 text-mint"
                  : "bg-foreground text-ink hover:bg-foreground/90"
              )}
            >
              <Check className="h-4 w-4" />
              {done ? "Read" : "Mark as read"}
            </button>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-white/25">
              progress saves in this browser
            </span>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {prev ? (
              <Link
                to="/foundations/$subjectId/$lessonId"
                params={{ subjectId: prev.subjectId, lessonId: prev.id }}
                className="rounded-xl border border-white/[0.07] bg-white/[0.015] px-4 py-3 transition-colors hover:border-white/15 hover:bg-white/[0.04]"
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
                to="/foundations/$subjectId/$lessonId"
                params={{ subjectId: next.subjectId, lessonId: next.id }}
                className="rounded-xl border border-white/[0.07] bg-white/[0.015] px-4 py-3 text-right transition-colors hover:border-mint/30 hover:bg-mint/[0.05]"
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
                {subject.short} · {siblings.length} lessons
              </p>
              <div className="mt-2 grid gap-1.5">
                {siblings.map((s) => (
                  <Link
                    key={s.id}
                    to="/foundations/$subjectId/$lessonId"
                    params={{ subjectId: subject.id, lessonId: s.id }}
                    className={cn(
                      "text-[11.5px] leading-snug transition-colors",
                      s.id === lesson.id
                        ? "text-mint"
                        : "text-white/40 hover:text-white/75"
                    )}
                  >
                    {s.title}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}