import { useState } from "react";
import GameShell from "./GameShell";
import { Panel, Verdict } from "./parts";
import { AnswerInput, useRoundGame, useRoundReset } from "./kit";

// Modular exponentiation by hand. The chain in the hint is the square-and-
// multiply ladder; the answer is the last reduction.
const ROUNDS = [
  {
    q: "7^5 mod 13",
    answer: 11,
    chain: "7² = 49 ≡ 10 · 7⁴ ≡ 10² = 100 ≡ 9 · 7⁵ = 9·7 = 63 ≡ 11",
  },
  {
    q: "3^7 mod 11",
    answer: 9,
    chain: "3² ≡ 9 · 3⁴ ≡ 81 ≡ 4 · 3⁷ = 3⁴·3²·3 = 4·9·3 = 108 ≡ 9",
  },
  {
    q: "2^10 mod 17",
    answer: 4,
    chain: "2⁴ = 16 ≡ −1 · 2⁸ ≡ 1 · 2¹⁰ = 2⁸·2² = 4",
  },
  {
    q: "5^6 mod 7",
    answer: 1,
    chain: "5² ≡ 4 · 5⁴ ≡ 2 · 5⁶ = 5⁴·5² = 2·4 = 8 ≡ 1",
  },
  {
    q: "the inverse of 5 mod 17",
    answer: 7,
    chain: "find x with 5x ≡ 1 (mod 17): 5·7 = 35 = 2·17 + 1",
  },
];

export default function ModuloMine() {
  const g = useRoundGame("modulo-mine", ROUNDS.length);
  const r = ROUNDS[g.round];
  const [answer, setAnswer] = useState("");
  const [showChain, setShowChain] = useState(false);

  useRoundReset(g.round, () => {
    setAnswer("");
    setShowChain(false);
  });

  const check = () => {
    const n = parseInt(String(answer).trim().replace(/[\s_,]/g, ""), 10);
    if (Number.isNaN(n)) return g.miss("that is not an integer");
    if (n === r.answer) return g.next(100, "correct · +100");
    g.miss(`${n} is not the least non-negative residue`);
  };

  return (
    <GameShell
      round={g.round}
      rounds={ROUNDS.length}
      score={g.score}
      best={g.best}
      status={g.status}
      hint="Square and reduce after every step: keep the numbers small and the ladder short. Reduce at the end and you will be doing arithmetic on six-digit numbers."
      debrief="Every public-key operation on the bench is this ladder. Reduce early, keep residues small, and the whole thing fits in a register."
      onRestart={g.restart}
    >
      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <Panel title="compute">
          <p className="font-mono text-[24px] tracking-[0.02em] text-mint/90">{r.q}</p>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-white/30">
            answer is the least non-negative residue
          </p>
          {showChain && (
            <p className="mt-3 rounded-md border border-white/[0.07] bg-white/[0.02] px-2 py-1.5 font-mono text-[10.5px] leading-relaxed text-white/45">
              {r.chain}
            </p>
          )}
        </Panel>

        <div className="grid gap-3 self-start">
          <AnswerInput value={answer} onChange={setAnswer} onSubmit={check} placeholder="an integer" cta="reduce" />
          {g.msg && <Verdict ok={g.msg.ok}>{g.msg.text}</Verdict>}
          <button
            onClick={() => setShowChain(true)}
            className="rounded-lg border border-white/[0.1] px-3 py-2 text-left font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/40 transition-colors hover:border-amber/40 hover:text-amber"
          >
            show the ladder
          </button>
          <p className="font-mono text-[9.5px] text-white/20">lives {g.lives}</p>
        </div>
      </div>
    </GameShell>
  );
}