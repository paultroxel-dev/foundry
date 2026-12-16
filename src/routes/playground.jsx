import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  Binary,
  Blocks,
  Bug,
  Calculator,
  CalendarDays,
  Crosshair,
  Eye,
  Gauge,
  ListOrdered,
  Microscope,
  Package,
  PenLine,
  PlugZap,
  Ruler,
  Sparkles,
  Stethoscope,
  Zap,
} from "lucide-react";
import { PLAYGROUND } from "@/content/playground";

export const Route = createFileRoute("/playground")({
  head: () => ({
    meta: [
      { title: "Playground — Foundry" },
      {
        name: "description",
        content:
          "Ten more ways into the material: a free-form circuit workbench, a bus capture decoder, diagnostic scenarios, a datasheet explorer and more.",
      },
    ],
  }),
  component: Playground,
});

const ICONS = {
  "/sandbox": Zap,
  "/decode": Binary,
  "/diagnose": Stethoscope,
  "/datasheet": Ruler,
  "/explain": PenLine,
  "/boot-chain": ListOrdered,
  "/trace-hunt": Crosshair,
  "/calculators": Calculator,
  "/map": Blocks,
  "/bench-challenge": Gauge,
  "/playground/teardown": Microscope,
  "/playground/patch": PlugZap,
  "/playground/scope": Eye,
  "/playground/parts": Package,
  "/playground/measure": Ruler,
  "/playground/fault": Bug,
  "/playground/daily": CalendarDays,
};

function Playground() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-6">
        <div>
          <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-mint/70">
            <Sparkles className="h-3.5 w-3.5" /> the playground
          </p>
          <h1 className="mt-2 font-heading text-[30px] font-medium tracking-tight text-foreground sm:text-[38px]">
            A playground, not a syllabus
          </h1>
          <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-foreground/55">
            Beyond the labs and the arcade: sandboxes with no target, real captures to decode, a board
            that will not boot, and a datasheet that breaks when you push it. Every screen is a
            different kind of interaction with the same material.
          </p>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/25">
          {PLAYGROUND.length} screens
        </span>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PLAYGROUND.map((item) => {
          const Icon = ICONS[item.to] || Sparkles;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="group flex flex-col justify-between rounded-xl border border-white/[0.08] bg-panel/40 p-4 transition-colors hover:border-white/20"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-full border border-mint/25 bg-mint/[0.06] px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.14em] text-mint/80">
                    {item.kicker}
                  </span>
                  <Icon className="h-4 w-4 text-white/25" />
                </div>
                <h2 className="mt-2.5 font-heading text-[17px] font-medium tracking-tight text-foreground">
                  {item.label}
                </h2>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-foreground/45">
                  {item.blurb}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-2.5 font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
                <span>{item.minutes} min</span>
                <span className="flex items-center gap-1 text-mint/60 transition-colors group-hover:text-mint">
                  open <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      <p className="mt-8 border-t border-white/[0.06] pt-4 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/20">
        nothing here is scored except the trace hunt · the workbench saves in this browser
      </p>
    </div>
  );
}