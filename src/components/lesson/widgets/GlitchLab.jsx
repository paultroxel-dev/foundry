import { useState } from "react";
import Frame from "./Frame";
import { Verdict } from "./Field";

const W = 320;
const H = 100;
const CENTRE = 220;
const SIGMA = 42;

export default function GlitchLab() {
  const [width, setWidth] = useState(120);
  const [trials, setTrials] = useState(0);

  const p = Math.exp(-Math.pow((width - CENTRE) / SIGMA, 2));

  const pts = Array.from({ length: 81 }, (_, i) => {
    const w = (i / 80) * 420;
    const q = Math.exp(-Math.pow((w - CENTRE) / SIGMA, 2));
    return `${(w / 420) * W},${H - q * (H - 8)}`;
  }).join(" ");

  const cx = (width / 420) * W;
  const cy = H - p * (H - 8);

  return (
    <Frame
      label="glitch window"
      title="Success is a hill, not a cliff"
      hint="A voltage or clock glitch works only inside a narrow window. Either edge of the hill is where the interesting failures live."
      right={`${(p * 100).toFixed(0)} % hit rate`}
    >
      <div className="rounded-xl border border-white/[0.07] bg-ink/60 p-2">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-[100px] w-full" aria-label="glitch success curve">
          <line x1="0" y1={H} x2={W} y2={H} stroke="rgba(255,255,255,0.12)" />
          <polyline points={pts} fill="none" stroke="#5eead4" strokeWidth="1.6" />
          <line x1={cx} y1="0" x2={cx} y2={H} stroke="rgba(255,255,255,0.22)" strokeDasharray="3 3" />
          <circle cx={cx} cy={cy} r="3" fill="#fbbf24" />
          <text x="4" y="10" fill="rgba(255,255,255,0.3)" fontSize="7" fontFamily="monospace">
            100%
          </text>
          <text x={W - 34} y={H - 4} fill="rgba(255,255,255,0.3)" fontSize="7" fontFamily="monospace">
            420 ns
          </text>
        </svg>
      </div>

      <label className="mt-3 block">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
          pulse width · {width} ns
        </span>
        <input
          type="range"
          min="0"
          max="420"
          step="2"
          value={width}
          onChange={(e) => setWidth(Number(e.target.value))}
          className="mt-1 w-full accent-mint"
        />
      </label>

      <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_150px] sm:items-center">
        <Verdict ok={p > 0.5}>
          {p > 0.5 ? "inside the window" : p > 0.05 ? "edge of the window" : "no effect"}
        </Verdict>
        <button
          onClick={() => setTrials((t) => t + 20)}
          className="rounded-lg border border-white/12 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/50 hover:border-mint/40 hover:text-mint"
        >
          run 20 trials
        </button>
      </div>

      <p className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-white/30">
        expected successes in {trials || 0} trials · {Math.round(p * trials)}
      </p>

      <p className="mt-2 text-[11.5px] leading-relaxed text-white/35">
        Characterisation is a loop, not a single sweep: coarse sweep to find the hill, fine sweep to
        find its edges, then repeat at the centre to measure stability. A wide hill that only works
        half the time is worse than a narrow one that always works.
      </p>
    </Frame>
  );
}