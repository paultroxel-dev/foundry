import { RotateCcw, Trophy, TriangleAlert, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";

export default function GameShell({
  round,
  rounds,
  score,
  best,
  status,
  hint,
  debrief,
  onRestart,
  children,
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-panel/40">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">run</span>
          <div className="flex gap-1">
            {Array.from({ length: rounds }).map((_, i) => (
              <span
                key={i}
                className={cn(
                  "h-1.5 w-6 rounded-full",
                  i < round ? "bg-mint/70" : i === round ? "bg-mint/35" : "bg-white/10"
                )}
              />
            ))}
          </div>
          <span className="font-mono text-[10px] text-white/35">
            {Math.min(round + 1, rounds)}/{rounds}
          </span>
        </div>

        <div className="flex items-center gap-4 font-mono text-[9.5px] uppercase tracking-[0.12em]">
          <span className="text-white/25">
            score <span className="ml-1 text-mint/85">{score}</span>
          </span>
          <span className="text-white/25">
            best <span className="ml-1 text-white/50">{best}</span>
          </span>
        </div>
      </div>

      <div className="p-4 sm:p-5">{children}</div>

      <div className="border-t border-white/[0.06] px-4 py-2.5">
        {status === "playing" ? (
          hint ? (
            <p className="flex items-start gap-2 font-mono text-[10px] leading-relaxed text-white/25">
              <Lightbulb className="mt-0.5 h-3 w-3 shrink-0 text-amber/50" />
              {hint}
            </p>
          ) : null
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2">
              {status === "won" ? (
                <Trophy className="mt-0.5 h-4 w-4 shrink-0 text-mint" />
              ) : (
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-ember" />
              )}
              <div>
                <p
                  className={cn(
                    "font-mono text-[10.5px] uppercase tracking-[0.12em]",
                    status === "won" ? "text-mint" : "text-ember"
                  )}
                >
                  {status === "won" ? `cleared · ${score} points` : `out of lives · ${score} points`}
                </p>
                {debrief && (
                  <p className="mt-1 max-w-xl text-[11.5px] leading-relaxed text-white/35">{debrief}</p>
                )}
              </div>
            </div>
            <button
              onClick={onRestart}
              className="flex items-center gap-1.5 rounded-lg border border-white/[0.12] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-white/55 transition-colors hover:border-mint/40 hover:text-mint"
            >
              <RotateCcw className="h-3 w-3" /> run it again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}