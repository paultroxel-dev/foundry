import { PRIVACY_SECTIONS } from "@/content/privacy";

export default function PrivacyNav() {
  return (
    <nav className="sticky top-16 z-30 -mx-5 mt-10 border-y border-white/[0.06] bg-ink/85 px-5 py-3 backdrop-blur-xl lg:-mx-10 lg:px-10">
      <div className="flex gap-1.5 overflow-x-auto pb-0.5">
        {PRIVACY_SECTIONS.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="shrink-0 rounded-full border border-white/[0.08] px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/40 transition-colors hover:border-mint/30 hover:text-mint"
          >
            {s.label}
          </a>
        ))}
      </div>
    </nav>
  );
}