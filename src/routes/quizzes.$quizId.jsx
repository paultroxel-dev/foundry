import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import QuizRunner from "@/components/quiz/QuizRunner";
import WorksCited from "@/components/citations/WorksCited";
import { getQuiz } from "@/content/quizzes";
import BeginnerRamp from "@/components/primer/BeginnerRamp";
import { COURSE_PRIMERS, SUBJECT_PRIMERS } from "@/content/primers";

export const Route = createFileRoute("/quizzes/$quizId")({
  head: ({ params }) => {
    const set = getQuiz(params.quizId);
    return {
      meta: [
        { title: `${set ? set.title : "Quiz"} — Foundry` },
        { name: "description", content: set ? set.blurb : "A Foundry quiz." },
      ],
    };
  },
  component: QuizPage,
});

function QuizPage() {
  const { quizId } = Route.useParams();
  const set = getQuiz(quizId);

  if (!set) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-24 text-center">
        <p className="font-heading text-xl text-foreground">That quiz does not exist.</p>
        <Link to="/quizzes" className="mt-4 inline-block text-[13px] text-mint">
          Back to quizzes
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[820px] px-5 pb-24 pt-10 lg:px-10">
      <Link
        to="/quizzes"
        className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/30 hover:text-white/60"
      >
        <ArrowLeft className="h-3 w-3" />
        all quizzes
      </Link>

      <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.18em] text-mint/70">
        {set.kind === "exam" ? "exam" : "quiz"} · {set.track} · {set.minutes} min
      </p>
      <h1 className="mt-3 font-heading text-[clamp(1.75rem,3.4vw,2.5rem)] font-medium leading-[1.08] tracking-[-0.03em] text-foreground">
        {set.title}
      </h1>
      <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-muted-foreground">
        {set.blurb}
      </p>

      <BeginnerRamp
        text={`${set.title} ${set.blurb}`}
        topics={COURSE_PRIMERS[set.course] || SUBJECT_PRIMERS[set.subject]}
        className="mt-6"
      />

      <div className="mt-8">
        <QuizRunner key={set.id} set={set} />
      </div>

      <WorksCited kind="quiz" entry={set} />
    </div>
  );
}