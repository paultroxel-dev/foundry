import { cn } from "@/lib/utils";

/** A tool panel: mono kicker, a heading, and whatever the tool renders. */
export function Panel({ kicker, title, right, children, className }) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-white/[0.08] bg-panel/40 p-4 sm:p-5",
        className
      )}
    >
      {(kicker || title) && (
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            {kicker ? (
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-mint/60">{kicker}</p>
            ) : null}
            {title ? (
              <h2 className="mt-1 font-heading text-[16px] font-medium tracking-tight text-foreground">
                {title}
              </h2>
            ) : null}
          </div>
          {right}
        </div>
      )}
      {children}
    </section>
  );
}

export function Field({ label, value, onChange, unit, step = 1, min, max }) {
  return (
    <label className="grid gap-1">
      <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">{label}</span>
      <span className="flex items-center gap-1.5">
        <input
          type="number"
          value={Number.isFinite(value) ? value : ""}
          step={step}
          min={min}
          max={max}
          onChange={(e) => onChange(Number(e.target.value))}
          className="min-w-0 flex-1 rounded-lg border border-white/10 bg-ink/60 px-2.5 py-1.5 font-mono text-[12px] text-foreground/85 outline-none focus:border-mint/40"
        />
        {unit ? <span className="font-mono text-[10px] text-white/30">{unit}</span> : null}
      </span>
    </label>
  );
}

export function Result({ label, value, note }) {
  return (
    <div className="rounded-lg border border-white/[0.07] px-2.5 py-2">
      <p className="font-heading text-[15px] leading-none tracking-tight text-foreground">{value}</p>
      <p className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.1em] text-white/30">{label}</p>
      {note ? <p className="mt-1 font-mono text-[9px] leading-snug text-mint/60">{note}</p> : null}
    </div>
  );
}

export function Pills({ options, value, onChange, className }) {
  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      {options.map((option) => {
        const active = option.id === value;
        return (
          <button
            key={option.id}
            onClick={() => onChange(option.id)}
            className={cn(
              "rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors",
              active
                ? "border-mint/50 bg-mint/12 text-mint"
                : "border-white/10 text-white/40 hover:border-mint/30 hover:text-white/70"
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}