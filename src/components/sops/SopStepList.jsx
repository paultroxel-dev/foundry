import { Check, RotateCcw } from "lucide-react";
import { useProgress } from "@/lib/progress";
import StepFigure from "@/components/labs/StepFigure";
import { figureForText } from "@/content/lab-figs";

export default function SopStepList({ sop }) {
  const { sopState, toggleSopStep, resetSop } = useProgress();
  const st = sopState(sop.id);
  const checked = st?.steps || {};
  const count = Object.keys(checked).length;
  const pct = Math.round((count / sop.steps.length) * 100);

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-panel/40">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
        <div>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-mint/70">
            procedure · tick as you go
          </p>
          <p className="mt-1 text-[13px] text-foreground/70">
            {count} of {sop.steps.length} steps checked
            {st?.runs ? ` · ${st.runs} completed run${st.runs === 1 ? "" : "s"}` : ""}
          </p>
        </div>
        <button
          onClick={() => resetSop(sop.id)}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/45 hover:text-white/80"
        >
          <RotateCcw className="h-3 w-3" /> reset
        </button>
      </div>

      <div className="h-[3px] w-full bg-white/[0.06]">
        <div className="h-full bg-mint transition-all duration-300" style={{ width: `${pct}%` }} />
      </div>

      <ol className="divide-y divide-white/[0.05]">
        {sop.steps.map((s, i) => {
          const on = Boolean(checked[i]);
          return (
            <li key={s.title} className="px-5 py-4">
              <button
                onClick={() => toggleSopStep(sop.id, i, sop.steps.length)}
                className="flex w-full items-start gap-3 text-left"
                aria-pressed={on}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                    on ? "border-mint bg-mint text-ink" : "border-white/20 text-transparent"
                  }`}
                >
                  <Check className="h-3 w-3" />
                </span>
                <span className="flex-1">
                  <span className="flex items-baseline gap-2">
                    <span className="font-mono text-[10px] text-mint/60">{i + 1}</span>
                    <span
                      className={`text-[13.5px] font-medium leading-snug ${
                        on ? "text-foreground/40 line-through" : "text-foreground/90"
                      }`}
                    >
                      {s.title}
                    </span>
                  </span>
                  <span className="mt-1.5 block text-[12.5px] leading-relaxed text-foreground/60">
                    {s.detail}
                  </span>
                  <span className="mt-2 block rounded-lg border border-mint/15 bg-mint/[0.05] px-3 py-1.5 font-mono text-[10.5px] leading-relaxed text-mint/70">
                    checkpoint · {s.checkpoint}
                  </span>
                </span>
              </button>
              <div className="mt-3 max-w-[320px] pl-8">
                <StepFigure kind={figureForText(`${s.title} ${s.detail}`)} legend="what this step looks like" />
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}