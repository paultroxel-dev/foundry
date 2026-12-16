import { useMemo, useState } from "react";
import SimShell, { Readout, Slider } from "./SimShell";

/* GF(2^8) multiplication, then the AES S-box built from the inverse and the affine map. */
function gfMul(a, b) {
  let p = 0;
  for (let i = 0; i < 8; i++) {
    if (b & 1) p ^= a;
    const hi = a & 0x80;
    a = (a << 1) & 0xff;
    if (hi) a ^= 0x1b;
    b >>= 1;
  }
  return p & 0xff;
}

const SBOX = (() => {
  const inv = new Uint8Array(256);
  for (let x = 1; x < 256; x++) {
    for (let y = 1; y < 256; y++) {
      if (gfMul(x, y) === 1) {
        inv[x] = y;
        break;
      }
    }
  }
  const rotl = (v, s) => ((v << s) | (v >> (8 - s))) & 0xff;
  const out = new Uint8Array(256);
  for (let x = 0; x < 256; x++) {
    const y = inv[x];
    out[x] = (y ^ rotl(y, 1) ^ rotl(y, 2) ^ rotl(y, 3) ^ rotl(y, 4) ^ 0x63) & 0xff;
  }
  return out;
})();

const POP = (() => {
  const t = new Uint8Array(256);
  for (let i = 1; i < 256; i++) t[i] = t[i >> 1] + (i & 1);
  return t;
})();

const SECRET = 0x2b;
const SAMPLES = 64;
const LEAK = 22;

function makeSet(n) {
  let seed = 987654321;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  const traces = [];
  const plains = [];
  for (let i = 0; i < n; i++) {
    const p = Math.floor(rand() * 256);
    plains.push(p);
    const hw = POP[SBOX[p ^ SECRET]];
    const t = new Float32Array(SAMPLES);
    for (let j = 0; j < SAMPLES; j++) t[j] = (rand() - 0.5) * 1.6;
    t[LEAK] += (hw - 4) * 0.3;
    t[LEAK + 11] += (hw - 4) * 0.15;
    traces.push(t);
  }
  return { traces, plains };
}

function cpa(n) {
  const { traces, plains } = makeSet(n);
  const sy = new Float64Array(SAMPLES);
  const sy2 = new Float64Array(SAMPLES);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < SAMPLES; j++) {
      const y = traces[i][j];
      sy[j] += y;
      sy2[j] += y * y;
    }
  }
  const res = new Float64Array(256);
  const h = new Float64Array(n);
  for (let g = 0; g < 256; g++) {
    let sh = 0;
    let sh2 = 0;
    for (let i = 0; i < n; i++) {
      const v = POP[SBOX[plains[i] ^ g]];
      h[i] = v;
      sh += v;
      sh2 += v * v;
    }
    let best = 0;
    for (let j = 0; j < SAMPLES; j++) {
      let sxy = 0;
      for (let i = 0; i < n; i++) sxy += h[i] * traces[i][j];
      const num = n * sxy - sh * sy[j];
      const den = Math.sqrt((n * sh2 - sh * sh) * (n * sy2[j] - sy[j] * sy[j]));
      const r = den === 0 ? 0 : Math.abs(num / den);
      if (r > best) best = r;
    }
    res[g] = best;
  }
  return { res, traces };
}

