import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Blocks } from "lucide-react";
import PageHead from "@/components/playground/PageHead";
import { SUBSYSTEMS } from "@/content/playground";
import { cn } from "@/lib/utils";

const W = 450;
const H = 152;

/** The board as a diagram: click a block, get what covers it. */
export default function SubsystemMap() {
  const [selected, setSelected] = useState(SUBSYSTEMS[0].id);
  const block = SUBSYSTEMS.find((s) => s.id === selected) || SUBSYSTEMS[0];

  return (
    <PageHead
      kicker="diagram"
      title="Subsystem map"
      blurb="Every block on the board, and the lab, game or reference entry that teaches it. Click one to jump straight in."
      icon={Blocks}
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-4">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
            {SUBSYSTEMS.map((s) => {
              const active = s.id === selected;
              return (
                <g key={s.id} onClick={() => setSelected(s.id)} className="cursor-pointer">
                  <rect
                    x={s.x}
                    y={s.y}
                    width={s.w}
                    height={s.h}
                    rx="8"
                    fill={active ? "rgba(94,234,212,0.1)" : "rgba(255,255,255,0.02)"}
                    stroke={active ? "#5eead4" : "rgba(255,255,255,0.12)"}
                    strokeWidth={active ? 1.5 : 1}
                  />
                  <text
                    x={s.x + 12}
                    y={s.y + 22}
                    fill={active ? "#5eead4" : "rgba(255,255,255,0.6)"}
                    fontSize="11"
                    fontFamily="monospace"
                  >
                    {s.label}
                  </text>
                  <text
                    x={s.x + 12}
                    y={s.y + 38}
                    fill="rgba(255,255,255,0.25)"
                    fontSize="8.5"
                    fontFamily="monospace"
                  >
                    {s.links.length} entries
                  </text>
                </g>
              );
            })}

            <line x1="142" y1="39" x2="158" y2="39" stroke="rgba(255,255,255,0.18)" />
            <line x1="290" y1="39" x2="306" y2="39" stroke="rgba(255,255,255,0.18)" />
            <line x1="142" y1="111" x2="158" y2="111" stroke="rgba(255,255,255,0.18)" />
            <line x1="290" y1="111" x2="306" y2="111" stroke="rgba(255,255,255,0.18)" />
            <line x1="76" y1="66" x2="76" y2="84" stroke="rgba(255,255,255,0.18)" />
            <line x1="224" y1="66" x2="224" y2="84" stroke="rgba(255,255,255,0.18)" />
            <line x1="372" y1="66" x2="372" y2="84" stroke="rgba(255,255,255,0.18)" />
          </svg>

          <p className="mt-2 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
            the lines are the buses and rails that actually connect these blocks
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-4">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-mint/70">
            {block.label}
          </p>
          <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/60">{block.blurb}</p>

          <div className="mt-4 grid gap-1.5 border-t border-white/[0.06] pt-3">
            {block.links.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                params={link.params}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-lg border border-white/[0.08] px-2.5 py-2",
                  "text-[12px] text-foreground/70 transition-colors hover:border-mint/35 hover:text-mint"
                )}
              >
                {link.label}
                <ArrowUpRight className="h-3 w-3 shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </PageHead>
  );
}