import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, Wrench } from "lucide-react";
import { BUILDS, BUILD_LEVELS, BUILD_STATS } from "@/content/builds";
import { useBuildProgress } from "@/lib/buildProgress";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/builds/")({
  head: () => ({
    meta: [
      { title: "Bench builds — Foundry" },
      {
        name: "description",
        content:
          "Six electronics builds you can do at home, from a first LED to a decoded I2C transaction, each with parts, safety notes and step-by-step instructions.",
      },
    ],
  }),
  component: BuildsPage,
});

function BuildsPage() {
  const { checked } = useBuildProgress();

  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-12 lg:px-10">
      <div className="max-w-3xl">
        <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-mint/70">
          <Wrench className="h-3.5 w-3.5" /> bench · {BUILD_STATS.count} builds · {BUILD_STATS.steps} steps
        </p>
        <h1 className="mt-3 font-heading text-[clamp(1.9rem,4vw,2.9rem)] font-medium leading-[1.06] tracking-[-0.03em] text-foreground">
          Build them at your kitchen table.
        </h1>
        <p className="mt-4 text-[14.5px] leading-relaxed text-foreground/65">
          Six builds in the order they should be attempted. Each one lists the exact parts, the
          safety rules, and every step as its own small move with what you should see when it worked
          and what to check when it did not. Nothing needs a lab: a meter, a breadboard, a cheap iron
          and one USB logic analyser cover the lot.
        </p>
      </div>

      <div className="mt-7 grid gap-3 border-y border-white/[0.06] py-5 sm:grid-cols-3">
        {[
          { value: BUILD_STATS.count, label: "builds, in order" },
          { value: BUILD_STATS.steps, label: "numbered steps" },
          { value: `~${BUILD_STATS.hours}h`, label: "bench time, total" },
        ].map((stat) => (
          <div key={stat.label}>
            <p className="font-heading text-[22px] font-medium tracking-tight text-foreground">{stat.value}</p>
            <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-9 grid gap-10">
        {BUILD_LEVELS.map((level) => {
          const builds = BUILDS.filter((build) => build.level === level.id);
          if (!builds.length) return null;
          return (
            <section key={level.id}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-heading text-[19px] font-medium tracking-tight text-foreground">{level.label}</h2>
                <p className="text-[12px] text-white/30">{level.blurb}</p>
              </div>

              <div className="mt-3 grid gap-4 md:grid-cols-3">
                {builds.map((build) => {
                  const ticked = Object.keys(checked(build.id)).filter((key) => key !== "done").length;
                  const done = Boolean(checked(build.id).done);
                  return (
                    <Link
                      key={build.id}
                      to="/builds/$buildId"
                      params={{ buildId: build.id }}
                      className={cn(
                        "group flex flex-col rounded-2xl border p-4 transition-colors",
                        done ? "border-mint/30 bg-mint/[0.04]" : "border-white/[0.07] bg-panel/25 hover:border-mint/30"
                      )}
                    >
                      <p className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-white/30">{build.kicker}</p>
                      <h3 className="mt-1.5 font-heading text-[16px] font-medium leading-tight tracking-tight text-foreground group-hover:text-mint">
                        {build.title}
                      </h3>
                      <p className="mt-2 flex-1 text-[12px] leading-relaxed text-foreground/55">{build.summary}</p>
                      <div className="mt-3 flex items-center gap-3 font-mono text-[9px] uppercase tracking-[0.1em] text-white/30">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-2.5 w-2.5" /> {build.time}
                        </span>
                        <span>{build.cost}</span>
                        <span className="ml-auto">
                          {done ? "built" : `${ticked}/${build.steps.length}`}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <p className="mt-12 border-t border-white/[0.06] pt-5 text-[12.5px] leading-relaxed text-white/30">
        Ticks are kept in this browser. Photograph the finished board and write the measurements in the
        bench log: a build you cannot describe is a build you cannot show.
      </p>
    </div>
  );
}