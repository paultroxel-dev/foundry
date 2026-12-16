import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

const TONES = {
  "open source": "border-mint/25 bg-mint/[0.07] text-mint",
  freemium: "border-azure/25 bg-azure/[0.07] text-azure",
  paid: "border-amber/25 bg-amber/[0.07] text-amber",
  commercial: "border-violet/25 bg-violet/[0.07] text-violet",
  hardware: "border-ember/25 bg-ember/[0.07] text-ember",
  nonprofit: "border-mint/25 bg-mint/[0.07] text-mint",
  "n/a": "border-white/15 bg-white/[0.04] text-white/50",
};

export default function BrandCard({ brand }) {
  const tone = TONES[brand.tag] || TONES["n/a"];

  return (
    <div className="group flex flex-col rounded-2xl border border-white/[0.07] bg-panel/40 p-5 transition-colors hover:border-mint/25">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-heading text-[15px] font-medium leading-snug tracking-tight text-foreground">
          {brand.name}
        </h3>
        <span
          className={cn(
            "shrink-0 rounded-full border px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.12em]",
            tone
          )}
        >
          {brand.tag}
        </span>
      </div>

      <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/30">
        {brand.price}
      </p>

      <p className="mt-3 text-[12.5px] font-medium leading-relaxed text-foreground/85">
        {brand.bestFor}
      </p>
      <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/55">{brand.note}</p>

      <p className="mt-3 border-t border-white/[0.06] pt-3 text-[11.5px] leading-relaxed text-white/35">
        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-amber/70">
          limit ·{" "}
        </span>
        {brand.caveat}
      </p>

      {brand.url && (
        <a
          href={brand.url}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/35 transition-colors hover:text-mint"
        >
          {brand.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}
          <ArrowUpRight className="h-3 w-3" />
        </a>
      )}
    </div>
  );
}