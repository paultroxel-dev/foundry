import { useMemo, useState } from "react";
import SimShell, { Readout, Slider } from "./SimShell";
import AcPlot from "./AcPlot";
import AnalogPlot from "./AnalogPlot";
import {
  TOPOLOGIES,
  acSweep,
  characteristic,
  measureSquare,
  measureStep,
  simulate,
  transfer,
} from "@/lib/analog-sim";

function fmtR(r) {
  if (r >= 1e6) return (r / 1e6).toFixed(1) + " MΩ";
  if (r >= 1e3) return (r / 1e3).toFixed(1) + " kΩ";
  return r.toFixed(0) + " Ω";
}

function fmtC(c) {
  if (c >= 1e-6) return (c / 1e-6).toFixed(2) + " µF";
  if (c >= 1e-9) return (c / 1e-9).toFixed(1) + " nF";
  return (c / 1e-12).toFixed(0) + " pF";
}

function fmtL(l) {
  if (l >= 1e-3) return (l / 1e-3).toFixed(1) + " mH";
  return (l / 1e-6).toFixed(0) + " µH";
}

function fmtF(f) {
  if (f >= 1e6) return (f / 1e6).toFixed(2) + " MHz";
  if (f >= 1e3) return (f / 1e3).toFixed(2) + " kHz";
  return f.toFixed(1) + " Hz";
}

function fmtT(seconds) {
  if (seconds == null) return "—";
  if (seconds >= 1) return seconds.toFixed(2) + " s";
  if (seconds >= 1e-3) return (seconds * 1e3).toFixed(2) + " ms";
  if (seconds >= 1e-6) return (seconds * 1e6).toFixed(1) + " µs";
  return (seconds * 1e9).toFixed(0) + " ns";
}

const MODES = [
  { id: "ac", label: "AC sweep" },
  { id: "transient", label: "transient" },
];

const RATIOS = [
  { value: 0.1, label: "0.1× corner" },
  { value: 1, label: "at the corner" },
  { value: 10, label: "10× corner" },
];

/**
 * One bench, both domains: a swept frequency response and the time-domain
 * response to a step or a square wave, integrated rather than drawn.
 */
