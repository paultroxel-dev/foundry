import { useState } from "react";
import { cn } from "@/lib/utils";

const BYTES = [0x10, 0x20, 0x30, 0x40, 0x50, 0x60];
const LIMIT = BYTES.length;

/** Walk a pointer past the end of a buffer and watch nothing stop you. */
export default function PointerLab() {
  const [index, setIndex] = useState(0);
  const inside = index >= 0 && index < LIMIT;
  const clamped = Math.max(0, Math.min(LIMIT + 1, index));

  return (
    <div className="rounded-xl border border-white/[0.08] bg-background/60 p-3">
      <p className="font-mono text-[10px] text-white/40">char buf[6] = {"{0x10, 0x20, 0x30, 0x40, 0x50, 0x60}"};</p>

      <div className="mt-3 flex gap-1">
        {BYTES.map((byte, position) => (
          <button
            key={position}
            type="button"
            onClick={() => setIndex(position)}
            className={cn(
              "flex-1 rounded border px-1 py-2 text-center font-mono text-[10px] transition-colors",
              position === index
                ? "border-mint/60 bg-mint/15 text-mint"
                : "border-white/10 bg-white/[0.02] text-white/45 hover:border-white/25"
            )}
          >
            <span className="block text-[8px] text-white/25">[{position}]</span>
            {byte.toString(16)}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setIndex(LIMIT)}
          className={cn(
            "flex-1 rounded border px-1 py-2 text-center font-mono text-[10px]",
            index >= LIMIT ? "border-ember/60 bg-ember/10 text-ember" : "border-dashed border-white/15 text-white/25 hover:border-ember/40"
          )}
        >
          <span className="block text-[8px] text-white/25">[{LIMIT}]</span>
          ?
        </button>
      </div>

      <div className="mt-3 grid gap-1 font-mono text-[11.5px]">
        <p className="text-foreground/70">
          p <span className="text-white/40">=</span> buf + <span className="text-mint">{index}</span>
        </p>
        <p className="text-foreground/70">
          *p <span className="text-white/40">=</span>{" "}
          {inside ? (
            <span className="text-mint">0x{BYTES[index].toString(16).padStart(2, "0")}</span>
          ) : (
            <span className="text-ember">whatever the next byte in memory is</span>
          )}
        </p>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setIndex(clamped - 1)}
          disabled={index === 0}
          className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[9px] text-white/40 hover:text-white/70 disabled:opacity-30"
        >
          p - 1
        </button>
        <button
          type="button"
          onClick={() => setIndex(clamped + 1)}
          className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[9px] text-white/40 hover:text-white/70"
        >
          p + 1
        </button>
        <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/20">sizeof buf = 6</span>
      </div>

      <p className={cn("mt-2 text-[11px] leading-relaxed", inside ? "text-white/30" : "text-ember/80")}>
        {inside
          ? "Inside the buffer, the read is what you asked for."
          : "Past the end: the compiler did not complain, the runtime did not notice, and you just read someone else's data. That is the over-read."}
      </p>
    </div>
  );
}