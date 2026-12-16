import { useState } from "react";
import GameShell from "./GameShell";
import { Panel, Verdict } from "./parts";
import { AnswerInput, Spec, useRoundGame, useRoundReset } from "./kit";

// Pointer arithmetic is multiplication you have to do in your head: base plus
// index times stride plus field offset, with the type deciding the stride.
const ROUNDS = [
  {
    ask: "address of arr[3].value",
    base: "0x2000",
    detail: "struct { uint16_t id; uint8_t flags; uint32_t value; } — size 8, value at +4",
    answer: 0x201c,
    work: "0x2000 + 3·8 + 4 = 0x201C",
    hint: "Index times the struct size, then add the field offset. The size is what sizeof() returns, not the sum of the fields.",
  },
  {
    ask: "address of arr[5].flags",
    base: "0x1000",
    detail: "struct { uint32_t id; uint32_t rate; uint8_t flags; uint8_t pad[3]; } — size 12, flags at +8",
    answer: 0x1044,
    work: "0x1000 + 5·12 + 8 = 0x1044",
    hint: "Twelve bytes per element, five elements, then the field offset.",
  },
  {
    ask: "value of the uint16_t at 0x3007",
    base: "0x3000",
    detail: "little-endian dump: 0x3000: 11 22 33 44 55 66 77 34 12 99",
    answer: 0x1234,
    work: "bytes 34 12 little-endian → 0x1234",
    hint: "Count to the seventh byte, then remember which byte is the low half.",
  },
  {
    ask: "value of p after p += 3",
    base: "0x4000",
    detail: "uint32_t *p = (uint32_t *)0x4000; p += 3;",
    answer: 0x400c,
    work: "0x4000 + 3·4 = 0x400C",
    hint: "Pointer arithmetic is in elements, not bytes. A uint32_t is four.",
  },
];

function parseHex(raw) {
  const s = String(raw)
    .trim()
    .toLowerCase()
    .replace(/[\s_,]/g, "")
    .replace(/^0x/, "");
  return /^[0-9a-f]+$/.test(s) ? parseInt(s, 16) : NaN;
}

export default function PointerPursuit() {
  const g = useRoundGame("pointer-pursuit", ROUNDS.length);
  const r = ROUNDS[g.round];
  const [answer, setAnswer] = useState("");
  const [showWork, setShowWork] = useState(false);

  useRoundReset(g.round, () => {
    setAnswer("");
    setShowWork(false);
  });

  const check = () => {
    const n = parseHex(answer);
    if (Number.isNaN(n)) return g.miss("that is not a hexadecimal address");
    if (n === r.answer) return g.next(100, "correct · +100");
    g.miss(`0x${n.toString(16).toUpperCase()} is not where that field lives`);
  };

  return (
    <GameShell
      round={g.round}
      rounds={ROUNDS.length}
      score={g.score}
      best={g.best}
      status={g.status}
      hint={r.hint}
      debrief="Every out-of-bounds write is a wrong multiplication. The compiler does the same arithmetic with a stride you never looked up."
      onRestart={g.restart}
    >
      <div className="grid gap-4 lg:grid-cols-[1.05fr_1fr]">
        <div className="grid gap-3">
          <Panel title="target">
            <p className="font-mono text-[13px] text-mint/85">{r.ask}</p>
            <p className="mt-2 font-mono text-[10.5px] leading-relaxed text-white/40">{r.detail}</p>
          </Panel>
          <Panel title="base">
            <p className="font-mono text-[22px] tracking-[0.04em] text-white/75">{r.base}</p>
          </Panel>
        </div>

        <div className="grid gap-3 self-start">
          <AnswerInput value={answer} onChange={setAnswer} onSubmit={check} placeholder="0x…" cta="dereference" />
          {g.msg && <Verdict ok={g.msg.ok}>{g.msg.text}</Verdict>}
          <Spec
            items={[
              ["format", "hexadecimal"],
              ["hint", "index · stride + offset"],
            ]}
          />
          <button
            onClick={() => setShowWork(true)}
            className="rounded-lg border border-white/[0.1] px-3 py-2 text-left font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/40 transition-colors hover:border-amber/40 hover:text-amber"
          >
            {showWork ? r.work : "show the arithmetic"}
          </button>
          <p className="font-mono text-[9.5px] text-white/20">lives {g.lives}</p>
        </div>
      </div>
    </GameShell>
  );
}