import MathText from "@/components/tools/MathText";

/** Cumulative margin working: only this step and results from earlier steps. */
export default function CircuitStepNotes({ steps, stepIndex }) {
  return (
    <aside className="circuit-margin min-w-0 border-t border-border p-4 lg:border-l lg:border-t-0" aria-label={`Circuit notes through step ${stepIndex + 1}`}>
      <p className="font-mono text-[9px] uppercase tracking-[0.12em]">Known through step {stepIndex + 1}</p>
      <ol className="mt-3 grid gap-4">
        {steps.slice(0, stepIndex + 1).map((step, index) => {
          const notes = step.emphasis?.notes?.length ? step.emphasis.notes : step.result ? [{ text: step.result }] : [];
          return (
            <li key={index} aria-current={index === stepIndex ? "step" : undefined} className={index === stepIndex ? "border-l-2 border-current pl-3" : "pl-3"}>
              <p className="text-[11px] font-semibold">{index + 1}. <MathText inline>{step.title}</MathText>{index === stepIndex ? " · this step" : ""}</p>
              <ul className="mt-1 grid gap-2">
                {notes.map((note, n) => <li key={n} className="circuit-hand break-words text-[20px] leading-snug"><span className="font-semibold">{note.anchor ? `${note.anchor}: ` : ""}</span><MathText inline>{note.text}</MathText></li>)}
                {(step.emphasis?.value_changes || []).map((change) => <li key={change.id} className="circuit-hand text-[20px]"><span>{change.text}: </span><del className="mr-2 opacity-70">{change.before}</del><span>{change.after}</span></li>)}
              </ul>
              {step.result && <div className="mt-2 text-[15px] font-semibold leading-relaxed" data-known-result={index + 1}><MathText>{step.result}</MathText></div>}
            </li>
          );
        })}
      </ol>
    </aside>
  );
}