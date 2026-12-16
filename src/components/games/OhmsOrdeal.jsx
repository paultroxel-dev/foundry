import { useState } from "react";
import GameShell from "./GameShell";
import { Panel, Readout, Select, ActionButton, Verdict } from "./parts";
import { Spec, useRoundGame, useRoundReset } from "./kit";

// An LED is a current device: the resistor drops what the diode does not, and
// the resistor is the part that gets hot.
const E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82, 100, 120, 150, 180, 220, 270, 330, 390, 470, 560, 680, 820, 1000, 1200, 1500, 1800, 2200, 2700, 3300, 3900, 4700];

const ROUNDS = [
  { vs: 5, vf: 2.0, target: 20, pmax: 0.25, hint: "R = (Vs − Vf) / I. At 5 V and a 2 V diode, 150 Ω gives you exactly 20 mA." },
  { vs: 12, vf: 3.3, target: 15, pmax: 0.25, hint: "8.7 V across the resistor at 15 mA is 580 Ω — the nearest E12 value is 560 Ω." },
  { vs: 24, vf: 2.1, target: 10, pmax: 0.25, hint: "21.9 V at 10 mA is 2.19 kΩ, and the resistor will be close to its quarter-watt limit." },
  { vs: 3.3, vf: 2.9, target: 5, pmax: 0.1, hint: "Only 0.4 V of headroom: the resistor is small and the current is very sensitive to it." },
];

export default function OhmsOrdeal() {
  const g = useRoundGame("ohms-ordeal", ROUNDS.length);
  const r = ROUNDS[g.round];
  const [res, setRes] = useState(150);

  useRoundReset(g.round, () => setRes(E12[0]));

  const current = ((r.vs - r.vf) / res) * 1000;
  const err = (current - r.target) / r.target;
  const power = ((r.vs - r.vf) ** 2) / res;

  const wire = () => {
    if (err > 0.1) return g.miss(`${current.toFixed(2)} mA is over the ${r.target} mA target by ${(err * 100).toFixed(0)}%`);
    if (err < -0.1) return g.miss(`${current.toFixed(2)} mA is under the target by ${(-err * 100).toFixed(0)}%`);
    if (power > r.pmax) return g.miss(`${power.toFixed(2)} W in a ${r.pmax} W resistor — it will cook`);
    g.next(100, `${current.toFixed(2)} mA · ${power.toFixed(2)} W · +100`);
  };

  return (
    <GameShell
      round={g.round}
      rounds={ROUNDS.length}
      score={g.score}
      best={g.best}
      status={g.status}
      hint={r.hint}
      debrief="Ohm's law does not care about the diode's colour. The diode fixes the voltage it drops, the resistor drops the rest, and the resistor pays for it in heat."
      onRestart={g.restart}
    >
      <div className="grid gap-4 lg:grid-cols-[1.05fr_1fr]">
        <div className="grid gap-3">
          <Panel title="series resistor">
            <Select
              label="resistance"
              value={res}
              onChange={(v) => setRes(Number(v))}
              options={E12.map((v) => ({ value: v, label: `${v} Ω` }))}
            />
            <div className="mt-3 grid grid-cols-3 gap-1.5">
              <Readout label="current" value={current.toFixed(2)} unit="mA" tone={Math.abs(err) <= 0.1 ? "ok" : "warn"} />
              <Readout label="error" value={`${err >= 0 ? "+" : ""}${(err * 100).toFixed(1)}`} unit="%" tone={Math.abs(err) <= 0.1 ? "ok" : "bad"} />
              <Readout label="dissipation" value={power.toFixed(2)} unit="W" tone={power <= r.pmax ? "ok" : "bad"} />
            </div>
          </Panel>

          <div className="rounded-xl border border-white/[0.07] bg-white/[0.015] p-3">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">circuit</p>
            <p className="mt-2 font-mono text-[11px] leading-relaxed text-white/45">
              {r.vs} V —[{res} Ω]—▷|— GND
            </p>
            <p className="mt-1 font-mono text-[10px] text-white/25">
              Vf {r.vf} V · If target {r.target} mA · resistor rated {r.pmax} W
            </p>
          </div>
        </div>

        <div className="grid gap-3">
          <Panel title="design rules">
            <Spec
              items={[
                ["supply", `${r.vs} V`],
                ["forward drop", `${r.vf} V`],
                ["across resistor", `${(r.vs - r.vf).toFixed(1)} V`],
                ["current target", `${r.target} mA ±10%`],
                ["power limit", `${r.pmax} W`],
              ]}
            />
          </Panel>
          <ActionButton onClick={wire}>power the circuit</ActionButton>
          {g.msg && <Verdict ok={g.msg.ok}>{g.msg.text}</Verdict>}
          <p className="font-mono text-[9.5px] text-white/20">lives {g.lives}</p>
        </div>
      </div>
    </GameShell>
  );
}