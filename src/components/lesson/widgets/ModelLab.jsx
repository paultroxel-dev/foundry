import { useMemo, useState } from "react";
import Frame from "./Frame";
import { modelFor } from "./models";

const W = 340;
const H = 130;
const PAD = { l: 30, r: 8, t: 10, b: 18 };

function useScale(model, params) {
  return useMemo(() => {
    if (!model) return { xs: [], ys: [], lo: 0, hi: 1 };
    const xs = [];
    for (let i = 0; i < 160; i++) {
      const t = i / 159;
      xs.push(model.xLog
        ? model.x.min * (model.x.max / model.x.min) ** t
        : model.x.min + (model.x.max - model.x.min) * t);
    }
    const ys = xs.map((x) => model.f(x, params));
    const finite = ys.filter((y) => Number.isFinite(y));
    let lo = Math.min(0, ...finite);
    let hi = Math.max(...finite);
    if (lo === hi) hi = lo + 1;
    const pad = (hi - lo) * 0.08;
    return { xs, ys, lo: lo - pad, hi: hi + pad };
  }, [model, params]);
}

function Plot({ model, params, scale }) {
  const { xs, ys, lo, hi } = scale;
  const xToPx = (i) =>
    PAD.l + (i / (xs.length - 1)) * (W - PAD.l - PAD.r);
  const yToPx = (y) =>
    PAD.t + (1 - (y - lo) / (hi - lo)) * (H - PAD.t - PAD.b);

  const d = ys
    .map((y, i) => `${i === 0 ? "M" : "L"}${xToPx(i).toFixed(1)},${yToPx(Number.isFinite(y) ? y : lo).toFixed(1)}`)
    .join(" ");

  const zeroY = yToPx(Math.min(Math.max(0, lo), hi));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={model.title}>
      {[0, 0.25, 0.5, 0.75, 1].map((f) => (
        <line
          key={f}
          x1={PAD.l}
          x2={W - PAD.r}
          y1={PAD.t + f * (H - PAD.t - PAD.b)}
          y2={PAD.t + f * (H - PAD.t - PAD.b)}
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="1"
        />
      ))}
      <line x1={PAD.l} x2={W - PAD.r} y1={zeroY} y2={zeroY} stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
      <path d={d} fill="none" stroke="#5eead4" strokeWidth="1.8" strokeLinejoin="round" />
      <text x="2" y={PAD.t + 8} fill="rgba(255,255,255,0.35)" fontSize="7" fontFamily="monospace">
        {hi.toFixed(hi > 100 ? 0 : 2)}
      </text>
      <text x="2" y={H - PAD.b} fill="rgba(255,255,255,0.35)" fontSize="7" fontFamily="monospace">
        {lo.toFixed(lo > 100 ? 0 : 2)}
      </text>
      <text x={W - PAD.r} y={H - 4} textAnchor="end" fill="rgba(255,255,255,0.3)" fontSize="7" fontFamily="monospace">
        {model.xLabel}
      </text>
      <text x={PAD.l} y={H - 4} fill="rgba(255,255,255,0.3)" fontSize="7" fontFamily="monospace">
        {model.yLabel}
      </text>
    </svg>
  );
}

function Bars({ model, params }) {
  const n = params.h || 3;
  const harmonics = [];
  for (let i = 1; i <= n; i += 2) harmonics.push(i);
  return (
    <div className="mt-3 flex items-end gap-1" aria-label="harmonic content">
      {harmonics.map((h) => (
        <div key={h} className="flex flex-1 flex-col items-center gap-1">
          <div
            className="w-full rounded-t bg-mint/60"
            style={{ height: `${Math.max(4, (60 / h) * 1.6)}px` }}
          />
          <span className="font-mono text-[8px] text-white/30">{h}f₀</span>
        </div>
      ))}
    </div>
  );
}

export default function ModelLab({ model: key, title, hint, params: initial, label }) {
  const model = modelFor(key);
  const [vals, setVals] = useState(() => {
    const base = {};
    for (const p of model?.params || []) base[p.k] = p.v;
    return { ...base, ...(initial || {}) };
  });

  const scale = useScale(model, vals);

  if (!model) return null;

  return (
    <Frame
      label={label || `simulation · ${model.label}`}
      title={title || model.title}
      hint={hint || model.hint}
      right="drag the sliders"
    >
      <Plot model={model} params={vals} scale={scale} />

      {model.bars && <Bars model={model} params={vals} />}

      {model.params.length > 0 && (
        <div className="mt-3 grid gap-2.5">
          {model.params.map((p) => (
            <label key={p.k} className="grid gap-1">
              <span className="flex items-baseline justify-between font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/35">
                {p.l}
                <span className="text-mint/80">
                  {Number(vals[p.k]).toFixed(p.step < 1 ? 2 : 0)}
                </span>
              </span>
              <input
                type="range"
                min={p.min}
                max={p.max}
                step={p.step}
                value={vals[p.k]}
                aria-label={p.l}
                onChange={(e) => setVals((v) => ({ ...v, [p.k]: Number(e.target.value) }))}
                className="h-1 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-mint"
                style={{ accentColor: "#5eead4" }}
              />
            </label>
          ))}
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-1.5">
        {model.reads.map((r) => (
          <span
            key={r.l}
            className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[9.5px] text-white/45"
          >
            {r.l} <span className="text-mint/90">{r.v(vals)}</span>
          </span>
        ))}
      </div>
    </Frame>
  );
}