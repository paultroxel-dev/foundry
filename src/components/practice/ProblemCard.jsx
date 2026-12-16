import { useState } from "react";
import { ExternalLink, Lightbulb, ScrollText } from "lucide-react";
import Markdown from "@/components/Markdown";
import { REFS } from "@/content/practice/refs";
import { cn } from "@/lib/utils";

const LEVEL = {
  intro: "border-mint/30 bg-mint/[0.07] text-mint",
  core: "border-azure/30 bg-azure/[0.07] text-azure",
  hard: "border-ember/30 bg-ember/[0.07] text-ember",
};

const KIND = {
  worked: { label: "worked example", tone: "text-violet" },
  practice: { label: "practice", tone: "text-amber" },
};

export default function ProblemCard({ problem, index }) {
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const kind = KIND[problem.kind] || KIND.practice;
  const refs = (problem.refs || [])
    .filter((k) => REFS[k])
    .map((k) => ({ key: k, ...REFS[k] }));

  return (
    <article className="min-w-0 overflow-hidden rounded-2xl border border-white/[0.08] bg-panel/40 p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/25">
          {typeof index === "number" ? String(index + 1).padStart(2, "0") : ""}
        </span>
        <span
          className={cn(
            "rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em]",
            LEVEL[problem.level] || LEVEL.core
          )}
        >
          {problem.level}
        </span>
        <span className={cn("font-mono text-[9px] uppercase tracking-[0.14em]", kind.tone)}>
          {kind.label}
        </span>
      </div>

      <h3 className="mt-2 font-heading text-[16.5px] font-medium leading-snug tracking-tight text-foreground">
        {problem.title}
      </h3>

      <div className="mt-2 text-[13.5px]">
        <Markdown compact>{problem.prompt}</Markdown>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {problem.hint && (
          <button
            onClick={() => setShowHint((v) => !v)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-colors",
              showHint
                ? "border-amber/40 bg-amber/[0.08] text-amber"
                : "border-white/10 text-white/40 hover:border-amber/30 hover:text-amber"
            )}
            aria-expanded={showHint}
          >
            <Lightbulb className="h-3 w-3" />
            {showHint ? "hide hint" : "hint"}
          </button>
        )}
        <button
          onClick={() => setShowSolution((v) => !v)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-colors",
            showSolution
              ? "border-mint/40 bg-mint/[0.08] text-mint"
              : "border-white/10 text-white/40 hover:border-mint/30 hover:text-mint"
          )}
          aria-expanded={showSolution}
        >
          <ScrollText className="h-3 w-3" />
          {showSolution ? "hide solution" : "show solution"}
        </button>
      </div>

      {showHint && problem.hint && (
        <p className="mt-3 rounded-xl border border-amber/20 bg-amber/[0.05] px-4 py-3 text-[12.5px] leading-relaxed text-amber/85">
          {problem.hint}
        </p>
      )}

      {showSolution && (
        <div className="mt-3 rounded-xl border border-mint/20 bg-mint/[0.03] px-4 py-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-mint/60">solution</p>
          <div className="mt-1 text-[13px]">
            <Markdown compact>{problem.solution}</Markdown>
          </div>
        </div>
      )}

      {refs.length > 0 && (
        <div className="mt-4 border-t border-white/[0.06] pt-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/25">
            read this next
          </p>
          <ul className="mt-1.5 grid gap-1">
            {refs.map((r, i) => (
              <li key={`${r.key}-${i}`} className="flex items-start gap-1.5 text-[11.5px] leading-relaxed">
                <span className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-white/25" />
                {r.url ? (
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-start gap-1 text-foreground/65 underline decoration-white/15 underline-offset-2 hover:text-mint"
                  >
                    {r.label}
                    <ExternalLink className="mt-0.5 h-2.5 w-2.5 shrink-0" />
                  </a>
                ) : (
                  <span className="text-foreground/55">{r.label}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}