import { Clock } from "lucide-react";
import StepList from "@/components/privacy/StepList";
import { cn } from "@/lib/utils";

const TONES = {
  mint: "border-mint/25 text-mint",
  azure: "border-azure/25 text-azure",
  violet: "border-violet/25 text-violet",
  amber: "border-amber/25 text-amber",
  ember: "border-ember/25 text-ember",
};

export default function SetupCard({ setup, index }) {
  const tone = TONES[setup.tone] || TONES.mint;

  return (
    <article className="rounded-2xl border border-white/[0.07] bg-panel/40 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/25">
            tier {String(index).padStart(2, "0")}
          </p>
          <h3 className="mt-1.5 font-heading text-[19px] font-medium leading-snug tracking-tight text-foreground">
            {setup.title}
          </h3>
        </div>
        <span
          className={cn(
            "flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em]",
            tone
          )}
        >
          <Clock className="h-3 w-3" />
          {setup.time}
        </span>
      </div>

      <p className="mt-3 text-[12.5px] leading-relaxed text-foreground/60">{setup.forWhom}</p>

      <div className="mt-5">
        <StepList steps={setup.steps} />
      </div>

      <p className="mt-5 border-t border-white/[0.06] pt-3 text-[11.5px] leading-relaxed text-white/35">
        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-amber/70">
          what it does not do ·{" "}
        </span>
        {setup.limits}
      </p>
    </article>
  );
}