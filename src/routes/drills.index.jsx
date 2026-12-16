import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Dumbbell, Trophy } from "lucide-react";
import { DRILLS } from "@/content/drills";
import { SOPS } from "@/content/sops";
import { useProgress } from "@/lib/progress";
import { ACCENT_TEXT, iconFor } from "@/lib/icons";


export const Route = createFileRoute("/drills/")({
  head: () => ({
    meta: [
      { title: "Drills — Foundry" },
      {
        name: "description",
        content:
          "Timed drills for muscle memory: hex, bitfields, two's complement, Hamming weight, I2C addressing, RC cutoffs, decibels, byte order and baud maths.",
      },
    ],
  }),
  component: Drills,
});

function Drills() {
  const { drillState } = useProgress();
  const totalRuns = DRILLS.reduce((s, d) => s + (drillState(d.id)?.reps || 0), 0);

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-14 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <div>
          <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-amber/80">
            <Dumbbell className="h-3.5 w-3.5" /> drills
          </p>
          <h1 className="mt-4 max-w-2xl font-heading text-[clamp(2rem,4vw,3.2rem)] font-medium leading-[1.02] tracking-[-0.03em] text-foreground">
            Reflex, not recall.
          </h1>
          <p className="mt-4 max-w-xl text-[14px] leading-relaxed text-muted-foreground">
            Generated questions, a hard timer, and no ceiling. These are the conversions and
            extractions you will do a thousand times with a probe in one hand.
          </p>
        </div>
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-white/30">
          <Trophy className="h-3.5 w-3.5 text-amber" /> {totalRuns} runs logged
        </div>
      </div>

      <Link
        to="/sops"
        className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-azure/20 bg-azure/[0.05] px-5 py-4 transition-colors hover:border-azure/40"
      >
        <div>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-azure/70">
            hardware drills · bench procedures
          </p>
          <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-foreground/75">
            Keyboard drills train the arithmetic. {SOPS.length} step-by-step tool SOPs train the
            hands: Bus Pirate, SPI clips, logic analysers, SWD, ChipWhisperer and rework, each with a
            checkpoint on every step.
          </p>
        </div>
        <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-azure">
          open the procedures <ArrowRight className="h-3 w-3" />
        </span>
      </Link>

      <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {DRILLS.map((d) => {
          const Icon = iconFor(d.icon);
          const st = drillState(d.id);
          return (
            <Link
              key={d.id}
              to="/drills/$drillId"
              params={{ drillId: d.id }}
              className="group flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-panel/40 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-amber/25 hover:bg-panel/70"
            >
              <div>
                <div className="flex items-start justify-between">
                  <Icon className={`h-[18px] w-[18px] ${ACCENT_TEXT[d.accent] || "text-amber"}`} />
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/25">
                    {d.seconds}s
                  </span>
                </div>
                <h2 className="mt-6 font-heading text-[15px] tracking-tight text-foreground">
                  {d.title}
                </h2>
                <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">{d.blurb}</p>
              </div>

              <div className="mt-6 flex items-center justify-between">
                <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
                  {st ? `best ${st.best} · ${st.accuracy}%` : "not started"}
                </span>
                <span className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-amber/60 transition-colors group-hover:text-amber">
                  start <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}