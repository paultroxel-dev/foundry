import { AI_RANKED } from "@/content/privacy-ai";
import { levelOf } from "@/content/privacy-levels";
import { cn } from "@/lib/utils";

function Bar({ score, kind }) {
  const fill = kind === "privacy" ? "bg-mint" : "bg-azure";
  return (
    <span className="flex items-center gap-1.5">
      <span className="flex gap-[2px]">
        {[1, 2, 3, 4, 5].map((n) => (
          <span
            key={n}
            className={cn("h-1.5 w-2.5 rounded-full", n <= score ? fill : "bg-white/10")}
          />
        ))}
      </span>
      <span className="font-mono text-[9px] text-white/35">{score}/5</span>
    </span>
  );
}

// The ranking, strongest privacy first. Where the model runs decides the top of
// the list, which is the point of the whole section.
export default function AiRanking() {
  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-white/[0.07]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead>
            <tr className="bg-white/[0.03]">
              {["#", "Option", "Where it runs", "Privacy", "Security", "Holds to"].map((h) => (
                <th
                  key={h}
                  className="border-b border-white/[0.07] px-4 py-3 font-mono text-[9px] uppercase tracking-[0.16em] text-white/35"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {AI_RANKED.map((t, i) => {
              const level = levelOf(t.level);
              return (
                <tr key={`${t.groupId}-${t.name}`} className="align-top odd:bg-white/[0.012]">
                  <td className="border-b border-white/[0.05] px-4 py-2.5 font-mono text-[10px] text-white/25">
                    {String(i + 1).padStart(2, "0")}
                  </td>
                  <td className="border-b border-white/[0.05] px-4 py-2.5 text-[12.5px] font-medium text-foreground/85">
                    {t.name}
                  </td>
                  <td className="border-b border-white/[0.05] px-4 py-2.5 text-[11.5px] text-foreground/50">
                    {t.groupLabel}
                  </td>
                  <td className="border-b border-white/[0.05] px-4 py-2.5">
                    <Bar score={t.privacy} kind="privacy" />
                  </td>
                  <td className="border-b border-white/[0.05] px-4 py-2.5">
                    <Bar score={t.security} kind="security" />
                  </td>
                  <td className="border-b border-white/[0.05] px-4 py-2.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/40">
                    {level.code}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="border-t border-white/[0.06] bg-white/[0.015] px-4 py-2.5 text-[11.5px] leading-relaxed text-white/30">
        Ranked by privacy, then security. A 5 means your input never leaves hardware you control;
        a 1 means the operator keeps it and trains on it.
      </p>
    </div>
  );
}