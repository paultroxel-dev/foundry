import { useState } from "react";
import GameShell from "./GameShell";
import { Panel, Readout, Select, ActionButton, Verdict } from "./parts";
import { Spec, useRoundGame, useRoundReset } from "./kit";

// A clamp diode protects the pin only if it clamps below the pin's absolute
// maximum, and the series resistor has to carry the clamp current.
const E12 = [220, 330, 470, 680, 1000, 1500, 2200, 3300, 4700, 6800, 10000, 15000, 22000, 33000, 47000, 68000];

const DIODES = [
  { value: 0.3, label: "Schottky, 0.30 V" },
  { value: 0.7, label: "silicon, 0.70 V" },
  { value: 1.0, label: "two silicon in series, 1.00 V" },
];

const ROUNDS = [
  { vin: 24, vref: 3.3, imin: 1, imax: 20, hint: "The clamp must sit within 0.3 V of the rail, so only the Schottky is allowed. Then size the resistor for 1–20 mA." },
  { vin: 12, vref: 3.3, imin: 1, imax: 20, hint: "8.4 V across the resistor after the clamp. 1 kΩ lands at 8.4 mA." },
  { vin: 48, vref: 5.0, imin: 1, imax: 20, hint: "42.3 V across the resistor. Anything from 2.2 kΩ to 33 kΩ keeps the clamp current sane." },
];

export default function ClampCanyon() {
  const g = useRoundGame("clamp-canyon", ROUNDS.length);
  const r = ROUNDS[g.round];
  const [vf, setVf] = useState(0.7);
  const [res, setRes] = useState(1000);

  useRoundReset(g.round, () => {
    setVf(0.7);
    setRes(1000);
  });

  const clampV = r.vref + vf;
  const current = ((r.vin - clampV) / res) * 1000;
  const pinSafe = clampV <= r.vref + 0.3;
  const currentOk = current >= r.imin && current <= r.imax;
  const diodePower = (vf * Math.max(current, 0)) / 1000;

  const probe = () => {
    if (!pinSafe)
      return g.miss(`the pin sees ${clampV.toFixed(2)} V — above the ${(r.vref + 0.3).toFixed(2)} V absolute maximum`);
    if (current > r.imax) return g.miss(`${current.toFixed(1)} mA through the clamp — over the ${r.imax} mA the diode will take`);
    if (current < r.imin) return g.miss(`${current.toFixed(2)} mA is not enough to make the clamp conduct, so the pin floats up`);
    g.next(100, `${current.toFixed(1)} mA clamped at ${clampV.toFixed(2)} V · +100`);
  };

  return (
    <GameShell
      round={g.round}
      rounds={ROUNDS.length}
      score={g.score}
      best={g.best}
      status={g.status}
      hint={r.hint}
      debrief="A clamp does not remove energy, it redirects it. The diode takes the overvoltage, the resistor limits the current, and the pin survives because the clamp sits below its absolute maximum."
      onRestart={g.restart}
    >
      <div className="grid gap-4 lg:grid-cols-[1.05fr_1fr]">
        <div className="grid gap-3">
          <Panel title="protection network">
            <div className="grid gap-2 sm:grid-cols-2">
              <Select label="clamp diode" value={vf} onChange={(v) => setVf(Number(v))} options={DIODES} />
              <Select
                label="series resistor"
                value={res}
                onChange={(v) => setRes(Number(v))}
                options={E12.map((v) => ({ value: v, label: v >= 1000 ? `${v / 1000} kΩ` : `${v} Ω` }))}
              />
            </div>
            <p className="mt-3 font-mono text-[10.5px] leading-relaxed text-white/35">
              {r.vin} V —[{res >= 1000 ? `${res / 1000}k` : res} Ω]—•—▷|— {r.vref} V rail
            </p>
            <p className="font-mono text-[10px] text-white/25">
              pin at the junction · clamp conducts above {clampV.toFixed(2)} V
            </p>
          </Panel>

          <div className="grid grid-cols-3 gap-1.5">
            <Readout label="pin" value={clampV.toFixed(2)} unit="V" tone={pinSafe ? "ok" : "bad"} />
            <Readout label="clamp current" value={current.toFixed(1)} unit="mA" tone={currentOk ? "ok" : "bad"} />
            <Readout label="diode power" value={diodePower.toFixed(2)} unit="W" />
          </div>
        </div>

        <div className="grid gap-3">
          <Panel title="limits">
            <Spec
              items={[
                ["input swing", `0 to ${r.vin} V`],
                ["adc reference", `${r.vref} V`],
                ["pin absolute max", `${(r.vref + 0.3).toFixed(2)} V`],
                ["clamp current", `${r.imin}–${r.imax} mA`],
              ]}
            />
          </Panel>
          <ActionButton onClick={probe}>apply the overvoltage</ActionButton>
          {g.msg && <Verdict ok={g.msg.ok}>{g.msg.text}</Verdict>}
          <p className="font-mono text-[9.5px] text-white/20">lives {g.lives}</p>
        </div>
      </div>
    </GameShell>
  );
}