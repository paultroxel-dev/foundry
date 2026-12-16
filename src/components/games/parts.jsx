import { cn } from "@/lib/utils";

const TONE = {
  ok: "border-mint/30 bg-mint/[0.07] text-mint",
  bad: "border-ember/35 bg-ember/[0.08] text-ember",
  warn: "border-amber/35 bg-amber/[0.08] text-amber",
  flat: "border-white/[0.08] bg-white/[0.02] text-white/60",
};

export function Panel({ title, right, children, className = "" }) {
  return (
    <div className={cn("rounded-xl border border-white/[0.07] bg-white/[0.015] p-3", className)}>
      {title && (
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">{title}</p>
          {right}
        </div>
      )}
      {children}
    </div>
  );
}

export function Readout({ label, value, unit, tone = "flat" }) {
  return (
    <div className={cn("rounded-lg border px-2.5 py-1.5", TONE[tone])}>
      <p className="font-mono text-[8.5px] uppercase tracking-[0.14em] opacity-60">{label}</p>
      <p className="mt-0.5 font-mono text-[13px] leading-none">
        {value}
        {unit && <span className="ml-1 text-[9px] opacity-50">{unit}</span>}
      </p>
    </div>
  );
}

export function Segmented({ options, value, onChange, columns = 2 }) {
  return (
    <div className={cn("grid gap-1.5", columns === 2 ? "grid-cols-2" : "grid-cols-1")}>
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-lg border px-2 py-1.5 text-left font-mono text-[10px] transition-colors",
            value === o.value
              ? "border-mint/40 bg-mint/[0.08] text-mint"
              : "border-white/[0.08] text-white/40 hover:border-white/20"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Select({ label, value, onChange, options }) {
  return (
    <label className="block">
      <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-lg border border-white/[0.1] bg-panel px-2 py-1.5 font-mono text-[11px] text-white/70 outline-none focus:border-mint/40"
      >
        {options.map((o) => (
          <option key={String(o.value)} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Verdict({ ok, children }) {
  return (
    <div
      className={cn(
        "rounded-lg border px-2.5 py-2 font-mono text-[10.5px] leading-relaxed",
        ok ? TONE.ok : TONE.bad
      )}
    >
      {children}
    </div>
  );
}

export function ActionButton({ children, onClick, disabled, tone = "primary", className = "" }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "rounded-lg border px-3 py-2 font-mono text-[10.5px] uppercase tracking-[0.1em] transition-colors disabled:cursor-not-allowed disabled:opacity-35",
        tone === "primary"
          ? "border-mint/45 bg-mint/[0.1] text-mint hover:bg-mint/[0.16]"
          : "border-white/[0.1] text-white/50 hover:border-white/25 hover:text-white/75",
        className
      )}
    >
      {children}
    </button>
  );
}

export function Bar({ value, max = 1, tone = "mint" }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
      <div
        className={cn(
          "h-full rounded-full transition-all",
          tone === "mint" ? "bg-mint/70" : tone === "ember" ? "bg-ember/70" : "bg-amber/70"
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}