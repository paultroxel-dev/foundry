import { useState } from "react";
import GameShell from "./GameShell";
import { Panel, Readout, ActionButton, Verdict } from "./parts";
import { Knob, Spec, useRoundGame, useRoundReset } from "./kit";

// Throughput against setup margin against power: raise the clock and the sample
// count goes up while the timing margin goes down.
const ROUNDS = [
  {
    tpd: 20,
    ref: 1800,
    windowMs: 2,
    need: 80000,
    powerCap: 200,
    hint: "Samples = window × clock. Setup needs the period at least 1.2× the path delay at your core voltage.",
  },
  {
    tpd: 12,
    ref: 1800,
    windowMs: 5,
    need: 250000,
    powerCap: 170,
    hint: "A faster path lets you clock higher, but the power ceiling here is tighter than the first round.",
  },
  {
    tpd: 20,
    ref: 1200,
    windowMs: 3,
    need: 180000,
    powerCap: 220,
    hint: "This part is specified at 1.2 V. Overvolting speeds the path up — and costs power with the square of the rail.",
  },
];

const VMIN = 1000;
const VMAX = 1800;

export default function ClockCrawl() {
  const g = useRoundGame("clock-crawl", ROUNDS.length);
  const r = ROUNDS[g.round];
  const [f, setF] = useState(20);
  const [vcore, setVcore] = useState(1800);

  useRoundReset(g.round, () => {
    setF(20);
    setVcore(1800);
  });

  const eff = r.tpd * (r.ref / vcore);
  const period = 1000 / f;
  const margin = period / eff;
  const samples = Math.round(r.windowMs * f * 1000);
  const power = f * (vcore / 1000) ** 2;

  const setupOk = margin >= 1.2;
  const fastEnough = samples >= r.need;
  const coolEnough = power <= r.powerCap;

  const run = () => {
    if (!setupOk) return g.miss(`period ${period.toFixed(1)} ns against a ${eff.toFixed(1)} ns path — setup violated`);
    if (!fastEnough) return g.miss(`${samples.toLocaleString("en-US")} samples collected, ${r.need.toLocaleString("en-US")} needed`);
    if (!coolEnough) return g.miss(`power index ${power.toFixed(0)} over the ${r.powerCap} budget — the part throttles`);
    g.next(100, `margin ${margin.toFixed(2)}× · ${samples.toLocaleString("en-US")} samples · +100`);
  };

  return (
    <GameShell
      round={g.round}
      rounds={ROUNDS.length}
      score={g.score}
      best={g.best}
      status={g.status}
      hint={r.hint}
      debrief="Overclocking a target is a trade, not a cheat: the same rail that buys you samples also buys you heat and narrows the margin that keeps the run repeatable."
      onRestart={g.restart}
    >
      <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <div className="grid gap-3">
          <Panel title="clock and core">
            <div className="grid gap-3">
              <Knob label="core clock" value={f} onChange={setF} min={10} max={120} step={1} unit=" MHz" />
              <Knob label="core voltage" value={vcore} onChange={setVcore} min={VMIN} max={VMAX} step={50} unit=" mV" />
            </div>
          </Panel>

          <div className="grid grid-cols-2 gap-1.5">
            <Readout label="period" value={period.toFixed(1)} unit="ns" />
            <Readout label="path delay" value={eff.toFixed(1)} unit="ns" />
            <Readout label="setup margin" value={margin.toFixed(2)} unit="×" tone={setupOk ? "ok" : "bad"} />
            <Readout
              label="samples"
              value={samples.toLocaleString("en-US")}
              tone={fastEnough ? "ok" : "warn"}
            />
          </div>
        </div>

        <div className="grid gap-3">
          <Panel title="target">
            <Spec
              items={[
                ["path delay", `${r.tpd} ns at ${r.ref} mV`],
                ["measurement window", `${r.windowMs} ms`],
                ["samples needed", r.need.toLocaleString("en-US")],
                ["power index cap", r.powerCap],
                ["power index", power.toFixed(0)],
              ]}
            />
          </Panel>
          <ActionButton onClick={run}>run the capture</ActionButton>
          {g.msg && <Verdict ok={g.msg.ok}>{g.msg.text}</Verdict>}
          <p className="font-mono text-[9.5px] text-white/20">lives {g.lives}</p>
        </div>
      </div>
    </GameShell>
  );
}