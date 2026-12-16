import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  Binary,
  Calculator,
  CircuitBoard,
  ClipboardList,
  Cpu,
  FlaskConical,
  Gauge,
  Layers,
  Percent,
  Ruler,
  ScanLine,
  Sigma,
  Signal,
  Waves,
  Terminal,
  Wrench,
  Zap,
} from "lucide-react";
import ToolPage from "@/components/tools/ToolPage";
import ExternalTools from "@/components/tools/ExternalTools";

export const Route = createFileRoute("/tools/")({
  head: () => ({
    meta: [
      { title: "Electronics tools — Foundry" },
      {
        name: "description",
        content:
          "A bench drawer of working instruments: filter design with a live Bode plot, trace impedance, tolerance Monte Carlo, ADC resolution, a resistor decoder, a schematic builder and unit conversion.",
      },
    ],
  }),
  component: Tools,
});

const TOOLS = [
  {
    to: "/tools/solver",
    label: "Photo problem solver",
    blurb: "Photograph a circuit problem: the reading, the method, and every line of working.",
    icon: ScanLine,
    tag: "solver",
  },
  {
    to: "/tools/filter",
    label: "Filter design bench",
    blurb: "RC, RL, RLC and Sallen-Key, with a Bode plot you can drag to read any frequency.",
    icon: Waves,
    tag: "filters",
  },
  {
    to: "/tools/impedance",
    label: "Trace impedance",
    blurb: "Microstrip, stripline and diff pairs: solve the width, see the cross-section and the delay.",
    icon: Layers,
    tag: "pcb",
  },
  {
    to: "/tools/tolerance",
    label: "Tolerance spread",
    blurb: "Three thousand builds of your divider or filter, and how many still meet the spec.",
    icon: Percent,
    tag: "tolerance",
  },
  {
    to: "/tools/signal",
    label: "Resolution budget",
    blurb: "How many of your ADC's bits survive the source, the amplifier and its own noise.",
    icon: Signal,
    tag: "signal",
  },
  {
    to: "/tools/resistor",
    label: "Resistors and markings",
    blurb: "Bands in both directions, SMD and capacitor codes, and the series resistor an LED needs.",
    icon: Ruler,
    tag: "passives",
  },
  {
    to: "/tools/circuit",
    label: "Schematic and instruments",
    blurb: "Draw a circuit on the grid, then read node voltages on the meter and watch the scope.",
    icon: CircuitBoard,
    tag: "circuits",
  },
  {
    to: "/tools/analysis",
    label: "Circuit analysis",
    blurb: "Loaded dividers, series and parallel, RC and RL time constants, impedance, heat and trace width.",
    icon: Sigma,
    tag: "maths",
  },
  {
    to: "/tools/units",
    label: "Unit conversion",
    blurb: "Every prefix on the bench, plus decibels and dBm without a mental log table.",
    icon: Calculator,
    tag: "units",
  },
];

const EXISTING = [
  { to: "/calculators", label: "Calculator bench", hint: "Dividers, RC, pull-ups, load budget", icon: Calculator },
  { to: "/sandbox", label: "Series loop sandbox", hint: "Build a loop and see what burns", icon: Zap },
  { to: "/datasheet", label: "Timing explorer", hint: "Setup, hold and clock period", icon: Gauge },
  { to: "/decode", label: "Bus decoder", hint: "Read a capture off the wire", icon: Binary },
  { to: "/labs", label: "Simulator labs", hint: "54 working instruments", icon: FlaskConical },
  { to: "/cheatsheet", label: "Command cheat sheet", hint: "Copy-ready lines", icon: Terminal },
  { to: "/kit", label: "Bench kit", hint: "Instruments and setup", icon: Cpu },
  { to: "/bench-log", label: "Bench log", hint: "Keep your own measurements", icon: ClipboardList },
];

function Tools() {
  return (
    <ToolPage
      kicker="the tool drawer"
      title="Electronics tools"
      blurb="The things you would otherwise do on a scrap of paper, done properly: read a part, draw a circuit, get a reading, check the maths before you solder."
      icon={Wrench}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {TOOLS.map((tool) => (
          <Link
            key={tool.to}
            to={tool.to}
            className="group rounded-2xl border border-white/[0.08] bg-panel/40 p-5 transition-colors hover:border-mint/35 hover:bg-panel/60"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-mint/10">
                <tool.icon className="h-4 w-4 text-mint" />
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/25">{tool.tag}</span>
            </div>
            <p className="mt-3 font-heading text-[17px] font-medium tracking-tight text-foreground">
              {tool.label}
            </p>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-foreground/50">{tool.blurb}</p>
            <span className="mt-3 inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-mint/70 group-hover:text-mint">
              open <ArrowRight className="h-3 w-3" />
            </span>
          </Link>
        ))}
      </div>

      <section className="mt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/[0.07] pb-3">
          <h2 className="font-heading text-[18px] font-medium tracking-tight text-foreground">
            Already on the bench
          </h2>
          <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
            the rest of the instruments
          </span>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {EXISTING.map((tool) => (
            <Link
              key={tool.to}
              to={tool.to}
              className="flex items-start gap-2.5 rounded-xl border border-white/[0.07] px-3 py-2.5 transition-colors hover:border-mint/30"
            >
              <tool.icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-mint/60" />
              <span>
                <span className="block text-[12.5px] text-foreground/80">{tool.label}</span>
                <span className="mt-0.5 block font-mono text-[9.5px] leading-snug text-white/30">
                  {tool.hint}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <ExternalTools />
    </ToolPage>
  );
}