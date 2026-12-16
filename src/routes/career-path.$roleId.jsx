import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { CAREER_PATHS, getCareerPath } from "@/content/career-paths";

export const Route = createFileRoute("/career-path/$roleId")({
  head: () => ({
    meta: [{ title: "Career path — Foundry" }],
  }),
  component: CareerPathPage,
});

const SECTION = "border-t border-white/[0.06] pt-5";

function CareerPathPage() {
  const { roleId } = Route.useParams();
  const path = getCareerPath(roleId);

  if (!path) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20">
        <p className="text-[13px] text-white/40">That path does not exist.</p>
        <Link to="/career-path" className="mt-4 inline-block text-[13px] text-mint">
          Back to the paths
        </Link>
      </div>
    );
  }

  const index = CAREER_PATHS.findIndex((entry) => entry.id === path.id);
  const next = CAREER_PATHS[index + 1] || null;

  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-12 lg:px-10">
      <Link
        to="/career-path"
        className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30 hover:text-mint"
      >
        <ArrowLeft className="h-3 w-3" /> career path
      </Link>

      <div className="mt-5 max-w-3xl border-b border-white/[0.07] pb-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-mint/70">{path.kicker}</p>
        <h1 className="mt-2 font-heading text-[clamp(1.8rem,3.6vw,2.7rem)] font-medium leading-[1.06] tracking-[-0.03em] text-foreground">
          {path.title}
        </h1>
        <p className="mt-3 text-[14.5px] leading-relaxed text-foreground/65">{path.summary}</p>
      </div>

      <div className="mt-7 grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <div className="grid gap-6">
          <section>
            <h2 className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/35">what the week is actually like</h2>
            <ul className="mt-2 grid gap-2">
              {path.reality.map((line) => (
                <li key={line} className="flex gap-2 text-[13px] leading-relaxed text-foreground/60">
                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-mint/60" />
                  {line}
                </li>
              ))}
            </ul>
          </section>

          <section className={SECTION}>
            <h2 className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/35">the order to work in</h2>
            <ol className="mt-3 grid gap-3">
              {path.order.map((step) => (
                <li key={step.stage} className="flex gap-3">
                  <span className="font-mono text-[10px] text-mint/60">{step.stage}</span>
                  <div>
                    <p className="text-[13.5px] font-medium text-foreground/85">{step.focus}</p>
                    <p className="mt-0.5 text-[12.5px] leading-relaxed text-foreground/55">{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className={SECTION}>
            <h2 className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/35">three things you must be able to do</h2>
            <ul className="mt-2 grid gap-2">
              {path.must.map((item) => (
                <li key={item} className="rounded-xl border border-white/[0.07] bg-panel/25 px-3 py-2.5 text-[13px] leading-relaxed text-foreground/70">
                  {item}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="grid gap-6">
          <section>
            <h2 className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/35">what gets asked</h2>
            <ul className="mt-2 grid gap-2">
              {path.interview.map((question) => (
                <li key={question} className="border-l border-mint/25 pl-3 text-[12.5px] leading-relaxed text-foreground/60">
                  {question}
                </li>
              ))}
            </ul>
            <Link
              to="/interview"
              className="mt-3 inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-mint/80 hover:text-mint"
            >
              the question banks <ArrowRight className="h-3 w-3" />
            </Link>
          </section>

          <section className={SECTION}>
            <h2 className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/35">the artefacts that prove it</h2>
            <ul className="mt-2 grid gap-2">
              {path.portfolio.map((item) => (
                <li key={item.title} className="rounded-xl border border-white/[0.07] bg-panel/25 px-3 py-2.5">
                  <p className="text-[13px] font-medium text-foreground/85">{item.title}</p>
                  <p className="mt-0.5 text-[12px] leading-relaxed text-foreground/55">{item.detail}</p>
                </li>
              ))}
            </ul>
            <Link
              to="/projects"
              className="mt-3 inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-mint/80 hover:text-mint"
            >
              the build ladder <ArrowRight className="h-3 w-3" />
            </Link>
          </section>

          <p className="rounded-xl border border-mint/25 bg-mint/[0.05] px-3 py-3 text-[12.5px] leading-relaxed text-mint/80">
            {path.proof}
          </p>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-5">
        <Link
          to="/career"
          className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30 hover:text-mint"
        >
          career & craft
        </Link>
        {next && (
          <Link
            to="/career-path/$roleId"
            params={{ roleId: next.id }}
            className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-mint/80 hover:text-mint"
          >
            next: {next.title} <ArrowRight className="h-3 w-3" />
          </Link>
        )}
      </div>
    </div>
  );
}