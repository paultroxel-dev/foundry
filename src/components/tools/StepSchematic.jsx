import CircuitPhoto from "@/components/tools/CircuitPhoto";
import CircuitStepNotes from "@/components/tools/CircuitStepNotes";
import MathText from "@/components/tools/MathText";
import { circuitMarksThrough, circuitChangesThrough, FULL_CIRCUIT_IMAGE } from "@/lib/circuit-annotations";

/** Crop only the source photograph, never redraw its components or move its anchors. */
export default function StepSchematic({ source, sourceSize, crop, steps = [], stepIndex = -1, labels = [] }) {
  if (!source) return null;
  const step = steps[stepIndex];
  const marks = circuitMarksThrough(labels, steps, stepIndex);
  const changes = circuitChangesThrough(steps, stepIndex);
  return (
    <figure className="mt-3 min-w-0" data-circuit-step={stepIndex}>
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className={stepIndex < 0 ? "" : "grid min-w-0 gap-0 lg:grid-cols-[minmax(0,1fr)_minmax(14rem,0.55fr)]"}>
          <div className="min-w-0 p-3">
            <p className="mb-2 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">{stepIndex < 0 ? "Original problem · labelled" : "Schematic only · marked for this step"}</p>
            <CircuitPhoto source={source} sourceSize={sourceSize} crop={stepIndex < 0 ? FULL_CIRCUIT_IMAGE : crop} marks={marks} changes={changes} />
          </div>
          {stepIndex >= 0 && <CircuitStepNotes steps={steps} stepIndex={stepIndex} />}
        </div>
      </div>
      <figcaption className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground"><MathText inline>{step?.emphasis?.caption || "Original photograph preserved. All steps share the same measured annotation positions."}</MathText></figcaption>
    </figure>
  );
}