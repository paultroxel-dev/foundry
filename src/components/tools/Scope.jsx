import { eng } from "@/components/tools/format";
import { Pills } from "@/components/tools/fields";

const COLORS = ["#5eead4", "#7dd3fc", "#fbbf24", "#a78bfa", "#fb7185", "#34d399"];
const DURATIONS = [
  { id: 0.001, label: "1 ms" },
  { id: 0.005, label: "5 ms" },
  { id: 0.01, label: "10 ms" },
  { id: 0.05, label: "50 ms" },
  { id: 0.1, label: "100 ms" },
];

const W = 440;
const H = 168;
const LEFT = 36;
const BOTTOM = 20;

/** The oscilloscope: every node voltage over the run, on one time base. */
export default function Scope({ run, duration, onDuration }) {
  const ok = run?.ok && run.series.length;
  const values = ok ? run.series.flatMap((s) => s.values) : [];
  const peak = Math.max(1e-9, ...values.map((v) => Math.abs(v)));
  const top = peak * 1.1;
  const midY = (8 + H - BOTTOM) / 2;
  const halfH = (H - BOTTOM - 8) / 2;
  const x = (i) => LEFT + (i / Math.max(1, (run?.t.length || 1) - 1)) * (W - LEFT - 8);
  const y = (v) => midY - (v / top) * halfH;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/35">time base</p>
        <Pills options={DURATIONS} value={duration} onChange={onDuration} />
      </div>

      {!ok ? (
        <p className="rounded-lg border border-ember/25 bg-ember/[0.06] px-3 py-2 text-[12px] text-ember/90">
          {run?.error || "Nothing to plot yet."}
        </p>
      ) : (
        <>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
            <rect x={LEFT} y="8" width={W - LEFT - 8} height={H - BOTTOM - 8} fill="rgba(255,255,255,0.015)" stroke="rgba(255,255,255,0.07)" />
            <line x1={LEFT} y1={midY} x2={W - 8} y2={midY} stroke="rgba(255,255,255,0.12)" strokeDasharray="3 3" />
            <text x={LEFT - 6} y={midY + 3} textAnchor="end" fill="rgba(255,255,255,0.3)" fontSize="8" fontFamily="monospace">
              0
            </text>
            <text x={LEFT - 6} y={12} textAnchor="end" fill="rgba(255,255,255,0.3)" fontSize="8" fontFamily="monospace">
              {eng(top, "V")}
            </text>
            <text x={LEFT - 6} y={H - BOTTOM - 2} textAnchor="end" fill="rgba(255,255,255,0.3)" fontSize="8" fontFamily="monospace">
              {eng(-top, "V")}
            </text>
            <text x={W - 8} y={H - 6} textAnchor="end" fill="rgba(255,255,255,0.3)" fontSize="8" fontFamily="monospace">
              {eng(duration, "s")}
            </text>
            {run.series.map((series, i) => (
              <polyline
                key={series.coord}
                points={series.values.map((v, k) => `${x(k).toFixed(1)},${y(v).toFixed(1)}`).join(" ")}
                fill="none"
                stroke={COLORS[i % COLORS.length]}
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            ))}
          </svg>

          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
            {run.series.map((series, i) => (
              <span key={series.coord} className="flex items-center gap-1.5 font-mono text-[9.5px] text-white/40">
                <span className="h-1.5 w-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                {series.name}
                <span className="text-white/25">
                  {eng(Math.max(...series.values.map(Math.abs)), "V")} pk
                </span>
              </span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}