import { useEffect, useState } from "react";
import { Crosshair, RotateCcw } from "lucide-react";
import PageHead from "@/components/playground/PageHead";
import { TRACE_ROUNDS } from "@/content/playground";
import { bestScore, recordScore } from "@/lib/gameScores";
import { cn } from "@/lib/utils";

const GAME = "trace-hunt";

/** One leakage point in a noisy trace. Pick the sample that carries the key. */
export default function TraceHunt() {
  const [round, setRound] = useState(0);
  const [pick, setPick] = useState(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);

  useEffect(() => {
    setBest(bestScore(GAME));
  }, []);

  const current = TRACE_ROUNDS[round];
  const peak = Math.max(...current.samples);

  const choose = (index) => {
    if (pick !== null) return;
    setPick(index);
    if (index === current.leak) {
      const next = score + 2;
      setScore(next);
      if (round === TRACE_ROUNDS.length - 1) setBest(recordScore(GAME, next));
    } else if (round === TRACE_ROUNDS.length - 1) {
      setBest(recordScore(GAME, score));
    }
  };

  const advance = () => {
    setPick(null);
    setRound((r) => (r + 1) % TRACE_ROUNDS.length);
    if (round === TRACE_ROUNDS.length - 1) setScore(0);
  };

  const restart = () => {
    setRound(0);
    setPick(null);
    setScore(0);
  };

  const finished = pick !== null && round === TRACE_ROUNDS.length - 1;

  return (
    <PageHead
      kicker="side channel"
      title="Trace hunt"
      blurb="Sixteen samples, one of them carrying the key byte. Click the sample you would point the model at. Two points if you find it first time."
      icon={Crosshair}
      right={
        <div className="flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.12em] text-white/30">
          <span>
            score <span className="text-mint/85">{score}</span>
          </span>
          <span>
            best <span className="text-white/50">{best}</span>
          </span>
        </div>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-5">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-mint/70">
              {current.label}
            </p>
            <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
              round {round + 1} of {TRACE_ROUNDS.length}
            </span>
          </div>

          <div className="mt-4 flex h-[190px] items-end gap-1.5">
            {current.samples.map((value, i) => {
              const chosen = pick === i;
              const isLeak = i === current.leak;
              const revealed = pick !== null;
              return (
                <button
                  key={i}
                  onClick={() => choose(i)}
                  aria-label={`Sample ${i + 1}`}
                  className={cn(
                    "group flex h-full flex-1 flex-col justify-end rounded-t transition-colors",
                    revealed && isLeak && "bg-mint/[0.12]",
                    revealed && chosen && !isLeak && "bg-ember/[0.12]"
                  )}
                >
                  <span
                    className={cn(
                      "w-full rounded-t",
                      revealed && isLeak
                        ? "bg-mint"
                        : revealed && chosen
                          ? "bg-ember"
                          : "bg-azure/35 group-hover:bg-azure/60"
                    )}
                    style={{ height: `${Math.max(4, (value / peak) * 100)}%` }}
                  />
                  <span className="mt-1 text-center font-mono text-[8px] text-white/20">{i}</span>
                </button>
              );
            })}
          </div>

          <p className="mt-3 font-mono text-[10px] text-white/25">
            amplitude, arbitrary units · hover a sample to see its index
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-4">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
            what you picked
          </p>

          {pick === null ? (
            <p className="mt-3 text-[12.5px] leading-relaxed text-foreground/55">{current.hint}</p>
          ) : (
            <div className="mt-3 grid gap-2">
              <p
                className={cn(
                  "font-mono text-[10px] uppercase tracking-[0.12em]",
                  pick === current.leak ? "text-mint" : "text-ember"
                )}
              >
                {pick === current.leak
                  ? `sample ${pick} is the leak`
                  : `sample ${pick} is arithmetic; the leak is sample ${current.leak}`}
              </p>
              <p className="text-[12.5px] leading-relaxed text-foreground/60">{current.explain}</p>

              {finished ? (
                <div className="mt-2 border-t border-white/[0.06] pt-3">
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/40">
                    run finished · {score} points
                  </p>
                  <button
                    onClick={restart}
                    className="mt-3 flex items-center gap-1.5 rounded-full border border-white/12 px-3.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/45 hover:text-white/80"
                  >
                    <RotateCcw className="h-3 w-3" /> run it again
                  </button>
                </div>
              ) : (
                <button
                  onClick={advance}
                  className="mt-2 w-fit rounded-full bg-mint px-4 py-1.5 text-[12.5px] font-medium text-ink hover:bg-mint/85"
                >
                  next trace
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </PageHead>
  );
}