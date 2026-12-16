import { Flag } from "lucide-react";
import { iconFor, ACCENT_TEXT } from "@/lib/icons";
import { cn } from "@/lib/utils";
import NextUpRow from "@/components/next/NextUpRow";

/** One stage of the path: a course, or one of the closing engagements. */
export default function NextUpStage({ stage, nextKey }) {
  const Icon = stage.icon ? iconFor(stage.icon) : Flag;
  const pct = stage.total ? Math.round((stage.doneCount / stage.total) * 100) : 0;

  return (
    <section
      className={cn(
        "min-w-0 rounded-2xl border p-4",
        stage.complete
          ? "border-white/[0.06] bg-white/[0.012]"
          : nextKey && stage.steps.some((s) => s.key === nextKey)
            ? "border-mint/20 bg-panel/50"
            : "border-white/[0.07] bg-panel/40"
      )}
    >
      <div className="flex items-center gap-2.5">
        <Icon className={cn("h-3.5 w-3.5 shrink-0", ACCENT_TEXT[stage.accent] || "text-mint")} />
        <p className="min-w-0 flex-1 truncate font-heading text-[13.5px] font-medium tracking-tight text-foreground">
          {stage.label}
        </p>
        <span className="shrink-0 font-mono text-[9.5px] text-white/30">
          {stage.doneCount}/{stage.total}
        </span>
      </div>
      <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/[0.07]">
        <div className="h-full rounded-full bg-mint/70" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-2 grid gap-0.5">
        {stage.steps.map((step) => (
          <NextUpRow key={step.key} step={step} isNext={step.key === nextKey} />
        ))}
      </div>
    </section>
  );
}