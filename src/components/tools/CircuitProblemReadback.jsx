import MathText from "@/components/tools/MathText";
import StepSchematic from "@/components/tools/StepSchematic";

export default function CircuitProblemReadback({ result }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">what the photo shows</p>
      <MathText className="mt-2 text-[13px] leading-relaxed text-foreground/80">{result.readback}</MathText>
      <StepSchematic source={result.sourceImage} sourceSize={result.sourceSize} labels={result.labels} />
      {result.asked && <div className="mt-3 border-t border-border pt-2 text-[12.5px] leading-relaxed text-muted-foreground"><span className="font-mono text-[9px] uppercase tracking-[0.12em]">asked · </span><MathText inline>{result.asked}</MathText></div>}
      {result.method && <div className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground"><span className="font-mono text-[9px] uppercase tracking-[0.12em]">method · </span><MathText inline>{result.method}</MathText></div>}
      {!!result.assumptions?.length && <ul className="mt-3 grid gap-1 border-t border-border pt-2">{result.assumptions.map((item, i) => <li key={i} className="text-[12px] text-chart-3"><span>assumed: </span><MathText inline>{item}</MathText></li>)}</ul>}
    </div>
  );
}