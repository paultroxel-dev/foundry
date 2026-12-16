import { THREAT_LEVELS, LEVEL_NOTE, TONE_BORDER, TONE_TEXT } from "@/content/privacy-levels";
import { cn } from "@/lib/utils";

// The ladder every brand on this page is scored against.
export default function ThreatLadder() {
  return (
    <div id="levels" className="scroll-mt-32">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-t border-white/[0.07] pt-6">
        <h3 className="font-heading text-[19px] font-medium tracking-tight text-foreground">
          The five levels, and what breaks at each one
        </h3>
        <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
          every brand below is scored against this
        </span>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {THREAT_LEVELS.map((level) => (
          <article
            key={level.level}
            className={cn("rounded-2xl border p-5", TONE_BORDER[level.tone])}
          >
            <div className="flex items-baseline gap-2">
              <span className={cn("font-mono text-[20px] leading-none", TONE_TEXT[level.tone])}>
                {level.code}
              </span>
              <h4 className="font-heading text-[15px] font-medium tracking-tight text-foreground">
                {level.name}
              </h4>
            </div>

            <p className="mt-3 text-[12px] leading-relaxed text-foreground/75">
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">
                adversary ·{" "}
              </span>
              {level.adversary}
            </p>
            <p className="mt-1.5 text-[12px] leading-relaxed text-foreground/45">
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/25">
                budget ·{" "}
              </span>
              {level.budget}
            </p>

            <p className="mt-3 border-t border-white/[0.07] pt-3 text-[12px] leading-relaxed text-foreground/65">
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-mint/70">
                holds ·{" "}
              </span>
              {level.holds}
            </p>
            <p className="mt-2 text-[12px] leading-relaxed text-white/40">
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-ember/70">
                breaks ·{" "}
              </span>
              {level.breaks}
            </p>
          </article>
        ))}
      </div>

      <p className="mt-4 max-w-4xl border-l border-mint/30 pl-3 text-[12px] leading-relaxed text-foreground/45">
        {LEVEL_NOTE}
      </p>
    </div>
  );
}