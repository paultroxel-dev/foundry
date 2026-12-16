import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import ModuleLearn from "@/components/judge/ModuleLearn";
import { getTrack } from "@/content/judge";
import { useJudgeProgress } from "@/lib/judgeProgress";

export const Route = createFileRoute("/judge/$trackId")({
  head: () => ({
    meta: [{ title: "Track — Foundry online judge" }],
  }),
  component: TrackPage,
});

function TrackPage() {
  const { trackId } = Route.useParams();
  const track = getTrack(trackId);
  const { solved, learned, isSolved, isLearned, markLearned } = useJudgeProgress();

  if (!track) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20">
        <p className="text-[13px] text-white/40">That track does not exist.</p>
        <Link to="/judge" className="mt-4 inline-block text-[13px] text-mint">
          Back to the judge
        </Link>
      </div>
    );
  }

  const total = track.modules.reduce((n, module) => n + module.exercises.length, 0);
  const done = track.modules.reduce(
    (n, module) => n + module.exercises.filter((exercise) => solved[exercise.id]).length,
    0
  );

  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-10 lg:px-10">
      <Link
        to="/judge"
        className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30 hover:text-mint"
      >
        <ArrowLeft className="h-3 w-3" /> online judge
      </Link>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-6">
        <div className="max-w-2xl">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-mint/70">
            {track.level} · {track.modules.length} modules
          </p>
          <h1 className="mt-2 font-heading text-[clamp(1.7rem,3.4vw,2.5rem)] font-medium tracking-[-0.03em] text-foreground">
            {track.title}
          </h1>
          <p className="mt-3 text-[14px] leading-relaxed text-foreground/60">{track.blurb}</p>
        </div>
        <div className="text-right">
          <p className="font-mono text-[18px] text-mint">
            {done}/{total}
          </p>
          <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">solved</p>
        </div>
      </div>

      <div className="mt-8 grid gap-12">
        {track.modules.map((module, index) => (
          <section key={module.id} className="grid gap-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-heading text-[20px] font-medium tracking-tight text-foreground">
                <span className="mr-2 font-mono text-[11px] text-mint/60">{String(index + 1).padStart(2, "0")}</span>
                {module.title}
              </h2>
              <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
                {module.exercises.length} exercises
              </span>
            </div>
            <p className="max-w-2xl text-[13px] leading-relaxed text-foreground/50">{module.summary}</p>

            <ModuleLearn
              module={module}
              language={track.language}
              learned={isLearned(module.id)}
              onLearned={() => markLearned(module.id)}
              tidbit={module.use || (track.tidbits.length ? track.tidbits[index % track.tidbits.length] : null)}
            />

            <div className="grid gap-1">
              {module.exercises.map((exercise) => {
                const finished = isSolved(exercise.id);
                return (
                  <Link
                    key={exercise.id}
                    to="/judge/$trackId/$exerciseId"
                    params={{ trackId: track.id, exerciseId: exercise.id }}
                    className="group flex items-center gap-3 rounded-xl border border-white/[0.06] bg-panel/20 px-4 py-3 transition-colors hover:border-mint/30"
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        finished ? "border-mint bg-mint/20 text-mint" : "border-white/15 text-transparent"
                      }`}
                    >
                      <Check className="h-2.5 w-2.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13.5px] text-foreground/80 group-hover:text-mint">{exercise.title}</span>
                      <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
                        {exercise.difficulty} · {exercise.tests.length} test{exercise.tests.length > 1 ? "s" : ""}
                      </span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-white/20 group-hover:text-mint" />
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <section className="mt-14 border-t border-white/[0.06] pt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-heading text-[20px] font-medium tracking-tight text-foreground">
            Then build something with it
          </h2>
          <Link
            to="/judge/projects"
            className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-mint/70 hover:text-mint"
          >
            all projects →
          </Link>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {track.projects.map((project) => (
            <Link
              key={project.id}
              to="/judge/projects"
              className="group rounded-2xl border border-white/[0.07] bg-panel/25 p-4 transition-colors hover:border-mint/30"
            >
              <p className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-white/25">{project.kicker}</p>
              <p className="mt-1.5 font-heading text-[14.5px] font-medium text-foreground group-hover:text-mint">
                {project.title}
              </p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-foreground/45">
                {project.deliverables.length} deliverables
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}