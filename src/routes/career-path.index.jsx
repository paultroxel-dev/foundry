import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Compass } from "lucide-react";
import { CAREER_PATHS } from "@/content/career-paths";

export const Route = createFileRoute("/career-path/")({
  head: () => ({
    meta: [
      { title: "Career path — Foundry" },
      {
        name: "description",
        content:
          "Four jobs this material leads to, each with the order to work in, the questions asked in the room, and the artefacts that prove you can do it.",
      },
    ],
  }),
  component: CareerPathIndex,
});

function CareerPathIndex() {
  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-14 lg:px-10">
      <div className="max-w-3xl">
        <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-mint/80">
          <Compass className="h-3.5 w-3.5" /> career path
        </p>
        <h1 className="mt-4 font-heading text-[clamp(2rem,4.4vw,3.2rem)] font-medium leading-[1.03] tracking-[-0.03em] text-foreground">
          Pick the job, then work backwards.
        </h1>
        <p className="mt-4 text-[14.5px] leading-relaxed text-foreground/65">
          Studying without a destination turns into collecting tabs. Choose the role you are aiming
          at and each path gives you the order to work in, the three things you must actually be able
          to do, the questions that get asked in the room, and the artefacts that make the claim
          checkable.
        </p>
      </div>

      <div className="mt-9 grid gap-4 md:grid-cols-2">
        {CAREER_PATHS.map((path) => (
          <Link
            key={path.id}
            to="/career-path/$roleId"
            params={{ roleId: path.id }}
            className="group flex flex-col rounded-2xl border border-white/[0.07] bg-panel/25 p-5 transition-colors hover:border-mint/30"
          >
            <span className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-white/30">{path.kicker}</span>
            <h2 className="mt-2 font-heading text-[20px] font-medium tracking-tight text-foreground group-hover:text-mint">
              {path.title}
            </h2>
            <p className="mt-2 flex-1 text-[12.5px] leading-relaxed text-foreground/55">{path.summary}</p>
            <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-mint/70">
              open the path <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </div>

      <p className="mt-8 border-t border-white/[0.06] pt-5 text-[12.5px] leading-relaxed text-white/30">
        No path here promises a title. They describe what the work is, what it is checked against, and
        which parts of this site map onto it, so you spend the next six months on the things that
        survive an interview.
      </p>
    </div>
  );
}