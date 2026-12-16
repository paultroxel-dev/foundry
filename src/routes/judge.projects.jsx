import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Check, Hammer } from "lucide-react";
import { TRACKS } from "@/content/judge";
import { useJudgeProgress } from "@/lib/judgeProgress";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/judge/projects")({
  head: () => ({
    meta: [
      { title: "Judge projects — Foundry" },
      {
        name: "description",
        content:
          "Twelve projects across Python, C, C++ and assembly: the tools a hardware security review actually needs, built from the exercises.",
      },
    ],
  }),
  component: ProjectsPage,
});

function ProjectsPage() {
  const { isProjectShipped, toggleProject } = useJudgeProgress();
  const shipped = TRACKS.flatMap((track) => track.projects).filter((project) => isProjectShipped(project.id)).length;

  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-12 lg:px-10">
      <Link
        to="/judge"
        className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30 hover:text-mint"
      >
        <ArrowLeft className="h-3 w-3" /> online judge
      </Link>

      <div className="mt-5 max-w-3xl border-b border-white/[0.07] pb-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-mint/70">
          projects · {shipped} shipped
        </p>
        <h1 className="mt-2 font-heading text-[clamp(1.8rem,3.6vw,2.6rem)] font-medium leading-[1.06] tracking-[-0.03em] text-foreground">
          Build the tool, not another exercise.
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-foreground/60">
          Three per track, each one a small tool that belongs on a review bench: an image triage script, a
          bounded parser, a decoder that does not leak. They are deliberately under-specified in the middle:
          the deliverables are the contract, the design is yours.
        </p>
      </div>

      <div className="mt-8 grid gap-10">
        {TRACKS.map((track) => (
          <section key={track.id}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-heading text-[19px] font-medium tracking-tight text-foreground">{track.title}</h2>
              <Link
                to="/judge/$trackId"
                params={{ trackId: track.id }}
                className="font-mono text-[9px] uppercase tracking-[0.14em] text-mint/70 hover:text-mint"
              >
                the track
              </Link>
            </div>

            <div className="mt-3 grid gap-3 md:grid-cols-3">
              {track.projects.map((project) => {
                const done = isProjectShipped(project.id);
                return (
                  <article
                    key={project.id}
                    className={cn(
                      "flex flex-col rounded-2xl border p-4 transition-colors",
                      done ? "border-mint/30 bg-mint/[0.04]" : "border-white/[0.07] bg-panel/25"
                    )}
                  >
                    <p className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-white/30">{project.kicker}</p>
                    <h3 className="mt-1.5 font-heading text-[15.5px] font-medium tracking-tight text-foreground">
                      {project.title}
                    </h3>
                    <p className="mt-1.5 text-[12px] leading-relaxed text-foreground/55">{project.brief}</p>

                    <ul className="mt-3 grid gap-1">
                      {project.deliverables.map((item) => (
                        <li key={item} className="flex gap-1.5 text-[11.5px] leading-relaxed text-foreground/50">
                          <span className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-mint/50" />
                          {item}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-3 flex flex-wrap gap-1">
                      {project.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full border border-white/10 px-1.5 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-white/35"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    <p className="mt-2.5 text-[11px] leading-relaxed text-amber/70">
                      <span className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-white/25">stretch </span>
                      {project.stretch}
                    </p>

                    <button
                      type="button"
                      onClick={() => toggleProject(project.id)}
                      className={cn(
                        "mt-3 inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors",
                        done
                          ? "border-mint/40 bg-mint/10 text-mint"
                          : "border-white/10 text-white/35 hover:border-mint/30 hover:text-mint"
                      )}
                    >
                      {done ? <Check className="h-2.5 w-2.5" /> : <Hammer className="h-2.5 w-2.5" />}
                      {done ? "shipped" : "mark shipped"}
                    </button>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}