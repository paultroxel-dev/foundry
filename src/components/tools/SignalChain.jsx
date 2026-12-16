import { useMemo, useState } from "react";
import { Panel, Field, Result } from "@/components/tools/fields";
import BitBudget from "@/components/tools/BitBudget";
import NoiseBars from "@/components/tools/NoiseBars";
import { formatEng } from "@/components/tools/eng";
import { budget } from "@/components/tools/signalMath";

const DEFAULTS = { bits: 16, vref: 3.3, gain: 2, signalMv: 10, sourceUv: 5, enNv: 10, bandwidthKhz: 20, adcUv: 50 };

export default function SignalChain() {
  const [config, setConfig] = useState(DEFAULTS);
  const model = useMemo(() => budget(config), [config]);
  const set = (key) => (value) => setConfig((current) => ({ ...current, [key]: value }));

  return (
    <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
      <Panel kicker="the chain" title="Source, amplifier, converter">
        <div className="grid grid-cols-2 gap-2.5">
          <Field label="signal peak" value={config.signalMv} onChange={set("signalMv")} unit="mV" step={1} min={0.1} />
          <Field label="source noise" value={config.sourceUv} onChange={set("sourceUv")} unit="µVrms" step={0.5} min={0} />
          <Field label="amp gain" value={config.gain} onChange={set("gain")} unit="×" step={0.1} min={0.1} />
          <Field label="amp en" value={config.enNv} onChange={set("enNv")} unit="nV/√Hz" step={1} min={0} />
          <Field label="bandwidth" value={config.bandwidthKhz} onChange={set("bandwidthKhz")} unit="kHz" step={1} min={0.1} />
          <Field label="ADC noise" value={config.adcUv} onChange={set("adcUv")} unit="µVrms" step={5} min={0} />
          <Field label="Vref" value={config.vref} onChange={set("vref")} unit="V" step={0.1} min={0.5} />
        </div>

        <div className="mt-4 border-t border-white/[0.07] pt-3">
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">converter bits</span>
            <span className="font-mono text-[11px] text-mint">{config.bits} bit</span>
          </div>
          <input
            type="range"
            min="8"
            max="24"
            step="1"
            value={config.bits}
            onChange={(event) => setConfig((current) => ({ ...current, bits: Number(event.target.value) }))}
            className="mt-2 w-full accent-mint"
          />
          <p className="mt-1 font-mono text-[9px] text-white/25">LSB {formatEng(model.lsb, "V")}</p>
        </div>

        {model.clipping ? (
          <p className="mt-3 rounded-lg border border-ember/35 bg-ember/[0.07] px-2.5 py-2 font-mono text-[10px] leading-relaxed text-ember/85">
            Gain is above {model.fullScaleGain.toFixed(2)}×, so the top of the signal clips the converter. Back it off.
          </p>
        ) : null}
      </Panel>

      <div className="grid gap-4">
        <Panel kicker="resolved" title="Bits that survive the noise">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Result label="ENOB" value={`${model.enob.toFixed(2)} bit`} note={`of ${config.bits}`} />
            <Result label="actual SNR" value={`${model.snr.toFixed(1)} dB`} />
            <Result label="ideal SNR" value={`${model.idealSnr.toFixed(1)} dB`} />
            <Result label="noise" value={`${model.noiseLsb.toFixed(1)} LSB`} />
          </div>

          <div className="mt-4">
            <BitBudget bits={config.bits} enob={model.enob} />
          </div>

          <div className="mt-4 grid gap-2 rounded-xl border border-white/[0.07] bg-ink/40 px-3 py-2.5 sm:grid-cols-2">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">gain that fills the ADC</p>
              <p className="mt-1 font-heading text-[15px] tracking-tight text-foreground">{model.fullScaleGain.toFixed(2)}×</p>
            </div>
            <p className="text-[11.5px] leading-relaxed text-foreground/45">
              A quiet signal wastes the top of the range. Raise the gain until the peak reaches Vref/2, then let the noise
              decide the rest.
            </p>
          </div>
        </Panel>

        <Panel kicker="noise budget" title="Who is adding what">
          <NoiseBars noise={model.noise} total={Math.hypot(model.noise.source, model.noise.amplifier, model.noise.adc)} />
          <p className="mt-3 text-[12px] leading-relaxed text-foreground/45">
            All three are referred to the input so they can be compared. The largest term owns the answer: halving it only
            buys a fraction of a bit once the others are within a few times of it.
          </p>
        </Panel>
      </div>
    </div>
  );
}