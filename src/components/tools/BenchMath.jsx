import { useState } from "react";
import { eng, num } from "@/components/tools/format";
import { Field, Panel, Pills, Result } from "@/components/tools/fields";

export default function BenchMath() {
  const [reg, setReg] = useState({ vin: 12, vout: 5, i: 0.3, theta: 50, ambient: 25 });
  const [trace, setTrace] = useState({ i: 2, oz: 1, rise: 10, internal: false });
  const [battery, setBattery] = useState({ capacity: 2000, draw: 25 });

  const setRegField = (key) => (value) => setReg((s) => ({ ...s, [key]: value }));
  const setTraceField = (key) => (value) => setTrace((s) => ({ ...s, [key]: value }));
  const setBatteryField = (key) => (value) => setBattery((s) => ({ ...s, [key]: value }));

  // --- linear regulator heat
  const drop = Math.max(0, reg.vin - reg.vout);
  const watts = drop * reg.i;
  const junction = reg.ambient + watts * reg.theta;
  const hot = junction > 125;

  // --- IPC-2221 trace width, external or internal layer
  const k = trace.internal ? 0.024 : 0.048;
  const areaMils = Math.pow(trace.i / (k * Math.pow(trace.rise || 1, 0.44)), 1 / 0.725);
  const thicknessMils = trace.oz * 1.378;
  const widthMils = areaMils / thicknessMils;
  const widthMm = widthMils * 0.0254;

  // --- battery
  const hours = battery.draw > 0 ? battery.capacity / battery.draw : 0;

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Panel kicker="thermal" title="How hot the regulator gets">
        <div className="grid grid-cols-2 gap-2.5">
          <Field label="V in" value={reg.vin} step={0.5} unit="V" onChange={setRegField("vin")} />
          <Field label="V out" value={reg.vout} step={0.5} unit="V" onChange={setRegField("vout")} />
          <Field label="current" value={reg.i} step={0.05} unit="A" onChange={setRegField("i")} />
          <Field label="Rθ JA" value={reg.theta} step={5} unit="°C/W" onChange={setRegField("theta")} />
          <Field label="ambient" value={reg.ambient} step={1} unit="°C" onChange={setRegField("ambient")} />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Result label="dissipation" value={eng(watts, "W")} note={`${num(drop, 2)} V across it`} />
          <Result label="junction" value={`${num(junction, 1)} °C`} note={hot ? "over 125 °C" : "under the limit"} />
        </div>
        <p className={`mt-3 rounded-lg border px-3 py-2 text-[12px] leading-relaxed ${hot ? "border-ember/30 bg-ember/[0.07] text-ember/90" : "border-white/[0.07] text-white/40"}`}>
          {hot
            ? "This part will shut down or die. Drop the input voltage, spread the heat, or switch to a buck converter."
            : "A linear regulator burns the difference as heat. The junction is the number that matters, not the case."}
        </p>
      </Panel>

      <Panel kicker="pcb" title="Trace width">
        <div className="grid grid-cols-2 gap-2.5">
          <Field label="current" value={trace.i} step={0.5} unit="A" onChange={setTraceField("i")} />
          <Field label="copper" value={trace.oz} step={0.5} unit="oz" onChange={setTraceField("oz")} />
          <Field label="temp rise" value={trace.rise} step={1} unit="°C" onChange={setTraceField("rise")} />
        </div>
        <div className="mt-2">
          <Pills
            options={[
              { id: "external", label: "external" },
              { id: "internal", label: "internal" },
            ]}
            value={trace.internal ? "internal" : "external"}
            onChange={(id) => setTrace((s) => ({ ...s, internal: id === "internal" }))}
          />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Result label="width" value={`${num(widthMils, 0)} mil`} />
          <Result label="width" value={`${num(widthMm, 2)} mm`} note="IPC-2221" />
        </div>
        <p className="mt-3 text-[12px] leading-relaxed text-white/40">
          Internal layers run cooler for the same copper, so they need roughly double the width. This
          is the steady-state number, not a surge rating.
        </p>
      </Panel>

      <Panel kicker="battery" title="How long it lasts">
        <div className="grid grid-cols-2 gap-2.5">
          <Field label="capacity" value={battery.capacity} step={100} unit="mAh" onChange={setBatteryField("capacity")} />
          <Field label="average draw" value={battery.draw} step={1} unit="mA" onChange={setBatteryField("draw")} />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Result label="runtime" value={`${num(hours, 1)} h`} />
          <Result label="that is" value={`${num(hours / 24, 1)} days`} />
        </div>
        <p className="mt-3 text-[12px] leading-relaxed text-white/40">
          Cell capacity is quoted at a slow discharge. Pull ten times the rated current and the same
          cell gives noticeably less than a tenth of the time.
        </p>
      </Panel>
    </div>
  );
}