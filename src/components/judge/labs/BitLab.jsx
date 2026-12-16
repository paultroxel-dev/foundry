import { useState } from "react";
import { cn } from "@/lib/utils";

const WIDTHS = [8, 16, 32];

/** Click bits, watch the same byte read four ways. */
export default function BitLab() {
  const [width, setWidth] = useState(8);
  const [value, setValue] = useState(0x5a);
  const mask = width === 32 ? 0xffffffff : (1 << width) - 1;
  const current = value & mask;
  const bits = Array.from({ length: width }, (_, i) => width - 1 - i);
  const signed = current & (1 << (width - 1)) ? current - 2 ** width : current;

  const set = (next) => setValue(next & mask);

  return (
    <div className="rounded-xl border border-white/[0.08] bg-background/60 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">width</span>
        {WIDTHS.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setWidth(option)}
            className={cn(
              "rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em]",
              width === option ? "border-mint/40 bg-mint/10 text-mint" : "border-white/10 text-white/35 hover:text-white/60"
            )}
          >
            {option}
          </button>
        ))}
        <button
          type="button"
          onClick={() => set(~current)}
          className="ml-auto rounded-full border border-white/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-white/35 hover:border-amber/30 hover:text-amber"
        >
          invert
        </button>
        <button
          type="button"
          onClick={() => set(current << 1)}
          className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[9px] text-white/35 hover:text-white/70"
        >
          &lt;&lt;
        </button>
        <button
          type="button"
          onClick={() => set(current >> 1)}
          className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[9px] text-white/35 hover:text-white/70"
        >
          &gt;&gt;
        </button>
        <button
          type="button"
          onClick={() => set(0)}
          className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-white/35 hover:text-white/70"
        >
          clear
        </button>
      </div>

      <div className="mt-3 flex flex-wrap gap-1">
        {bits.map((bit) => {
          const on = (current >> bit) & 1;
          return (
            <button
              key={bit}
              type="button"
              onClick={() => set(current ^ (1 << bit))}
              title={`bit ${bit}`}
              className={cn(
                "h-7 w-6 rounded border font-mono text-[10px] transition-colors",
                on ? "border-mint/50 bg-mint/20 text-mint" : "border-white/10 bg-white/[0.02] text-white/25 hover:border-white/25"
              )}
            >
              {on ? 1 : 0}
            </button>
          );
        })}
      </div>

      <div className="mt-3 grid gap-1 font-mono text-[11.5px] sm:grid-cols-2">
        <p className="text-foreground/70">
          hex <span className="text-mint">0x{current.toString(16).padStart(width / 4, "0")}</span>
        </p>
        <p className="text-foreground/70">
          unsigned <span className="text-mint">{current}</span>
        </p>
        <p className="text-foreground/70">
          signed <span className="text-amber">{signed}</span>
        </p>
        <p className="text-foreground/70">
          top bit <span className={signed < 0 ? "text-ember" : "text-white/40"}>{signed < 0 ? "set" : "clear"}</span>
        </p>
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-white/30">
        The same {width} bits, four readings. Nothing about the value changed when you switched width: only the
        interpretation did.
      </p>
    </div>
  );
}