import { ArrowUpRight } from "lucide-react";

// Other people's benches, worth having open beside this one. Every link is an
// outside site, so it opens in a new tab rather than inside the academy.
const EXTERNAL = [
  {
    name: "Falstad circuit simulator",
    host: "falstad.com",
    href: "https://www.falstad.com/circuit/",
    tag: "simulate",
    blurb: "Animated analogue and digital simulation in the browser; currents move as you drag a slider.",
  },
  {
    name: "Wokwi",
    host: "wokwi.com",
    href: "https://wokwi.com/",
    tag: "firmware",
    blurb: "Firmware and peripheral simulation for Arduino, ESP32 and RP2040, with a logic analyser and serial console.",
  },
  {
    name: "Tinkercad Circuits",
    host: "tinkercad.com",
    href: "https://www.tinkercad.com/circuits",
    tag: "simulate",
    blurb: "Breadboard-style circuits and Arduino sketches, aimed at the first hour at a bench.",
  },
  {
    name: "EveryCircuit",
    host: "everycircuit.com",
    href: "https://everycircuit.com/",
    tag: "simulate",
    blurb: "Community circuits you can open, probe and animate, useful for seeing a design someone else built.",
  },
  {
    name: "CircuitLab",
    host: "circuitlab.com",
    href: "https://www.circuitlab.com/",
    tag: "design",
    blurb: "Schematic capture with SPICE, frequency sweeps and a shareable link to the design.",
  },
  {
    name: "LTspice",
    host: "analog.com",
    href: "https://www.analog.com/en/resources/design-tools-and-calculators/ltspice-simulator.html",
    tag: "desktop",
    blurb: "The free SPICE that most regulator and filter application notes are simulated in.",
  },
  {
    name: "KiCad",
    host: "kicad.org",
    href: "https://www.kicad.org/",
    tag: "design",
    blurb: "Open-source schematic and PCB design, with SPICE, a 3D viewer and no licence to argue about.",
  },
  {
    name: "All About Circuits tools",
    host: "allaboutcircuits.com",
    href: "https://www.allaboutcircuits.com/tools/",
    tag: "maths",
    blurb: "A deep bench of calculators: filters, dividers, decibels, PCB, batteries, wire gauge.",
  },
  {
    name: "Digi-Key resistor colour code",
    host: "digikey.com",
    href: "https://www.digikey.com/en/resources/conversion-calculators/conversion-calculator-resistor-color-code",
    tag: "lookup",
    blurb: "The distributor's own band calculator, worth a cross-check when a part reads oddly.",
  },
  {
    name: "Octopart",
    host: "octopart.com",
    href: "https://octopart.com/",
    tag: "lookup",
    blurb: "Part search across distributors with stock and price, and the datasheet beside it.",
  },
  {
    name: "Electronics Tutorials",
    host: "electronics-tutorials.ws",
    href: "https://www.electronics-tutorials.ws/",
    tag: "theory",
    blurb: "Plain-language explanations of the theory behind a measurement, without the maths theatre.",
  },
  {
    name: "Turn2Engineering circuit analysis",
    host: "turn2engineering.com",
    href: "https://turn2engineering.com/electrical-engineering/electronics-engineering/circuit-analysis#ca-live-lab",
    tag: "theory",
    blurb: "Nodal, mesh, Thevenin and Norton worked through line by line, with a live lab to step through beside the maths.",
  },
  {
    name: "Tone generator",
    host: "szynalski.com",
    href: "https://www.szynalski.com/tone-generator/",
    tag: "signal",
    blurb: "A signal source from the sound card, enough for filter, audio and AC-coupling experiments.",
  },
];

export default function ExternalTools() {
  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/[0.07] pb-3">
        <h2 className="font-heading text-[18px] font-medium tracking-tight text-foreground">
          Elsewhere on the web
        </h2>
        <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
          other online electronics tools
        </span>
      </div>

      <p className="mt-3 text-[12.5px] leading-relaxed text-white/40">
        Each of these opens on its own site in a new tab. Nothing here sends your
        circuits or measurements anywhere.
      </p>

      <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {EXTERNAL.map((tool) => (
          <a
            key={tool.href}
            href={tool.href}
            target="_blank"
            rel="noreferrer"
            className="group rounded-xl border border-white/[0.07] px-3.5 py-3 transition-colors hover:border-mint/30 hover:bg-panel/40"
          >
            <span className="flex items-baseline justify-between gap-2">
              <span className="text-[12.5px] font-medium text-foreground/85 group-hover:text-foreground">
                {tool.name}
              </span>
              <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
                {tool.tag}
              </span>
            </span>
            <span className="mt-1 block text-[11.5px] leading-relaxed text-white/35">{tool.blurb}</span>
            <span className="mt-2 inline-flex items-center gap-1 font-mono text-[9.5px] text-mint/60 group-hover:text-mint">
              {tool.host} <ArrowUpRight className="h-3 w-3" />
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}