import { RotateCcw } from "lucide-react";

export default function SimShell({ title, subtitle, onReset, footer, children }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.09] bg-gradient-to-b from-panel/80 to-ink/70">
      <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] px-5 py-3.5">
        <div className="min-w-0">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-mint/70">
            {subtitle}
          </p>
          <p className="mt-0.5 truncate font-heading text-[14px] text-foreground">{title}</p>
        </div>
        {onReset && (
          <button
            onClick={onReset}
            className="flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/40 transition-colors hover:border-mint/30 hover:text-mint"
          >
            <RotateCcw className="h-3 w-3" /> reset
          </button>
        )}
      </div>
      <div className="p-5">{children}</div>
      {footer && (
        <div className="border-t border-white/[0.07] bg-white/[0.015] px-5 py-3 text-[12px] leading-relaxed text-muted-foreground">
          {footer}
        </div>
      )}
    </div>
  );
}

export function Readout({ label, value, accent = "text-foreground" }) {
  return (
    <div className="rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2">
      <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">{label}</p>
      <p className={`mt-0.5 font-mono text-[13px] ${accent}`}>{value}</p>
    </div>
  );
}

export function Slider({ label, value, min, max, step = 1, onChange, display }) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/40">
          {label}
        </span>
        <span className="font-mono text-[12px] text-foreground/80">{display ?? value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 h-1 w-full cursor-pointer appearance-none rounded-full bg-white/12 accent-[#5eead4]"
        aria-label={label}
      />
    </div>
  );
}