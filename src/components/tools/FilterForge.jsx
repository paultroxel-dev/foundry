import { useMemo, useState } from "react";
import { Panel, Field, Result, Pills } from "@/components/tools/fields";
import FilterBode from "@/components/tools/FilterBode";
import { formatEng } from "@/components/tools/eng";
import { TOPOLOGIES, PRESETS, analyze, sample, suggestPair } from "@/components/tools/filterMath";

const TOPOLOGY_PILLS = TOPOLOGIES.map((t) => ({ id: t.id, label: t.label.replace(" low-pass", " LP").replace(" high-pass", " HP").replace(" band-pass", " BP") }));

export default function FilterForge() {
  const [topology, setTopology] = useState("rc-lp");
  const [params, setParams] = useState({ r: 10, c: 100, l: 10, k: 1.586 });

  const model = useMemo(() => analyze(topology, params), [topology, params]);
  const points = useMemo(() => sample(topology, params, model.fc), [topology, params, model.fc]);
  const suggestion = useMemo(() => suggestPair(topology, params, model.fc), [topology, params, model.fc]);
  const definition = TOPOLOGIES.find((t) => t.id === topology);
  const set = (key) => (value) => setParams((current) => ({ ...current, [key]: value }));

  return (
    <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start">
      <Panel className="lg:col-start-1 lg:row-start-1" kicker="the filter" title="Topology">
        <Pills options={TOPOLOGY_PILLS} value={topology} onChange={setTopology} />
        <p className="mt-3 text-[12px] leading-relaxed text-foreground/50">{definition.blurb}</p>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <Field label="R" value={params.r} onChange={set("r")} unit="kΩ" step={0.1} min={0.001} />
          {definition.parts.includes("c") ? <Field label="C" value={params.c} onChange={set("c")} unit="nF" step={0.1} min={0.001} /> : null}
          {definition.parts.includes("l") ? <Field label="L" value={params.l} onChange={set("l")} unit="mH" step={0.01} min={0.001} /> : null}
          {definition.parts.includes("k") ? <Field label="gain K" value={params.k} onChange={set("k")} unit="×" step={0.01} min={1} max={3} /> : null}
        </div>

        <div className="mt-4 border-t border-white/[0.07] pt-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">presets</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {PRESETS.map((preset) => (
              <button
                key={preset.id}
                onClick={() => {
                  setTopology(preset.topology);
                  setParams(preset.params);
                }}
                className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.08em] text-white/40 transition-colors hover:border-mint/35 hover:text-mint"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </Panel>

      <Panel className="lg:col-start-2 lg:row-span-2 lg:row-start-1" kicker="response" title="Magnitude and phase">
        <FilterBode points={points} fc={model.fc} />

        {suggestion ? (
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-white/[0.07] bg-ink/40 px-3 py-2.5">
            <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">nearest standard pair</span>
            <span className="font-mono text-[11px] text-foreground/75">
              {suggestion.label === "R / L"
                ? `${formatEng(suggestion.parts.r * 1e3, "Ω")} · ${formatEng(suggestion.parts.l * 1e-3, "H")}`
                : `${formatEng(suggestion.parts.r * 1e3, "Ω")} · ${formatEng(suggestion.parts.c * 1e-9, "F")}`}
              {" → "}
              {formatEng(suggestion.fc, "Hz")}
            </span>
            <button
              onClick={() => setParams((current) => ({ ...current, ...suggestion.parts }))}
              className="ml-auto rounded-full border border-mint/35 bg-mint/[0.08] px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-mint hover:bg-mint/15"
            >
              use it
            </button>
          </div>
        ) : null}
      </Panel>

      <Panel className="lg:col-start-1 lg:row-start-2" kicker="what comes out" title="Readings">
        <div className="grid grid-cols-2 gap-2">
          <Result label="corner" value={formatEng(model.fc, "Hz")} />
          <Result label="Q" value={model.q === null ? "—" : Number.isFinite(model.q) ? model.q.toFixed(2) : "∞"} note={model.q === null ? "first order" : "resonance"} />
          <Result label="phase at fc" value={`${model.phaseAtFc.toFixed(0)}°`} />
          <Result label="slope" value={`${model.slope.toFixed(0)} dB/dec`} note={topology === "sk-lp" ? "second order" : "first order"} />
          <Result label="at 10× fc" value={`${model.atTenX.toFixed(0)} dB`} note="one decade out" />
          <Result label="at 100× fc" value={`${model.atHundredX.toFixed(0)} dB`} note="two decades out" />
        </div>
        {model.unstable ? (
          <p className="mt-3 rounded-lg border border-ember/35 bg-ember/[0.07] px-2.5 py-2 font-mono text-[10px] leading-relaxed text-ember/85">
            K ≥ 3 drives the Sallen-Key denominator through zero. It oscillates instead of filtering.
          </p>
        ) : null}
      </Panel>
    </div>
  );
}