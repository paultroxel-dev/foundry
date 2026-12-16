import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const ACCENT = {
  violet: "text-violet border-violet/25 bg-violet/[0.06]",
  azure: "text-azure border-azure/25 bg-azure/[0.06]",
  amber: "text-amber border-amber/25 bg-amber/[0.06]",
  mint: "text-mint border-mint/25 bg-mint/[0.06]",
  ember: "text-ember border-ember/25 bg-ember/[0.06]",
};

export default function EssentialCut({ lesson }) {
  const accent = ACCENT[lesson.accent] || ACCENT.mint;
  return (
    <div className={cn("mt-7 rounded-2xl border p-5", accent)}>
      <p className="flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.18em]">
        <Check className="h-3 w-3" />
        The essential cut · stop here if you are in a hurry
      </p>
      <ul className="mt-3 grid gap-2">
        {(lesson.essential || []).map((point) => (
          <li
            key={point}
            className="flex gap-2.5 text-[13px] leading-relaxed text-foreground/80"
          >
            <span className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-current opacity-70" />
            {point}
          </li>
        ))}
      </ul>
      {lesson.skip && (
        <p className="mt-4 border-t border-white/10 pt-3 text-[12px] leading-relaxed text-foreground/45">
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">
            safe to skip ·{" "}
          </span>
          {lesson.skip}
        </p>
      )}
    </div>
  );
}