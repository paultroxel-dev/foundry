/** One row of filter pills. `options` is [{ id, label, hint? }]. */
export default function FilterPills({ label, options, value, onChange, counts }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="mr-1 font-mono text-[9px] uppercase tracking-[0.14em] text-white/25">
        {label}
      </span>
      {options.map((o) => {
        const active = value === o.id;
        const n = counts ? counts[o.id] : null;
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => onChange(o.id)}
            title={o.hint || undefined}
            className={`rounded-full border px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-colors ${
              active
                ? "border-mint/45 bg-mint/[0.09] text-mint"
                : "border-white/[0.09] text-white/40 hover:border-white/20 hover:text-foreground/70"
            }`}
          >
            {o.label}
            {n != null && <span className="ml-1.5 text-white/25">{n}</span>}
          </button>
        );
      })}
    </div>
  );
}