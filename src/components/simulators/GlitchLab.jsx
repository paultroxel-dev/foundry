import { useMemo, useState } from "react";
import SimShell, { Readout, Slider } from "./SimShell";

const CENTER = 312;
const RANGE = 500;
const W = 620;

export default function GlitchLab() {
  const [offset, setOffset] = useState(120);
  const [width, setWidth] = useState(4);
  const [trials, setTrials] = useState(null);
  const [seed, setSeed] = useState(1);

  const hit = Math.abs(offset - CENTER) <= width;

  const sweep = useMemo(() => {
    const out = [];
    for (let o = 0; o <= RANGE; o += 2) out.push(Math.abs(o - CENTER) <= width);
    return out;
  }, [width]);

  const runTrials = () => {
    let s = seed * 7919 + 13;
    const rand = () => {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      return s / 0x7fffffff;
    };
    let ok = 0;
    for (let i = 0; i < 20; i++) {
      if (Math.abs(offset - CENTER) <= width && rand() < 0.85) ok++;
    }
    setSeed(seed + 1);
    setTrials({ ok, total: 20 });
  };

  const firstHit = Math.max(0, CENTER - width);
  const lastHit = Math.min(RANGE, CENTER + width);

  return (
    <SimShell
      subtitle="simulator · fault injection"
      title="Clock glitch sweep"
      onReset={() => {
        setOffset(120);
        setWidth(4);
        setTrials(null);
      }}
      footer={
        <span>
          The window is deterministic. A wider glitch is not better: it corrupts more instructions
          and usually resets the part.
        </span>
      }
    >
      <div className="rounded-xl border border-white/[0.07] bg-[#07080c] p-4">
        <div className="relative h-[86px]">
          <div className="absolute inset-x-0 top-3 grid grid-cols-8 gap-1">
            {["init", "load", "hash", "compare", "branch", "copy", "boot", "run"].map((label) => (
              <div
                key={label}
                className="rounded border border-white/[0.07] bg-white/[0.02] px-1 py-2 text-center font-mono text-[8.5px] text-white/30"
              >
                {label}
              </div>
            ))}
          </div>

          <div
            className="absolute top-0 h-[62px] w-px bg-mint"
            style={{ left: `${(offset / RANGE) * 100}%` }}
          />
          <div
            className="absolute top-0 h-[62px] w-2 -translate-x-1/2 bg-mint/15"
            style={{ left: `${(offset / RANGE) * 100}%` }}
          />
          <div
            className="absolute top-0 h-[62px] bg-mint/[0.08]"
            style={{
              left: `${(firstHit / RANGE) * 100}%`,
              width: `${((lastHit - firstHit) / RANGE) * 100}%`,
            }}
          />
          <div
            className="absolute -top-1 -translate-x-1/2 rounded bg-mint px-1.5 py-0.5 font-mono text-[9px] text-ink"
            style={{ left: `${(offset / RANGE) * 100}%` }}
          >
            {offset}
          </div>
        </div>

        <div className="mt-2 flex items-end gap-[1px]">
          {sweep.map((ok, i) => (
            <div
              key={i}
              className={`h-6 flex-1 rounded-[1px] ${ok ? "bg-ember" : "bg-white/[0.06]"}`}
              title={`offset ${i * 2}`}
            />
          ))}
        </div>
        <div className="mt-1.5 flex justify-between font-mono text-[8.5px] text-white/25">
          <span>0</span>
          <span>glitch offset →</span>
          <span>{RANGE}</span>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_220px]">
        <div className="grid gap-4">
          <Slider label="glitch offset" min={0} max={RANGE} value={offset} onChange={setOffset} />
          <Slider label="glitch width" min={1} max={14} value={width} onChange={setWidth} display={`${width} units`} />
        </div>
        <div className="grid content-start gap-2">
          <Readout
            label="result"
            value={hit ? "check failed open" : "no effect"}
            accent={hit ? "text-ember" : "text-white/50"}
          />
          <button
            onClick={runTrials}
            className="rounded-lg border border-white/12 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-white/55 transition-colors hover:border-ember/40 hover:text-ember"
          >
            run 20 trials
          </button>
          {trials && (
            <Readout
              label="reliability"
              value={`${trials.ok} / ${trials.total}`}
              accent={trials.ok >= 15 ? "text-mint" : trials.ok > 0 ? "text-amber" : "text-white/40"}
            />
          )}
        </div>
      </div>
    </SimShell>
  );
}