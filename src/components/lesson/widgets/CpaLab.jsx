import { useMemo, useState } from "react";
import Frame from "./Frame";

const TRUE_KEY = 0x2b;
const TRUE_RHO = 0.34;
const W = 320;
const H = 100;

// deterministic noise, so the picture does not jitter between renders
function noise(seed) {
  let x = seed * 1103515245 + 12345;
  x = (x / 2147483648) % 1;
  return (x * 2 - 1);
}

export default function CpaLab() {
  const [n, setN] = useState(80);

  const bars = useMemo(() => {
    const floor = 1 / Math.sqrt(n);
    return Array.from({ length: 256 }, (_, g) => {
      const base = noise(g + n) * floor;
      return g === TRUE_KEY ? base + TRUE_RHO : base;
    });
  }, [n]);

  const ranked = bars
    .map((v, g) => ({ g, v: Math.abs(v) }))
    .sort((a, b) => b.v - a.v)
    .slice(0, 4);

  const winner = ranked[0].g === TRUE_KEY;
  const max = Math.max(...bars.map(Math.abs));

  return (
    <Frame
      label="correlation attack"
      title="256 guesses, one outlier"
      hint="The correct key does not stand out because the model is right. It stands out because the noise floor drops as you add traces."
      right={`${n} traces`}
    >
      <label className="block">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
          traces · {n} · noise floor 1/√N = {(1 / Math.sqrt(n)).toFixed(3)}
        </span>
        <input
          type="range"
          min="20"
          max="1200"
          step="10"
          value={n}
          onChange={(e) => setN(Number(e.target.value))}
          className="mt-1 w-full accent-mint"
        />
      </label>

      <div className="mt-3 rounded-xl border border-white/[0.07] bg-ink/60 p-2">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-[100px] w-full" aria-label="correlation per guess">
          <line x1="0" y1={H} x2={W} y2={H} stroke="rgba(255,255,255,0.12)" />
          {bars.map((v, g) => {
            const h = (Math.abs(v) / (max || 1)) * (H - 8);
            const x = (g / 256) * W;
            return (
              <rect
                key={g}
                x={x}
                y={H - h}
                width={Math.max(0.6, W / 256 - 0.4)}
                height={h}
                fill={g === TRUE_KEY ? "#fbbf24" : "rgba(94,234,212,0.45)"}
              />
            );
          })}
        </svg>
      </div>

      <div className="mt-3 grid gap-1 font-mono text-[11px]">
        {ranked.map((r, i) => (
          <div key={r.g} className="flex justify-between gap-2">
            <span className={r.g === TRUE_KEY ? "text-amber" : "text-white/40"}>
              #{i + 1} guess 0x{r.g.toString(16).toUpperCase().padStart(2, "0")}
            </span>
            <span className={r.g === TRUE_KEY ? "text-amber" : "text-foreground/70"}>
              {r.v.toFixed(3)}
            </span>
          </div>
        ))}
      </div>

      <p className="mt-2 text-[11.5px] leading-relaxed text-white/35">
        {winner
          ? "The true key is the outlier. That is the entire attack: everything else is bookkeeping."
          : "The true key is still buried. More traces lower the floor until it separates; a better model would need fewer."}
      </p>
    </Frame>
  );
}