export default function TacticCard({ tactic, index }) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-panel/40 p-5">
      <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-violet/60">
        tactic {String(index).padStart(2, "0")}
      </p>
      <h3 className="mt-2 font-heading text-[15.5px] font-medium leading-snug tracking-tight text-foreground">
        {tactic.title}
      </h3>
      <p className="mt-2.5 text-[12.5px] leading-relaxed text-foreground/55">{tactic.body}</p>
    </div>
  );
}