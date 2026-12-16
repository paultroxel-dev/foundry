import { useMemo } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { getSubject, subjectLessons } from "@/content/foundations";
import { LABS } from "@/content/labs";
import LessonRow from "@/components/foundations/LessonRow";
import ResourceList from "@/components/practice/ResourceList";
import { SUBJECT_TRACKS } from "@/content/foundations/resources";
import QuizRunner from "@/components/quiz/QuizRunner";
import { quizForSubject } from "@/content/quizzes";
import { problemsForSubject } from "@/content/practice";
import { useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";
import BeginnerRamp from "@/components/primer/BeginnerRamp";
import { SUBJECT_PRIMERS } from "@/content/primers";

export const Route = createFileRoute("/foundations/$subjectId")({
  head: ({ params }) => {
    const s = getSubject(params.subjectId);
    return {
      meta: [
        { title: `${s ? s.title : "Subject"} — Foundry Foundations` },
        { name: "description", content: s ? s.dek : "A Foundations subject." },
      ],
    };
  },
  component: SubjectPage,
});

const ACCENT_TEXT = {
  violet: "text-violet",
  azure: "text-azure",
  amber: "text-amber",
  mint: "text-mint",
  ember: "text-ember",
};

function SubjectPage() {
  const { subjectId } = Route.useParams();
  const subject = getSubject(subjectId);
  const { progress } = useProgress();

  const doneIds = useMemo(() => {
    const out = {};
    for (const [id, value] of Object.entries(progress.foundations || {})) {
      if (value?.done) out[id] = true;
    }
    return out;
  }, [progress.foundations]);

  if (!subject) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-24 text-center">
        <p className="font-heading text-xl text-foreground">That subject does not exist.</p>
        <Link to="/foundations" className="mt-4 inline-block text-[13px] text-mint">
          Back to Foundations
        </Link>
      </div>
    );
  }

  const lessons = subjectLessons(subject.id);
  const labs = LABS.filter((l) => l.subject === subject.id);
  const done = lessons.filter((l) => doneIds[l.id]).length;
  const quiz = quizForSubject(subject.id);
  const accent = ACCENT_TEXT[subject.accent] || "text-mint";

  return (
    <div className="mx-auto max-w-[1180px] px-5 py-12 lg:px-10">
      <Link
        to="/foundations"
        className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/30 hover:text-white/60"
      >
        <ArrowLeft className="h-3 w-3" /> foundations
      </Link>

      <div className="mt-6 max-w-3xl">
        <p className={cn("font-mono text-[10px] uppercase tracking-[0.2em]", accent)}>
          {subject.short} · {lessons.length} lessons ·{" "}
          {Math.round((lessons.reduce((n, l) => n + l.minutes, 0) / 60) * 10) / 10} h
        </p>
        <h1 className="mt-3 font-heading text-[32px] font-medium leading-[1.1] tracking-tight text-foreground sm:text-[40px]">
          {subject.title}
        </h1>
        <p className="mt-3 text-[14.5px] leading-relaxed text-foreground/65">{subject.dek}</p>
      </div>

      <BeginnerRamp
        text={`${subject.title} ${subject.dek} ${subject.why}`}
        topics={SUBJECT_PRIMERS[subject.id]}
        className="mt-6"
      />

      <div className="mt-6 rounded-2xl border border-white/[0.07] bg-panel/40 p-5">
        <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/30">
          why this subject earns its place
        </p>
        <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-foreground/70">
          {subject.why}
        </p>
        <div className="mt-4 flex items-center gap-3">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-mint transition-all"
              style={{ width: `${lessons.length ? Math.round((done / lessons.length) * 100) : 0}%` }}
            />
          </div>
          <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/35">
            {done}/{lessons.length} done
          </span>
        </div>
      </div>

      {labs.length > 0 && (
        <div className="mt-4 rounded-2xl border border-white/[0.07] bg-panel/40 p-5">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-mint/70">
            labs for this subject · {labs.length} on the bench
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {labs.map((l) => (
              <Link
                key={l.id}
                to="/labs/$labId"
                params={{ labId: l.id }}
                className="rounded-full border border-white/10 px-3 py-1.5 text-[12px] text-foreground/75 transition-colors hover:border-mint/40 hover:text-mint"
              >
                {l.title}
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Link
          to="/practice"
          className="inline-flex items-center gap-2 rounded-full border border-mint/30 bg-mint/[0.06] px-4 py-2 text-[12.5px] text-mint transition-colors hover:bg-mint/[0.12]"
        >
          {problemsForSubject(subject.id).length} practice problems for {subject.short.toLowerCase()}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
          hints and full solutions
        </span>
      </div>

      <ResourceList
        resources={SUBJECT_TRACKS[subject.id] || []}
        title="the lecture track for this subject"
      />

      {quiz && (
        <div className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/30">
              test yourself · {quiz.questions.length} questions · multiple choice and written
            </p>
            <Link
              to="/quizzes/$quizId"
              params={{ quizId: quiz.id }}
              className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-mint/70 hover:text-mint"
            >
              open full page
            </Link>
          </div>
          <div className="mt-3">
            <QuizRunner key={quiz.id} set={quiz} compact />
          </div>
        </div>
      )}

      <div className="mt-10 grid gap-10">
        {subject.modules.map((mod, i) => (
          <section key={mod.id}>
            <div className="flex flex-wrap items-end justify-between gap-2 border-b border-white/[0.07] pb-3">
              <div>
                <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-white/25">
                  module {String(i + 1).padStart(2, "0")}
                </p>
                <h2 className="mt-1.5 font-heading text-[19px] font-medium tracking-tight text-foreground">
                  {mod.title}
                </h2>
                <p className="mt-1 text-[12.5px] text-foreground/50">{mod.dek}</p>
              </div>
              <span className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
                <Clock className="h-2.5 w-2.5" />
                {mod.lessons.reduce((n, l) => n + l.minutes, 0)} min
              </span>
            </div>
            <div className="mt-4 grid gap-2">
              {mod.lessons.map((l) => (
                <LessonRow key={l.id} lesson={{ ...l, subjectId: subject.id, accent: subject.accent }} done={doneIds[l.id]} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-6">
        <Link
          to="/foundations"
          className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/35 hover:text-white/70"
        >
          all subjects
        </Link>
        <Link
          to="/further-education"
          className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-mint/80 hover:text-mint"
        >
          books and courses on this <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}