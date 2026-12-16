import { useMemo, useState } from "react";
import { Panel, Field, Result, Pills } from "@/components/tools/fields";
import ToleranceHistogram from "@/components/tools/ToleranceHistogram";
import { formatEng } from "@/components/tools/eng";
import { CIRCUITS, initialValues, simulate } from "@/components/tools/toleranceMath";

const CIRCUIT_PILLS = CIRCUITS.map((circuit) => ({ id: circuit.id, label: circuit.label }));
const DISTRIBUTIONS = [
  { id: "uniform", label: "uniform" },
  { id: "normal", label: "normal" },
];

export default function ToleranceForge() {
  const [circuitId, setCircuitId] = useState(CIRCUITS[0].id);
  const circuit = CIRCUITS.find((item) => item.id === circuitId) || CIRCUITS[0];
  const [values, setValues] = useState(() => initialValues(CIRCUITS[0]));
  const [tolerance, setTolerance] = useState(1);
  const [specPct, setSpecPct] = useState(2);
  const [distribution, setDistribution] = useState("uniform");

  const model = useMemo(
    () => simulate(circuit, values, { tolerance, distribution, samples: 3000, specPct }),
    [circuit, values, tolerance, distribution, specPct]
  );

  const changeCircuit = (id) => {
    const next = CIRCUITS.find((item) => item.id === id) || CIRCUITS[0];
    setCircuitId(next.id);
    setValues(initialValues(next));
  };
  const set = (key) => (value) => setValues((current) => ({ ...current, [key]: value }));
  const yieldTone = model.yieldPct >= 99.7 ? "text-mint" : model.yieldPct >= 95 ? "text-amber" : "text-ember";

  return (
    <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
      <div className="grid gap-4">
        <Panel kicker="the build" title="Circuit and parts">
          <Pills options={CIRCUIT_PILLS} value={circuitId} onChange={changeCircuit} />

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {circuit.fixed.map((item) => (
              <Field key={item.key} label={item.label} value={values[item.key]} onChange={set(item.key)} unit={item.unit} step={0.1} />
            ))}
            {circuit.parts.map((item) => (
              <Field key={item.key} label={`${item.label} nominal`} value={values[item.key]} onChange={set(item.key)} unit={item.unit} step={0.1} min={0.001} />
            ))}
          </div>

          <div className="mt-4 border-t border-white/[0.07] pt-3">
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">part tolerance</span>
              <span className="font-mono text-[11px] text-mint">±{tolerance.toFixed(1)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="10"
              step="0.1"
              value={tolerance}
              onChange={(event) => setTolerance(Number(event.target.value))}
              className="mt-2 w-full accent-mint"
            />
            <p className="mt-1 font-mono text-[9px] leading-relaxed text-white/25">
              every part drawn independently, ±{tolerance.toFixed(1)}% at the limit
            </p>
          </div>

          <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">distribution</p>
              <Pills options={DISTRIBUTIONS} value={distribution} onChange={setDistribution} className="mt-1.5" />
            </div>
            <Field label="spec ±" value={specPct} onChange={setSpecPct} unit="%" step={0.5} min={0.1} />
          </div>
        </Panel>
      </div>

      <Panel kicker="the spread" title={`${circuit.outputLabel} across 3,000 builds`}>
        <ToleranceHistogram bins={model.bins} lsl={model.lsl} usl={model.usl} nominal={model.nominal} unit={circuit.unit} />

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Result label="nominal" value={formatEng(model.nominal, circuit.unit)} />
          <Result label="mean" value={formatEng(model.stats.mean, circuit.unit)} />
          <Result label="1 σ" value={formatEng(model.stats.sd, circuit.unit)} />
          <Result label="worst low" value={formatEng(model.worst.min, circuit.unit)} note="all at −tol" />
          <Result label="worst high" value={formatEng(model.worst.max, circuit.unit)} note="all at +tol" />
          <div className="rounded-lg border border-white/[0.07] px-2.5 py-2">
            <p className={`font-heading text-[15px] leading-none tracking-tight ${yieldTone}`}>{model.yieldPct.toFixed(1)}%</p>
            <p className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.1em] text-white/30">inside ±{specPct}%</p>
            <p className="mt-1 font-mono text-[9px] leading-snug text-mint/60">{model.samples} builds</p>
          </div>
        </div>

        <p className="mt-3 text-[12px] leading-relaxed text-foreground/45">
          The histogram is what actually leaves the line. Worst case is the corner where every part sits at its limit in the
          same direction, which is what a datasheet guarantees and what a Monte Carlo rarely reaches.
        </p>
      </Panel>
    </div>
  );
}