export default function SideChannelLab() {
  const [n, setN] = useState(120);
  const [revealed, setRevealed] = useState(false);

  const { res, traces } = useMemo(() => cpa(n), [n]);

  const order = useMemo(
    () =>
      Array.from({ length: 256 }, (_, i) => i)
        .sort((a, b) => res[b] - res[a])
        .slice(0, 3),
    [res]
  );
  const max = Math.max(...Array.from(res));
  const top = order[0];
  const floor = 1 / Math.sqrt(n);
  const correct = res[SECRET];

  const preview = useMemo(() => {
    const t = traces[0];
    let min = Infinity;
    let maxv = -Infinity;
    for (let i = 0; i < SAMPLES; i++) {
      if (t[i] < min) min = t[i];
      if (t[i] > maxv) maxv = t[i];
    }
    const pts = [];
    for (let i = 0; i < SAMPLES; i++) {
      const x = (i / (SAMPLES - 1)) * 560;
      const y = 40 - ((t[i] - min) / (maxv - min || 1)) * 34;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [traces]);

  return (
    <SimShell
      subtitle="simulator · correlation power analysis"
      title="256 guesses, one key byte"
      onReset={() => {
        setN(120);
        setRevealed(false);
      }}
      footer={
        <span>
          The device computes a nonlinear substitution of the plaintext XOR key, and its power draw
          follows the Hamming weight. Raise the trace count until one guess separates from the noise
          floor of 1/√N.
        </span>
      }
    >
      <div className="rounded-xl border border-white/[0.07] bg-[#07080c] p-4">
        <svg viewBox="0 0 560 44" className="h-11 w-full" preserveAspectRatio="none">
          <polyline points={preview} fill="none" stroke="#a78bfa" strokeWidth="1.2" opacity="0.75" />
          <line x1={(LEAK / (SAMPLES - 1)) * 560} x2={(LEAK / (SAMPLES - 1)) * 560} y1="2" y2="42" stroke="#5eead4" opacity="0.35" />
        </svg>
        <p className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.14em] text-white/25">
          one captured trace · leakage point marked
        </p>

        <div className="mt-4 flex h-[120px] items-end gap-[1px]">
          {Array.from(res).map((r, i) => {
            const h = Math.max(1, (r / (max || 1)) * 100);
            const isTop = i === top;
            const isTrue = i === SECRET;
            return (
              <div
                key={i}
                title={`guess 0x${i.toString(16).padStart(2, "0").toUpperCase()} · ρ ${r.toFixed(3)}`}
                className={`flex-1 rounded-[1px] ${
                  isTop ? "bg-mint" : revealed && isTrue ? "bg-ember" : "bg-white/[0.14]"
                }`}
                style={{ height: `${h}%` }}
              />
            );
          })}
        </div>
        <div className="mt-1 flex justify-between font-mono text-[8.5px] text-white/25">
          <span>0x00</span>
          <span>key guess →</span>
          <span>0xFF</span>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_240px]">
        <div className="grid content-start gap-3">
          <Slider
            label="traces captured"
            min={8}
            max={160}
            step={4}
            value={n}
            onChange={setN}
            display={`${n}`}
          />
          <div className="grid grid-cols-3 gap-2">
            <Readout label="noise floor" value={floor.toFixed(3)} />
            <Readout label="top guess" value={`0x${top.toString(16).toUpperCase().padStart(2, "0")}`} accent="text-mint" />
            <Readout label="ρ at top" value={res[top].toFixed(3)} />
          </div>
        </div>

        <div className="grid content-start gap-2">
          <button
            onClick={() => setRevealed((v) => !v)}
            className={`rounded-lg border py-2 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
              revealed
                ? "border-ember/40 bg-ember/10 text-ember"
                : "border-white/12 text-white/55 hover:border-mint/40 hover:text-mint"
            }`}
          >
            {revealed ? `secret key 0x${SECRET.toString(16).toUpperCase()}` : "reveal the answer"}
          </button>
          {revealed && (
            <Readout
              label="ρ at real key"
              value={correct.toFixed(3)}
              accent={correct > floor * 2 ? "text-mint" : "text-amber"}
            />
          )}
          <div className="rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">top 3</p>
            {order.map((g, i) => (
              <p key={g} className="mt-1 font-mono text-[11px] text-white/60">
                {i + 1}. 0x{g.toString(16).toUpperCase().padStart(2, "0")} · {res[g].toFixed(3)}
              </p>
            ))}
          </div>
        </div>
      </div>
    </SimShell>
  );
}