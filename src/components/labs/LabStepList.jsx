import StepFigure from "@/components/labs/StepFigure";
import { FIGURE_LEGEND, figureForText } from "@/content/lab-figs";

// The step list in the sidebar, with a drawn panel for every step: what the
// probe touches, what the instrument shows, what the terminal returns. Reading
// the plan and seeing the action happen in the same place is the whole point.
export default function LabStepList({ lab }) {
  const steps = lab?.steps || [];
  if (!steps.length) return null;

  return (
    <div className="rounded-2xl border border-white/[0.07] bg-panel/40 p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
          follow along
        </p>
        <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/20">
          {steps.length} steps · one picture each
        </span>
      </div>

      <ol className="mt-4 grid gap-4">
        {steps.map((s, i) => {
          const kind = figureForText(s);
          return (
            <li key={`${i}-${s}`} className="border-t border-white/[0.06] pt-4 first:border-0 first:pt-0">
              <div className="flex gap-2.5">
                <span className="mt-[3px] font-mono text-[10px] text-mint/60">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="text-[12.5px] leading-relaxed text-foreground/70">{s}</p>
              </div>
              <StepFigure
                kind={kind}
                legend={FIGURE_LEGEND[kind]}
                className="mt-2.5"
              />
            </li>
          );
        })}
      </ol>
    </div>
  );
}