const W = 560;
const H = 220;
const F_MIN = 10;
const F_MAX = 1e7;
const DB_MIN = -60;
const MAG_TOP = 8;
const MAG_H = 116;
const PHASE_TOP = 158;
const PHASE_H = 48;

const DECADES = [10, 100, 1e3, 1e4, 1e5, 1e6, 1e7];

function fmtF(f) {
  if (f >= 1e6) return (f / 1e6).toFixed(2) + " MHz";
  if (f >= 1e3) return (f / 1e3).toFixed(2) + " kHz";
  return f.toFixed(1) + " Hz";
}

/** Magnitude over phase on a shared logarithmic frequency axis. */
export default function AcPlot({ points, corner, peak }) {
  const xFor = (f) => (Math.log10(f / F_MIN) / Math.log10(F_MAX / F_MIN)) * W;
  const magY = (db) =>
    MAG_TOP + (Math.min(0, Math.max(DB_MIN, db)) / DB_MIN) * MAG_H;
  const phaseY = (deg) =>
    PHASE_TOP + ((180 - Math.max(-180, Math.min(180, deg))) / 360) * PHASE_H;

  const magPath = points
    .map((p, i) => `${i ? "L" : "M"}${xFor(p.f).toFixed(1)},${magY(p.db).toFixed(1)}`)
    .join(" ");
  const phasePath = points
    .map((p, i) => `${i ? "L" : "M"}${xFor(p.f).toFixed(1)},${phaseY(p.phase).toFixed(1)}`)
    .join(" ");

  return (
    <div className="rounded-xl border border-white/[0.07] bg-[#07080c] p-3">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Frequency response">
        {DECADES.map((f) => (
          <line key={f} x1={xFor(f)} x2={xFor(f)} y1={MAG_TOP} y2={H - 22} stroke="rgba(255,255,255,0.05)" />
        ))}
        {[-20, -40, -60].map((db) => (
          <line key={db} x1="0" x2={W} y1={magY(db)} y2={magY(db)} stroke="rgba(255,255,255,0.05)" />
        ))}

        <line
          x1="0"
          x2={W}
          y1={magY(-3)}
          y2={magY(-3)}
          stroke="#fbbf24"
          strokeDasharray="4 4"
          opacity="0.35"
        />
        <text x={2} y={magY(-3) - 4} fill="rgba(251,191,36,0.55)" fontSize="8" fontFamily="monospace">
          -3 dB
        </text>

        <polyline points={magPath} fill="none" stroke="#5eead4" strokeWidth="1.8" />
        <polyline points={phasePath} fill="none" stroke="#a78bfa" strokeWidth="1.2" opacity="0.65" />
        <line
          x1="0"
          x2={W}
          y1={phaseY(0)}
          y2={phaseY(0)}
          stroke="rgba(167,139,250,0.18)"
          strokeDasharray="2 4"
        />

        {corner && (
          <>
            <line
              x1={xFor(corner.f)}
              x2={xFor(corner.f)}
              y1={MAG_TOP}
              y2={H - 22}
              stroke="#5eead4"
              opacity="0.3"
            />
            <circle cx={xFor(corner.f)} cy={magY(corner.db)} r="3.5" fill="#5eead4" />
            <text
              x={Math.min(xFor(corner.f) + 6, W - 58)}
              y={magY(corner.db) - 6}
              fill="#5eead4"
              fontSize="9"
              fontFamily="monospace"
            >
              {fmtF(corner.f)}
            </text>
          </>
        )}

        {peak && peak.db > 0.3 && (
          <>
            <circle cx={xFor(peak.f)} cy={magY(peak.db)} r="3" fill="#fb7185" />
            <text
              x={Math.min(xFor(peak.f) + 6, W - 58)}
              y={magY(peak.db) - 6}
              fill="#fb7185"
              fontSize="8"
              fontFamily="monospace"
            >
              +{peak.db.toFixed(1)} dB
            </text>
          </>
        )}

        {DECADES.map((f) => (
          <text
            key={f}
            x={xFor(f)}
            y={H - 10}
            fill="rgba(255,255,255,0.25)"
            fontSize="8"
            fontFamily="monospace"
            textAnchor="middle"
          >
            {f >= 1e6 ? f / 1e6 + "M" : f >= 1e3 ? f / 1e3 + "k" : f}
          </text>
        ))}

        <text x={2} y={PHASE_TOP - 4} fill="rgba(167,139,250,0.5)" fontSize="8" fontFamily="monospace">
          phase
        </text>
      </svg>
      <div className="mt-2 flex items-center justify-between px-1 font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">
        <span className="text-mint/70">— magnitude dB</span>
        <span className="text-violet/70">— phase</span>
      </div>
    </div>
  );
}