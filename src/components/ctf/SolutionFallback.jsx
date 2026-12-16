import { Lightbulb, Wrench } from "lucide-react";
import Markdown from "@/components/Markdown";

/**
 * A challenge whose full walkthrough is not written yet still gets a solution
 * entry: its own hint ladder as the next step, then the method in full.
 */
export default function SolutionFallback({ challenge: c }) {
  return (
    <article
      id={c.id}
      className="min-w-0 scroll-mt-24 rounded-2xl border border-white/[0.08] bg-panel/40 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-heading text-[17px] tracking-tight text-foreground">{c.title}</h2>
        <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
          {c.category} · {c.difficulty.toLowerCase()} · {c.points} pts
        </span>
      </div>

      <p className="mt-2 max-w-2xl text-[12.5px] leading-relaxed text-white/40">
        {c.brief.split("\n")[0]}
      </p>

      <div className="mt-5">
        <p className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-amber/70">
          <Lightbulb className="h-3 w-3" /> the ladder, in order
        </p>
        <ol className="mt-3 grid gap-2">
          {c.hints.map((h, i) => (
            <li
              key={h}
              className="flex gap-2.5 text-[12.5px] leading-relaxed text-foreground/70"
            >
              <span className="shrink-0 font-mono text-[10px] text-white/25">{i + 1}</span>
              <span>{h}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
        <p className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-mint/70">
          <Wrench className="h-3 w-3" /> the method
        </p>
        <div className="mt-1">
          <Markdown compact>{c.solution}</Markdown>
        </div>
      </div>
    </article>
  );
}