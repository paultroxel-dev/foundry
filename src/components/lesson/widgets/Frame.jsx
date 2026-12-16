export default function Frame({ label = "interactive", title, hint, right, children }) {
  return (
    <figure className="mt-7 overflow-hidden rounded-2xl border border-white/[0.09] bg-panel/50">
      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] px-4 py-2.5">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-mint/70">
          {label}
        </span>
        <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
          {right || "move something"}
        </span>
      </figcaption>
      <div className="p-4">
        <p className="font-heading text-[14.5px] tracking-tight text-foreground">{title}</p>
        {hint && <p className="mt-1 max-w-xl text-[11.5px] leading-relaxed text-white/35">{hint}</p>}
        <div className="mt-4">{children}</div>
      </div>
    </figure>
  );
}