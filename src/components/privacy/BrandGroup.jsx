import BrandCard from "@/components/privacy/BrandCard";

export default function BrandGroup({ group, index }) {
  return (
    <section id={group.id} className="scroll-mt-32">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/25">
            {String(index).padStart(2, "0")} · {group.tools.length} options
          </p>
          <h3 className="mt-1.5 font-heading text-[19px] font-medium tracking-tight text-foreground">
            {group.label}
          </h3>
        </div>
      </div>
      <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-foreground/55">{group.blurb}</p>
      {group.note && (
        <p className="mt-2 max-w-3xl border-l border-mint/30 pl-3 text-[12px] leading-relaxed text-foreground/45">
          {group.note}
        </p>
      )}
      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {group.tools.map((t) => (
          <BrandCard key={t.name} brand={t} />
        ))}
      </div>
    </section>
  );
}