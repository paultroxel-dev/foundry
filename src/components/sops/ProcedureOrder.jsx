import { useEffect, useMemo, useState } from "react";
import { Check, ListOrdered, RotateCcw, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

// Deterministic shuffle: same order on the server and the client, so the page
// hydrates cleanly and a reload is not a new game.
function shuffle(list, seedText) {
  let seed = 0;
  for (let i = 0; i < seedText.length; i += 1) seed = (seed * 31 + seedText.charCodeAt(i)) % 2147483647;
  const out = list.map((value, index) => ({ value, index }));
  for (let i = out.length - 1; i > 0; i -= 1) {
    seed = (seed * 1103515245 + 12345) % 2147483647;
    const j = seed % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * The procedure as a game: pick the next step in the right order.
 * Uses the SOP's own steps, so it works on every procedure in the app.
 */
export default function ProcedureOrder({ sop }) {
  const steps = sop.steps || [];
  const pool = useMemo(() => shuffle(steps, sop.id), [steps, sop.id]);
  const [placed, setPlaced] = useState([]);
  const [wrong, setWrong] = useState(null);
  const [misses, setMisses] = useState(0);

  const next = placed.length;
  const complete = next === steps.length && steps.length > 0;

  useEffect(() => {
    if (!complete) return;
    import("canvas-confetti").then(({ default: confetti }) => {
      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.7 },
        colors: ["#5eead4", "#a78bfa", "#fbbf24"],
      });
    });
  }, [complete]);

  if (steps.length < 3) return null;

  const pick = (item) => {
    if (item.index === next) {
      setPlaced((p) => [...p, item.index]);
      setWrong(null);
    } else {
      setWrong(item.index);
      setMisses((m) => m + 1);
    }
  };

  const remaining = pool.filter((item) => !placed.includes(item.index));

  return (
    <section className="mt-12 border-t border-white/[0.07] pt-8">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-azure/70">
          <ListOrdered className="h-3 w-3" /> procedure run · order it without the hardware
        </p>
        <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
          {placed.length}/{steps.length} placed · {misses} misses
        </span>
      </div>

      <p className="mt-2 max-w-2xl text-[12.5px] leading-relaxed text-muted-foreground">
        Pick the step that comes next. The order is the procedure: a step taken early is how a board
        gets shorted, and a step taken late is how a fault gets misdiagnosed.
      </p>

      <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
        <div
          className="h-full rounded-full bg-azure transition-all duration-500"
          style={{ width: `${(placed.length / steps.length) * 100}%` }}
        />
      </div>

      {placed.length > 0 && (
        <ol className="mt-5 grid gap-2">
          {placed.map((idx, i) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 rounded-lg border border-azure/20 bg-azure/[0.05] px-3 py-2"
            >
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-azure" />
              <span className="min-w-0">
                <span className="block font-mono text-[9.5px] uppercase tracking-[0.12em] text-azure/60">
                  step {i + 1}
                </span>
                <span className="block text-[12.5px] leading-snug text-foreground/80">
                  {steps[idx].title}
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}

      {!complete ? (
        <div className="mt-5">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
            which step is number {next + 1}?
          </p>
          <div className="mt-3 grid gap-2">
            {remaining.map((item) => (
              <button
                key={item.index}
                aria-label={steps[item.index].title}
                onClick={() => pick(item)}
                className={cn(
                  "rounded-lg border px-3 py-2 text-left text-[12.5px] leading-snug transition-colors",
                  wrong === item.index
                    ? "border-ember/45 bg-ember/[0.06] text-ember"
                    : "border-white/[0.08] text-foreground/70 hover:border-azure/35 hover:text-foreground"
                )}
              >
                {steps[item.index].title}
              </button>
            ))}
          </div>
          {wrong !== null && (
            <p className="mt-3 border-l-2 border-ember/40 pl-3 text-[12px] leading-relaxed text-white/45">
              Not yet. That step depends on something earlier in the procedure. Read the step's
              checkpoint and work backwards from what it needs.
            </p>
          )}
        </div>
      ) : (
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-mint/25 bg-mint/[0.06] px-4 py-3">
          <Trophy className="h-4 w-4 text-mint" />
          <p className="text-[13px] text-mint">
            Procedure in order. {misses === 0 ? "Clean run, no misses." : `${misses} miss${misses === 1 ? "" : "es"} on the way.`}
          </p>
          <button
            onClick={() => {
              setPlaced([]);
              setMisses(0);
              setWrong(null);
            }}
            className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/45 hover:text-white/80"
          >
            <RotateCcw className="h-3 w-3" /> run again
          </button>
        </div>
      )}
    </section>
  );
}