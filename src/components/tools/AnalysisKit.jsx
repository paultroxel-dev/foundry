import { useState } from "react";
import { eng, num } from "@/components/tools/format";
import { Field, Panel, Result } from "@/components/tools/fields";

export default function AnalysisKit() {
  const [divider, setDivider] = useState({ vin: 5, r1: 10000, r2: 4700, load: 100000 });
  const [pair, setPair] = useState({ r1: 1000, r2: 2200, r3: 4700 });
  const [rc, setRc] = useState({ r: 1000, c: 100, l: 10 });
  const [rlc, setRlc] = useState({ r: 100, l: 10, c: 100, f: 5000 });

  const setD = (key) => (value) => setDivider((s) => ({ ...s, [key]: value }));
  const setP = (key) => (value) => setPair((s) => ({ ...s, [key]: value }));
  const setRcField = (key) => (value) => setRc((s) => ({ ...s, [key]: value }));
  const setRlcField = (key) => (value) => setRlc((s) => ({ ...s, [key]: value }));

  // --- divider, with the load the next stage actually presents
  const parallel = (divider.r2 * divider.load) / (divider.r2 + divider.load || 1);
  const unloaded = (divider.vin * divider.r2) / (divider.r1 + divider.r2 || 1);
  const loaded = (divider.vin * parallel) / (divider.r1 + parallel || 1);
  const dividerCurrent = divider.vin / (divider.r1 + parallel || 1);
  const sag = unloaded - loaded;
  const thevenin = (divider.r1 * divider.r2) / (divider.r1 + divider.r2 || 1);

  // --- two and three resistors
  const series = pair.r1 + pair.r2 + pair.r3;
  const parallelAll =
    1 / (1 / (pair.r1 || 1e12) + 1 / (pair.r2 || 1e12) + 1 / (pair.r3 || 1e12));

  // --- time constants
  const tauRc = rc.r * rc.c * 1e-9;
  const tauRl = (rc.l * 1e-3) / (rc.r || 1);
  const fcRc = tauRc > 0 ? 1 / (2 * Math.PI * tauRc) : 0;
  const fcRl = tauRl > 0 ? (rc.r || 0) / (2 * Math.PI * (rc.l * 1e-3)) : 0;

  // --- impedance
  const henries = rlc.l * 1e-3;
  const farads = rlc.c * 1e-9;
  const omega = 2 * Math.PI * rlc.f;
  const xl = omega * henries;
  const xc = omega > 0 ? 1 / (omega * farads) : 0;
  const z = Math.hypot(rlc.r, xl - xc);
  const phase = (Math.atan2(xl - xc, rlc.r) * 180) / Math.PI;
  const f0 = henries > 0 && farads > 0 ? 1 / (2 * Math.PI * Math.sqrt(henries * farads)) : 0;
  const q = farads > 0 && henries > 0 ? (1 / (rlc.r || 1e9)) * Math.sqrt(henries / farads) : 0;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel kicker="divider" title="Loaded, not ideal">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <Field label="input" value={divider.vin} step={0.1} unit="V" onChange={setD("vin")} />
          <Field label="R1" value={divider.r1} step={100} unit="Ω" onChange={setD("r1")} />
          <Field label="R2" value={divider.r2} step={100} unit="Ω" onChange={setD("r2")} />
          <Field label="load" value={divider.load} step={1000} unit="Ω" onChange={setD("load")} />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Result label="open circuit" value={eng(unloaded, "V")} />
          <Result label="with the load" value={eng(loaded, "V")} note={`${num(sag * 1000, 1)} mV sag`} />
          <Result label="divider draws" value={eng(dividerCurrent, "A")} />
          <Result label="source sees" value={eng(thevenin, "Ω")} note="thevenin" />
        </div>
        <p className="mt-3 text-[12px] leading-relaxed text-white/40">
          A divider is only a voltage source if nothing draws from it. The load sits in parallel with
          R2, so it pulls the output down by {num((sag / (unloaded || 1)) * 100, 1)}% here.
        </p>
      </Panel>

      <Panel kicker="resistors" title="Series and parallel">
        <div className="grid grid-cols-3 gap-2.5">
          <Field label="R1" value={pair.r1} step={100} unit="Ω" onChange={setP("r1")} />
          <Field label="R2" value={pair.r2} step={100} unit="Ω" onChange={setP("r2")} />
          <Field label="R3" value={pair.r3} step={100} unit="Ω" onChange={setP("r3")} />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Result label="in series" value={eng(series, "Ω")} note="R1 + R2 + R3" />
          <Result label="in parallel" value={eng(parallelAll, "Ω")} note="always below the smallest" />
        </div>
        <p className="mt-3 text-[12px] leading-relaxed text-white/40">
          Parallel always lands below the smallest resistor, and two equal values give exactly half.
        </p>
      </Panel>

      <Panel kicker="time constant" title="RC and RL">
        <div className="grid grid-cols-3 gap-2.5">
          <Field label="R" value={rc.r} step={100} unit="Ω" onChange={setRcField("r")} />
          <Field label="C" value={rc.c} step={10} unit="nF" onChange={setRcField("c")} />
          <Field label="L" value={rc.l} step={1} unit="mH" onChange={setRcField("l")} />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Result label="RC τ" value={eng(tauRc, "s")} />
          <Result label="RC corner" value={eng(fcRc, "Hz")} note="−3 dB" />
          <Result label="RL τ" value={eng(tauRl, "s")} />
          <Result label="RL corner" value={eng(fcRl, "Hz")} note="−3 dB" />
        </div>
        <p className="mt-3 text-[12px] leading-relaxed text-white/40">
          Five time constants is settled, within 1%. That is the number to quote when a scope trace
          looks slow.
        </p>
      </Panel>

      <Panel kicker="impedance" title="RLC at a frequency">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <Field label="R" value={rlc.r} step={10} unit="Ω" onChange={setRlcField("r")} />
          <Field label="L" value={rlc.l} step={1} unit="mH" onChange={setRlcField("l")} />
          <Field label="C" value={rlc.c} step={10} unit="nF" onChange={setRlcField("c")} />
          <Field label="f" value={rlc.f} step={100} unit="Hz" onChange={setRlcField("f")} />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Result label="X_L" value={eng(xl, "Ω")} />
          <Result label="X_C" value={eng(xc, "Ω")} />
          <Result label="|Z|" value={eng(z, "Ω")} />
          <Result label="phase" value={`${num(phase, 1)}°`} note={phase >= 0 ? "inductive" : "capacitive"} />
          <Result label="resonant f" value={eng(f0, "Hz")} />
          <Result label="Q" value={num(q, 2)} />
        </div>
        <p className="mt-3 text-[12px] leading-relaxed text-white/40">
          At resonance X_L cancels X_C, the impedance is just R, and the phase crosses zero.
        </p>
      </Panel>
    </div>
  );
}