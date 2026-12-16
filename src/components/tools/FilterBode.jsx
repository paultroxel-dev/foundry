import { useMemo, useRef, useState } from "react";
import { formatEng } from "@/components/tools/eng";

const W = 600;
const H = 306;
const L = 46;
const R = 12;
const MAG_TOP = 16;
const MAG_H = 162;
const PHASE_TOP = 216;
const PHASE_H = 60;
const TOP_DB = 10;
const BOTTOM_DB = -80;

/** Magnitude and phase on one shared frequency axis, with a draggable readout. */
export default function FilterBode({ points, fc }) {
  const [index, setIndex] = useState(null);
  const svgRef = useRef(null);
  const lmin = Math.log10(points[0].f);
  const lmax = Math.log10(points[points.length - 1].f);
  const x = (f) => L + ((Math.log10(f) - lmin) / (lmax - lmin)) * (W - L - R);
  const magY = (db) => MAG_TOP + ((TOP_DB - Math.max(BOTTOM_DB, Math.min(TOP_DB, db))) / (TOP_DB - BOTTOM_DB)) * MAG_H;
  const phaseY = (deg) => PHASE_TOP + ((180 - Math.max(-180, Math.min(180, deg))) / 360) * PHASE_H;

  const nearestFc = useMemo(() => {
    let best = 0;
    let distance = Infinity;
    points.forEach((point, i) => {
      const d = Math.abs(Math.log10(point.f) - Math.log10(fc));
      if (d < distance) {
        distance = d;
        best = i;
      }
    });
    return best;
  }, [points, fc]);

  const active = points[index ?? nearestFc] || points[0];
  const magPath = points.map((p, i) => `${i ? "L" : "M"}${x(p.f).toFixed(1)},${magY(p.db).toFixed(1)}`).join(" ");
  const phasePath = points.map((p, i) => `${i ? "L" : "M"}${x(p.f).toFixed(1)},${phaseY(p.phase).toFixed(1)}`).join(" ");
  const decades = [];
  for (let d = Math.ceil(lmin); d <= Math.floor(lmax); d += 1) decades.push(d);
  const dbTicks = [0, -20, -40, -60, -80];

  const move = (event) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = ((event.clientX - rect.left) / rect.width) * W;
    const ratio = Math.max(0, Math.min(1, (px - L) / (W - L - R)));
    setIndex(Math.round(ratio * (points.length - 1)));
  };

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1">
        <span className="font-mono text-[11px] text-mint">{formatEng(active.f, "Hz")}</span>
        <span className="font-mono text-[11px] text-foreground/65">{active.db.toFixed(1)} dB</span>
        <span className="font-mono text-[11px] text-azure/85">{active.phase.toFixed(0)}°</span>
        <span className="ml-auto font-mono text-[9px] uppercase tracking-[0.1em] text-white/25">
          drag across the plot
        </span>
      </div>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="w-full touch-none select-none"
        onPointerMove={move}
        onPointerDown={move}
        onPointerLeave={() => setIndex(null)}
      >
        <defs>
          <linearGradient id="bodeFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5eead4" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#5eead4" stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect x={L} y={MAG_TOP} width={W - L - R} height={MAG_H} fill="rgba(255,255,255,0.015)" rx="4" />
        <rect x={L} y={PHASE_TOP} width={W - L - R} height={PHASE_H} fill="rgba(255,255,255,0.015)" rx="4" />

        {decades.map((d) => (
          <line
            key={`grid-${d}`}
            x1={x(10 ** d)}
            x2={x(10 ** d)}
            y1={MAG_TOP}
            y2={PHASE_TOP + PHASE_H}
            stroke="rgba(255,255,255,0.05)"
            strokeDasharray="2 5"
          />
        ))}

        {dbTicks.map((db) => (
          <g key={`db-${db}`}>
            <line x1={L} x2={W - R} y1={magY(db)} y2={magY(db)} stroke={db === 0 ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.05)"} />
            <text x={L - 6} y={magY(db) + 3} textAnchor="end" fontSize="9" fill="rgba(255,255,255,0.3)" fontFamily="ui-monospace, monospace">
              {db}
            </text>
          </g>
        ))}

        {[0, 90, 180, -90, -180].map((deg) => (
          <g key={`deg-${deg}`}>
            <line x1={L} x2={W - R} y1={phaseY(deg)} y2={phaseY(deg)} stroke="rgba(255,255,255,0.04)" />
            <text x={L - 6} y={phaseY(deg) + 3} textAnchor="end" fontSize="9" fill="rgba(255,255,255,0.24)" fontFamily="ui-monospace, monospace">
              {deg}°
            </text>
          </g>
        ))}

        <path d={`${magPath} L ${x(points[points.length - 1].f).toFixed(1)},${MAG_TOP + MAG_H} L ${L},${MAG_TOP + MAG_H} Z`} fill="url(#bodeFill)" />
        <path d={magPath} fill="none" stroke="#5eead4" strokeWidth="2" strokeLinejoin="round" />

        <line x1={L} x2={W - R} y1={magY(-3)} y2={magY(-3)} stroke="rgba(251,191,36,0.45)" strokeDasharray="5 4" />
        <text x={W - R - 2} y={magY(-3) - 4} textAnchor="end" fontSize="9" fill="rgba(251,191,36,0.8)" fontFamily="ui-monospace, monospace">
          -3 dB
        </text>

        <path d={phasePath} fill="none" stroke="#7dd3fc" strokeWidth="1.5" strokeDasharray="4 3" strokeLinejoin="round" />

        <line x1={x(fc)} x2={x(fc)} y1={MAG_TOP} y2={PHASE_TOP + PHASE_H} stroke="rgba(94,234,212,0.28)" strokeDasharray="3 4" />
        <text x={x(fc) + 4} y={MAG_TOP + 10} fontSize="9" fill="rgba(94,234,212,0.75)" fontFamily="ui-monospace, monospace">
          fc
        </text>

        <line x1={x(active.f)} x2={x(active.f)} y1={MAG_TOP} y2={PHASE_TOP + PHASE_H} stroke="rgba(255,255,255,0.35)" />
        <circle cx={x(active.f)} cy={magY(active.db)} r="3.5" fill="#5eead4" stroke="#07080b" strokeWidth="1.5" />
        <circle cx={x(active.f)} cy={phaseY(active.phase)} r="3" fill="#7dd3fc" stroke="#07080b" strokeWidth="1.5" />

        {decades.map((d) => (
          <text
            key={`label-${d}`}
            x={x(10 ** d)}
            y={H - 8}
            textAnchor="middle"
            fontSize="9"
            fill="rgba(255,255,255,0.3)"
            fontFamily="ui-monospace, monospace"
          >
            {formatEng(10 ** d, "Hz")}
          </text>
        ))}

        <text x={L} y={H - 8} fontSize="9" fill="rgba(255,255,255,0.22)" fontFamily="ui-monospace, monospace">
          magnitude
        </text>
      </svg>
    </div>
  );
}