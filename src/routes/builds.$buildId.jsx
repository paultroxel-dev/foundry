import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, CircleAlert, Eye, TriangleAlert } from "lucide-react";
import { BUILDS, getBuild } from "@/content/builds";
import { useBuildProgress } from "@/lib/buildProgress";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/builds/$buildId")({
  head: () => ({
    meta: [{ title: "Build — Foundry" }],
  }),
  component: BuildPage,
});

function BuildPage() {
  const { buildId } = Route.useParams();
  const build = getBuild(buildId);
  const { checked, toggleStep, toggleDone } = useBuildProgress();

  if (!build) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20">
        <p className="text-[13px] text-white/40">That build does not exist.</p>
        <Link to="/builds" className="mt-4 inline-block text-[13px] text-mint">
          Back to the builds
        </Link>
      </div>
    );
  }

  const position = BUILDS.findIndex((entry) => entry.id === build.id);
  const next = BUILDS[position + 1] || null;
  const marks = checked(build.id);
  const ticked = build.steps.filter((_, index) => marks[index]).length;
  const done = Boolean(marks.done);

  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-12 lg:px-10">
      <Link
        to="/builds"
        className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30 hover:text-mint"
      >
        <ArrowLeft className="h-3 w-3" /> bench builds
      </Link>

      <div className="mt-5 max-w-3xl border-b border-white/[0.07] pb-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-mint/70">
          {build.kicker} · {build.time} · {build.cost}
        </p>
        <h1 className="mt-2 font-heading text-[clamp(1.8rem,3.6vw,2.6rem)] font-medium leading-[1.06] tracking-[-0.03em] text-foreground">
          {build.title}
        </h1>
        <p className="mt-3 text-[14.5px] leading-relaxed text-foreground/65">{build.summary}</p>
        <p className="mt-3 rounded-xl border border-mint/25 bg-mint/[0.05] px-3 py-2.5 text-[13px] leading-relaxed text-mint/80">
          {build.outcome}
        </p>
      </div>

      <div className="mt-7 grid gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div className="grid content-start gap-6">
          <section>
            <h2 className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/35">what you will learn</h2>
            <ul className="mt-2 grid gap-1.5">
              {build.learn.map((item) => (
                <li key={item} className="flex gap-2 text-[13px] leading-relaxed text-foreground/60">
                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-mint/60" />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section className="border-t border-white/[0.06] pt-5">
            <h2 className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/35">parts</h2>
            <ul className="mt-2 grid gap-2">
              {build.parts.map((part) => (
                <li key={part.name} className="rounded-xl border border-white/[0.07] bg-panel/25 px-3 py-2">
                  <p className="text-[13px] font-medium text-foreground/85">{part.name}</p>
                  <p className="mt-0.5 text-[11.5px] leading-relaxed text-foreground/45">{part.note}</p>
                </li>
              ))}
            </ul>
            <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
              tools: {build.tools.join(" · ")}
            </p>
          </section>

          <section className="border-t border-white/[0.06] pt-5">
            <h2 className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-amber/70">
              <TriangleAlert className="h-3 w-3" /> safety, before anything is plugged in
            </h2>
            <ul className="mt-2 grid gap-1.5">
              {build.safety.map((line) => (
                <li key={line} className="flex gap-2 text-[12.5px] leading-relaxed text-amber/75">
                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-amber/60" />
                  {line}
                </li>
              ))}
            </ul>
          </section>

          <section className="border-t border-white/[0.06] pt-5">
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/25">progress</p>
            <p className="mt-1 font-heading text-[18px] text-foreground">
              {ticked}/{build.steps.length} steps
            </p>
            <button
              type="button"
              onClick={() => toggleDone(build.id)}
              className={cn(
                "mt-2 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors",
                done ? "border-mint/40 bg-mint/10 text-mint" : "border-white/10 text-white/35 hover:border-mint/30 hover:text-mint"
              )}
            >
              {done ? <Check className="h-2.5 w-2.5" /> : <CircleAlert className="h-2.5 w-2.5" />}
              {done ? "built" : "mark built"}
            </button>
          </section>
        </div>

        <div className="min-w-0">
          <h2 className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/35">step by step</h2>
          <ol className="mt-3 grid gap-3">
            {build.steps.map((step, index) => {
              const isChecked = Boolean(marks[index]);
              return (
                <li
                  key={step.title}
                  className={cn(
                    "rounded-2xl border p-4 transition-colors",
                    isChecked ? "border-mint/25 bg-mint/[0.03]" : "border-white/[0.07] bg-panel/20"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => toggleStep(build.id, index)}
                      aria-label={isChecked ? `Untick step ${index + 1}` : `Tick step ${index + 1}`}
                      className={cn(
                        "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                        isChecked ? "border-mint bg-mint/20 text-mint" : "border-white/20 text-transparent hover:border-mint/40"
                      )}
                    >
                      <Check className="h-3 w-3" />
                    </button>
                    <div className="min-w-0">
                      <p className="font-heading text-[14.5px] font-medium leading-tight text-foreground">
                        <span className="mr-1.5 font-mono text-[11px] text-mint/60">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        {step.title}
                      </p>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-foreground/60">{step.body}</p>

                      {step.see && (
                        <p className="mt-2 flex gap-2 rounded-lg border border-mint/20 bg-mint/[0.04] px-2.5 py-2 text-[12px] leading-relaxed text-mint/75">
                          <Eye className="mt-0.5 h-3 w-3 shrink-0" />
                          <span>
                            <span className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-mint/60">
                              you should see{" "}
                            </span>
                            {step.see}
                          </span>
                        </p>
                      )}

                      {step.wrong && (
                        <p className="mt-1.5 flex gap-2 rounded-lg border border-ember/25 bg-ember/[0.04] px-2.5 py-2 text-[12px] leading-relaxed text-ember/75">
                          <TriangleAlert className="mt-0.5 h-3 w-3 shrink-0" />
                          <span>
                            <span className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-ember/60">
                              if it does not work{" "}
                            </span>
                            {step.wrong}
                          </span>
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          <section className="mt-6 border-t border-white/[0.06] pt-5">
            <h2 className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/35">once it works</h2>
            <ul className="mt-2 grid gap-1.5">
              {build.stretch.map((item) => (
                <li key={item} className="flex gap-2 text-[12.5px] leading-relaxed text-foreground/55">
                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-white/25" />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-5">
        <Link to={build.next.to} className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30 hover:text-mint">
          where this connects: {build.next.label}
        </Link>
        {next && (
          <Link
            to="/builds/$buildId"
            params={{ buildId: next.id }}
            className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-mint/80 hover:text-mint"
          >
            next build: {next.title} <ArrowRight className="h-3 w-3" />
          </Link>
        )}
      </div>
    </div>
  );
}