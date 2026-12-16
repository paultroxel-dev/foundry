import { useState } from "react";
import Frame from "./Frame";

const W = 320;
const H = 110;

// A key-byte search: 256 candidates, each trace is a test that favours the true
// key with probability p. Posterior after n traces, in closed form.
function posterior(p, n) {
  const others = (1 - p) / 255;
  const a = Math.pow(p, n);
  const b = 255 * Math.pow(others, n);
  return a / (a + b);
}

export default function BayesLab() {
  const [p, setP] = useState(0.05); // per-trace evidence strength
  const [n, setN] = useState(50);

  const post = posterior(p, n);
  const bits = post > 0 ? Math.log2(1 / post) : 8;
  const remaining = post > 0 ? 1 / post : 256;

  const samples = Array.from({ length: 80 }, (_, i) => {
    const traces = Math.max(1, Math.round((i / 79) * 600));
    return { traces, post: posterior(p, traces) };
  });
  const pts = samples
    .map((s, i) => `${(i / 79) * W},${H - Math.min(1, Math.max(0, s.post)) * H}`)
    .join(" ");

  const markerX = Math.min(W, (n / 600) * W);
  const markerY = H - Math.min(1, Math.max(0, post)) * H;

  return (
    <Frame
      label="bayes bench"
      title="How many traces until one key byte is certain"
      hint="Every trace gives weak, noisy evidence. Multiply likelihoods and the true key's posterior climbs while the other 255 fall — this is exactly what a correlation attack does, whether or not the code says Bayes."
      right={`${(post * 100).toFixed(post > 0.01 ? 1 : 4)} % confident`}
    >
      <div className="grid gap-3">
        <label className="block">
          <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
            evidence per trace · p = {p.toFixed(3)}
          </span>
          <input
            type="range"
            min="0.004"
            max="0.3"
            step="0.002"
            value={p}
            onChange={(e) => setP(Number(e.target.value))}
            className="mt-1 w-full accent-mint"
          />
        </label>
        <label className="block">
          <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
            traces · {n}
          </span>
          <input
            type="range"
            min="1"
            max="600"
            step="1"
            value={n}
            onChange={(e) => setN(Number(e.target.value))}
            className="mt-1 w-full accent-mint"
          />
        </label>
      </div>

      <div className="mt-3 rounded-xl border border-white/[0.07] bg-ink/60 p-2">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-[110px] w-full" aria-label="Posterior probability against trace count">
          <line x1="0" y1={H} x2={W} y2={H} stroke="rgba(255,255,255,0.12)" />
          <line x1="0" y1="0" x2="0" y2={H} stroke="rgba(255,255,255,0.12)" />
          <polyline points={pts} fill="none" stroke="#a78bfa" strokeWidth="1.6" />
          <line x1={markerX} y1="0" x2={markerX} y2={H} stroke="rgba(251,191,36,0.35)" strokeDasharray="3 3" />
          <circle cx={markerX} cy={markerY} r="3" fill="#fbbf24" />
          <text x="4" y="10" fill="rgba(255,255,255,0.3)" fontSize="7" fontFamily="monospace">
            1.0
          </text>
          <text x={W - 40} y={H - 4} fill="rgba(255,255,255,0.3)" fontSize="7" fontFamily="monospace">
            600 traces
          </text>
        </svg>
      </div>

      <div className="mt-3 grid gap-1.5 font-mono text-[11px] sm:grid-cols-3">
        <div className="flex justify-between gap-2">
          <span className="text-white/40">posterior</span>
          <span className="text-violet">{(post * 100).toFixed(2)} %</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-white/40">candidates</span>
          <span className="text-foreground/85">
            {remaining >= 1.01 ? Math.round(remaining) : remaining.toFixed(2)} of 256
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-white/40">bits left</span>
          <span className="text-mint">{bits.toFixed(2)}</span>
        </div>
      </div>

      <p className="mt-2 text-[11.5px] leading-relaxed text-white/35">
        Set p to 0.005 (a very weak leak) and drag traces to 600: the curve is still flat. That is
        the honest picture of a hard target — the same leak, a hundred times more traces. Set p to
        0.2 and the same 600 traces are overwhelming. Countermeasures work by lowering p, which is
        why "it only leaks a little" is a statement about your trace budget, not about safety.
      </p>
    </Frame>
  );
}