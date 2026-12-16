import { useState } from "react";
import GameShell from "./GameShell";
import { Panel, Verdict } from "./parts";
import { AnswerInput, Spec, useRoundGame, useRoundReset } from "./kit";

// The same four bytes are a different number depending on the machine. Two
// rounds are integers, two are IEEE-754 floats read from the same dump.
const ROUNDS = [
  {
    ask: "the 32-bit word",
    order: "little-endian",
    bytes: [0x78, 0x56, 0x34, 0x12],
    answer: 0x12345678,
    kind: "hex",
    work: "12 34 56 78 → 0x12345678",
    hint: "Little-endian means the lowest address holds the least significant byte.",
  },
  {
    ask: "the 32-bit word",
    order: "big-endian",
    bytes: [0xde, 0xad, 0xbe, 0xef],
    answer: 0xdeadbeef,
    kind: "hex",
    work: "DE AD BE EF → 0xDEADBEEF",
    hint: "Big-endian reads the dump left to right as the number.",
  },
  {
    ask: "the float",
    order: "little-endian",
    bytes: [0x00, 0x00, 0x80, 0x3f],
    answer: 1,
    kind: "float",
    work: "0x3F800000 = 1.0",
    hint: "0x3F800000 is the canonical 1.0: exponent 127, mantissa zero.",
  },
  {
    ask: "the float",
    order: "little-endian",
    bytes: [0x00, 0x00, 0x20, 0x41],
    answer: 10,
    kind: "float",
    work: "0x41200000 = 10.0",
    hint: "Exponent 0x82 means 2^3, mantissa 0.25 — 8 × 1.25.",
  },
];

export default function EndianEnigma() {
  const g = useRoundGame("endian-enigma", ROUNDS.length);
  const r = ROUNDS[g.round];
  const [answer, setAnswer] = useState("");
  const [showWork, setShowWork] = useState(false);

  useRoundReset(g.round, () => {
    setAnswer("");
    setShowWork(false);
  });

  const check = () => {
    const raw = String(answer).trim().toLowerCase().replace(/[\s_,]/g, "").replace(/^0x/, "");
    if (!raw) return g.miss("nothing to read");
    if (r.kind === "float") {
      const n = Number(raw);
      if (Number.isNaN(n)) return g.miss("that is not a decimal number");
      if (Math.abs(n - r.answer) < 1e-6) return g.next(100, "correct · +100");
      return g.miss(`${n} is not what that bit pattern means`);
    }
    if (!/^[0-9a-f]+$/.test(raw)) return g.miss("that is not a hexadecimal value");
    if (parseInt(raw, 16) === r.answer) return g.next(100, "correct · +100");
    g.miss(`0x${raw.toUpperCase()} is not the word in that dump`);
  };

  const word = r.order === "little-endian"
    ? [...r.bytes].reverse().reduce((a, b) => (a << 8) | b, 0) >>> 0
    : r.bytes.reduce((a, b) => (a << 8) | b, 0) >>> 0;

  return (
    <GameShell
      round={g.round}
      rounds={ROUNDS.length}
      score={g.score}
      best={g.best}
      status={g.status}
      hint={r.hint}
      debrief="Endianness is a convention, not a property of the bytes. The same dump is a valid integer, a valid float and a valid pointer, and the type is what decides which."
      onRestart={g.restart}
    >
      <div className="grid gap-4 lg:grid-cols-[1.05fr_1fr]">
        <div className="grid gap-3">
          <Panel
            title="memory dump"
            right={
              <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
                {r.order}
              </span>
            }
          >
            <div className="grid grid-cols-4 gap-1.5">
              {r.bytes.map((b, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-white/[0.08] bg-white/[0.02] px-2 py-2 text-center"
                >
                  <p className="font-mono text-[8px] uppercase tracking-[0.1em] text-white/20">
                    +{i}
                  </p>
                  <p className="font-mono text-[14px] text-mint/85">
                    {b.toString(16).toUpperCase().padStart(2, "0")}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-2 font-mono text-[9.5px] text-white/20">
              read as {r.ask} · {r.order}
            </p>
          </Panel>
          <Panel title="as a word">
            <p className="font-mono text-[18px] tracking-[0.04em] text-white/60">
              0x{word.toString(16).toUpperCase().padStart(8, "0")}
            </p>
          </Panel>
        </div>

        <div className="grid gap-3 self-start">
          <AnswerInput
            value={answer}
            onChange={setAnswer}
            onSubmit={check}
            placeholder={r.kind === "float" ? "e.g. 1.0" : "0x…"}
            cta="interpret"
          />
          {g.msg && <Verdict ok={g.msg.ok}>{g.msg.text}</Verdict>}
          <Spec
            items={[
              ["type", r.kind === "float" ? "IEEE-754 binary32" : "uint32_t"],
              ["byte order", r.order],
            ]}
          />
          <button
            onClick={() => setShowWork(true)}
            className="rounded-lg border border-white/[0.1] px-3 py-2 text-left font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/40 transition-colors hover:border-amber/40 hover:text-amber"
          >
            {showWork ? r.work : "show the reading"}
          </button>
          <p className="font-mono text-[9.5px] text-white/20">lives {g.lives}</p>
        </div>
      </div>
    </GameShell>
  );
}