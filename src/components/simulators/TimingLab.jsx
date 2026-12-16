import { useState } from "react";
import { cn } from "@/lib/utils";

const BASE = 40;
const PER_BYTE = 6;
const LEN = 16;
const PREFIX = 6;

/**
 * A model of a timing measurement, not a measurement. It exists so the trade
 * between noise and trials is visible: noise costs the attacker traces, and
 * traces are cheap.
 */
export default function TimingLab() {
  const [impl, setImpl] = useState("early");
  const [trials, setTrials] = useState(1000);
  const [noise, setNoise] = useState(2);

  const early = BASE + PER_BYTE * PREFIX;
  const constant = BASE + PER_BYTE * LEN;
  const current = impl === "early" ? early : constant;
  const diff = Math.abs(constant - early);
  const sigma = (noise * 4) / Math.sqrt(trials / 1000);
  const detectable = diff > 2 * sigma;
  const recovered = detectable
    ? Math.min(LEN, Math.max(1, Math.round(diff / (2 * Math.max(0.5, sigma)))))
    : 0;

  const bars = [
    { key: "early", label: "early exit", value: early },
    { key: "constant", label: "constant time", value: constant },
  ];
  const max = constant + 20;

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-panel/50 p-5">
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-mint/70">
            mean cycles per comparison
          </p>

          <div className="mt-4 grid gap-3">
            {bars.map((b) => (
              <div key={b.key}>
                <div className="flex items-baseline justify-between">
                  <span
                    className={cn(
                      "font-mono text-[10.5px]",
                      impl === b.key ? "text-mint" : "text-white/35"
                    )}
                  >
                    {b.label}
                  </span>
                  <span className="font-mono text-[11px] text-white/60">{b.value}</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/[0.05]">
                  <div
                    className={cn(
                      "h-full rounded-full",
                      impl === b.key ? "bg-mint/70" : "bg-white/15"
                    )}
                    style={{ width: `${(b.value / max) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex gap-1.5">
            {[
              { v: "early", label: "early exit" },
              { v: "constant", label: "constant time" },
            ].map((o) => (
              <button
                key={o.v}
                onClick={() => setImpl(o.v)}
                className={cn(
                  "flex-1 rounded-lg border px-2 py-1.5 font-mono text-[10px] transition-colors",
                  impl === o.v
                    ? "border-azure/40 bg-azure/[0.08] text-azure"
                    : "border-white/[0.08] text-white/35 hover:border-white/20"
                )}
              >
                {o.label}
              </button>
            ))}
          </div>

          <div className="mt-4 grid gap-3">
            <div>
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
                  trials
                </span>
                <span className="font-mono text-[10.5px] text-white/55">
                  {trials.toLocaleString("en-US")}
                </span>
              </div>
              <input
                type="range"
                min={100}
                max={5000}
                step={100}
                value={trials}
                onChange={(e) => setTrials(Number(e.target.value))}
                className="mt-1.5 w-full accent-mint"
              />
            </div>
            <div>
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
                  noise floor
                </span>
                <span className="font-mono text-[10.5px] text-white/55">{noise.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                step={0.5}
                value={noise}
                onChange={(e) => setNoise(Number(e.target.value))}
                className="mt-1.5 w-full accent-mint"
              />
            </div>
          </div>
        </div>

        <div>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-amber/70">
            the attacker's view
          </p>

          <div className="mt-4 grid gap-1.5">
            {[
              {
                label: "difference",
                value: `${diff} cycles`,
                ok: true,
              },
              {
                label: "mean spread (σ)",
                value: sigma.toFixed(1),
                ok: true,
              },
              {
                label: "detectable",
                value: detectable ? "yes" : "no",
                ok: detectable,
              },
              {
                label: "bytes recovered / 1,000 traces",
                value: String(recovered),
                ok: recovered === 0,
              },
            ].map((v) => (
              <div
                key={v.label}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-lg border px-3 py-2",
                  v.ok ? "border-mint/25 bg-mint/[0.05]" : "border-ember/30 bg-ember/[0.05]"
                )}
              >
                <span
                  className={cn(
                    "font-mono text-[10px] uppercase tracking-[0.1em]",
                    v.ok ? "text-mint/80" : "text-ember/85"
                  )}
                >
                  {v.label}
                </span>
                <span className="font-mono text-[10.5px] text-white/55">{v.value}</span>
              </div>
            ))}
          </div>

          <p className="mt-4 border-t border-white/[0.06] pt-3 font-mono text-[10px] leading-relaxed text-white/30">
            {impl === "early"
              ? `the loop stops after ${PREFIX} matching bytes. time is a function of the secret.`
              : "fixed work: 16 bytes read every time, difference accumulated, one compare at the end."}
          </p>
          <p className="mt-2 font-mono text-[9.5px] leading-relaxed text-white/20">
            A model, not a measurement: 40 cycles base, 6 per byte, 16-byte tag. A real target needs a
            scope and a leakage test.
          </p>
        </div>
      </div>
    </div>
  );
}