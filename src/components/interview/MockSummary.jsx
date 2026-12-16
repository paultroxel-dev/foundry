import { RotateCcw } from "lucide-react";
import { averageOf, bandFor } from "@/lib/interviewScore";

/** The end of the round: the average, every mark, and the gap that kept repeating. */
export default function MockSummary({ history, total, onAgain }) {
  const average = averageOf(history);
  const band = bandFor(average);
  const gaps = [...new Set(history.flatMap((h) => h.gaps || []))].slice(0, 6);
  const best = [...history].sort((a, b) => b.score - a.score)[0];

  return (
    <div className="grid gap-3">
      <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-end gap-3">
            <p className={`font-heading text-[46px] leading-none tracking-tight ${band.tone}`}>
              {average ?? "—"}
            </p>
            <div className="pb-1.5">
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">
                average over {history.length} of {total}
              </p>
              <p className={`mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] ${band.tone}`}>
                {band.label}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onAgain}
            className="flex items-center gap-1.5 rounded-full border border-white/[0.12] px-4 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/50 transition-colors hover:border-mint/40 hover:text-mint"
          >
            <RotateCcw className="h-3 w-3" />
            another round
          </button>
        </div>

        <p className="mt-3 text-[13px] leading-relaxed text-foreground/60">
          {average == null
            ? "Nothing was marked, so there is no average to read."
            : average >= 70
              ? "That would hold up in a real loop. Tighten the answers you marked lowest and the average moves on its own."
              : "The marks are honest, which is the point. Read the strongest version for each low answer, then run the same question again."}
        </p>
      </div>

      <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-4">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">
          every answer this round
        </p>
        <ul className="mt-2 grid gap-2">
          {history.map((h) => {
            const b = bandFor(h.score);
            return (
              <li
                key={h.id}
                className="flex items-start justify-between gap-3 border-b border-white/[0.05] pb-2 last:border-0 last:pb-0"
              >
                <span className="text-[12.5px] leading-relaxed text-foreground/65">{h.q}</span>
                <span className={`shrink-0 font-mono text-[12px] ${b.tone}`}>{h.score}</span>
              </li>
            );
          })}
        </ul>
        {best && history.length > 1 && best.score >= 50 && (
          <p className="mt-3 font-mono text-[9.5px] uppercase leading-relaxed tracking-[0.1em] text-mint/60">
            strongest · {best.q}
          </p>
        )}
      </div>

      {gaps.length > 0 && (
        <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-4">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-ember/70">
            the gaps worth fixing first
          </p>
          <ul className="mt-2 grid gap-1 text-[12.5px] leading-relaxed text-foreground/65">
            {gaps.map((g) => (
              <li key={g}>· {g}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}