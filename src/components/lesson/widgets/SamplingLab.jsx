import { useState } from "react";
import Frame from "./Frame";
import { Verdict } from "./Field";

const W = 320;
const H = 90;

export default function SamplingLab() {
  const [f, setF] = useState(900); // signal Hz
  const [fs, setFs] = useState(1000); // sample rate Hz

  const nyquist = fs / 2;
  const aliased = f > nyquist;
  const apparent = Math.abs(f - fs * Math.round(f / fs));
  const shown = aliased ? apparent : f;
  const cycles = Math.min(3, Math.max(1, Math.round(shown / 120)));

  const samples = [];
  const n = 28;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const x = t * W;
    const y = H / 2 - Math.sin(2 * Math.PI * f * t * 0.02) * (H / 2 - 8);
    samples.push({ x, y });
  }

  return (
    <Frame
      label="sampling"
      title="What you think you measured, versus what you sampled"
      hint="Push the signal above half the sample rate and the frequency you read back is a lie. It is still a clean sine, which is what makes aliasing dangerous."
      right={`${fs} S/s`}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
            signal · {f} Hz
          </span>
          <input
            type="range"
            min="50"
            max="3000"
            step="10"
            value={f}
            onChange={(e) => setF(Number(e.target.value))}
            className="mt-1 w-full accent-mint"
          />
        </label>
        <label className="block">
          <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
            sample rate · {fs} S/s
          </span>
          <input
            type="range"
            min="100"
            max="4000"
            step="10"
            value={fs}
            onChange={(e) => setFs(Number(e.target.value))}
            className="mt-1 w-full accent-mint"
          />
        </label>
      </div>

      <div className="mt-3 rounded-xl border border-white/[0.07] bg-ink/60 p-2">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-[90px] w-full" aria-label="sampled signal">
          <line x1="0" y1={H / 2} x2={W} y2={H / 2} stroke="rgba(255,255,255,0.1)" />
          <polyline
            points={samples.map((p) => `${p.x},${p.y}`).join(" ")}
            fill="none"
            stroke="#5eead4"
            strokeWidth="1.4"
            opacity="0.85"
          />
          {samples.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r="1.7" fill="#fbbf24" opacity="0.9" />
          ))}
        </svg>
      </div>

      <div className="mt-3 grid gap-1.5 font-mono text-[11px]">
        <div className="flex justify-between gap-2">
          <span className="text-white/40">nyquist</span>
          <span className="text-foreground/85">{nyquist.toFixed(0)} Hz</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-white/40">frequency read back</span>
          <span className={aliased ? "text-ember" : "text-mint"}>{shown.toFixed(0)} Hz</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-white/40">apparent cycles shown</span>
          <span className="text-foreground/85">{cycles}</span>
        </div>
      </div>

      <div className="mt-3">
        <Verdict ok={!aliased}>
          {aliased
            ? `aliased · ${f} Hz looks like ${shown.toFixed(0)} Hz`
            : "clean · the reading is the real frequency"}
        </Verdict>
      </div>

      <p className="mt-2 text-[11.5px] leading-relaxed text-white/35">
        A 900 Hz tone sampled at 1000 S/s reads back as 100 Hz. Nothing in the data looks wrong: the
        samples sit on a perfect slow sine. The only defence is knowing your sample rate and refusing
        to trust a spectrum that reaches the Nyquist edge.
      </p>
    </Frame>
  );
}