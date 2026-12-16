import { useState } from "react";
import GameShell from "./GameShell";
import { Panel, Readout, Select, ActionButton, Verdict, Bar } from "./parts";
import { Knob, Spec, useRoundGame, useRoundReset } from "./kit";

// Junction temperature is a budget: ambient plus dissipated power times thermal
// resistance. Throughput sets the power, the heatsink sets what you can afford.
const SINKS = [
  { value: 2, label: "2 °C/W — heat pipe" },
  { value: 5, label: "5 °C/W — finned block" },
  { value: 10, label: "10 °C/W — small fin" },
  { value: 20, label: "20 °C/W — bare tab" },
  { value: 40, label: "40 °C/W — no heatsink" },
];

const ROUNDS = [
  { fmin: 400, ta: 40, tjmax: 105, v: 1.2, hint: "Power scales with the clock: 400 MHz at 1.2 V is about 5.8 W of the model's units." },
  { fmin: 800, ta: 40, tjmax: 105, v: 1.2, hint: "Twice the clock is twice the heat. Only the two best heatsinks keep the junction under 105 °C." },
  { fmin: 300, ta: 45, tjmax: 105, v: 1.8, hint: "A 1.8 V core burns power with the square of the rail: 300 MHz here is nearly 10 W." },
];

export default function ThermalThrottle() {
  const g = useRoundGame("thermal-throttle", ROUNDS.length);
  const r = ROUNDS[g.round];
  const [f, setF] = useState(100);
  const [rth, setRth] = useState(20);

  useRoundReset(g.round, () => {
    setF(100);
    setRth(20);
  });

  const power = (f * r.v ** 2) / 100;
  const rise = power * rth;
  const tj = r.ta + rise;
  const fastEnough = f >= r.fmin;
  const coolEnough = tj <= r.tjmax;

  const run = () => {
    if (!fastEnough) return g.miss(`${f} MHz is under the ${r.fmin} MHz throughput requirement`);
    if (!coolEnough)
      return g.miss(`junction at ${tj.toFixed(1)} °C — ${(tj - r.tjmax).toFixed(1)} °C over the limit, so it throttles`);
    g.next(100, `${tj.toFixed(1)} °C at ${f} MHz · +100`);
  };

  return (
    <GameShell
      round={g.round}
      rounds={ROUNDS.length}
      score={g.score}
      best={g.best}
      status={g.status}
      hint={r.hint}
      debrief="Thermal design is not about the chip, it is about the path out of it. The same silicon is a different product depending on what it is bolted to."
      onRestart={g.restart}
    >
      <div className="grid gap-4 lg:grid-cols-[1.05fr_1fr]">
        <div className="grid gap-3">
          <Panel title="operating point">
            <Knob label="core clock" value={f} onChange={setF} min={50} max={1000} step={50} unit=" MHz" />
            <div className="mt-3">
              <Select
                label="heatsink"
                value={rth}
                onChange={(v) => setRth(Number(v))}
                options={SINKS}
              />
            </div>
          </Panel>

          <div className="grid grid-cols-3 gap-1.5">
            <Readout label="power" value={power.toFixed(1)} unit="W" />
            <Readout label="rise" value={rise.toFixed(1)} unit="°C" />
            <Readout label="junction" value={tj.toFixed(1)} unit="°C" tone={coolEnough ? "ok" : "bad"} />
          </div>
          <Bar value={Math.min(tj, 140)} max={140} tone={coolEnough ? "mint" : "ember"} />
        </div>

        <div className="grid gap-3">
          <Panel title="specification">
            <Spec
              items={[
                ["core voltage", `${r.v} V`],
                ["ambient", `${r.ta} °C`],
                ["junction limit", `${r.tjmax} °C`],
                ["throughput floor", `${r.fmin} MHz`],
                ["headroom left", `${(r.tjmax - tj).toFixed(1)} °C`],
              ]}
            />
            <p className="mt-2 font-mono text-[9.5px] leading-relaxed text-white/25">
              Tj = Ta + P·Rθ, P = f·V²/100
            </p>
          </Panel>
          <ActionButton onClick={run}>load the workload</ActionButton>
          {g.msg && <Verdict ok={g.msg.ok}>{g.msg.text}</Verdict>}
          <p className="font-mono text-[9.5px] text-white/20">lives {g.lives}</p>
        </div>
      </div>
    </GameShell>
  );
}