import { useState } from "react";
import GameShell from "./GameShell";
import { Panel, Readout, Select, Segmented, ActionButton, Verdict } from "./parts";
import { Spec, useRoundGame, useRoundReset } from "./kit";

// I2C rise time is RC: tr ≈ 0.847·R·C. Faster modes shorten the allowance, and
// the pull-up still has to be strong enough to sink current at VOL.
const R_OPTIONS = [470, 680, 1000, 1500, 2200, 3300, 4700, 6800, 10000];
const VDD = 3.3;

const ROUNDS = [
  { c: 100, hint: "100 pF and 4.7 kΩ gives about 400 ns of rise — comfortable for standard mode." },
  { c: 300, hint: "Fast mode allows only 300 ns. 300 pF with 1 kΩ lands just under it." },
  { c: 400, hint: "400 pF cannot meet 300 ns without breaking the 3 mA sink limit, so the bus has to slow down." },
  { c: 50, hint: "A small bus: almost anything works in fast mode as long as the pull-up can still sink 3 mA." },
];

const MODES = {
  100: { limit: 1000, label: "100 kHz standard" },
  400: { limit: 300, label: "400 kHz fast" },
};

export default function I2cInferno() {
  const g = useRoundGame("i2c-inferno", ROUNDS.length);
  const r = ROUNDS[g.round];
  const [mode, setMode] = useState(100);
  const [res, setRes] = useState(4700);

  useRoundReset(g.round, () => {
    setMode(100);
    setRes(4700);
  });

  const rise = 0.847 * (res / 1000) * r.c;
  const sink = (VDD - 0.4) / res;
  const minRes = (VDD - 0.4) / 0.003;
  const fastEnough = rise <= MODES[mode].limit;
  const sinkOk = res >= minRes;

  const probe = () => {
    if (!sinkOk)
      return g.miss(`${(sink * 1000).toFixed(2)} mA of sink current — past the 3 mA the driver guarantees, so VOL is not specified`);
    if (!fastEnough)
      return g.miss(`rise time ${rise.toFixed(0)} ns against a ${MODES[mode].limit} ns allowance at ${mode} kHz`);
    g.next(100, `${rise.toFixed(0)} ns rise · ${(sink * 1000).toFixed(2)} mA sink · +100`);
  };

  return (
    <GameShell
      round={g.round}
      rounds={ROUNDS.length}
      score={g.score}
      best={g.best}
      status={g.status}
      hint={r.hint}
      debrief="A pull-up is a resistor sized by two limits at once: small enough to meet the rise time, large enough that the driver can still pull the line low. Everything between those is legal."
      onRestart={g.restart}
    >
      <div className="grid gap-4 lg:grid-cols-[1.05fr_1fr]">
        <div className="grid gap-3">
          <Panel title="bus">
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">mode</p>
            <div className="mt-1">
              <Segmented
                options={[
                  { value: 100, label: "100 kHz" },
                  { value: 400, label: "400 kHz" },
                ]}
                value={mode}
                onChange={(v) => setMode(Number(v))}
              />
            </div>
            <div className="mt-3">
              <Select
                label="pull-up"
                value={res}
                onChange={(v) => setRes(Number(v))}
                options={R_OPTIONS.map((v) => ({
                  value: v,
                  label: v >= 1000 ? `${v / 1000} kΩ` : `${v} Ω`,
                }))}
              />
            </div>
          </Panel>

          <div className="grid grid-cols-3 gap-1.5">
            <Readout label="bus cap" value={r.c} unit="pF" />
            <Readout label="rise" value={rise.toFixed(0)} unit="ns" tone={fastEnough ? "ok" : "bad"} />
            <Readout label="sink" value={(sink * 1000).toFixed(2)} unit="mA" tone={sinkOk ? "ok" : "bad"} />
          </div>
        </div>

        <div className="grid gap-3">
          <Panel title="limits">
            <Spec
              items={[
                ["supply", `${VDD} V`],
                ["rise allowance", `${MODES[mode].limit} ns`],
                ["sink limit", "3 mA at VOL 0.4 V"],
                ["minimum pull-up", `${Math.round(minRes)} Ω`],
                ["rise time", `${rise.toFixed(0)} ns`],
              ]}
            />
            <p className="mt-2 font-mono text-[9.5px] leading-relaxed text-white/25">
              tr ≈ 0.847 · R · C
            </p>
          </Panel>
          <ActionButton onClick={probe}>run the bus</ActionButton>
          {g.msg && <Verdict ok={g.msg.ok}>{g.msg.text}</Verdict>}
          <p className="font-mono text-[9.5px] text-white/20">lives {g.lives}</p>
        </div>
      </div>
    </GameShell>
  );
}