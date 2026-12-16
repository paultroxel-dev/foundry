import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Check, ClipboardCheck, Trophy, Undo2 } from "lucide-react";
import { CHECKPOINTS } from "@/content/checkpoints";
import { useProgress } from "@/lib/progress";

export const Route = createFileRoute("/checkpoints/")({
  head: () => ({
    meta: [
      { title: "Checkpoints — Foundry" },
      {
        name: "description",
        content:
          "Graded question sets for every course plus a twelve-question bench exam. Completion is not competence; this is the part that checks.",
      },
    ],
  }),
  component: CheckpointsIndex,
});

function CheckpointsIndex() {
  const { checkpointState, clearCheckpoint } = useProgress();
  const courses = CHECKPOINTS.filter((c) => c.courseId);
  const exam = CHECKPOINTS.find((c) => !c.courseId);
  const passed = CHECKPOINTS.filter((c) => checkpointState(c.id)?.passed).length;

  return (
    <div className="mx-auto max-w-[1100px] px-5 pb-24 pt-14 lg:px-10">
      <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-mint/70">
        <ClipboardCheck className="h-3.5 w-3.5" /> checkpoints
      </p>
      <h1 className="mt-4 max-w-2xl font-heading text-[clamp(2rem,4vw,3.1rem)] font-medium leading-[1.03] tracking-[-0.03em] text-foreground">
        Completion is not competence. This is the check.
      </h1>
      <p className="mt-4 max-w-xl text-[14px] leading-relaxed text-muted-foreground">
        Three questions per course, one explanation each, graded honestly. The bench exam pulls
        twelve questions across everything and needs 80 %. Retakes are free and your best score
        stays.
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-6">
        <div>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">passed</p>
          <p className="mt-1 font-heading text-2xl text-foreground">
            {passed}
            <span className="ml-1 font-mono text-[11px] text-white/25">/ {CHECKPOINTS.length}</span>
          </p>
        </div>
        <div className="h-1 min-w-[180px] flex-1 overflow-hidden rounded-full bg-white/[0.07]">
          <div
            className="h-full rounded-full bg-mint/70"
            style={{ width: `${(passed / CHECKPOINTS.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((c) => {
          const st = checkpointState(c.id);
          return (
            <div
              key={c.id}
              className={`relative rounded-2xl border p-5 transition-all duration-300 hover:-translate-y-1 ${
                st?.passed
                  ? "border-mint/25 bg-mint/[0.05]"
                  : "border-white/[0.07] bg-panel/40 hover:border-mint/25"
              }`}
            >
              <Link
                to="/checkpoints/$checkpointId"
                params={{ checkpointId: c.id }}
                className="group block after:absolute after:inset-0 after:rounded-2xl"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/25">
                    {c.questions.length} questions
                  </span>
                  {st?.passed ? (
                    <Check className="h-3.5 w-3.5 text-mint" />
                  ) : (
                    <ArrowRight className="h-3.5 w-3.5 text-white/20 transition-transform group-hover:translate-x-0.5 group-hover:text-mint" />
                  )}
                </div>
                <h2 className="mt-5 font-heading text-[15px] leading-snug tracking-tight text-foreground">
                  {c.title}
                </h2>
                <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-white/30">
                  {st ? `best ${st.best}/${st.total}` : "not attempted"}
                </p>
              </Link>

              {st?.passed && (
                <button
                  type="button"
                  onClick={() => clearCheckpoint(c.id)}
                  className="relative z-10 mt-3 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-white/30 transition-colors hover:text-ember"
                >
                  <Undo2 className="h-3 w-3" /> mark not passed
                </button>
              )}
            </div>
          );
        })}
      </div>

      {exam && (
        <Link
          to="/checkpoints/$checkpointId"
          params={{ checkpointId: exam.id }}
          className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-violet/25 bg-violet/[0.06] p-6 transition-colors hover:border-violet/50"
        >
          <div>
            <p className="flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.18em] text-violet/80">
              <Trophy className="h-3 w-3" /> final
            </p>
            <h2 className="mt-2 font-heading text-lg tracking-tight text-foreground">{exam.title}</h2>
            <p className="mt-1.5 max-w-xl text-[12.5px] leading-relaxed text-white/50">{exam.blurb}</p>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-violet/80">
            {checkpointState(exam.id)?.passed
              ? `passed · ${checkpointState(exam.id).best}/${exam.questions.length}`
              : `${exam.questions.length} questions`}
          </span>
        </Link>
      )}
    </div>
  );
}