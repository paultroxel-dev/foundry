import { ArrowRight } from "lucide-react";
import { bandFor } from "@/lib/interviewScore";

/** The scorecard for one answer: the mark, the gap, and what a better answer adds. */
export default function MockResult({ result, onNext, nextLabel }) {
  const band = bandFor(result.score);

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-end gap-3">
          <p className={`font-heading text-[38px] leading-none tracking-tight ${band.tone}`}>
            {result.score}
          </p>
          <div className="pb-1">
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">
              marked out of 100
            </p>
            <p className={`mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] ${band.tone}`}>
              {band.label}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onNext}
          className="flex items-center gap-1.5 rounded-full border border-mint/40 bg-mint/[0.07] px-4 py-1.5 text-[12.5px] font-medium text-mint transition-colors hover:bg-mint/[0.14]"
        >
          {nextLabel}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <p className="mt-3 text-[13px] leading-relaxed text-foreground/80">{result.verdict}</p>

      {result.gaps.length > 0 && (
        <div className="mt-4">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ember/70">
            what was missing
          </p>
          <ul className="mt-1.5 grid gap-1 text-[12.5px] leading-relaxed text-foreground/65">
            {result.gaps.map((g) => (
              <li key={g}>· {g}</li>
            ))}
          </ul>
        </div>
      )}

      {result.strengths.length > 0 && (
        <div className="mt-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-mint/60">
            what held up
          </p>
          <ul className="mt-1.5 grid gap-1 text-[12.5px] leading-relaxed text-foreground/65">
            {result.strengths.map((s) => (
              <li key={s}>· {s}</li>
            ))}
          </ul>
        </div>
      )}

      {result.better && (
        <div className="mt-4 rounded-xl border border-white/[0.07] bg-ink/50 px-3 py-2.5">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">
            the stronger version
          </p>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-foreground/70">{result.better}</p>
        </div>
      )}

      {result.follow_up && (
        <p className="mt-4 border-t border-white/[0.06] pt-3 text-[12.5px] leading-relaxed text-azure/75">
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-azure/60">
            they would ask next ·{" "}
          </span>
          {result.follow_up}
        </p>
      )}
    </div>
  );
}