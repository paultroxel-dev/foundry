export default function SectionHead({ index, label, title, lede, tone = "mint" }) {
  const toneClass =
    tone === "ember"
      ? "text-ember/80"
      : tone === "amber"
        ? "text-amber/80"
        : tone === "violet"
          ? "text-violet/80"
          : tone === "azure"
            ? "text-azure/80"
            : "text-mint/80";

  return (
    <div className="border-b border-white/[0.07] pb-5">
      <p className={`font-mono text-[9.5px] uppercase tracking-[0.2em] ${toneClass}`}>
        {index} · {label}
      </p>
      <h2 className="mt-2.5 max-w-3xl font-heading text-[24px] font-medium leading-tight tracking-tight text-foreground sm:text-[28px]">
        {title}
      </h2>
      {lede && (
        <p className="mt-3 max-w-3xl text-[13.5px] leading-relaxed text-foreground/60">{lede}</p>
      )}
    </div>
  );
}