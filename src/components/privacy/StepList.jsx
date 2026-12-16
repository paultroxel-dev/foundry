export default function StepList({ steps, dense = false }) {
  if (!steps || !steps.length) return null;
  return (
    <ol className={dense ? "grid gap-2" : "grid gap-3"}>
      {steps.map((s, i) => (
        <li key={i} className="flex gap-3">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-mint/25 bg-mint/[0.06] font-mono text-[9.5px] text-mint/80">
            {i + 1}
          </span>
          <span className="text-[12.5px] leading-relaxed text-foreground/65">{s}</span>
        </li>
      ))}
    </ol>
  );
}