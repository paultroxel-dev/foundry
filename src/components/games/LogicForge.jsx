import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import GameShell from "./GameShell";
import { Panel, Select, ActionButton, Verdict } from "./parts";
import { useGameBest } from "@/lib/gameScores";

const ROWS = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({
  a: (i >> 2) & 1,
  b: (i >> 1) & 1,
  c: i & 1,
}));

const OPS = {
  AND: (a, b) => a & b,
  OR: (a, b) => a | b,
  XOR: (a, b) => a ^ b,
  NAND: (a, b) => ((a & b) ? 0 : 1),
  NOR: (a, b) => ((a | b) ? 0 : 1),
};

const ROUNDS = [
  { target: [0, 1, 0, 1, 0, 1, 1, 1], budget: 3, hint: "Two gates: A AND B, then OR with C." },
  { target: [0, 1, 1, 0, 1, 0, 0, 1], budget: 3, hint: "Parity of three is two XORs, in either order." },
  { target: [0, 0, 0, 1, 0, 1, 1, 1], budget: 5, hint: "Majority: (A AND B) OR (C AND (A OR B)) — four gates." },
  { target: [0, 1, 1, 0, 1, 0, 0, 0], budget: 7, hint: "Exactly one: parity AND NOT (A AND B AND C)." },
];

function evaluate(gates, out) {
  return ROWS.map((row) => {
    const sig = { A: row.a, B: row.b, C: row.c };
    gates.forEach((g, i) => {
      sig[`g${i}`] = OPS[g.op]((sig[g.a] ?? 0) & 1, (sig[g.b] ?? 0) & 1);
    });
    return out ? (sig[out] ?? 0) & 1 : 0;
  });
}

export default function LogicForge() {
  const [best, submit] = useGameBest("logic-forge");
  const [round, setRound] = useState(0);
  const [gates, setGates] = useState([]);
  const [out, setOut] = useState("g0");
  const [form, setForm] = useState({ op: "AND", a: "A", b: "B" });
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [status, setStatus] = useState("playing");
  const [msg, setMsg] = useState(null);

  const r = ROUNDS[round];
  const signals = ["A", "B", "C", ...gates.map((_, i) => `g${i}`)];
  const results = useMemo(() => evaluate(gates, out), [gates, out]);
  const matches = results.filter((v, i) => v === r.target[i]).length;

  const restart = () => {
    setRound(0);
    setGates([]);
    setOut("g0");
    setScore(0);
    setLives(3);
    setStatus("playing");
    setMsg(null);
  };

  const addGate = () => {
    if (gates.length >= r.budget) return;
    const next = [...gates, form];
    setGates(next);
    setOut(`g${next.length - 1}`);
    setMsg(null);
  };

  const verify = () => {
    if (matches === 8) {
      const points = 100 + 25 * (r.budget - gates.length);
      const total = score + points;
      setScore(total);
      if (round + 1 >= ROUNDS.length) {
        setStatus("won");
        submit(total);
      } else {
        setRound(round + 1);
        setGates([]);
        setOut("g0");
        setMsg({ ok: true, text: `all eight rows match · +${points}` });
      }
    } else {
      const left = lives - 1;
      setLives(left);
      setMsg({ ok: false, text: `${8 - matches} row(s) still wrong — check the table` });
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
      debrief="The truth table is the specification; gates are one implementation of it."
      onRestart={restart}
    >
      <div className="grid gap-4 lg:grid-cols-[1.05fr_1fr]">
        <Panel
          title="truth table"
          right={
            <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
              {matches}/8 rows match
            </span>
          }
        >
          <div className="grid grid-cols-5 gap-1 font-mono text-[10px]">
            {["A", "B", "C", "want", "got"].map((h) => (
              <span key={h} className="pb-1 text-center text-[8.5px] uppercase tracking-[0.14em] text-white/25">
                {h}
              </span>
            ))}
            {ROWS.map((row, i) => {
              const got = results[i] ?? 0;
              const ok = got === r.target[i];
              return (
                <div key={i} className="col-span-5 grid grid-cols-5 gap-1">
                  {[row.a, row.b, row.c].map((v, k) => (
                    <span
                      key={k}
                      className="rounded border border-white/[0.07] bg-white/[0.02] py-1 text-center text-white/45"
                    >
                      {v}
                    </span>
                  ))}
                  <span className="rounded border border-white/[0.07] bg-white/[0.02] py-1 text-center text-azure/70">
                    {r.target[i]}
                  </span>
                  <span
                    className={cn(
                      "rounded border py-1 text-center",
                      ok
                        ? "border-mint/30 bg-mint/[0.07] text-mint"
                        : "border-ember/40 bg-ember/[0.1] text-ember"
                    )}
                  >
                    {got}
                  </span>
                </div>
              );
            })}
          </div>
        </Panel>

        <div className="grid gap-3">
          <Panel
            title={`gates · ${gates.length}/${r.budget} used`}
            right={
              gates.length > 0 && (
                <button
                  onClick={() => {
                    setGates([]);
                    setOut("g0");
                  }}
                  className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/25 hover:text-ember"
                >
                  clear
                </button>
              )
            }
          >
            <div className="grid gap-1">
              {gates.length === 0 && (
                <p className="font-mono text-[10.5px] text-white/25">no gates yet — add one below</p>
              )}
              {gates.map((g, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex items-center justify-between rounded-md border px-2 py-1 font-mono text-[10.5px]",
                    out === `g${i}`
                      ? "border-mint/35 bg-mint/[0.07] text-mint"
                      : "border-white/[0.07] bg-white/[0.02] text-white/50"
                  )}
                >
                  <span>g{i}</span>
                  <span className="text-white/35">
                    {g.a} {g.op} {g.b}
                  </span>
                  <button
                    onClick={() => setOut(`g${i}`)}
                    className="text-[8.5px] uppercase tracking-[0.12em] text-white/25 hover:text-mint"
                  >
                    output
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-3 grid grid-cols-3 gap-1.5">
              <Select
                label="op"
                value={form.op}
                onChange={(v) => setForm({ ...form, op: v })}
                options={Object.keys(OPS).map((o) => ({ value: o, label: o }))}
              />
              <Select
                label="input a"
                value={form.a}
                onChange={(v) => setForm({ ...form, a: v })}
                options={signals.map((s) => ({ value: s, label: s }))}
              />
              <Select
                label="input b"
                value={form.b}
                onChange={(v) => setForm({ ...form, b: v })}
                options={signals.map((s) => ({ value: s, label: s }))}
              />
            </div>

            <div className="mt-2 flex gap-1.5">
              <ActionButton onClick={addGate} disabled={gates.length >= r.budget} className="flex-1">
                add gate
              </ActionButton>
              <ActionButton onClick={verify} disabled={gates.length === 0} tone="plain">
                verify
              </ActionButton>
            </div>
          </Panel>

          {msg && <Verdict ok={msg.ok}>{msg.text}</Verdict>}
          <p className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/20">
            lives {lives} · output is {out || "none"}
          </p>
        </div>
      </div>
    </GameShell>
  );
}