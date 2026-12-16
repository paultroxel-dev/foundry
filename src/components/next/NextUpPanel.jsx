import { Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { KIND } from "@/content/workflow";
import { buildWorkflow } from "@/lib/nextUp";
import { useProgress } from "@/lib/progress";
import { useQuizScores } from "@/lib/quizScores";

/**
 * The suggestion card: one next activity, large, plus optional links beside it.
 * Every link is a real step on the path, in dependency order.
 */
export default function NextUpPanel({ className = "" }) {
  const { progress } = useProgress();
  const quizScores = useQuizScores();
  const { current, alternates, done, total, complete } = buildWorkflow(progress, quizScores);

  if (complete || !current) {
    return (
      <section className={`rounded-2xl border border-white/[0.09] bg-panel/40 p-5 ${className}`}>
        <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-mint/80">next up</p>
        <p className="mt-2 flex items-center gap-2 font-heading text-[17px] text-foreground">
          <Check className="h-4 w-4 text-mint" /> The path is clear.
        </p>
        <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
          Every lesson, bench, checkpoint and challenge recorded. Run the capstone again on a new
          device, or start a course you rushed.
        </p>
        <Link
          to="/capstone"
          className="mt-4 inline-flex items-center gap-2 rounded-full border border-mint/30 bg-mint/10 px-4 py-2 text-[12.5px] text-mint"
        >
          Capstone engagement <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </section>
    );
  }

  return (
    <section className={`rounded-2xl border border-mint/20 bg-mint/[0.045] p-5 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-mint/80">next up</p>
        <span className="font-mono text-[10px] text-white/30">
          {done}/{total} of the path
        </span>
      </div>

      <p className="mt-3 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/35">
        {current.stageLabel} · {KIND[current.kind] || current.kind}
      </p>
      <h3 className="mt-1 font-heading text-[18px] font-medium leading-snug tracking-tight text-foreground">
        {current.title}
      </h3>
      <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">{current.why}</p>

      <Link
        to={current.to}
        params={current.params}
        className="mt-4 inline-flex items-center gap-2 rounded-full bg-mint px-4 py-2 text-[12.5px] font-medium text-primary-foreground transition-opacity hover:opacity-90"
      >
        Open · {current.minutes} min <ArrowRight className="h-3.5 w-3.5" />
      </Link>

      {alternates.length > 0 && (
        <div className="mt-5 border-t border-white/[0.07] pt-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/25">
            or instead
          </p>
          <div className="mt-2 grid gap-1">
            {alternates.map((step) => (
              <Link
                key={step.key}
                to={step.to}
                params={step.params}
                className="group flex items-center gap-2 rounded-lg px-1.5 py-1.5 text-[12px] text-foreground/70 transition-colors hover:bg-white/[0.04] hover:text-foreground"
              >
                <span className="min-w-0 flex-1 truncate">{step.title}</span>
                <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.1em] text-white/25">
                  {KIND[step.kind] || step.kind}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1">
        <Link
          to="/next"
          className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-mint/60 hover:text-mint"
        >
          see the whole path →
        </Link>
        <Link
          to="/focus"
          className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-mint/60 hover:text-mint"
        >
          focus mode →
        </Link>
      </div>
    </section>
  );
}