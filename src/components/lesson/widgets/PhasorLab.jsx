import { useState } from "react";
import Frame from "./Frame";
import { Num } from "./Field";

const W = 320;
const H = 120;

export default function PhasorLab() {
  const [r, setR] = useState(1000); // ohms
  const [l, setL] = useState(1); // mH
  const [c, setC] = useState(100); // nF
  const [f, setF] = useState(10000); // Hz

  const omega = 2 * Math.PI * f;
  const L = l * 1e-3;
  const C = c * 1e-9;
  const xl = omega * L;
  const xc = omega * C > 0 ? 1 / (omega * C) : Infinity;
  const x = xl - xc;
  const zMag = Math.sqrt(r * r + x * x);
  const phase = (Math.atan2(x, r) * 180) / Math.PI;
  const f0 = L > 0 && C > 0 ? 1 / (2 * Math.PI * Math.sqrt(L * C)) : 0;
  const q = L > 0 && C > 0 && r > 0 ? (1 / r) * Math.sqrt(L / C) : 0;

  // sweep three decades around resonance for the plot
  const lo = f0 > 0 ? f0 / 30 : 100;
  const hi = f0 > 0 ? f0 * 30 : 1e6;
  const zAt = (freq) => {
    const w = 2 * Math.PI * freq;
    const xx = w * L - 1 / (w * C);
    return Math.sqrt(r * r + xx * xx);
  };
  const samples = Array.from({ length: 120 }, (_, i) => {
    const freq = lo * Math.pow(hi / lo, i / 119);
    return { freq, z: zAt(freq) };
  });
  const zMax = Math.max(...samples.map((s) => s.z), r * 1.01);
  const pts = samples
    .map((s, i) => `${(i / 119) * W},${H - (Math.min(s.z, zMax) / zMax) * H}`)
    .join(" ");
  const cx = f <= 0 ? 0 : Math.min(W, Math.max(0, (Math.log(f / lo) / Math.log(hi / lo)) * W));
  const cy = H - (Math.min(zMag, zMax) / zMax) * H;

  return (
    <Frame
      label="phasor bench"
      title="Series RLC: |Z|, phase, and the frequency where they change character"
      hint="Below resonance the capacitor dominates (current leads). Above it the inductor dominates (current lags). At f₀ they cancel and the resistor sets the current."
      right={`f₀ ${f0 >= 1000 ? (f0 / 1000).toFixed(1) + " kHz" : f0.toFixed(0) + " Hz"}`}
    >
      <div className="grid gap-2 sm:grid-cols-4">
        <Num label="r" value={r} onChange={setR} step={100} unit="Ω" min={1} />
        <Num label="l" value={l} onChange={setL} step={0.1} unit="mH" min={0} />
        <Num label="c" value={c} onChange={setC} step={10} unit="nF" min={0.1} />
        <Num label="f" value={f} onChange={setF} step={1000} unit="Hz" min={1} />
      </div>

      <div className="mt-3 rounded-xl border border-white/[0.07] bg-ink/60 p-2">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-[120px] w-full" aria-label="Impedance against frequency">
          <line x1="0" y1={H} x2={W} y2={H} stroke="rgba(255,255,255,0.12)" />
          <line x1="0" y1="0" x2="0" y2={H} stroke="rgba(255,255,255,0.12)" />
          <polyline points={pts} fill="none" stroke="#5eead4" strokeWidth="1.6" />
          <line x1={cx} y1="0" x2={cx} y2={H} stroke="rgba(251,191,36,0.35)" strokeDasharray="3 3" />
          <circle cx={cx} cy={cy} r="3" fill="#fbbf24" />
          <text x="4" y="10" fill="rgba(255,255,255,0.3)" fontSize="7" fontFamily="monospace">
            |Z| max {Math.round(zMax)} Ω
          </text>
          <text x={W - 62} y={H - 4} fill="rgba(255,255,255,0.3)" fontSize="7" fontFamily="monospace">
            {(hi / 1000).toFixed(0)} kHz
          </text>
        </svg>
      </div>

      <div className="mt-3 grid gap-1.5 font-mono text-[11px] sm:grid-cols-2">
        <div className="flex justify-between gap-2">
          <span className="text-white/40">X_L</span>
          <span className="text-foreground/85">{xl.toFixed(0)} Ω</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-white/40">X_C</span>
          <span className="text-foreground/85">{Number.isFinite(xc) ? xc.toFixed(0) : "∞"} Ω</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-white/40">|Z|</span>
          <span className="text-mint">{zMag.toFixed(0)} Ω</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-white/40">phase</span>
          <span className={phase >= 0 ? "text-azure" : "text-ember"}>
            {phase.toFixed(1)}° {phase >= 0 ? "current lags" : "current leads"}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-white/40">Q factor</span>
          <span className="text-foreground/85">{q.toFixed(2)}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-white/40">I at 1 V</span>
          <span className="text-foreground/85">{(1000 / zMag).toFixed(2)} mA</span>
        </div>
      </div>

      <p className="mt-2 text-[11.5px] leading-relaxed text-white/35">
        Set f to f₀: X_L and X_C cancel, |Z| is just R, and the current is at its maximum and in
        phase. Sweep f upward and the inductor takes over — the same network is a different circuit
        at every frequency, which is why a filter's behaviour cannot be stated without one.
      </p>
    </Frame>
  );
}