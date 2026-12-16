import { createFileRoute, Link } from "@tanstack/react-router";
import ProjectCard from "@/components/projects/ProjectCard";
import { PROJECTS, PROJECT_STATS } from "@/content/projects";
import { useProgress } from "@/lib/progress";

export const Route = createFileRoute("/projects")({
  head: () => ({
    meta: [
      { title: "Projects — Foundry" },
      {
        name: "description",
        content:
          "A build ladder from a regulated rail to a side-channel key recovery, each rung with a deliverable, the skills it proves and the evidence worth keeping.",
      },
    ],
  }),
  component: ProjectsPage,
});

function ProjectsPage() {
  const { progress, toggleProjectStep } = useProgress();
  const ticked = PROJECTS.reduce(
    (n, p) => n + p.steps.filter((_, i) => progress.projects[p.id]?.steps?.[i]).length,
    0
  );

  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-12 lg:px-10">
      <div className="max-w-3xl">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mint/70">
          beyond · {PROJECT_STATS.count} builds · about {PROJECT_STATS.hours} hours
        </p>
        <h1 className="mt-3 font-heading text-[clamp(1.9rem,4vw,2.9rem)] font-medium leading-[1.06] tracking-[-0.03em] text-foreground">
          Something to point at.
        </h1>
        <p className="mt-4 text-[14.5px] leading-relaxed text-foreground/65">
          An interview is decided by what you have built and how well you can explain it. Each rung
          below names the deliverable, the skills it proves and the evidence worth keeping. Work them in
          order; each one assumes the last. {ticked} of {PROJECT_STATS.steps} steps ticked.
        </p>
      </div>

      <Link
        to="/builds"
        className="group mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-mint/25 bg-mint/[0.05] px-5 py-4 transition-colors hover:border-mint/50"
      >
        <span>
          <span className="block font-heading text-[14px] font-medium text-foreground">
            Want the hands-on version instead?
          </span>
          <span className="mt-0.5 block text-[12.5px] leading-relaxed text-foreground/60">
            Six builds at your kitchen table, from a first LED to a decoded I2C transaction, with parts,
            safety notes and every step spelled out.
          </span>
        </span>
        <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-mint/80 group-hover:text-mint">
          bench builds →
        </span>
      </Link>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        {PROJECTS.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            checked={progress.projects[project.id]?.steps || {}}
            onToggle={(index) => toggleProjectStep(project.id, index)}
          />
        ))}
      </div>

      <p className="mt-12 border-t border-white/[0.06] pt-5 text-[12.5px] leading-relaxed text-white/30">
        Ticks are kept in this browser. Photograph the scope trace and log the numbers in the bench log as
        you go: the write-up is half of what a build is worth.
      </p>
    </div>
  );
}