import { useState } from "react";
import { cn } from "@/lib/utils";

const PRICE_PER_M = 3;
const OVERLAP = 64;

const CHUNKS = [
  { id: "c1", label: "SPI_CR1 register table", score: 0.81 },
  { id: "c2", label: "SPI chapter intro", score: 0.58 },
  { id: "c3", label: "DMA request mapping", score: 0.34 },
  { id: "c4", label: "Package pinout, table 41", score: 0.29 },
];

const money = (n) => `$${n < 0.01 ? n.toFixed(4) : n.toFixed(2)}`;

/**
 * The AI bench: a token budget on the left, a retrieval threshold on the right.
 * It exists to make two numbers visible — what a document costs to send, and
 * what happens when nothing clears the threshold.
 */
export default function AiBenchLab() {
  const [pages, setPages] = useState(240);
  const [chunkSize, setChunkSize] = useState(512);
  const [threshold, setThreshold] = useState(0.55);

  const tokens = Math.round((pages * 500 * 6) / 4);
  const cost = (tokens / 1_000_000) * PRICE_PER_M;
  const chunks = Math.ceil(tokens / (chunkSize - OVERLAP));
  const passed = CHUNKS.filter((c) => c.score >= threshold);
  const refusal = passed.length === 0;

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-panel/50 p-5">
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-mint/70">
            token budget
          </p>

          <label className="mt-4 block font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
            document · {pages} pages
          </label>
          <input
            type="range"
            min={10}
            max={480}
            step={10}
            value={pages}
            onChange={(e) => setPages(Number(e.target.value))}
            className="mt-2 w-full accent-mint"
            aria-label="Document pages"
          />

          <div className="mt-4 flex flex-wrap gap-1.5">
            {[256, 512, 1024].map((s) => (
              <button
                key={s}
                onClick={() => setChunkSize(s)}
                className={cn(
                  "rounded-full border px-3 py-1 font-mono text-[10px] transition-colors",
                  chunkSize === s
                    ? "border-mint/50 bg-mint/10 text-mint"
                    : "border-white/10 text-white/40 hover:text-white/75"
                )}
              >
                {s} tok
              </button>
            ))}
          </div>

          <dl className="mt-5 grid grid-cols-3 gap-3">
            {[
              ["tokens", tokens.toLocaleString("en-US")],
              ["cost", money(cost)],
              ["chunks", chunks.toLocaleString("en-US")],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl border border-white/[0.07] bg-white/[0.015] px-3 py-2.5">
                <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">{k}</dt>
                <dd className="mt-1 font-mono text-[13px] text-mint">{v}</dd>
              </div>
            ))}
          </dl>

          <p className="mt-4 text-[12px] leading-relaxed text-white/40">
            {tokens > 128000
              ? "Beyond a 128k window. Even where it fits, the middle of a context this long is used far less reliably."
              : tokens > 32000
                ? "Fits a large window, and still degrades the answer: retrieve the section instead of sending the manual."
                : "Small enough to send whole, if the whole thing is actually relevant."}
          </p>
        </div>

        <div className="border-t border-white/[0.07] pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-violet/70">
            retrieval threshold
          </p>

          <label className="mt-4 block font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
            minimum score · {threshold.toFixed(2)}
          </label>
          <input
            type="range"
            min={0.1}
            max={0.9}
            step={0.05}
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="mt-2 w-full accent-violet"
            aria-label="Retrieval threshold"
          />

          <ul className="mt-4 grid gap-1.5">
            {CHUNKS.map((c) => {
              const ok = c.score >= threshold;
              return (
                <li
                  key={c.id}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-[12px]",
                    ok
                      ? "border-mint/35 bg-mint/[0.06] text-foreground/85"
                      : "border-white/[0.06] text-white/30"
                  )}
                >
                  <span className="min-w-0 truncate">{c.label}</span>
                  <span className={cn("font-mono text-[10px]", ok ? "text-mint" : "text-white/25")}>
                    {c.score.toFixed(2)}
                  </span>
                </li>
              );
            })}
          </ul>

          <div
            className={cn(
              "mt-4 rounded-xl border px-3 py-2.5 text-[12px] leading-relaxed",
              refusal
                ? "border-amber/40 bg-amber/[0.06] text-amber"
                : "border-mint/30 bg-mint/[0.05] text-foreground/80"
            )}
          >
            {refusal
              ? "No chunk clears the threshold. Correct output: the refusal branch, naming what is missing. Do not call the model."
              : `${passed.length} chunk${passed.length === 1 ? "" : "s"} clear the threshold. Answer only from these, with the quote and the page attached.`}
          </div>
        </div>
      </div>
    </div>
  );
}