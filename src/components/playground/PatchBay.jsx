import { useState } from "react";
import { ArrowDown, ArrowUp, PlugZap, Plus, RotateCcw, X } from "lucide-react";
import PageHead from "@/components/playground/PageHead";
import { Panel, Field, Pills } from "@/components/tools/fields";
import { Meter } from "@/components/playground/kit";
import { STAGE_TYPES, analyze, enobOf, makeStage, trace } from "@/components/playground/patchMath";
import { formatEng } from "@/components/tools/eng";

const initialChain = () => [makeStage("source"), makeStage("amp"), makeStage("filter"), makeStage("adc")];

const TITLES = { source: "source", amp: "amplifier", filter: "filter", adc: "converter" };

export default function PatchBay() {
  const [stages, setStages] = useState(initialChain);

  const update = (id, key, value) =>
    setStages((prev) => prev.map((s) => (s.id === id ? { ...s, params: { ...s.params, [key]: value } } : s)));
  const remove = (id) => setStages((prev) => prev.filter((s) => s.id !== id));
  const move = (index, dir) =>
    setStages((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 1 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  const add = (type) => setStages((prev) => [...prev, makeStage(type)]);

  const rows = analyze(stages);
  const ampMax = Math.max(...rows.map((r) => r.signal), 1e-12);
  const last = rows[rows.length - 1];
  const converter = [...rows].reverse().find((r) => r.type === "adc");
  const clipping = rows.filter((r) => r.clipped);
  const worst = rows.reduce(
    (acc, row, i) => {
      if (i === 0) return acc;
      const drop = rows[i - 1].snr - row.snr;
      return drop > acc.drop ? { drop, row } : acc;
    },
    { drop: 0, row: null }
  );

  return (
    <PageHead
      kicker="patch bay"
      title="Build a signal chain"
      blurb="Add stages, move them, turn the knobs. Each block shows the waveform that leaves it and how much noise it brought with it, so you can see exactly where a signal dies."
      icon={PlugZap}
      right={
        <button
          onClick={() => setStages(initialChain())}
          className="flex items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/40 hover:border-mint/35 hover:text-mint"
        >
          <RotateCcw className="h-3 w-3" /> start over
        </button>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        <div className="grid gap-2.5">
          {rows.map((row, i) => (
            <div key={row.id} className="rounded-2xl border border-white/[0.08] bg-panel/40 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-[10px] text-mint/60">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-heading text-[14px] font-medium tracking-tight text-foreground">
                    {TITLES[row.type]}
                  </span>
                  {row.clipped ? (
                    <span className="rounded-full border border-ember/40 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-ember">
                      clipped
                    </span>
                  ) : null}
                </div>
                {i > 0 ? (
                  <div className="flex items-center gap-1">
                    <button onClick={() => move(i, -1)} aria-label="move earlier" className="rounded p-1 text-white/25 hover:text-mint">
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => move(i, 1)} aria-label="move later" className="rounded p-1 text-white/25 hover:text-mint">
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => remove(row.id)} aria-label="remove stage" className="rounded p-1 text-white/25 hover:text-ember">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : null}
              </div>

              <div className="mt-2.5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px] sm:items-center">
                <svg viewBox="0 0 300 70" className="h-[70px] w-full rounded-lg bg-ink/60">
                  <line x1="0" y1="35" x2="300" y2="35" stroke="#1f2a27" strokeWidth="1" />
                  <polyline
                    points={trace(row, ampMax)
                      .map((y, idx) => `${((idx / 149) * 300).toFixed(1)},${y}`)
                      .join(" ")}
                    fill="none"
                    stroke={row.clipped ? "#fb7185" : "#5eead4"}
                    strokeWidth="1.5"
                  />
                </svg>

                <div className="grid grid-cols-3 gap-1.5">
                  <Meter label="signal" value={formatEng(row.signal, "Vrms")} />
                  <Meter label="noise" value={formatEng(row.noise, "Vrms")} />
                  <Meter label="snr" value={`${row.snr.toFixed(1)} dB`} />
                </div>
              </div>

              <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-white/[0.06] pt-2.5 sm:grid-cols-4">
                {row.type === "source" ? (
                  <>
                    <Field label="vpp" value={row.params.vpp} onChange={(v) => update(row.id, "vpp", v)} unit="V" step={0.1} min={0.001} />
                    <Field label="noise" value={row.params.noise} onChange={(v) => update(row.id, "noise", v)} unit="µV" step={1} min={0} />
                    <Field label="freq" value={row.params.freq} onChange={(v) => update(row.id, "freq", v)} unit="Hz" step={10} min={1} />
                  </>
                ) : null}
                {row.type === "amp" ? (
                  <>
                    <Field label="gain" value={row.params.gain} onChange={(v) => update(row.id, "gain", v)} unit="×" step={0.5} min={0.1} />
                    <Field label="noise" value={row.params.noise} onChange={(v) => update(row.id, "noise", v)} unit="µV" step={1} min={0} />
                    <Field label="bandwidth" value={row.params.bw} onChange={(v) => update(row.id, "bw", v)} unit="kHz" step={1} min={1} />
                  </>
                ) : null}
                {row.type === "filter" ? (
                  <>
                    <div className="col-span-2">
                      <p className="mb-1 font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">kind</p>
                      <Pills
                        options={[
                          { id: "lp", label: "low pass" },
                          { id: "hp", label: "high pass" },
                        ]}
                        value={row.params.kind}
                        onChange={(v) => update(row.id, "kind", v)}
                      />
                    </div>
                    <Field label="corner" value={row.params.fc} onChange={(v) => update(row.id, "fc", v)} unit="Hz" step={10} min={1} />
                    <div>
                      <p className="mb-1 font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">order</p>
                      <Pills
                        options={[
                          { id: 1, label: "1" },
                          { id: 2, label: "2" },
                        ]}
                        value={row.params.order}
                        onChange={(v) => update(row.id, "order", v)}
                      />
                    </div>
                  </>
                ) : null}
                {row.type === "adc" ? (
                  <>
                    <Field label="bits" value={row.params.bits} onChange={(v) => update(row.id, "bits", v)} unit="bit" step={1} min={4} max={24} />
                    <Field label="vref" value={row.params.vref} onChange={(v) => update(row.id, "vref", v)} unit="V" step={0.1} min={0.5} />
                  </>
                ) : null}
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-3">
          <Panel kicker="the verdict" title="What arrives">
            <div className="grid grid-cols-2 gap-2">
              <Meter
                label="effective bits"
                value={converter ? `${enobOf(converter.snr).toFixed(1)}` : "no adc"}
                tone={converter && enobOf(converter.snr) < converter.params.bits - 2 ? "bad" : "good"}
                note={converter ? `of ${converter.params.bits}` : "add a converter"}
              />
              <Meter label="snr" value={last ? `${last.snr.toFixed(1)} dB` : "—"} />
              <Meter label="signal" value={last ? formatEng(last.signal, "Vrms") : "—"} />
              <Meter label="noise" value={last ? formatEng(last.noise, "Vrms") : "—"} />
            </div>

            {clipping.length > 0 ? (
              <p className="mt-3 rounded-lg border border-ember/40 bg-ember/[0.07] px-2.5 py-2 font-mono text-[10px] leading-relaxed text-ember/85">
                Clipping at stage {rows.findIndex((r) => r.clipped) + 1}: the signal is taller than the converter's range, so those
                bits are lost to the rails.
              </p>
            ) : null}

            {worst.row && worst.drop > 0.5 ? (
              <p className="mt-3 rounded-lg border border-white/[0.08] px-2.5 py-2 text-[11.5px] leading-relaxed text-foreground/60">
                Biggest loss: the <span className="text-amber">{TITLES[worst.row.type]}</span>, which costs{" "}
                {worst.drop.toFixed(1)} dB of SNR on its own.
              </p>
            ) : null}
          </Panel>

          <Panel kicker="add a stage" title="The palette">
            <div className="grid gap-1.5">
              {STAGE_TYPES.map((type) => (
                <button
                  key={type.id}
                  onClick={() => add(type.id)}
                  disabled={stages.length >= 6}
                  className="flex items-center justify-between rounded-lg border border-white/10 px-2.5 py-2 text-left text-[12px] text-foreground/70 transition-colors hover:border-mint/35 hover:text-foreground disabled:opacity-30"
                >
                  {type.label}
                  <Plus className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>
            <p className="mt-2 font-mono text-[9px] leading-relaxed text-white/25">
              the source stays first · six stages maximum
            </p>
          </Panel>
        </div>
      </div>
    </PageHead>
  );
}