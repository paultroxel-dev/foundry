import { useMemo, useState } from "react";
import SimShell, { Readout } from "./SimShell";

const TIMEBASES = [50, 100, 250, 500];
const GAINS = [0.5, 1, 2];
const RATES = [1, 2, 4, 20, 200];

const FREQ = 1000;
const AMP = 1;
const OFFSET = 1.5;
const POINTS = 360;

function noiseAt(i) {
  return (Math.sin(i * 12.9898) * 43758.5453) % 1;
}

export default function ScopeLab() {
  const [timebase, setTimebase] = useState(250);
  const [gain, setGain] = useState(1);
  const [rate, setRate] = useState(20);
  const [coupling, setCoupling] = useState("dc");
  const [trigger, setTrigger] = useState(0);
  const [showNoise, setShowNoise] = useState(true);

  const range = gain * 4;
  const windowSec = (timebase * 10) / 1e6;
  const samplePeriod = 1 / (rate * 1000);

  const { points, clipped, measuredFreq, aliased } = useMemo(() => {
    const raw = [];
    let clippedAny = false;
    for (let i = 0; i < POINTS; i++) {
      const t = (i / (POINTS - 1)) * windowSec;
      const snapped = Math.floor(t / samplePeriod) * samplePeriod;
      const phase = (snapped * FREQ) % 1;
      let v = OFFSET + (phase < 0.5 ? AMP : -AMP);
      if (showNoise) v += noiseAt(i) * 0.06;
      if (coupling === "ac") v -= OFFSET;
      if (Math.abs(v) > range) clippedAny = true;
      raw.push(v);
    }
    const mean = raw.reduce((a, b) => a + b, 0) / raw.length;
    let crossings = 0;
    for (let i = 1; i < raw.length; i++) {
      if ((raw[i - 1] - mean) * (raw[i] - mean) < 0) crossings += 1;
    }
    const freq = windowSec > 0 ? crossings / 2 / windowSec : 0;
    const pts = raw
      .map((v, i) => {
        const x = (i / (POINTS - 1)) * 600;
        const clamped = Math.max(-range, Math.min(range, v));
        const y = 100 - (clamped / range) * 100;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
    return {
      points: pts,
      clipped: clippedAny,
      measuredFreq: freq,
      aliased: rate * 1000 < FREQ * 2.2,
    };
  }, [windowSec, samplePeriod, rate, coupling, range, showNoise]);

  const warnings = [];
  if (aliased)
    warnings.push(
      "Sample rate is at or below twice the signal frequency. The shape on screen is an alias, not the signal."
    );
  if (clipped)
    warnings.push(
      "Signal exceeds the vertical window and is clipping. The flat tops are the display, not the circuit."
    );
  if (trigger > OFFSET + AMP || trigger < OFFSET - AMP)
    warnings.push("Trigger level sits outside the signal, so the sweep never fires and the trace drifts.");
  if (coupling === "ac")
    warnings.push(
      "AC coupling has removed the 1.5 V offset, so the duty cycle reading is now meaningless."
    );

  return (
    <SimShell
      subtitle="simulator · scope playground"
      title="Four controls, four ways to lie"
      onReset={() => {
        setTimebase(250);
        setGain(1);
        setRate(20);
        setCoupling("dc");
        setTrigger(0);
        setShowNoise(true);
      }}
      footer={
        <span>
          The source is a 1 kHz square wave, 2 V peak to peak, riding on 1.5 V. Every control can
          make it look like something else.
        </span>
      }
    >
      <div className="rounded-xl border border-white/[0.07] bg-[#07080c] p-3">
        <svg viewBox="0 0 600 200" className="w-full" preserveAspectRatio="none" role="img" aria-label="Oscilloscope trace">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
            <line
              key={`v${i}`}
              x1={i * 60}
              x2={i * 60}
              y1="0"
              y2="200"
              stroke="rgba(255,255,255,0.045)"
              strokeWidth="1"
            />
          ))}
          {[0, 1, 2, 3, 4].map((i) => (
            <line
              key={`h${i}`}
              x1="0"
              x2="600"
              y1={i * 50}
              y2={i * 50}
              stroke="rgba(255,255,255,0.045)"
              strokeWidth="1"
            />
          ))}
          <line x1="0" x2="600" y1="100" y2="100" stroke="rgba(94,234,212,0.12)" strokeWidth="1" />
          <polyline points={points} fill="none" stroke="#5eead4" strokeWidth="1.6" />
          <line
            x1="0"
            x2="600"
            y1={100 - (trigger / range) * 100}
            y2={100 - (trigger / range) * 100}
            stroke="#fbbf24"
            strokeDasharray="4 4"
            strokeWidth="1"
            opacity="0.6"
          />
        </svg>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
          <span>{timebase} us / div</span>
          <span>
            {gain} V / div · {coupling === "ac" ? "AC" : "DC"} coupled
          </span>
          <span>{rate} kSa/s</span>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_250px]">
        <div className="grid gap-3">
          <Control label="timebase">
            {TIMEBASES.map((t) => (
              <Chip key={t} active={timebase === t} onClick={() => setTimebase(t)}>
                {t}us
              </Chip>
            ))}
          </Control>
          <Control label="vertical gain">
            {GAINS.map((g) => (
              <Chip key={g} active={gain === g} onClick={() => setGain(g)}>
                {g}V
              </Chip>
            ))}
          </Control>
          <Control label="sample rate">
            {RATES.map((r) => (
              <Chip key={r} active={rate === r} onClick={() => setRate(r)}>
                {r}k
              </Chip>
            ))}
          </Control>
          <Control label="coupling">
            <Chip active={coupling === "dc"} onClick={() => setCoupling("dc")}>
              DC
            </Chip>
            <Chip active={coupling === "ac"} onClick={() => setCoupling("ac")}>
              AC
            </Chip>
            <Chip active={showNoise} onClick={() => setShowNoise((v) => !v)}>
              noise {showNoise ? "on" : "off"}
            </Chip>
          </Control>
          <div>
            <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">
              <span>trigger level</span>
              <span className="text-amber">{trigger.toFixed(2)} V</span>
            </div>
            <input
              type="range"
              min={-2}
              max={3}
              step={0.1}
              value={trigger}
              onChange={(e) => setTrigger(Number(e.target.value))}
              aria-label="Trigger level"
              className="mt-2 w-full accent-mint"
            />
          </div>
        </div>

        <div className="grid content-start gap-2">
          <div className="grid grid-cols-2 gap-2">
            <Readout
              label="freq on screen"
              value={`${(measuredFreq / 1000).toFixed(2)} kHz`}
              accent={aliased ? "text-ember" : "text-mint"}
            />
            <Readout label="window" value={`${(windowSec * 1e6).toFixed(0)} us`} />
          </div>
          <div className="rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">
              what is wrong
            </p>
            <div className="mt-1.5 grid gap-1.5">
              {warnings.length === 0 ? (
                <p className="font-mono text-[10px] text-mint/70">
                  nothing · stable, unclipped, correctly sampled
                </p>
              ) : (
                warnings.map((w) => (
                  <p key={w} className="text-[10.5px] leading-relaxed text-amber/80">
                    {w}
                  </p>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </SimShell>
  );
}

function Control({ label, children }) {
  return (
    <div>
      <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">{label}</p>
      <div className="mt-1.5 flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function Chip({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] transition-colors ${
        active ? "bg-mint/15 text-mint" : "text-white/40 hover:bg-white/[0.06] hover:text-white/70"
      }`}
    >
      {children}
    </button>
  );
}