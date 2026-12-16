import { useState } from "react";
import Frame from "./Frame";

const FIELDS = [
  { name: "opcode", hi: 15, lo: 12 },
  { name: "addr", hi: 11, lo: 8 },
  { name: "len", hi: 7, lo: 4 },
  { name: "flags", hi: 3, lo: 0 },
];

const hex = (v) => `0x${v.toString(16).toUpperCase().padStart(4, "0")}`;
const bitsOf = (v, hi, lo) => (v >> lo) & ((1 << (hi - lo + 1)) - 1);

export default function BitfieldLab() {
  const [v, setV] = useState(0x4a37);
  const toggle = (i) => setV((x) => x ^ (1 << i));
  const signed = v >= 0x8000 ? v - 0x10000 : v;
  const low = v & 0xff;

  return (
    <Frame
      label="bitfield"
      title="One register, four readings"
      hint="Click a bit to flip it. The same sixteen wires are an opcode, an address, a length, a signed integer, and a UART frame."
      right={hex(v)}
    >
      <div className="grid grid-cols-8 gap-1 sm:grid-cols-[repeat(16,minmax(0,1fr))]">
        {Array.from({ length: 16 }, (_, k) => 15 - k).map((i) => (
          <button
            key={i}
            onClick={() => toggle(i)}
            aria-label={`bit ${i}`}
            aria-pressed={Boolean((v >> i) & 1)}
            className={`rounded-md border py-1.5 font-mono text-[11px] transition-colors ${
              (v >> i) & 1
                ? "border-mint/50 bg-mint/15 text-mint"
                : "border-white/10 bg-white/[0.02] text-white/30 hover:border-white/25"
            }`}
          >
            {(v >> i) & 1}
            <span className="mt-0.5 block text-[8px] opacity-50">{i}</span>
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-white/[0.07] bg-ink/60 p-3">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
            fields
          </p>
          <div className="mt-2 grid gap-1.5">
            {FIELDS.map((f) => (
              <div key={f.name} className="flex items-baseline justify-between gap-3 font-mono text-[11px]">
                <span className="text-white/40">
                  {f.name}
                  <span className="ml-1 text-white/20">
                    [{f.hi}:{f.lo}]
                  </span>
                </span>
                <span className="text-foreground/85">
                  {bitsOf(v, f.hi, f.lo)}
                  <span className="ml-2 text-mint/70">
                    0x{bitsOf(v, f.hi, f.lo).toString(16).toUpperCase()}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-ink/60 p-3">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
            the same bits, read differently
          </p>
          <div className="mt-2 grid gap-1.5 font-mono text-[11px]">
            <Row label="unsigned" value={v} />
            <Row label="int16" value={signed} tone={signed < 0 ? "ember" : undefined} />
            <Row label="hex" value={hex(v)} />
            <Row label="binary" value={v.toString(2).padStart(16, "0")} />
          </div>
          <p className="mt-2 border-t border-white/[0.06] pt-2 text-[10.5px] leading-relaxed text-white/30">
            {signed < 0
              ? "The top bit is set, so int16 reads this as negative. Nothing in the register changed."
              : "The top bit is clear, so int16 and unsigned agree."}
          </p>
        </div>
      </div>

      <div className="mt-3 rounded-xl border border-white/[0.07] bg-ink/60 p-3">
        <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
          low byte as a UART frame · LSB first
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-1 font-mono text-[10px]">
          <span className="rounded bg-white/10 px-1.5 py-0.5 text-white/50">start 0</span>
          {Array.from({ length: 8 }, (_, k) => k).map((k) => (
            <span
              key={k}
              className={`rounded px-1.5 py-0.5 ${
                (low >> k) & 1 ? "bg-mint/20 text-mint" : "bg-white/[0.06] text-white/35"
              }`}
            >
              {(low >> k) & 1}
            </span>
          ))}
          <span className="rounded bg-white/10 px-1.5 py-0.5 text-white/50">stop 1</span>
          <span className="ml-1 text-white/25">= 0x{low.toString(16).toUpperCase().padStart(2, "0")}</span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {[
          { label: "0x0000", fn: () => setV(0) },
          { label: "0xFFFF", fn: () => setV(0xffff) },
          { label: "+1", fn: () => setV((x) => (x + 1) & 0xffff) },
          { label: "−1", fn: () => setV((x) => (x - 1) & 0xffff) },
          { label: "flip bit 7", fn: () => toggle(7) },
        ].map((b) => (
          <button
            key={b.label}
            onClick={b.fn}
            className="rounded-full border border-white/10 px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/40 hover:text-white/80"
          >
            {b.label}
          </button>
        ))}
      </div>
    </Frame>
  );
}

function Row({ label, value, tone }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="text-white/40">{label}</span>
      <span className={tone === "ember" ? "text-ember" : "text-foreground/85"}>{value}</span>
    </div>
  );
}