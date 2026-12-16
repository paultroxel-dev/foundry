import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import GameShell from "./GameShell";
import { Panel, Readout, ActionButton, Verdict, Bar } from "./parts";
import { useGameBest } from "@/lib/gameScores";

// A deterministic stand-in for the AES S-box: the model only needs a non-linear
// mapping from the key guess to a Hamming weight.
const SBOX = Array.from({ length: 256 }, (_, x) => {
  let v = x ^ (x >>> 4);
  v = (v * 0x45) & 0xff;
  v ^= v >>> 3;
  v = (v * 0x2b) & 0xff;
  v ^= v >>> 2;
  return v & 0xff;
});

const hw = (x) => {
  let n = 0;
  let v = x;
  while (v) {
    n += v & 1;
    v >>= 1;
  }
  return n;
};

function mulberry32(a) {
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function correlation(xs, ys) {
  const n = xs.length;
  if (!n) return 0;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let dx = 0;
  let dy = 0;
  for (let i = 0; i < n; i++) {
    const a = xs[i] - mx;
    const b = ys[i] - my;
    num += a * b;
    dx += a * a;
    dy += b * b;
  }
  return num / (Math.sqrt(dx * dy) || 1);
}

const ROUNDS = [
  { key: 0x3a, noise: 0.5, hint: "Two hundred traces already separate the leader. Look at the gap, not the top value." },
  { key: 0x91, noise: 1.6, hint: "More noise: collect until the leader is twice the runner-up, then commit." },
  { key: 0xc4, noise: 3.2, hint: "At this noise floor the ranking reshuffles early. Wait for a leader that stays put." },
];

export default function TraceHunter() {
  const [best, submit] = useGameBest("trace-hunter");
  const [round, setRound] = useState(0);
  const [traces, setTraces] = useState([]);
  const [seed, setSeed] = useState(1);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [status, setStatus] = useState("playing");
  const [msg, setMsg] = useState(null);

  const r = ROUNDS[round];

  const candidates = useMemo(() => {
    if (traces.length < 20) return [];
    const samples = traces.map((t) => t.sample);
    const all = [];
    for (let g = 0; g < 256; g++) {
      const model = traces.map((t) => hw(SBOX[t.p ^ g]));
      all.push({ guess: g, corr: Math.abs(correlation(model, samples)) });
    }
    all.sort((a, b) => b.corr - a.corr);
    return all.slice(0, 6);
  }, [traces]);

  const collect = () => {
    if (traces.length >= 2000) return;
    const rnd = mulberry32(seed * 7919 + round * 104729 + 13);
    const batch = [];
    for (let i = 0; i < 200; i++) {
      const p = Math.floor(rnd() * 256);
      const noise = (rnd() + rnd() + rnd() - 1.5) * 2 * r.noise;
      batch.push({ p, sample: hw(SBOX[p ^ r.key]) + noise });
    }
    setTraces((t) => [...t, ...batch]);
    setSeed((s) => s + 1);
    setMsg(null);
  };

  const commit = (guess) => {
    if (guess === r.key) {
      const points = Math.max(30, 140 - Math.floor(traces.length / 40));
      const total = score + points;
      setScore(total);
      setTraces([]);
      if (round + 1 >= ROUNDS.length) {
        setStatus("won");
        submit(total);
      } else {
        setRound(round + 1);
        setMsg({ ok: true, text: `key byte 0x${guess.toString(16)} · +${points}` });
      }
    } else {
      const left = lives - 1;
      setLives(left);
      setMsg({ ok: false, text: `0x${guess.toString(16)} was noise — the leader was not resolved yet` });
      if (left <= 0) {
        setStatus("lost");
        submit(score);
      }
    }
  };

  const restart = () => {
    setRound(0);
    setTraces([]);
    setSeed(1);
    setScore(0);
    setLives(3);
    setStatus("playing");
    setMsg(null);
  };

  return (
    <GameShell
      round={round}
      rounds={ROUNDS.length}
      score={score}
      best={best}
      status={status}
      hint={r.hint}
      debrief="A side-channel attack is a statistics problem with a deadline: separability from noise on the traces you can afford."
      onRestart={restart}
    >
      <div className="grid gap-4 lg:grid-cols-[1.05fr_1fr]">
        <div className="grid gap-3">
          <div className="grid grid-cols-3 gap-1.5">
            <Readout label="traces" value={traces.length} />
            <Readout label="noise σ" value={r.noise.toFixed(1)} />
            <Readout
              label="separation"
              value={
                candidates.length > 1
                  ? (candidates[0].corr / (candidates[1].corr || 0.001)).toFixed(2)
                  : "—"
              }
              unit="×"
              tone={candidates.length > 1 && candidates[0].corr > candidates[1].corr * 1.4 ? "ok" : "flat"}
            />
          </div>

          <Panel title="candidates by correlation">
            <div className="grid gap-1.5">
              {candidates.length === 0 && (
                <p className="font-mono text-[10.5px] text-white/25">
                  collect traces to rank the key guesses
                </p>
              )}
              {candidates.map((c, i) => (
                <button
                  key={c.guess}
                  onClick={() => commit(c.guess)}
                  className={cn(
                    "group rounded-lg border px-2.5 py-1.5 text-left transition-colors",
                    i === 0
                      ? "border-mint/35 bg-mint/[0.07] hover:bg-mint/[0.12]"
                      : "border-white/[0.08] bg-white/[0.02] hover:border-white/25"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-white/70">
                      0x{c.guess.toString(16).padStart(2, "0")}
                    </span>
                    <span className="font-mono text-[10px] text-white/35">{c.corr.toFixed(3)}</span>
                  </div>
                  <div className="mt-1">
                    <Bar value={c.corr} max={Math.max(0.05, candidates[0].corr)} tone={i === 0 ? "mint" : "amber"} />
                  </div>
                </button>
              ))}
            </div>
          </Panel>

          <div className="flex gap-1.5">
            <ActionButton onClick={collect} className="flex-1">
              collect 200 traces
            </ActionButton>
            <ActionButton
              onClick={() => {
                setTraces([]);
                setMsg(null);
              }}
              tone="plain"
            >
              discard
            </ActionButton>
          </div>

          {msg && <Verdict ok={msg.ok}>{msg.text}</Verdict>}
        </div>

        <Panel title="what the model is doing">
          <div className="grid gap-2 font-mono text-[10.5px] leading-relaxed text-white/40">
            <p>
              Each trace is one random plaintext byte, the Hamming weight of a stand-in S-box output
              under the real key, plus noise.
            </p>
            <p>
              For every candidate key byte, the bench correlates its own model of that weight against
              the measured samples. The correct guess correlates; the other 255 do not — eventually.
            </p>
            <p className="text-white/25">
              Click a candidate to commit. A wrong commit costs a life, and every trace you collect
              costs points, so the decision is when to stop.
            </p>
            <p className="text-white/20">lives {lives}</p>
          </div>
        </Panel>
      </div>
    </GameShell>
  );
}