import { CheckCircle2 } from "lucide-react";

export default function SecurityGroup({ group, index }) {
  return (
    <section id={group.id} className="scroll-mt-32 rounded-2xl border border-white/[0.07] bg-panel/40 p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h3 className="font-heading text-[17px] font-medium tracking-tight text-foreground">
          {group.title}
        </h3>
        <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/25">
          {String(index).padStart(2, "0")} · {group.steps.length} controls
        </span>
      </div>
      <p className="mt-2 max-w-3xl text-[12.5px] leading-relaxed text-foreground/55">{group.lede}</p>

      <ol className="mt-5 grid gap-3">
        {group.steps.map((s, i) => (
          <li key={s.title} className="flex gap-3 rounded-xl border border-white/[0.06] bg-ink/40 p-4">
            <span className="mt-0.5 font-mono text-[10px] text-mint/60">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="min-w-0">
              <p className="font-heading text-[13.5px] font-medium leading-snug text-foreground">
                {s.title}
              </p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-foreground/65">{s.body}</p>
              {s.check && (
                <p className="mt-2 flex items-start gap-1.5 text-[12px] leading-relaxed text-mint/75">
                  <CheckCircle2 className="mt-[2px] h-3.5 w-3.5 shrink-0" />
                  {s.check}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}