import { useState } from "react";
import { ArrowRight, Compass, Minus, Plus } from "lucide-react";
import Markdown from "@/components/Markdown";
import { primersFor, primersForIds } from "@/content/primers";

/**
 * The optional ramp above a page of hard material.
 * Collapsed by default, so a reader who already knows the ideas scrolls past
 * it; a reader who does not can open one primer and read it here.
 */
export default function BeginnerRamp({ text, topics, className = "mt-7" }) {
  const [openId, setOpenId] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  // Explicit topics first (the page knows its own subject), then anything the
  // copy itself gives away, without repeating a primer.
  const seen = new Set();
  const primers = [
    ...(topics && topics.length ? primersForIds(topics) : []),
    ...primersFor(text),
  ]
    .filter((p) => (seen.has(p.id) ? false : (seen.add(p.id), true)))
    .slice(0, 3);

  if (!primers.length || dismissed) return null;

  const open = primers.find((p) => p.id === openId) || null;

  return (
    <section
      data-ramp="true"
      className={`${className} overflow-hidden rounded-2xl border border-mint/20 bg-gradient-to-br from-mint/[0.055] via-panel/40 to-ink`}
    >
      <div className="flex items-start gap-3 p-4 sm:p-5">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mint/12">
          <Compass className="h-4 w-4 text-mint" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-mint/70">
              optional ramp
            </p>
            <button
              onClick={() => setDismissed(true)}
              className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/30 transition-colors hover:text-white/60"
            >
              skip · I know this
            </button>
          </div>

          <p className="mt-1.5 text-[13.5px] leading-relaxed text-foreground/85">
            New to any of the ideas below? Each one is a two-minute primer written from zero.
            Already comfortable? Skip straight to the page.
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            {primers.map((p) => {
              const active = open?.id === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setOpenId(active ? null : p.id)}
                  aria-expanded={active}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] transition-colors ${
                    active
                      ? "border-mint/50 bg-mint/12 text-mint"
                      : "border-white/12 text-foreground/70 hover:border-mint/35 hover:text-foreground"
                  }`}
                >
                  {active ? <Minus className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                  {p.label}
                  <span className="font-mono text-[9.5px] text-white/30">{p.minutes} min</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {open && (
        <div className="border-t border-white/[0.07] bg-ink/30 px-4 py-5 sm:px-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-heading text-[15px] font-medium tracking-tight text-foreground">
              {open.label}
            </h3>
            <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
              primer · {open.minutes} min
            </span>
          </div>

          <p className="mt-2 text-[12px] leading-relaxed text-white/40">
            Skip this one if {open.skipIf}.
          </p>

          <div className="mt-4 text-[13.5px] leading-relaxed">
            <Markdown compact>{open.body}</Markdown>
          </div>

          <button
            onClick={() => setOpenId(null)}
            className="mt-4 inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-mint/80 hover:text-mint"
          >
            back to the page <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      )}
    </section>
  );
}