import { useState } from "react";
import { ArrowRight, Eye, RotateCcw } from "lucide-react";
import PageHead from "@/components/playground/PageHead";
import ScopeTrace from "@/components/playground/ScopeTrace";
import { Option, Verdict } from "@/components/playground/kit";
import { SCENARIOS } from "@/components/playground/scopeScenarios";

export default function LyingScope() {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);

  if (index >= SCENARIOS.length) {
    return (
      <PageHead
        kicker="the lying instrument"
        title="Six readings, all wrong"
        blurb="You caught the setup error behind each one. That instinct is the whole skill."
        icon={Eye}
      >
        <div className="rounded-2xl border border-mint/30 bg-mint/[0.05] p-6 text-center">
          <p className="font-heading text-[40px] leading-none tracking-tight text-mint">
            {score} / {SCENARIOS.length}
          </p>
          <p className="mt-2 text-[13px] text-foreground/60">
            {score === SCENARIOS.length
              ? "Every one. You do not trust a number you have not justified."
              : "The ones you missed are worth re-reading: each is a setting, not a fault."}
          </p>
          <button
            onClick={() => {
              setIndex(0);
              setPicked(null);
              setScore(0);
            }}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-mint/40 bg-mint/10 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-mint"
          >
            <RotateCcw className="h-3 w-3" /> go again
          </button>
        </div>
      </PageHead>
    );
  }

  const scenario = SCENARIOS[index];
  const answered = picked !== null;
  const correct = picked === scenario.answer;

  const choose = (i) => {
    if (answered) return;
    setPicked(i);
    if (i === scenario.answer) setScore((s) => s + 1);
  };

  return (
    <PageHead
      kicker="the lying instrument"
      title={scenario.title}
      blurb="The scope is showing you exactly what it measured. Something about how it was set up made that measurement wrong. Name the mistake."
      icon={Eye}
      right={
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/30">
          {index + 1} / {SCENARIOS.length} · {score} right
        </span>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="grid gap-3">
          <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-4">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-mint/60">the setup</p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-foreground/70">{scenario.setup}</p>

            <div className="mt-3">
              <ScopeTrace {...scenario.displayed} vScale={scenario.vScale} className="w-full" />
              {answered ? (
                <ScopeTrace
                  {...scenario.truth}
                  vScale={scenario.vScale}
                  dashed
                  color="#fbbf24"
                  className="mt-2 w-full"
                />
              ) : null}
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-3 font-mono text-[9px] uppercase tracking-[0.1em] text-white/30">
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-4 bg-mint" /> as displayed
              </span>
              {answered ? (
                <span className="flex items-center gap-1.5">
                  <span className="h-0.5 w-4 border-t border-dashed border-amber" /> what was really there
                </span>
              ) : null}
            </div>
          </div>

          <div className="grid gap-1.5">
            {scenario.options.map((option, i) => (
              <Option
                key={option}
                onClick={() => choose(i)}
                state={
                  answered
                    ? i === scenario.answer
                      ? "correct"
                      : i === picked
                        ? "wrong"
                        : "muted"
                    : "idle"
                }
              >
                {option}
              </Option>
            ))}
          </div>
        </div>

        <div className="grid gap-3">
          {answered ? (
            <>
              <Verdict pass={correct}>
                {correct ? "That is the one." : "Not quite: the answer is the highlighted one."}
              </Verdict>
              <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-4">
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-mint/60">why</p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-foreground/70">{scenario.why}</p>
              </div>
              <button
                onClick={() => {
                  setIndex((i) => i + 1);
                  setPicked(null);
                }}
                className="flex items-center justify-center gap-1.5 rounded-full border border-mint/40 bg-mint/10 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-mint"
              >
                next reading <ArrowRight className="h-3 w-3" />
              </button>
            </>
          ) : (
            <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-4">
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">how to think</p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-foreground/55">
                Ask what the trace implies about the circuit. If the shape is right and only the size is wrong, suspect a ratio. If
                the shape is wrong, suspect the sample rate or the bandwidth.
              </p>
            </div>
          )}
        </div>
      </div>
    </PageHead>
  );
}