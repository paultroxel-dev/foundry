import { useState } from "react";
import GameShell from "./GameShell";
import { Panel, ActionButton, Verdict } from "./parts";
import { AnswerInput, useRoundGame, useRoundReset } from "./kit";

// Base conversion, the way a register dump forces it: one direction per round,
// no calculator, and the answer has to be exact.
const ROUNDS = [
  { value: "0x5F3A", ask: "decimal", kind: "dec", answer: 24378, note: "hex → decimal" },
  { value: "0b1011 0110", ask: "hex", kind: "hex", answer: 0xb6, note: "binary → hex" },
  { value: "0754", ask: "decimal", kind: "dec", answer: 492, note: "octal → decimal" },
  { value: "4095", ask: "hex", kind: "hex", answer: 0xfff, note: "decimal → hex" },
  { value: "0xC0DE", ask: "binary, 16 bits", kind: "bin", answer: 0xc0de, note: "hex → binary" },
];

function parse(raw, kind) {
  const s = String(raw)
    .trim()
    .toLowerCase()
    .replace(/[\s_,]/g, "")
    .replace(/^0x/, "")
    .replace(/^0b/, "");
  if (!s) return NaN;
  if (kind === "dec") return /^\d+$/.test(s) ? parseInt(s, 10) : NaN;
  if (kind === "hex") return /^[0-9a-f]+$/.test(s) ? parseInt(s, 16) : NaN;
  return /^[01]+$/.test(s) ? parseInt(s, 2) : NaN;
}

export default function BaseBazaar() {
  const g = useRoundGame("base-bazaar", ROUNDS.length);
  const r = ROUNDS[g.round];
  const [answer, setAnswer] = useState("");

  useRoundReset(g.round, () => setAnswer(""));

  const check = () => {
    const n = parse(answer, r.kind);
    if (Number.isNaN(n)) return g.miss("that is not a valid number in the base asked for");
    if (n === r.answer) return g.next(100, `correct · +100`);
    g.miss(`${answer.trim()} is not ${r.value} in ${r.ask}`);
  };

  const placeholder =
    r.kind === "hex" ? "e.g. 1A2B" : r.kind === "bin" ? "e.g. 1100 0000" : "e.g. 1024";

  return (
    <GameShell
      round={g.round}
      rounds={ROUNDS.length}
      score={g.score}
      best={g.best}
      status={g.status}
      hint="Split by nibbles: each hex digit is exactly four bits, and octal digits are three. Convert the groups, not the whole number."
      debrief="Bases are not arithmetic, they are grouping. A register is a pattern of bits; hex and octal are just ways of writing that pattern without counting."
      onRestart={g.restart}
    >
      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <Panel title={r.note}>
          <p className="break-all font-mono text-[26px] tracking-[0.04em] text-mint/90">{r.value}</p>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-white/30">
            write it in {r.ask}
          </p>
        </Panel>

        <div className="grid gap-3 self-start">
          <AnswerInput
            value={answer}
            onChange={setAnswer}
            onSubmit={check}
            placeholder={placeholder}
            cta="convert"
          />
          {g.msg && <Verdict ok={g.msg.ok}>{g.msg.text}</Verdict>}
          <ActionButton tone="plain" onClick={() => g.miss("you asked the bench for the answer")}>
            skip (costs a life)
          </ActionButton>
          <p className="font-mono text-[9.5px] text-white/20">lives {g.lives}</p>
        </div>
      </div>
    </GameShell>
  );
}