import { SlidersHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useComfort } from "@/lib/comfort";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { key: "calm", label: "Calm motion", hint: "Stop animations, sweeps and transitions" },
  { key: "wide", label: "Wider lines", hint: "More space between lines of text" },
  { key: "large", label: "Larger text", hint: "Bump the base size up a step" },
];

// Reading comfort controls. Three switches, saved in this browser, applied to
// the whole document so every page obeys them.
export default function ComfortMenu() {
  const { settings, toggle, active } = useComfort();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className={cn(
            "flex items-center gap-1.5 rounded-full border px-2.5 py-2 transition-colors sm:px-3",
            active
              ? "border-mint/40 bg-mint/10 text-mint"
              : "border-white/10 bg-white/[0.03] text-foreground/70 hover:border-mint/30 hover:text-foreground"
          )}
          aria-label="Reading comfort settings"
          title="Reading comfort"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.12em] sm:inline">
            {active ? `${active} on` : "comfort"}
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[280px] border-white/10 bg-panel/95 p-2 backdrop-blur-xl">
        <DropdownMenuLabel className="px-2 pb-1 font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/35">
          reading comfort
        </DropdownMenuLabel>
        {OPTIONS.map((o) => (
          <DropdownMenuItem
            key={o.key}
            onSelect={(e) => {
              e.preventDefault();
              toggle(o.key);
            }}
            className="flex cursor-pointer items-start gap-2.5 rounded-md px-2 py-2 focus:bg-white/[0.06]"
          >
            <span
              className={cn(
                "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border font-mono text-[9px]",
                settings[o.key]
                  ? "border-mint bg-mint text-ink"
                  : "border-white/20 text-transparent"
              )}
            >
              ✓
            </span>
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="text-[13px] leading-tight text-foreground">{o.label}</span>
              <span className="text-[11px] leading-tight text-muted-foreground">{o.hint}</span>
            </span>
          </DropdownMenuItem>
        ))}
        <div className="mt-1 border-t border-white/[0.06] px-2 pt-2 font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
          saved in this browser
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}