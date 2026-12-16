import { useEffect, useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Check, RotateCcw } from "lucide-react";
import { CAPSTONE } from "@/content/capstone";
import { cn } from "@/lib/utils";

const KEY = "foundry.capstone.v1";

export const Route = createFileRoute("/capstone")({
  head: () => ({
    meta: [
      { title: "Capstone engagement — Foundry" },
      {
        name: "description",
        content:
          "Scope a device, take it apart, and write it up: one engagement end to end, with a rubric you can grade yourself against.",
      },
    ],
  }),
  component: Capstone,
});

const ACCENT = {
  mint: "text-mint",
  violet: "text-violet",
  amber: "text-amber",
};

function useChecks() {
  const [checks, setChecks] = useState({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) setChecks(JSON.parse(raw) || {});
    } catch {
      /* blocked storage: the page still works, nothing is remembered */
    }
    setLoaded(true);
  }, []);

  const toggle = (id) => {
    setChecks((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        window.localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const reset = () => {
    setChecks({});
    try {
      window.localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  };

  return { checks, loaded, toggle, reset };
}

function Capstone() {
  const { checks, loaded, toggle, reset } = useChecks();

  const all = useMemo(
    () => CAPSTONE.phases.flatMap((p) => p.steps.map((s, i) => `${p.id}-${i}`)),
    []
  );
  const done = all.filter((id) => checks[id]).length;
  const pct = Math.round((done / all.length) * 100);

  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-12 lg:px-10">
      <div className="max-w-3xl">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mint/70">
          capstone · one engagement
        </p>
        <h1 className="mt-4 font-heading text-[clamp(2rem,4vw,3.1rem)] font-medium leading-[1.02] tracking-[-0.035em] text-foreground">
          {CAPSTONE.title}
        </h1>
        <p className="mt-4 max-w-2xl text-[14.5px] leading-relaxed text-muted-foreground">
          {CAPSTONE.dek}
        </p>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-4 rounded-2xl border border-white/[0.08] bg-panel/40 px-5 py-4">
        <div className="min-w-[180px] flex-1">
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
              {loaded ? `${done} of ${all.length} steps` : "loading"}
            </span>
            <span className="font-mono text-[10px] text-mint">{pct}%</span>
          </div>
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
            <div className="h-full rounded-full bg-mint transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
          ~{Math.round(CAPSTONE.minutes / 60)} h · 3 phases
        </span>
        <button
          onClick={reset}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/35 hover:border-ember/40 hover:text-ember"
        >
          <RotateCcw className="h-3 w-3" /> reset
        </button>
      </div>

      <div className="mt-12 grid gap-10">
        {CAPSTONE.phases.map((phase) => (
          <section key={phase.id} className="border-t border-white/[0.07] pt-8">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className={cn("font-mono text-[11px]", ACCENT[phase.accent] || "text-mint")}>
                {phase.n}
              </span>
              <h2 className="font-heading text-[22px] font-medium tracking-tight text-foreground">
                {phase.title}
              </h2>
            </div>
            <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-foreground/60">
              {phase.intro}
            </p>

            <div className="mt-6 grid gap-3">
              {phase.steps.map((step, i) => {
                const id = `${phase.id}-${i}`;
                const on = !!checks[id];
                return (
                  <button
                    key={id}
                    onClick={() => toggle(id)}
                    aria-pressed={on}
                    className={cn(
                      "flex items-start gap-3 rounded-xl border px-4 py-3.5 text-left transition-colors",
                      on
                        ? "border-mint/35 bg-mint/[0.05]"
                        : "border-white/[0.07] bg-white/[0.015] hover:border-white/15"
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                        on ? "border-mint bg-mint text-ink" : "border-white/20 text-transparent"
                      )}
                    >
                      <Check className="h-3 w-3" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[13.5px] font-medium text-foreground/90">
                        {step.title}
                      </span>
                      <span className="mt-1 block text-[12.5px] leading-relaxed text-foreground/55">
                        {step.body}
                      </span>
                      <span className="mt-1.5 block font-mono text-[9.5px] uppercase tracking-[0.12em] text-mint/60">
                        done when · {step.check}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 rounded-xl border border-white/[0.07] bg-white/[0.015] px-4 py-3">
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">
                deliverable
              </p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-foreground/70">
                {phase.deliverable}
              </p>
            </div>

            {phase.links?.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {phase.links.map((l) =>
                  l.to ? (
                    <Link
                      key={l.label}
                      to={l.to}
                      params={l.params}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3 py-1.5 text-[11.5px] text-foreground/70 transition-colors hover:border-mint/40 hover:text-mint"
                    >
                      {l.label} <ArrowRight className="h-3 w-3" />
                    </Link>
                  ) : (
                    <a
                      key={l.label}
                      href={l.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3 py-1.5 text-[11.5px] text-foreground/70 transition-colors hover:border-mint/40 hover:text-mint"
                    >
                      {l.label} <ArrowRight className="h-3 w-3" />
                    </a>
                  )
                )}
              </div>
            )}
          </section>
        ))}
      </div>

      <section className="mt-14 border-t border-white/[0.07] pt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-heading text-[20px] font-medium tracking-tight text-foreground">
            Grade yourself before a client does
          </h2>
          <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
            100 points
          </span>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {CAPSTONE.rubric.map((row) => (
            <div key={row.title} className="rounded-xl border border-white/[0.07] bg-white/[0.015] p-4">
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-[13.5px] font-medium text-foreground/90">{row.title}</p>
                <span className="font-mono text-[10px] text-mint/70">{row.weight} pts</span>
              </div>
              <ul className="mt-2.5 grid gap-1.5">
                {row.criteria.map((c) => (
                  <li key={c} className="flex gap-2 text-[12px] leading-relaxed text-foreground/55">
                    <span className="mt-[0.45em] h-1 w-1 shrink-0 rounded-full bg-mint/50" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-5 max-w-2xl text-[12px] leading-relaxed text-white/30">
          Anything you cannot tick is the next hour of work. The point of the rubric is not the
          score, it is that every line is something a reviewer would otherwise have to tell you.
        </p>
      </section>
    </div>
  );
}