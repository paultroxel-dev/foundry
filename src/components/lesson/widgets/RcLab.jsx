import { useState } from "react";
import Frame from "./Frame";
import { Num } from "./Field";

const W = 320;
const H = 110;

export default function RcLab() {
  const [r, setR] = useState(10); // kOhm
  const [c, setC] = useState(100); // nF
  const [cursor, setCursor] = useState(1); // in tau

  const tau = r * 1e3 * c * 1e-9; // seconds
  const fc = tau > 0 ? 1 / (2 * Math.PI * tau) : 0;
  const vAt = (x) => 1 - Math.exp(-x);

  const pts = Array.from({ length: 61 }, (_, i) => {
    const x = (i / 60) * 5;
    return `${(x / 5) * W},${H - vAt(x) * H}`;
  }).join(" ");

  const cx = (cursor / 5) * W;
  const cy = H - vAt(cursor) * H;

  return (
    <Frame
      label="rc transient"
      title="One time constant, three useful numbers"
      hint="τ = RC sets everything: 63 % at 1τ, 95 % at 3τ, 99 % at 5τ, and the −3 dB corner at 1/(2πRC)."
      right={`τ ${(tau * 1000).toFixed(3)} ms`}
    >
      <div className="grid gap-2 sm:grid-cols-2">
        <Num label="r" value={r} onChange={setR} step={1} unit="kΩ" />
        <Num label="c" value={c} onChange={setC} step={1} unit="nF" />
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_150px] sm:items-center">
        <div className="rounded-xl border border-white/[0.07] bg-ink/60 p-2">
          <svg viewBox={`0 0 ${W} ${H}`} className="h-[110px] w-full" aria-label="RC step response">
            <line x1="0" y1={H} x2={W} y2={H} stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
            <line x1="0" y1="0" x2="0" y2={H} stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
            <polyline points={pts} fill="none" stroke="#5eead4" strokeWidth="1.6" />
            <line x1={cx} y1="0" x2={cx} y2={H} stroke="rgba(255,255,255,0.2)" strokeDasharray="3 3" />
            <circle cx={cx} cy={cy} r="3" fill="#fbbf24" />
            <text x="4" y="10" fill="rgba(255,255,255,0.3)" fontSize="7" fontFamily="monospace">
              Vin
            </text>
            <text x={W - 30} y={H - 4} fill="rgba(255,255,255,0.3)" fontSize="7" fontFamily="monospace">
              5 tau
            </text>
          </svg>
        </div>

        <div className="grid gap-1.5 font-mono text-[11px]">
          <div className="flex justify-between gap-2">
            <span className="text-white/40">f_c</span>
            <span className="text-foreground/85">{fc.toFixed(1)} Hz</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-white/40">1τ</span>
            <span className="text-foreground/85">{(tau * 1000).toFixed(3)} ms</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-white/40">settle 99%</span>
            <span className="text-foreground/85">{(tau * 5 * 1000).toFixed(3)} ms</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-white/40">at cursor</span>
            <span className="text-mint">{(vAt(cursor) * 100).toFixed(1)} %</span>
          </div>
        </div>
      </div>

      <label className="mt-3 block">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
          time cursor · {cursor.toFixed(2)} τ
        </span>
        <input
          type="range"
          min="0"
          max="5"
          step="0.05"
          value={cursor}
          onChange={(e) => setCursor(Number(e.target.value))}
          className="mt-1 w-full accent-mint"
        />
      </label>

      <p className="mt-2 text-[11.5px] leading-relaxed text-white/35">
        A 10 MHz square wave through this filter is not a square wave any more: the fundamental is
        attenuated and every harmonic more so. That is the whole mechanism behind slow rise times on
        a bus you thought was fast.
      </p>
    </Frame>
  );
}