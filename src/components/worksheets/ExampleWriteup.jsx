import { Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen } from "lucide-react";

// One lab, written up properly, so the blank template has something to be
// measured against. The numbers are the ones the RC bench produces.
const FIELDS = [
  {
    label: "Aim",
    body: "Predict the cutoff from R and C before reading it, then confirm on the bench that the -3 dB point, the -45 degree phase and the 63 % step point all describe the same pole.",
  },
  {
    label: "Setup",
    body: "Bench 1, evening, 21 °C. Function generator into the resistor, channel 1 on the input, channel 2 across the capacitor, both probes on 10x. Scope at 1 V/div, 1 ms/div, trigger on channel 1 rising, 20 MHz bandwidth limit on. R = 10 kΩ 1 %, C = 100 nF film. Swept 10 Hz to 10 kHz in the simulator, then spot-checked four points on the real filter. Generator offset 0 V, no supply used.",
  },
  {
    label: "Observations",
    body: "Cutoff measured at 158 Hz, one hertz below the paper value, which is inside the capacitor's 5 % tolerance. Phase read -44.0 degrees at 158 Hz and -45.2 degrees at 159 Hz. The step reached 63 % at 1.01 ms against a predicted 1.00 ms. Above 1 kHz the output fell a flat 20 dB per decade, as a single pole should. The scope's own 15 pF probe capacitance sits in parallel with C and moves the cutoff by under 0.2 % here, which will not stay true when C is 100 pF instead of 100 nF.",
  },
  {
    label: "Results",
    body: "Cutoff, R=10k C=100n: 158 Hz measured, 159.2 Hz calculated\nCutoff, R=5k C=100n: 318 Hz measured\nCapacitance for 1 kHz at R=10k: 15.9 nF\nPhase at cutoff: -45.2 degrees\ntau for R=10k C=100n: 1.00 ms\nRise time, 2.2 tau: 2.20 ms",
  },
  {
    label: "Conclusion",
    body: "The three numbers agree because they are one number: f_c = 1/(2 pi R C) = 159 Hz, tau = RC = 1 ms, and BW = 0.35/t_rise = 159 Hz. The one hertz of error is capacitor tolerance, not a modelling error, and it is the right size to expect from a 5 % part. What this does not establish is behaviour under load: a 1 kΩ load across the capacitor moves the pole and changes the shape, so the plot above is only the unloaded case.",
  },
  {
    label: "Next step",
    body: "Repeat at C = 1 nF with the same resistor and check whether the 15 pF probe capacitance now shows up as a visible shift, then add a 1 kΩ load and re-measure to watch the pole move.",
  },
];

export default function ExampleWriteup() {
  return (
    <section className="mt-10 rounded-2xl border border-mint/20 bg-mint/[0.03] p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-mint/80">
          <BookOpen className="h-3 w-3" /> worked example · RC filter bench
        </p>
        <Link
          to="/labs/$labId"
          params={{ labId: "rc-filter" }}
          className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-mint/70 hover:text-mint"
        >
          open the lab <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      <h2 className="mt-4 font-heading text-[19px] tracking-tight text-foreground">
        RC Filter Bench — what a finished write-up looks like
      </h2>
      <p className="mt-2 max-w-2xl text-[12.5px] leading-relaxed text-muted-foreground">
        Six sections, every number with a unit, and a conclusion that separates what the measurement
        proves from what it leaves open. This one is not saved to your list; it is the standard to
        aim for.
      </p>

      <dl className="mt-5 grid gap-3">
        {FIELDS.map((f) => (
          <div key={f.label} className="rounded-xl border border-white/[0.06] bg-ink/40 p-3.5">
            <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-mint/60">
              {f.label}
            </dt>
            <dd className="mt-1.5 whitespace-pre-wrap text-[12.5px] leading-relaxed text-foreground/70">
              {f.body}
            </dd>
          </div>
        ))}
      </dl>

      <p className="mt-4 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
        bench 1 · 21 °C · siglent sds1104x-e · 10 kΩ 1 % · 100 nF film
      </p>
    </section>
  );
}