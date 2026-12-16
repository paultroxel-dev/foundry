import { cn } from "@/lib/utils";
import { THREAT_LEVELS, levelOf, TONE_TEXT } from "@/content/privacy-levels";

// One table that answers the question every recommendation page avoids:
// is this bought for privacy, for security, or for both — and how far does it
// actually get you?
const KIND = {
  privacy: { label: "privacy", className: "border-violet/35 text-violet" },
  security: { label: "security", className: "border-ember/35 text-ember" },
  both: { label: "both", className: "border-mint/35 text-mint" },
};

export default function BrandTable({ rows }) {
  return (
    <div className="mt-6">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">
          holds to
        </span>
        {THREAT_LEVELS.map((l) => (
          <span
            key={l.code}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em]"
          >
            <span className={TONE_TEXT[l.tone]}>{l.code}</span>
            <span className="text-white/35">{l.name}</span>
          </span>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/[0.07]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] border-collapse text-left">
            <thead>
              <tr className="bg-white/[0.03]">
                {["Brand or control", "Category", "For", "Holds to", "What it actually does"].map(
                  (h) => (
                    <th
                      key={h}
                      className="border-b border-white/[0.07] px-4 py-3 font-mono text-[9px] uppercase tracking-[0.16em] text-white/35"
                    >
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const kind = KIND[r.kind] || KIND.both;
                const level = levelOf(r.level);
                return (
                  <tr key={r.name} className="align-top odd:bg-white/[0.012]">
                    <td className="border-b border-white/[0.05] px-4 py-3 text-[12.5px] font-medium text-foreground/85">
                      {r.name}
                    </td>
                    <td className="border-b border-white/[0.05] px-4 py-3 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/35">
                      {r.category}
                    </td>
                    <td className="border-b border-white/[0.05] px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em]",
                          kind.className
                        )}
                      >
                        {kind.label}
                      </span>
                    </td>
                    <td className="border-b border-white/[0.05] px-4 py-3">
                      <span
                        className={cn(
                          "font-mono text-[10px] uppercase tracking-[0.1em]",
                          TONE_TEXT[level.tone]
                        )}
                        title={`${level.code} · ${level.name}`}
                      >
                        {level.code}
                      </span>
                    </td>
                    <td className="border-b border-white/[0.05] px-4 py-3 text-[12.5px] leading-relaxed text-foreground/60">
                      {r.what}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <p className="mt-3 text-[11.5px] leading-relaxed text-white/30">
        {rows.length} entries. The level is the highest adversary tier the control still holds at on
        its own, explained in full under threat model — a level is not a score of quality, and it is
        not a promise that the tier above is impossible.
      </p>
    </div>
  );
}