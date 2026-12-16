import { useState } from "react";
import GameShell from "./GameShell";
import { Panel, Readout, Select, ActionButton, Verdict } from "./parts";
import { Knob, Spec, useRoundGame, useRoundReset } from "./kit";

// Conduction loss and switching loss pull in opposite directions: a low-Rds part
// costs area, and every kilohertz of switching costs you a fixed energy per edge.
const PARTS = [
  { value: 5, label: "5 mΩ — large die" },
  { value: 20, label: "20 mΩ — mid" },
  { value: 50, label: "50 mΩ — small" },
  { value: 100, label: "100 mΩ — tiny" },
];

const ROUNDS = [
  { v: 12, i: 2, fmin: 100, fmax: 300, budget: 0.4, hint: "Switching loss is ½·V·I·t·f. At 12 V and 2 A, 100 kHz costs 60 mW on its own." },
  { v: 24, i: 5, fmin: 200, fmax: 400, budget: 1.2, hint: "Higher current makes conduction loss dominate: Rds(on) matters more than the clock here." },
  { v: 48, i: 8, fmin: 100, fmax: 200, budget: 1.5, hint: "48 V and 8 A is 96 W of switching energy per edge. Stay at the bottom of the frequency range." },
];

const TSW = 50e-9;

export default function TransistorToll() {
  const g = useRoundGame("transistor-toll", ROUNDS.length);
  const r = ROUNDS[g.round];
  const [rds, setRds] = useState(100);
  const [f, setF] = useState(50);

  useRoundReset(g.round, () => {
    setRds(100);
    setF(50);
  });

  const pcond = r.i ** 2 * (rds / 1000);
  const psw = 0.5 * r.v * r.i * TSW * f * 1000;
  const total = pcond + psw;
  const fastEnough = f >= r.fmin && f <= r.fmax;
  const coolEnough = total <= r.budget;

  const run = () => {
    if (f < r.fmin) return g.miss(`${f} kHz is below the ${r.fmin} kHz the regulator needs for ripple`);
    if (f > r.fmax) return g.miss(`${f} kHz is past this gate driver's ${r.fmax} kHz limit`);
    if (!coolEnough)
      return g.miss(`${total.toFixed(2)} W against a ${r.budget} W budget — ${(total - r.budget).toFixed(2)} W too hot`);
    g.next(100, `${total.toFixed(2)} W · ${pcond.toFixed(2)} conduction + ${psw.toFixed(2)} switching · +100`);
  };

  return (
    <GameShell
      round={g.round}
      rounds={ROUNDS.length}
      score={g.score}
      best={g.best}
      status={g.status}
      hint={r.hint}
      debrief="Every switching converter is this trade: conduction loss falls with Rds(on) and rises with current squared, switching loss rises with frequency. The optimum is a part choice, not a formula."
      onRestart={g.restart}
    >
      <div className="grid gap-4 lg:grid-cols-[1.05fr_1fr]">
        <div className="grid gap-3">
          <Panel title="switch">
            <Select label="mosfet" value={rds} onChange={(v) => setRds(Number(v))} options={PARTS} />
            <div className="mt-3">
              <Knob label="switching frequency" value={f} onChange={setF} min={50} max={500} step={10} unit=" kHz" />
            </div>
          </Panel>

          <div className="grid grid-cols-3 gap-1.5">
            <Readout label="conduction" value={pcond.toFixed(2)} unit="W" />
            <Readout label="switching" value={psw.toFixed(2)} unit="W" />
            <Readout label="total" value={total.toFixed(2)} unit="W" tone={coolEnough ? "ok" : "bad"} />
          </div>
        </div>

        <div className="grid gap-3">
          <Panel title="operating point">
            <Spec
              items={[
                ["bus voltage", `${r.v} V`],
                ["load current", `${r.i} A`],
                ["edge time", "50 ns"],
                ["frequency band", `${r.fmin}–${r.fmax} kHz`],
                ["loss budget", `${r.budget} W`],
                ["your total", `${total.toFixed(2)} W`],
              ]}
            />
          </Panel>
          <ActionButton onClick={run}>load the switch</ActionButton>
          {g.msg && <Verdict ok={g.msg.ok}>{g.msg.text}</Verdict>}
          <p className="font-mono text-[9.5px] text-white/20">lives {g.lives}</p>
        </div>
      </div>
    </GameShell>
  );
}