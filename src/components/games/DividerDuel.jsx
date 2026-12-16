import { useState } from "react";
import GameShell from "./GameShell";
import { Panel, Readout, Select, ActionButton, Verdict } from "./parts";
import { useGameBest } from "@/lib/gameScores";

const E12 = [1, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];
const VALUES = [100, 1000, 10000].flatMap((dec) => E12.map((m) => Math.round(m * dec)));

const ROUNDS = [
  {
    vin: 5,
    rl: 1e6,
    target: 2.5,
    tol: 0.03,
    hint: "A megaohm load barely loads a 10 k divider: R1 = R2 = 10k gives 2.487 V.",
  },
  {
    vin: 5,
    rl: 100000,
    target: 1.65,
    tol: 0.03,
    hint: "1.65 V is a third of 5 V, so R2 is half of R1 — but 100 k in parallel pulls it down. Try 1k and 2k.",
  },
  {
    vin: 12,
    rl: 4700,
    target: 3.3,
    tol: 0.04,
    maxCurrent: 0.005,
    hint: "Stiff enough to drive a 4.7 k load, loose enough to stay under 5 mA: 1.8k and 820 is one answer.",
  },
];

const fmtR = (v) => (v >= 1000 ? `${(v / 1000).toFixed(v % 1000 ? 1 : 0)}k` : `${v}`);

export default function DividerDuel() {
  const [best, submit] = useGameBest("divider-duel");
  const [round, setRound] = useState(0);
  const [r1, setR1] = useState(10000);
  const [r2, setR2] = useState(10000);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [status, setStatus] = useState("playing");
  const [msg, setMsg] = useState(null);

  const r = ROUNDS[round];
  const rp = (r2 * r.rl) / (r2 + r.rl);
  const vout = (r.vin * rp) / (r1 + rp);
  const unloaded = (r.vin * r2) / (r1 + r2);
  const current = r.vin / (r1 + rp);
  const power = current * current * r1;
  const err = Math.abs(vout - r.target) / r.target;
  const overCurrent = r.maxCurrent ? current > r.maxCurrent : false;
  const passing = err <= r.tol && !overCurrent;

  const restart = () => {
    setRound(0);
    setR1(10000);
    setR2(10000);
    setScore(0);
    setLives(3);
    setStatus("playing");
    setMsg(null);
  };

  const verify = () => {
    if (passing) {
      const points = 100 + Math.round(50 * (1 - err / r.tol));
      const total = score + points;
      setScore(total);
      if (round + 1 >= ROUNDS.length) {
        setStatus("won");
        submit(total);
      } else {
        setRound(round + 1);
        setMsg({ ok: true, text: `inside tolerance · +${points}` });
      }
    } else {
      const left = lives - 1;
      setLives(left);
      setMsg({
        ok: false,
        text: overCurrent
          ? `over the current budget by ${((current - r.maxCurrent) * 1000).toFixed(1)} mA`
          : `${(err * 100).toFixed(1)}% off target — the load is part of the divider`,
      });
      if (left <= 0) {
        setStatus("lost");
        submit(score);
      }
    }
  };

  return (
    <GameShell
      round={round}
      rounds={ROUNDS.length}
      score={score}
      best={best}
      status={status}
      hint={r.hint}
      debrief="Every divider is a loaded divider; accuracy is bought with current and paid for in heat."
      onRestart={restart}
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="grid gap-3">
          <Panel title={`source · ${r.vin} V into ${fmtR(r.rl)} Ω`}>
            <div className="grid grid-cols-2 gap-2">
              <Select
                label="R1 (top)"
                value={r1}
                onChange={(v) => setR1(Number(v))}
                options={VALUES.map((v) => ({ value: v, label: `${fmtR(v)}Ω` }))}
              />
              <Select
                label="R2 (bottom)"
                value={r2}
                onChange={(v) => setR2(Number(v))}
                options={VALUES.map((v) => ({ value: v, label: `${fmtR(v)}Ω` }))}
              />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-1.5">
              <Readout
                label="vout loaded"
                value={vout.toFixed(3)}
                unit="V"
                tone={passing ? "ok" : "bad"}
              />
              <Readout label="vout unloaded" value={unloaded.toFixed(3)} unit="V" />
              <Readout
                label="error"
                value={(err * 100).toFixed(1)}
                unit="%"
                tone={err <= r.tol ? "ok" : "bad"}
              />
              <Readout
                label="divider current"
                value={(current * 1000).toFixed(2)}
                unit="mA"
                tone={overCurrent ? "bad" : "flat"}
              />
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
              <span>
                target {r.target} V ±{(r.tol * 100).toFixed(0)}%
              </span>
              <span>P(R1) {(power * 1000).toFixed(1)} mW</span>
              {r.maxCurrent && <span>budget {(r.maxCurrent * 1000).toFixed(0)} mA</span>}
            </div>
          </Panel>

          <ActionButton onClick={verify}>measure the output</ActionButton>
          {msg && <Verdict ok={msg.ok}>{msg.text}</Verdict>}
        </div>

        <Panel title="the trade you are making">
          <div className="grid gap-2 font-mono text-[10.5px] leading-relaxed text-white/40">
            <p>
              Lower resistors load the source less, so the output tracks the ratio more closely — and
              the divider draws more current doing it.
            </p>
            <p>
              The unloaded figure on the left is the number people calculate. The loaded figure is the
              number the ADC sees.
            </p>
            <p className="text-white/25">
              lives {lives} · round {Math.min(round + 1, ROUNDS.length)} of {ROUNDS.length}
            </p>
          </div>
        </Panel>
      </div>
    </GameShell>
  );
}