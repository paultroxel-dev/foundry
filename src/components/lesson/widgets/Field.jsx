export function Num({ label, value, onChange, min = 0, max = 1e9, step = 1, unit }) {
  return (
    <label className="block">
      <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
        {label}
        {unit ? <span className="ml-1 text-white/20">({unit})</span> : null}
      </span>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => {
          const n = Number(e.target.value);
          onChange(Number.isFinite(n) ? n : 0);
        }}
        className="mt-1 w-full rounded-lg border border-white/10 bg-ink px-2.5 py-1.5 font-mono text-[12px] text-foreground outline-none focus:border-mint/40"
      />
    </label>
  );
}

export function Verdict({ ok, children }) {
  return (
    <div
      className={`rounded-lg border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] ${
        ok ? "border-mint/30 bg-mint/[0.07] text-mint" : "border-ember/30 bg-ember/[0.07] text-ember"
      }`}
    >
      {children}
    </div>
  );
}