import MathText from "@/components/tools/MathText";

export default function CircuitSolutionSummary({ answer, checks = [], pitfalls = [] }) {
  return (
    <>
      {answer && <div className="rounded-xl border border-primary/30 bg-primary/5 px-4 py-3"><p className="font-mono text-[9px] uppercase tracking-[0.14em] text-primary">the answer</p><MathText className="mt-1.5 text-[15px] leading-relaxed text-foreground">{answer}</MathText></div>}
      {(checks.length > 0 || pitfalls.length > 0) && <div className="grid min-w-0 gap-2 sm:grid-cols-2">
        {checks.length > 0 && <div className="min-w-0 rounded-xl border border-border p-4"><p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">check it yourself</p><ul className="mt-2 grid gap-1.5">{checks.map((item, i) => <li key={i}><MathText className="text-[12px] leading-relaxed text-muted-foreground">{item}</MathText></li>)}</ul></div>}
        {pitfalls.length > 0 && <div className="min-w-0 rounded-xl border border-border p-4"><p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">where it goes wrong</p><ul className="mt-2 grid gap-1.5">{pitfalls.map((item, i) => <li key={i}><MathText className="text-[12px] leading-relaxed text-destructive/80">{item}</MathText></li>)}</ul></div>}
      </div>}
    </>
  );
}