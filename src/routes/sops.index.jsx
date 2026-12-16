import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Wrench } from "lucide-react";
import { SOPS, SOP_CATEGORIES, sopsIn } from "@/content/sops";
import { useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";


export const Route = createFileRoute("/sops/")({
  head: () => ({
    meta: [
      { title: "Tool SOPs — Foundry" },
      {
        name: "description",
        content:
          "Step-by-step procedures for the Bus Pirate, SPI clips, logic analysers, SWD probes, ChipWhisperer and bench rework, with a checkpoint for every step.",
      },
    ],
  }),
  component: SopsIndex,
});

const RISK = {
  low: "border-mint/30 bg-mint/10 text-mint",
  medium: "border-amber/30 bg-amber/10 text-amber",
  high: "border-ember/30 bg-ember/10 text-ember",
};

function SopsIndex() {
  const [cat, setCat] = useState("all");
  const { sopState } = useProgress();
  const list = cat === "all" ? SOPS : sopsIn(cat);

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-14 lg:px-10">
      <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-azure/80">
        <Wrench className="h-3.5 w-3.5" /> tool sops
      </p>
      <h1 className="mt-4 max-w-3xl font-heading text-[clamp(2rem,4vw,3.2rem)] font-medium leading-[1.02] tracking-[-0.03em] text-foreground">
        The procedure, so you do not have to remember it at 2am.
      </h1>
      <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-muted-foreground">
        {SOPS.length} procedures for the instruments you will actually put your hands on. Every step
        has a checkpoint: a thing you can see or measure that proves the step worked before you move
        on. Tick them off as you go and the run is recorded.
      </p>

      <div className="mt-8 flex flex-wrap gap-1.5">
        <button
          onClick={() => setCat("all")}
          className={cn(
            "rounded-full border px-3 py-1.5 text-[11.5px] transition-colors",
            cat === "all"
              ? "border-azure/40 bg-azure/12 text-azure"
              : "border-white/10 text-white/40 hover:border-white/25 hover:text-white/70"
          )}
        >
          All {SOPS.length}
        </button>
        {SOP_CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setCat(c.id)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-[11.5px] transition-colors",
              cat === c.id
                ? "border-azure/40 bg-azure/12 text-azure"
                : "border-white/10 text-white/40 hover:border-white/25 hover:text-white/70"
            )}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.map((s) => {
          const st = sopState(s.id);
          const done = st?.checked || 0;
          const pct = Math.round((done / s.steps.length) * 100);
          return (
            <Link
              key={s.id}
              to="/sops/$sopId"
              params={{ sopId: s.id }}
              className="group flex flex-col rounded-2xl border border-white/[0.07] bg-panel/40 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-azure/25 hover:bg-panel/70"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-azure/70">
                  {s.tool}
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.1em] ${RISK[s.risk]}`}
                >
                  {s.risk} risk
                </span>
              </div>
              <h2 className="mt-4 font-heading text-[15.5px] leading-snug tracking-tight text-foreground">
                {s.variant}
              </h2>
              <p className="mt-2 flex-1 text-[12.5px] leading-relaxed text-muted-foreground">
                {s.purpose}
              </p>

              <div className="mt-5">
                <div className="flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
                  <span>
                    {done}/{s.steps.length} steps
                  </span>
                  <span>{s.minutes} min</span>
                </div>
                <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-azure" style={{ width: `${pct}%` }} />
                </div>
              </div>

              <span className="mt-4 flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-azure/60 transition-colors group-hover:text-azure">
                open procedure <ArrowRight className="h-3 w-3" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}