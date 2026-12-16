import StepSchematic from "@/components/tools/StepSchematic";
import MathText from "@/components/tools/MathText";
import CircuitProblemReadback from "@/components/tools/CircuitProblemReadback";
import CircuitSolutionSummary from "@/components/tools/CircuitSolutionSummary";

const CONFIDENCE = {
  high: "text-mint",
  medium: "text-amber",
  low: "text-ember",
  unreadable: "text-ember",
};

/** The working a solver returns: what it read, then every line of algebra. */
export default function SolutionSteps({ result }) {
  const { sourceImage, sourceSize, crop, labels, steps, confidence } = result;

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">the working</p>
        <span
          className={`font-mono text-[9.5px] uppercase tracking-[0.12em] ${
            CONFIDENCE[confidence] || "text-white/30"
          }`}
        >
          read with {confidence} confidence
        </span>
      </div>

      <CircuitProblemReadback result={result} />

      {steps.length > 0 && (
        <ol className="grid gap-2">
          {steps.map((step, i) => (
            <li key={`${step.title}-${i}`} className="rounded-xl border border-white/[0.07] px-4 py-3">
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-[10px] text-mint/70">{String(i + 1).padStart(2, "0")}</span>
                <MathText inline className="text-[13px] font-medium text-foreground/85">{step.title}</MathText>
              </div>
              <StepSchematic source={sourceImage} sourceSize={sourceSize} crop={crop} labels={labels} steps={steps} stepIndex={i} />
              {step.working && <MathText className="mt-3 rounded-lg bg-background px-3 py-2 text-[13px] leading-relaxed text-foreground/80">{step.working}</MathText>}
              {step.result && <MathText className="mt-2 text-[13px] leading-relaxed text-primary">{step.result}</MathText>}
            </li>
          ))}
        </ol>
      )}

      <CircuitSolutionSummary answer={result.answer} checks={result.checks} pitfalls={result.pitfalls} />
    </div>
  );
}