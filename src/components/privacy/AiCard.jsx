import { ArrowUpRight, Check, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { levelOf } from "@/content/privacy-levels";
import { ratingLabel } from "@/content/privacy-ai";

const TONES = {
  "open source": "border-mint/25 bg-mint/[0.07] text-mint",
  freemium: "border-azure/25 bg-azure/[0.07] text-azure",
  paid: "border-amber/25 bg-amber/[0.07] text-amber",
  commercial: "border-violet/25 bg-violet/[0.07] text-violet",
  enterprise: "border-violet/25 bg-violet/[0.07] text-violet",
};

const BAR = {
  privacy: "bg-mint",
  security: "bg-azure",
};

function Score({ label, score, kind }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-[52px] font-mono text-[8.5px] uppercase tracking-[0.12em] text-white/30">
        {label}
      </span>
      <span className="flex gap-[3px]">
        {[1, 2, 3, 4, 5].map((n) => (
          <span
            key={n}
            className={cn(
              "h-1.5 w-3.5 rounded-full",
              n <= score ? BAR[kind] : "bg-white/10"
            )}
          />
        ))}
      </span>
      <span className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-white/35">
        {ratingLabel(score)}
      </span>
    </div>
  );
}

export default function AiCard({ tool }) {
  const tone = TONES[tool.tag] || TONES.commercial;
  const level = levelOf(tool.level);

  return (
    <div className="flex flex-col rounded-2xl border border-white/[0.07] bg-panel/40 p-5 transition-colors hover:border-mint/25">
      <div className="flex items-start justify-between gap-3">
        <h4 className="font-heading text-[15px] font-medium leading-snug tracking-tight text-foreground">
          {tool.name}
        </h4>
        <span
          className={cn(
            "shrink-0 rounded-full border px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.12em]",
            tone
          )}
        >
          {tool.tag}
        </span>
      </div>
      <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/30">
        {tool.price}
      </p>

      <p className="mt-3 text-[12.5px] leading-relaxed text-foreground/60">{tool.what}</p>

      <ul className="mt-3 grid gap-1.5">
        {tool.pros.map((p) => (
          <li key={p} className="flex gap-2 text-[12px] leading-relaxed text-foreground/70">
            <Check className="mt-0.5 h-3 w-3 shrink-0 text-mint/70" />
            {p}
          </li>
        ))}
        {tool.cons.map((c) => (
          <li key={c} className="flex gap-2 text-[12px] leading-relaxed text-white/40">
            <Minus className="mt-0.5 h-3 w-3 shrink-0 text-ember/70" />
            {c}
          </li>
        ))}
      </ul>

      <div className="mt-4 grid gap-1.5 border-t border-white/[0.06] pt-3">
        <Score label="privacy" score={tool.privacy} kind="privacy" />
        <Score label="security" score={tool.security} kind="security" />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full border border-white/12 px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-white/40">
          holds to {level.code} · {level.name}
        </span>
        {tool.url && (
          <a
            href={tool.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.12em] text-white/30 transition-colors hover:text-mint"
          >
            open
            <ArrowUpRight className="h-3 w-3" />
          </a>
        )}
      </div>
    </div>
  );
}