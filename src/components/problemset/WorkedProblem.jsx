import { useState } from "react";
import { AlertTriangle, ChevronDown } from "lucide-react";
import MathText from "@/components/tools/MathText";
import { cn } from "@/lib/utils";

/** A problem you attempt first, then check line by line. */
export default function WorkedProblem({ problem, index }) {
  const [hint, setHint] = useState(false);
  const [working, setWorking] = useState(false);

  return (
    <article className="rounded-2xl border border-white/[0.07] bg-panel/30 px-4 py-4">
      <div className="flex items-baseline gap-2">
        <span className="font-mono text-[10px] text-mint/70">{String(index + 1).padStart(2, "0")}</span>
        <MathText className="min-w-0 text-[13.5px] leading-relaxed text-foreground/85">{problem.prompt}</MathText>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setHint((v) => !v)}
          className={cn(
            "rounded-full border px-3 py-1 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors",
            hint ? "border-amber/40 text-amber" : "border-white/10 text-white/40 hover:border-amber/30 hover:text-amber"
          )}
        >
          hint
        </button>
        <button
          type="button"
          onClick={() => setWorking((v) => !v)}
          className={cn(
            "inline-flex items-center gap-1 rounded-full border px-3 py-1 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors",
            working ? "border-mint/40 bg-mint/10 text-mint" : "border-white/10 text-white/40 hover:border-mint/30 hover:text-mint"
          )}
        >
          {working ? "hide working" : "show working"}
          <ChevronDown className={cn("h-2.5 w-2.5 transition-transform", working && "rotate-180")} />
        </button>
      </div>

      {hint && (
        <p className="mt-3 border-l-2 border-amber/40 pl-3 text-[12.5px] leading-relaxed text-amber/80">
          {problem.hint}
        </p>
      )}

      {working && (
        <div className="mt-3 grid gap-2">
          <ol className="grid gap-1.5">
            {problem.steps.map((step, i) => (
              <li key={i} className="flex gap-2">
                <span className="pt-0.5 font-mono text-[9px] text-white/25">{i + 1}</span>
                <MathText className="min-w-0 text-[13px] leading-relaxed text-foreground/70">{step}</MathText>
              </li>
            ))}
          </ol>
          <MathText className="rounded-lg bg-background px-3 py-2 text-[13px] leading-relaxed text-primary">
            {problem.answer}
          </MathText>
          <p className="flex gap-2 text-[12.5px] leading-relaxed text-ember/80">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{problem.trap}</span>
          </p>
        </div>
      )}
    </article>
  );
}