import { useMemo, useState } from "react";
import { Panel, Field, Result, Pills } from "@/components/tools/fields";
import StackupSection from "@/components/tools/StackupSection";
import { impedance, solveWidth } from "@/components/tools/impedanceMath";

const MODES = [
  { id: "microstrip", label: "microstrip" },
  { id: "stripline", label: "stripline" },
  { id: "differential", label: "diff pair" },
];

export default function ImpedanceForge() {
  const [mode, setMode] = useState("microstrip");
  const [params, setParams] = useState({ w: 0.36, h: 0.2, t: 0.035, er: 4.2, s: 0.2, b: 1.6 });
  const [target, setTarget] = useState(50);
  const [tuned, setTuned] = useState(null);

  const model = useMemo(() => impedance(mode, params), [mode, params]);
  const set = (key) => (value) => {
    setParams((current) => ({ ...current, [key]: value }));
    setTuned(null);
  };

  const tune = () => {
    const width = solveWidth(mode, params, target);
    setParams((current) => ({ ...current, w: width }));
    setTuned(width);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start">
      <Panel className="lg:col-start-1 lg:row-start-1" kicker="the trace" title="Geometry">
        <Pills options={MODES} value={mode} onChange={setMode} />
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <Field label="width w" value={params.w} onChange={set("w")} unit="mm" step={0.01} min={0.01} />
          {mode === "stripline" ? (
            <Field label="plane gap b" value={params.b} onChange={set("b")} unit="mm" step={0.1} min={0.1} />
          ) : (
            <Field label="height h" value={params.h} onChange={set("h")} unit="mm" step={0.01} min={0.02} />
          )}
          <Field label="copper t" value={params.t} onChange={set("t")} unit="mm" step={0.005} min={0.005} />
          <Field label="εr" value={params.er} onChange={set("er")} unit="" step={0.05} min={1} max={15} />
          {mode === "differential" ? (
            <Field label="gap s" value={params.s} onChange={set("s")} unit="mm" step={0.01} min={0.01} />
          ) : null}
        </div>

        <div className="mt-4 flex flex-wrap items-end gap-2 border-t border-white/[0.07] pt-3">
          <div className="w-24">
            <Field label="target Z0" value={target} onChange={setTarget} unit="Ω" step={1} min={10} max={200} />
          </div>
          <button
            onClick={tune}
            className="rounded-full border border-mint/40 bg-mint/[0.08] px-3.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-mint transition-colors hover:bg-mint/15"
          >
            solve width
          </button>
        </div>
        {tuned ? (
          <p className="mt-2 font-mono text-[9.5px] leading-relaxed text-mint/70">
            width set to {tuned.toFixed(4)} mm for {target} Ω
          </p>
        ) : null}
      </Panel>

      <Panel className="lg:col-start-2 lg:row-span-2 lg:row-start-1" kicker="cross-section" title="The stackup you just described">
        <StackupSection mode={mode} w={params.w} h={params.h} t={params.t} er={params.er} s={params.s} b={params.b} />
        <p className="mt-3 text-[12px] leading-relaxed text-foreground/45">
          Equations are the Hammerstad microstrip fit and the closed-form stripline model, accurate enough to choose a width and
          sanity-check a stackup. The board house's field solver still owns the final number.
        </p>
      </Panel>

      <Panel className="lg:col-start-1 lg:row-start-2" kicker="electrically" title="What it costs">
        <div className="grid grid-cols-2 gap-2">
          <Result label={mode === "differential" ? "single-ended" : "impedance"} value={`${model.z0.toFixed(1)} Ω`} />
          <Result label={mode === "differential" ? "differential" : "εeff"} value={mode === "differential" ? `${(model.zdiff || 0).toFixed(1)} Ω` : model.eeff.toFixed(2)} />
          <Result label="delay" value={`${model.delay.toFixed(1)} ps/mm`} />
          <Result label="capacitance" value={`${model.cap.toFixed(2)} pF/mm`} />
          <Result label="inductance" value={`${(model.ind / 1000).toFixed(3)} nH/mm`} />
          <Result label={mode === "stripline" ? "w / b" : "w / h"} value={model.ratio.toFixed(2)} />
        </div>
        {model.warnings.length > 0 ? (
          <ul className="mt-3 grid gap-1">
            {model.warnings.map((warning) => (
              <li key={warning} className="rounded-lg border border-amber/30 bg-amber/[0.06] px-2.5 py-1.5 font-mono text-[9.5px] leading-relaxed text-amber/85">
                {warning}
              </li>
            ))}
          </ul>
        ) : null}
      </Panel>
    </div>
  );
}