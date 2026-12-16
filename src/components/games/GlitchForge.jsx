import { useState } from "react";
import { cn } from "@/lib/utils";
import GameShell from "./GameShell";
import { Panel, Readout, ActionButton, Verdict } from "./parts";
import { Knob, Spec, useRoundGame, useRoundReset } from "./kit";

// A voltage glitch is a window problem: deep enough to skip the check, shallow
// enough that the brownout detector does not reset the whole part, and short
// enough that the core survives.
const ROUNDS = [
  {
    cycles: 120,
    checkAt: 40,
    width: 2,
    vnom: 1.8,
    floor: 0.8,
    maxPulse: 4,
    hint: "The check runs at cycle 40 for two cycles. Aim the pulse there and take the rail below 1.2 V without going under 0.8 V.",
  },
  {
    cycles: 120,
    checkAt: 75,
    width: 1,
    vnom: 1.2,
    floor: 0.8,
    maxPulse: 3,
    hint: "A 1.2 V core needs a much smaller droop to cross the fault threshold, and the brownout detector still sits at 0.8 V.",
  },
  {
    cycles: 120,
    checkAt: 22,
    width: 3,
    vnom: 3.3,
    floor: 1.0,
    maxPulse: 4,
    hint: "3.3 V logic, and this part's brownout detector is at 1.0 V. Wide window, narrow voltage band.",
  },
  {
    cycles: 120,
    checkAt: 96,
    width: 2,
    vnom: 1.8,
    floor: 0.8,
    maxPulse: 2,
    hint: "Late in boot, and this core tolerates no more than two cycles of droop.",
  },
];

export default function GlitchForge() {
  const g = useRoundGame("glitch-forge", ROUNDS.length);
  const r = ROUNDS[g.round];
  const [delay, setDelay] = useState(r.checkAt);
  const [pulse, setPulse] = useState(1);
  const [droop, setDroop] = useState(0);

  useRoundReset(g.round, () => {
    setDelay(r.checkAt);
    setPulse(1);
    setDroop(0);
  });

  const v = r.vnom - droop / 1000;
  const overlaps = delay <= r.checkAt + r.width - 1 && delay + pulse > r.checkAt;
  const depth = v < 1.2 && v >= r.floor;

  const fire = () => {
    if (pulse > r.maxPulse)
      return g.miss(`a ${pulse}-cycle pulse is longer than this core tolerates — the whole part resets`);
    if (!overlaps)
      return g.miss(
        delay + pulse <= r.checkAt
          ? "the pulse ends before the check even starts"
          : "the pulse lands after the check has already passed"
      );
    if (v >= 1.2) return g.miss(`V held at ${v.toFixed(2)} V — above the fault threshold, so the check completes`);
    if (v < r.floor)
      return g.miss(`V fell to ${v.toFixed(2)} V — under the brownout detector, so the device resets`);
    g.next(100, `check skipped at ${v.toFixed(2)} V · +100`);
  };

  return (
    <GameShell
      round={g.round}
      rounds={ROUNDS.length}
      score={g.score}
      best={g.best}
      status={g.status}
      hint={r.hint}
      debrief="A glitch is not a magic pulse: it is a delay, a width and a depth that all have to line up with one instruction. Everything else is a reset."
      onRestart={g.restart}
    >
      <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
        <div className="grid gap-3">
          <Panel
            title="boot timeline"
            right={
              <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
                {r.cycles} cycles
              </span>
            }
          >
            <div className="relative h-11 overflow-hidden rounded-lg border border-white/[0.08] bg-[#07080c]">
              <div
                className="absolute inset-y-0 border-x border-amber/60 bg-amber/20"
                style={{
                  left: `${(r.checkAt / r.cycles) * 100}%`,
                  width: `${(r.width / r.cycles) * 100}%`,
                }}
              />
              <div
                className={cn(
                  "absolute inset-y-0 border-x",
                  overlaps ? "border-ember/70 bg-ember/35" : "border-azure/50 bg-azure/20"
                )}
                style={{
                  left: `${(delay / r.cycles) * 100}%`,
                  width: `${(pulse / r.cycles) * 100}%`,
                }}
              />
              <span className="absolute bottom-1 left-2 font-mono text-[8.5px] uppercase tracking-[0.12em] text-amber/70">
                check
              </span>
              <span className="absolute right-2 top-1 font-mono text-[8.5px] uppercase tracking-[0.12em] text-white/25">
                reset vector
              </span>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              <Readout label="glitch at" value={delay} unit="cyc" />
              <Readout label="width" value={pulse} unit="cyc" tone={pulse > r.maxPulse ? "bad" : "flat"} />
              <Readout
                label="rail"
                value={v.toFixed(2)}
                unit="V"
                tone={depth ? "ok" : v < r.floor ? "bad" : "warn"}
              />
            </div>
          </Panel>

          <Panel title="glitch generator">
            <div className="grid gap-3">
              <Knob label="trigger delay" value={delay} onChange={setDelay} min={0} max={r.cycles - 1} unit=" cyc" />
              <Knob label="pulse width" value={pulse} onChange={setPulse} min={1} max={10} unit=" cyc" />
              <Knob
                label="voltage droop"
                value={droop}
                onChange={setDroop}
                min={0}
                max={3000}
                step={25}
                unit=" mV"
              />
            </div>
          </Panel>
        </div>

        <div className="grid gap-3">
          <Panel title="device">
            <Spec
              items={[
                ["nominal core", `${r.vnom.toFixed(1)} V`],
                ["fault threshold", "1.20 V"],
                ["brownout reset", `${r.floor.toFixed(2)} V`],
                ["check window", `cycles ${r.checkAt}–${r.checkAt + r.width - 1}`],
                ["max pulse", `${r.maxPulse} cycles`],
              ]}
            />
          </Panel>

          <ActionButton onClick={fire}>fire the glitch</ActionButton>
          {g.msg && <Verdict ok={g.msg.ok}>{g.msg.text}</Verdict>}
          <p className="font-mono text-[9.5px] text-white/20">lives {g.lives}</p>
        </div>
      </div>
    </GameShell>
  );
}