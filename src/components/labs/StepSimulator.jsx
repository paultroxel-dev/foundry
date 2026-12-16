import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Cpu, RotateCcw, Trophy } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { LAB_STEPS } from "@/content/lab-steps";
import { ChoiceWidget, DialWidget, NoteWidget } from "@/components/labs/StepWidgets";
import StepFigure from "@/components/labs/StepFigure";
import { FIGURE_LEGEND, stepFigure } from "@/content/lab-figs";
import { cn } from "@/lib/utils";

const WIDGETS = { choice: ChoiceWidget, dial: DialWidget, note: NoteWidget };
const XP_PER_STEP = 10;

/**
 * Runs every step of a lab with no hardware: one exercise per step, checked
 * against what the bench would actually show. Completing the set clears the
 * bench and awards the XP.
 */
export default function StepSimulator({ lab }) {
  const steps = LAB_STEPS[lab.id] || [];
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState({});

  const completed = Object.keys(done).length;
  const complete = steps.length > 0 && completed === steps.length;

  useEffect(() => {
    if (!complete) return;
    import("canvas-confetti").then(({ default: confetti }) => {
      confetti({
        particleCount: 110,
        spread: 80,
        origin: { y: 0.65 },
        colors: ["#5eead4", "#a78bfa", "#fbbf24", "#fb7185"],
      });
    });
  }, [complete]);

  if (!steps.length) return null;

  const step = steps[index];
  const Widget = WIDGETS[step.kind] || ChoiceWidget;

  return (
    <section className="mt-8 rounded-2xl border border-white/[0.08] bg-panel/40 p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-violet/70">
          <Cpu className="h-3 w-3" /> virtual bench · no equipment needed
        </p>
        <span className="flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
          {completed * XP_PER_STEP} xp
          <span className="text-white/15">·</span>
          {completed}/{steps.length} steps run
        </span>
      </div>

      <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-violet to-mint transition-all duration-500"
          style={{ width: `${(completed / steps.length) * 100}%` }}
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {steps.map((s, i) => (
          <button
            key={s.q}
            onClick={() => setIndex(i)}
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-full border font-mono text-[10px] transition-all",
              i === index
                ? "scale-110 border-violet/50 bg-violet/12 text-violet"
                : done[i]
                  ? "border-mint/35 text-mint"
                  : "border-white/10 text-white/35 hover:text-white/70"
            )}
            aria-label={`Step ${i + 1}`}
          >
            {i + 1}
          </button>
        ))}
      </div>

      {lab.steps?.[index] && (
        <p className="mt-4 flex flex-wrap gap-x-2 gap-y-1 rounded-xl border border-white/[0.07] bg-ink/40 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-foreground/70">
          <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-mint/60">
            step {index + 1}
          </span>
          {lab.steps[index]}
        </p>
      )}

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,230px)_minmax(0,1fr)] lg:items-start">
        <StepFigure
          kind={stepFigure(lab, index).kind}
          legend={FIGURE_LEGEND[stepFigure(lab, index).kind]}
        />
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            <Widget key={index} step={step} onDone={() => setDone((d) => ({ ...d, [index]: true }))} />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          disabled={index === 0}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/45 transition-colors hover:text-white/80 disabled:opacity-25"
        >
          <ChevronLeft className="h-3 w-3" /> previous
        </button>
        <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
          step {index + 1} of {steps.length}
        </span>
        <button
          onClick={() => setIndex((i) => Math.min(steps.length - 1, i + 1))}
          disabled={index === steps.length - 1}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/45 transition-colors hover:text-white/80 disabled:opacity-25"
        >
          next <ChevronRight className="h-3 w-3" />
        </button>
      </div>

      {complete && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-mint/25 bg-mint/[0.06] px-4 py-3"
        >
          <Trophy className="h-4 w-4 text-mint" />
          <p className="text-[13px] text-mint">
            Bench cleared. Every step of this lab run without hardware · +{steps.length * XP_PER_STEP} xp.
          </p>
          <button
            onClick={() => {
              setDone({});
              setIndex(0);
            }}
            className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/45 hover:text-white/80"
          >
            <RotateCcw className="h-3 w-3" /> run again
          </button>
        </motion.div>
      )}
    </section>
  );
}