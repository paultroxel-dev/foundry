import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/** One rung of the build ladder, with the steps you tick off as you go. */
export default function ProjectCard({ project, checked, onToggle }) {
  const doneCount = project.steps.filter((_, i) => checked[i]).length;
  const percent = Math.round((doneCount / project.steps.length) * 100);
  const complete = doneCount === project.steps.length;

  return (
    <section id={`project-${project.id}`} className="scroll-mt-24 rounded-2xl border border-white/[0.07] bg-panel/25 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-mint/60">
            {project.level} · {project.hours} h
          </p>
          <h2 className="mt-1.5 font-heading text-[19px] font-medium tracking-tight text-foreground">{project.title}</h2>
        </div>
        <div className="text-right">
          <p className={cn("font-mono text-[13px]", complete ? "text-mint" : "text-white/40")}>{percent}%</p>
          <p className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-white/25">
            {doneCount}/{project.steps.length} steps
          </p>
        </div>
      </div>

      <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.06]">
        <div className="h-full rounded-full bg-mint/70 transition-all" style={{ width: `${percent}%` }} />
      </div>

      <p className="mt-4 text-[13px] leading-relaxed text-foreground/60">{project.proves}</p>
      <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/45">
        <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">deliverable · </span>
        {project.deliverable}
      </p>

      <div className="mt-4 grid gap-1">
        {project.steps.map((step, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onToggle(i)}
            aria-pressed={Boolean(checked[i])}
            className="group flex items-start gap-2.5 rounded-lg px-1 py-1.5 text-left hover:bg-white/[0.03]"
          >
            <span
              className={cn(
                "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
                checked[i] ? "border-mint bg-mint/20 text-mint" : "border-white/15 text-transparent group-hover:border-mint/40"
              )}
            >
              <Check className="h-3 w-3" />
            </span>
            <span className={cn("text-[12.5px] leading-relaxed", checked[i] ? "text-white/35 line-through" : "text-foreground/70")}>
              {step}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {project.skills.map((skill) => (
          <span
            key={skill}
            className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-[8.5px] uppercase tracking-[0.1em] text-white/35"
          >
            {skill}
          </span>
        ))}
      </div>
    </section>
  );
}