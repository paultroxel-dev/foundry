import { NotebookPen } from "lucide-react";

// A worked example, so a first entry has a shape to copy. Not stored, not
// editable: it is the standard, shown once.
export default function ExampleEntry() {
  return (
    <article className="rounded-2xl border border-dashed border-white/12 bg-white/[0.015] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-heading text-[15px] font-medium tracking-tight text-foreground/85">
            Example · TP-Link Archer C7, SPI flash
          </p>
          <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/30">
            an example entry · bench 2 · 14 March · 21 °C
          </p>
        </div>
        <span className="flex items-center gap-1.5 rounded-full border border-amber/30 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-amber/80">
          <NotebookPen className="h-3 w-3" /> copy this shape
        </span>
      </div>

      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        {[
          {
            k: "device",
            v: "Archer C7 v2 · SoC QCA9558 · flash W25Q128 (16 MB, SOIC-8)",
          },
          {
            k: "tool & settings",
            v: "CH341A clip, flashrom 1.2, SPI 1 MHz (slow on purpose: the clip leads are long)",
          },
          {
            k: "pinout derived",
            v: "Pin 1 CS, 2 MISO, 4 GND, 5 MOSI, 6 CLK, 8 3.3 V. Clip seated after reseating twice.",
          },
          {
            k: "measurements",
            v: "Idle VCC 3.29 V · CS idle 3.28 V · dump 16384 kB in 214 s · two dumps identical (sha256 match)",
          },
          {
            k: "what I changed",
            v: "Held the SoC in reset with a 10 kΩ to ground on the reset pad so it stopped driving the bus.",
          },
          {
            k: "next time",
            v: "Label the clip's pin 1 with paint. I spent ten minutes on orientation and it was the only delay.",
          },
        ].map((row) => (
          <div key={row.k} className="rounded-xl border border-white/[0.06] bg-ink/40 p-3">
            <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-mint/60">{row.k}</dt>
            <dd className="mt-1.5 text-[12.5px] leading-relaxed text-foreground/65">{row.v}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}