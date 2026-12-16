import { useState } from "react";
import GameShell from "./GameShell";
import { Panel, Readout, Select, ActionButton, Verdict, Bar } from "./parts";
import { Spec, useRoundGame, useRoundReset } from "./kit";

// Gain in dB adds. Every stage you switch in adds its own gain and its own
// noise, and the output still has to land in the window the ADC can see.
const ROUNDS = [
  {
    input: -70,
    window: [-20, -10],
    maxStage: 30,
    noisePerStage: 6,
    hint: "Gains add in dB. Four stages are available: pick the combination whose sum lands inside the window.",
  },
  {
    input: -95,
    window: [-25, -15],
    maxStage: 30,
    noisePerStage: 6,
    hint: "A weaker signal needs more total gain, so the sum has to be 70 to 80 dB.",
  },
  {
    input: -60,
    window: [-5, 0],
    maxStage: 20,
    noisePerStage: 9,
    hint: "This amplifier's stages are limited to 20 dB each. Spread the gain rather than concentrating it.",
  },
];

const STEPS = [0, 10, 20, 30];

export default function DecibelDock() {
  const g = useRoundGame("decibel-dock", ROUNDS.length);
  const r = ROUNDS[g.round];
  const [stages, setStages] = useState([0, 0, 0, 0]);

  useRoundReset(g.round, () => setStages([0, 0, 0, 0]));

  const total = stages.reduce((a, b) => a + b, 0);
  const output = r.input + total;
  const active = stages.filter((s) => s > 0).length;
  const noise = -114 + active * r.noisePerStage;
  const snr = output - noise;
  const inWindow = output >= r.window[0] && output <= r.window[1];
  const overStage = stages.some((s) => s > r.maxStage);

  const setStage = (i, v) =>
    setStages((s) => s.map((old, idx) => (idx === i ? Number(v) : old)));

  const run = () => {
    if (overStage) return g.miss(`a stage is set above this design's ${r.maxStage} dB limit`);
    if (output < r.window[0]) return g.miss(`${output} dBm is below the window — the ADC sees mostly its own noise`);
    if (output > r.window[1]) return g.miss(`${output} dBm is over the window — the input saturates`);
    g.next(100, `${output} dBm · SNR ${snr.toFixed(0)} dB · +100`);
  };

  return (
    <GameShell
      round={g.round}
      rounds={ROUNDS.length}
      score={g.score}
      best={g.best}
      status={g.status}
      hint={r.hint}
      debrief="A decibel is a ratio in a coat. Once you add gains instead of multiplying them, a receiver chain becomes a budget you can do in your head."
      onRestart={g.restart}
    >
      <div className="grid gap-4 lg:grid-cols-[1.05fr_1fr]">
        <div className="grid gap-3">
          <Panel title="chain">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {stages.map((s, i) => (
                <Select
                  key={i}
                  label={`stage ${i + 1}`}
                  value={s}
                  onChange={(v) => setStage(i, v)}
                  options={STEPS.map((v) => ({ value: v, label: `${v} dB` }))}
                />
              ))}
            </div>
            <div className="mt-3 flex items-center gap-2 font-mono text-[10px] text-white/30">
              <span className="text-mint/70">{r.input} dBm</span>
              {stages.map((s, i) => (
                <span key={i} className="flex items-center gap-2">
                  <span>→</span>
                  <span className={s ? "text-white/60" : "text-white/20"}>+{s}</span>
                </span>
              ))}
              <span>→</span>
              <span className={inWindow ? "text-mint" : "text-ember"}>{output} dBm</span>
            </div>
          </Panel>

          <div className="grid grid-cols-3 gap-1.5">
            <Readout label="gain" value={`${total}`} unit="dB" />
            <Readout label="output" value={output} unit="dBm" tone={inWindow ? "ok" : "warn"} />
            <Readout label="snr" value={snr.toFixed(0)} unit="dB" tone={snr > 40 ? "ok" : "bad"} />
          </div>
        </div>

        <div className="grid gap-3">
          <Panel title="receiver">
            <Spec
              items={[
                ["input level", `${r.input} dBm`],
                ["adc window", `${r.window[0]} to ${r.window[1]} dBm`],
                ["stage limit", `${r.maxStage} dB`],
                ["noise per active stage", `${r.noisePerStage} dB`],
              ]}
            />
            <div className="mt-2">
              <Bar value={Math.max(0, total)} max={120} tone={inWindow ? "mint" : "amber"} />
            </div>
          </Panel>
          <ActionButton onClick={run}>close the chain</ActionButton>
          {g.msg && <Verdict ok={g.msg.ok}>{g.msg.text}</Verdict>}
          <p className="font-mono text-[9.5px] text-white/20">lives {g.lives}</p>
        </div>
      </div>
    </GameShell>
  );
}