export default function FilterLab({ config = {} }) {
  const [topology, setTopology] = useState("lp");
  const [mode, setMode] = useState("ac");
  const [source, setSource] = useState("step");
  const [ratio, setRatio] = useState(1);
  const [rExp, setRExp] = useState(() => {
    const r = config.r || 10000;
    return Math.round(((Math.log10(r) - 2) / 4) * 100);
  });
  const [cExp, setCExp] = useState(() => {
    const c = config.c || 1e-7;
    return Math.round(((Math.log10(c) + 11) / 7) * 100);
  });
  const [lExp, setLExp] = useState(75);

  const R = Math.pow(10, 2 + (rExp / 100) * 4);
  const C = Math.pow(10, -11 + (cExp / 100) * 7);
  const L = Math.pow(10, -5 + (lExp / 100) * 4);

  const ch = characteristic({ topology, R, C, L });
  const cornerFreq = topology === "rlc" ? ch.f0 : ch.fc;
  const driveFreq = cornerFreq * ratio;

  const sweep = useMemo(() => acSweep({ topology, R, C, L }), [topology, R, C, L]);
  const peak = useMemo(() => sweep.reduce((best, p) => (p.db > best.db ? p : best), sweep[0]), [sweep]);
  const atCorner = transfer({ topology, R, C, L, f: cornerFreq });
  const atDrive = transfer({ topology, R, C, L, f: driveFreq });

  const trace = useMemo(
    () => simulate({ topology, R, C, L, source, driveFreq, samples: 420 }),
    [topology, R, C, L, source, driveFreq]
  );
  const step = useMemo(() => measureStep(trace), [trace]);
  const square = useMemo(() => measureSquare(trace), [trace]);

  const isRlc = topology === "rlc";

  const observation = (() => {
    if (mode === "ac") {
      if (isRlc) {
        return `Series RLC: below resonance the capacitor dominates, above it the inductor does, and at f0 the two cancel so the output is set by R alone — which is why the peak is ${peak.db.toFixed(1)} dB, equal to Q.`;
      }
      return topology === "lp"
        ? "One pole: 20 dB per decade down, and -45° of phase exactly at the corner. Every doubling of R or C halves the corner."
        : "A high-pass is the same pole seen from the other side: -45° of phase at the corner, and the output falls 20 dB per decade as frequency drops. It still passes the fast edge of a step.";
    }
    if (source === "square") {
      return `Driving ${ratio === 0.1 ? "ten times slower than" : ratio === 1 ? "at" : "ten times faster than"} the corner: the transfer function here is ${atDrive.db.toFixed(1)} dB at ${atDrive.phase.toFixed(0)}°, so the square comes out ${Math.abs(atDrive.db) > 12 ? "rounded into a triangle" : "with rounded corners"} and delayed by ${fmtT(square.lag)}. A square wave is a step response, repeated.`;
    }
    if (isRlc) {
      return `Step into an RLC with Q = ${ch.q.toFixed(2)}: ${
        ch.q > 0.5 ? "it rings, and the ring decays with a time constant of 2L/R" : "it does not ring at all"
      }. Overshoot is set by the damping, not by the drive amplitude.`;
    }
    return topology === "lp"
      ? "A step charges the capacitor: 63 per cent at one time constant, 95 per cent at three, and settled to within two per cent at four. The 10-90 rise time is 2.2·tau, which is where that number comes from."
      : "A high-pass passes the edge and then decays to zero: the step is differentiated, and the area under the spike is the step height. The decay constant is the same tau.";
  })();

  return (
    <SimShell
      subtitle="simulator · linear circuits, both domains"
      title="Transient and AC bench"
      onReset={() => {
        setTopology("lp");
        setMode("ac");
        setSource("step");
        setRatio(1);
        setRExp(50);
        setCExp(57);
        setLExp(75);
      }}
      footer={<span>{observation}</span>}
    >
      <div className="grid gap-5 lg:grid-cols-[1fr_240px]">
        <div className="grid content-start gap-3">
          <div className="flex flex-wrap gap-1.5">
            {TOPOLOGIES.map((t) => (
              <Chip key={t.id} active={topology === t.id} onClick={() => setTopology(t.id)}>
                {t.label}
              </Chip>
            ))}
            <span className="mx-1 w-px bg-white/10" />
            {MODES.map((m) => (
              <Chip key={m.id} active={mode === m.id} onClick={() => setMode(m.id)}>
                {m.label}
              </Chip>
            ))}
          </div>

          {mode === "ac" ? (
            <AcPlot
              points={sweep}
              corner={{ f: cornerFreq, db: atCorner.db }}
              peak={isRlc ? peak : null}
            />
          ) : (
            <AnalogPlot trace={trace} showMarkers={source === "step" && topology === "lp"} />
          )}

          {mode === "transient" && (
            <div className="flex flex-wrap items-center gap-1.5">
              <Chip active={source === "step"} onClick={() => setSource("step")}>
                step
              </Chip>
              <Chip active={source === "square"} onClick={() => setSource("square")}>
                square
              </Chip>
              {source === "square" && (
                <>
                  <span className="mx-1 w-px bg-white/10" />
                  {RATIOS.map((r) => (
                    <Chip key={r.value} active={ratio === r.value} onClick={() => setRatio(r.value)}>
                      {r.label}
                    </Chip>
                  ))}
                  <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">
                    {fmtF(driveFreq)}
                  </span>
                </>
              )}
            </div>
          )}

          <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
            {TOPOLOGIES.find((t) => t.id === topology)?.note} · R {fmtR(R)} · C {fmtC(C)}
            {isRlc ? ` · L ${fmtL(L)}` : ""}
          </p>
        </div>

        <div className="grid content-start gap-3">
          <Slider label="R" min={0} max={100} value={rExp} onChange={setRExp} display={fmtR(R)} />
          <Slider label="C" min={0} max={100} value={cExp} onChange={setCExp} display={fmtC(C)} />
          {isRlc && (
            <Slider label="L" min={0} max={100} value={lExp} onChange={setLExp} display={fmtL(L)} />
          )}

          {mode === "ac" ? (
            <>
              <Readout label={isRlc ? "resonance" : "cutoff"} value={fmtF(cornerFreq)} accent="text-mint" />
              <Readout label="tau" value={fmtT(ch.tau)} />
              {isRlc ? (
                <>
                  <Readout
                    label="Q"
                    value={ch.q.toFixed(2)}
                    accent={ch.q > 0.5 ? "text-amber" : "text-white/60"}
                  />
                  <Readout label="damping ζ" value={ch.zeta.toFixed(3)} />
                  <Readout label="peak" value={`+${Math.max(0, peak.db).toFixed(1)} dB`} />
                </>
              ) : (
                <>
                  <Readout label="rise 10-90%" value={fmtT(2.2 * ch.tau)} />
                  <Readout label="settle 2%" value={fmtT(4 * ch.tau)} />
                </>
              )}
            </>
          ) : source === "step" ? (
            topology === "hp" ? (
              <>
                <Readout label="peak" value={step.peak.toFixed(3) + " V"} accent="text-mint" />
                <Readout label="decay tau" value={fmtT(ch.tau)} />
                <Readout label="final value" value={step.finalValue.toFixed(3) + " V"} />
                <Readout label="area" value={fmtT(ch.tau) + " × V"} />
              </>
            ) : (
              <>
                <Readout label="final value" value={step.finalValue.toFixed(3) + " V"} accent="text-mint" />
                <Readout label="rise 10-90%" value={fmtT(step.riseTime)} />
                <Readout
                  label="overshoot"
                  value={step.overshoot.toFixed(1) + " %"}
                  accent={step.overshoot > 5 ? "text-amber" : "text-white/60"}
                />
                <Readout label="settle 2%" value={fmtT(step.settleTime)} />
                {isRlc && <Readout label="Q · zeta" value={`${ch.q.toFixed(2)} · ${ch.zeta.toFixed(3)}`} />}
              </>
            )
          ) : (
            <>
              <Readout label="out amplitude" value={square.amplitude.toFixed(3) + " V"} accent="text-mint" />
              <Readout label="gain at drive" value={atDrive.db.toFixed(1) + " dB"} />
              <Readout label="phase at drive" value={atDrive.phase.toFixed(0) + "°"} />
              <Readout label="lag" value={fmtT(square.lag)} />
            </>
          )}
        </div>
      </div>
    </SimShell>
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