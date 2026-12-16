import { useState } from "react";
import GameShell from "./GameShell";
import { Panel, Readout, Select, ActionButton, Verdict, Bar } from "./parts";
import { Spec, useRoundGame, useRoundReset } from "./kit";

// An RC delay is a threshold crossing: t = −RC·ln(1 − k), where k is the
// fraction of the supply the reset pin needs.
const R_OPTIONS = [10, 22, 33, 47, 56, 68, 82, 100, 120, 150, 220, 330, 470];

const ROUNDS = [
  { c: 100, k: 0.5, min: 4.5, max: 5.5, hint: "τ = R·C. A 50% threshold is crossed at 0.693τ, so aim for about 7 ms of τ." },
  { c: 10, k: 0.632, min: 0.9, max: 1.2, hint: "A 63% threshold is one time constant almost exactly. 100 kΩ and 10 nF is 1 ms." },
  { c: 220, k: 0.5, min: 8, max: 10, hint: "Bigger capacitor, so the resistor comes down. Aim for 12–14 ms of τ." },
];

export default function RcRace() {
  const g = useRoundGame("rc-race", ROUNDS.length);
  const r = ROUNDS[g.round];
  const [res, setRes] = useState(10);

  useRoundReset(g.round, () => setRes(10));

  const tauMs = (res * r.c) / 1000;
  const delay = tauMs * Math.log(1 / (1 - r.k));
  const inWindow = delay >= r.min && delay <= r.max;

  const probe = () => {
    if (delay < r.min)
      return g.miss(`${delay.toFixed(2)} ms is early — the reset releases before the rail has settled`);
    if (delay > r.max)
      return g.miss(`${delay.toFixed(2)} ms is late — the part is held in reset longer than the spec allows`);
    g.next(100, `${delay.toFixed(2)} ms · τ ${tauMs.toFixed(2)} ms · +100`);
  };

  return (
    <GameShell
      round={g.round}
      rounds={ROUNDS.length}
      score={g.score}
      best={g.best}
      status={g.status}
      hint={r.hint}
      debrief="A power-on reset is an exponential and a threshold. Change the capacitor and you change the delay linearly — and the tolerance with it."
      onRestart={g.restart}
    >
      <div className="grid gap-4 lg:grid-cols-[1.05fr_1fr]">
        <div className="grid gap-3">
          <Panel title="reset network">
            <Select
              label="resistance"
              value={res}
              onChange={(v) => setRes(Number(v))}
              options={R_OPTIONS.map((v) => ({ value: v, label: `${v} kΩ` }))}
            />
            <div className="mt-3 grid grid-cols-3 gap-1.5">
              <Readout label="r" value={res} unit="kΩ" />
              <Readout label="c" value={r.c} unit="nF" />
              <Readout label="τ" value={tauMs.toFixed(2)} unit="ms" />
            </div>
            <div className="mt-2">
              <Bar value={Math.min(delay, r.max * 1.4)} max={r.max * 1.4} tone={inWindow ? "mint" : "amber"} />
            </div>
          </Panel>

          <div className="rounded-xl border border-white/[0.07] bg-white/[0.015] p-3">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">charge curve</p>
            <div className="mt-2 flex items-end gap-0.5">
              {Array.from({ length: 28 }).map((_, i) => {
                const t = (i / 27) * 4;
                const v = 1 - Math.exp(-t);
                const reached = t * tauMs <= delay;
                return (
                  <div
                    key={i}
                    className={`flex-1 rounded-t ${reached ? "bg-mint/60" : "bg-white/[0.08]"}`}
                    style={{ height: `${Math.max(2, v * 54)}px` }}
                  />
                );
              })}
            </div>
            <p className="mt-1 font-mono text-[9px] text-white/20">
              threshold {(r.k * 100).toFixed(0)}% of Vcc · delay {delay.toFixed(2)} ms
            </p>
          </div>
        </div>

        <div className="grid gap-3">
          <Panel title="requirement">
            <Spec
              items={[
                ["capacitor", `${r.c} nF`],
                ["threshold", `${(r.k * 100).toFixed(0)}% of Vcc`],
                ["delay window", `${r.min} to ${r.max} ms`],
                ["your delay", `${delay.toFixed(2)} ms`],
              ]}
            />
          </Panel>
          <ActionButton onClick={probe}>probe the reset pin</ActionButton>
          {g.msg && <Verdict ok={g.msg.ok}>{g.msg.text}</Verdict>}
          <p className="font-mono text-[9.5px] text-white/20">lives {g.lives}</p>
        </div>
      </div>
    </GameShell>
  );
}