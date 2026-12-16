import { formatEng } from "@/components/tools/eng";

const W = 600;
const H = 214;
const L = 12;
const R = 12;
const TOP = 12;
const BOTTOM = 32;

/** The shape of the spread: bars inside spec stay mint, the tails go ember. */
export default function ToleranceHistogram({ bins, lsl, usl, nominal, unit }) {
  const peak = Math.max(...bins.map((bin) => bin.count), 1);
  const low = bins[0].x0;
  const high = bins[bins.length - 1].x1;
  const barWidth = (W - L - R) / bins.length;
  const plotH = H - TOP - BOTTOM;
  const x = (value) => L + ((value - low) / (high - low || 1)) * (W - L - R);

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        {[0.25, 0.5, 0.75, 1].map((fraction) => (
          <line key={fraction} x1={L} x2={W - R} y1={TOP + plotH * (1 - fraction)} y2={TOP + plotH * (1 - fraction)} stroke="rgba(255,255,255,0.05)" />
        ))}

        {bins.map((bin) => {
          const inside = (bin.x0 + bin.x1) / 2 >= lsl && (bin.x0 + bin.x1) / 2 <= usl;
          const height = (bin.count / peak) * plotH;
          return (
            <rect
              key={bin.x0}
              x={x(bin.x0) + 0.5}
              y={TOP + plotH - height}
              width={Math.max(barWidth - 1, 1)}
              height={Math.max(height, bin.count > 0 ? 1 : 0)}
              rx="1"
              fill={inside ? "#5eead4" : "#fb7185"}
              fillOpacity={inside ? 0.7 : 0.8}
            />
          );
        })}

        <line x1={x(nominal)} x2={x(nominal)} y1={TOP - 4} y2={TOP + plotH} stroke="rgba(255,255,255,0.55)" strokeDasharray="3 3" />
        {[lsl, usl].map((limit, i) => (
          <line key={i} x1={x(limit)} x2={x(limit)} y1={TOP - 4} y2={TOP + plotH} stroke="rgba(251,191,36,0.65)" strokeDasharray="5 4" />
        ))}

        <text x={x(nominal)} y={H - 14} textAnchor="middle" fontSize="9.5" fill="rgba(255,255,255,0.55)" fontFamily="ui-monospace, monospace">
          {formatEng(nominal, unit)}
        </text>
        <text x={L} y={H - 14} fontSize="9" fill="rgba(255,255,255,0.28)" fontFamily="ui-monospace, monospace">
          {formatEng(low, unit)}
        </text>
        <text x={W - R} y={H - 14} textAnchor="end" fontSize="9" fill="rgba(255,255,255,0.28)" fontFamily="ui-monospace, monospace">
          {formatEng(high, unit)}
        </text>
        <text x={L} y={TOP + 9} fontSize="9" fill="rgba(255,255,255,0.22)" fontFamily="ui-monospace, monospace">
          {peak} builds
        </text>
      </svg>

      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[9px] uppercase tracking-[0.1em] text-white/30">
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-mint/70" /> inside spec</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-ember/80" /> outside</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-amber/70" /> limits</span>
      </div>
    </div>
  );
}