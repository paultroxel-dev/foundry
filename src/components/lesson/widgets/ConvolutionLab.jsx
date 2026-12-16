import { useMemo, useState } from "react";
import Frame from "./Frame";
import { cn } from "@/lib/utils";

const N = 32;
const W = 320;
const H = 62;

const SIGNALS = {
  step: { label: "step", make: (i) => (i < 10 ? 0 : 1) },
  pulse: { label: "pulse", make: (i) => (i >= 12 && i < 18 ? 1 : 0) },
  decay: { label: "decay", make: (i) => (i < 8 ? 0 : Math.exp(-(i - 8) / 5)) },
  noise: {
    label: "noisy edge",
    make: (i) => (i < 12 ? 0 : 1) + (Math.sin(i * 2.7) + Math.cos(i * 5.1)) * 0.06,
  },
};

const KERNELS = {
  avg3: { label: "3-tap average", taps: [1 / 3, 1 / 3, 1 / 3], note: "low-pass: turns an edge into a ramp" },
  diff: { label: "differentiator", taps: [-1, 1], note: "high-pass: finds the edge, amplifies noise" },
  smooth5: { label: "5-tap smooth", taps: [1 / 9, 2 / 9, 3 / 9, 2 / 9, 1 / 9], note: "wider low-pass, more delay" },
  delay: { label: "two-sample delay", taps: [0, 0, 1], note: "passes the signal through, shifted" },
};

export default function ConvolutionLab() {
  const [sigKey, setSigKey] = useState("step");
  const [kerKey, setKerKey] = useState("avg3");
  const [n, setN] = useState(12);

  const x = useMemo(() => Array.from({ length: N }, (_, i) => SIGNALS[sigKey].make(i)), [sigKey]);
  const taps = KERNELS[kerKey].taps;

  const y = useMemo(
    () =>
      Array.from({ length: N }, (_, i) => {
        let sum = 0;
        for (let k = 0; k < taps.length; k++) {
          const idx = i - k;
          if (idx >= 0 && idx < N) sum += taps[k] * x[idx];
        }
        return sum;
      }),
    [x, taps]
  );

  const xMin = Math.min(...x, 0);
  const xMax = Math.max(...x, 0.001);
  const yMin = Math.min(...y, 0);
  const yMax = Math.max(...y, 0.001);
  const span = xMax - xMin || 1;
  const ySpan = yMax - yMin || 1;

  const line = (values, min, max, spanV) =>
    values
      .map((v, i) => {
        const px = (i / (N - 1)) * W;
        const py = H - ((v - min) / spanV) * H;
        return `${px},${Math.max(1, Math.min(H - 1, py))}`;
      })
      .join(" ");

  const partial = taps.map((t, k) => {
    const idx = n - k;
    return { k, tap: t, sample: idx >= 0 && idx < N ? x[idx] : 0, product: idx >= 0 && idx < N ? t * x[idx] : 0 };
  });
  const sum = partial.reduce((a, b) => a + b.product, 0);
  const markerX = (n / (N - 1)) * W;

  return (
    <Frame
      label="convolution bench"
      title="Flip, slide, multiply, add — one output sample at a time"
      hint="The kernel is reversed and slid across the input. Each output sample is the sum of the overlap: that is all convolution is, and every filter you will ever use is this operation."
      right={`y[${n}] = ${sum.toFixed(3)}`}
    >
      <div className="flex flex-wrap gap-1.5">
        {Object.entries(SIGNALS).map(([k, s]) => (
          <button
            key={k}
            onClick={() => setSigKey(k)}
            className={cn(
              "rounded-full px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-colors",
              sigKey === k ? "bg-mint/15 text-mint" : "text-white/35 hover:bg-white/[0.06] hover:text-white/70"
            )}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {Object.entries(KERNELS).map(([k, ker]) => (
          <button
            key={k}
            onClick={() => setKerKey(k)}
            className={cn(
              "rounded-full px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-colors",
              kerKey === k ? "bg-violet/15 text-violet" : "text-white/35 hover:bg-white/[0.06] hover:text-white/70"
            )}
          >
            {ker.label}
          </button>
        ))}
      </div>

      <div className="mt-3 grid gap-2">
        <div className="rounded-xl border border-white/[0.07] bg-ink/60 p-2">
          <p className="mb-1 font-mono text-[8.5px] uppercase tracking-[0.14em] text-white/25">input x[n]</p>
          <svg viewBox={`0 0 ${W} ${H}`} className="h-[62px] w-full" aria-label="Input signal">
            <line x1="0" y1={H} x2={W} y2={H} stroke="rgba(255,255,255,0.12)" />
            <polyline points={line(x, xMin, xMax, span)} fill="none" stroke="#7dd3fc" strokeWidth="1.4" />
            <line x1={markerX} y1="0" x2={markerX} y2={H} stroke="rgba(251,191,36,0.35)" strokeDasharray="3 3" />
          </svg>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-ink/60 p-2">
          <p className="mb-1 font-mono text-[8.5px] uppercase tracking-[0.14em] text-white/25">
            output y[n] = x ∗ h
          </p>
          <svg viewBox={`0 0 ${W} ${H}`} className="h-[62px] w-full" aria-label="Output signal">
            <line x1="0" y1={H} x2={W} y2={H} stroke="rgba(255,255,255,0.12)" />
            <polyline points={line(y, yMin, yMax, ySpan)} fill="none" stroke="#5eead4" strokeWidth="1.4" />
            <line x1={markerX} y1="0" x2={markerX} y2={H} stroke="rgba(251,191,36,0.35)" strokeDasharray="3 3" />
            <circle cx={markerX} cy={Math.max(1, Math.min(H - 1, H - ((y[n] - yMin) / ySpan) * H))} r="2.6" fill="#fbbf24" />
          </svg>
        </div>
      </div>

      <label className="mt-3 block">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
          output sample · n = {n}
        </span>
        <input
          type="range"
          min="0"
          max={N - 1}
          step="1"
          value={n}
          onChange={(e) => setN(Number(e.target.value))}
          className="mt-1 w-full accent-mint"
        />
      </label>

      <div className="mt-2 grid gap-1 font-mono text-[10.5px]">
        {partial.map((p) => (
          <div key={p.k} className="flex justify-between gap-2">
            <span className="text-white/35">
              h[{p.k}] = {p.tap.toFixed(2)} × x[{n - p.k}] = {p.sample.toFixed(2)}
            </span>
            <span className="text-foreground/75">{p.product.toFixed(3)}</span>
          </div>
        ))}
        <div className="mt-1 flex justify-between gap-2 border-t border-white/[0.07] pt-1">
          <span className="text-mint/70">sum → y[{n}]</span>
          <span className="text-mint">{sum.toFixed(3)}</span>
        </div>
      </div>

      <p className="mt-2 text-[11.5px] leading-relaxed text-white/35">{KERNELS[kerKey].note}.</p>
    </Frame>
  );
}