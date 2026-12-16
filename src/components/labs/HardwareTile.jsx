import { Link } from "@tanstack/react-router";
import { ArrowRight, Wrench } from "lucide-react";
import { KIT } from "@/content/kit";

/** The bench's own tile: not a lab, the list of everything a lab assumes. */
export default function HardwareTile() {
  const required = KIT.filter((k) => k.tier === "required").length;

  return (
    <Link
      to="/required-hardware"
      className="group flex flex-col justify-between rounded-2xl border border-amber/25 bg-amber/[0.04] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-amber/50 hover:bg-amber/[0.07]"
    >
      <div>
        <div className="dot-grid mb-5 flex h-[132px] items-center justify-center rounded-xl border border-amber/20 bg-ink/40">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-amber/30 bg-ink/70">
            <Wrench className="h-6 w-6 text-amber" />
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="rounded-full border border-amber/30 bg-amber/10 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-amber">
            reference
          </span>
        </div>
        <h2 className="mt-6 font-heading text-[16px] tracking-tight text-foreground">
          Required hardware
        </h2>
        <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
          Every instrument the bench assumes, what it is for, and which labs cannot be done without
          it.
        </p>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
          {required} required items
        </span>
        <span className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-amber/70 transition-colors group-hover:text-amber">
          open <ArrowRight className="h-3 w-3" />
        </span>
      </div>
    </Link>
  );
}