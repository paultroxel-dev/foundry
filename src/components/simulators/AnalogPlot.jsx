const W = 600;
const H = 220;
const PAD_L = 34;
const PAD_R = 10;
const PAD_T = 12;
const PAD_B = 22;

function fmtTime(seconds) {
  if (seconds >= 1) return seconds.toFixed(2) + " s";
  if (seconds >= 1e-3) return (seconds * 1e3).toFixed(2) + " ms";
  if (seconds >= 1e-6) return (seconds * 1e6).toFixed(1) + " µs";
  return (seconds * 1e9).toFixed(0) + " ns";
}

/** Input against output, in the time domain, the way a scope would show it. */
export default function AnalogPlot({ trace, showMarkers }) {
  const { t, vin, vout, duration } = trace;

  const lo = Math.min(0, ...vout, ...vin);
  const hi = Math.max(0.2, ...vout, ...vin);
  const span = hi - lo || 1;

  const x = (time) => PAD_L + (time / (duration || 1)) * (W - PAD_L - PAD_R);
  const y = (v) => PAD_T + (1 - (v - lo) / span) * (H - PAD_T - PAD_B);

  const path = (values) =>
    values
      .map((v, i) => `${i ? "L" : "M"}${x(t[i]).toFixed(1)},${y(v).toFixed(1)}`)
      .join(" ");

  const finalValue = vout[vout.length - 1];
  const marks = [0.1, 0.632, 0.9].map((fraction) => fraction * finalValue);

  const ticks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="rounded-xl border border-white/[0.07] bg-[#07080c] p-3">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Transient response">
        {ticks.map((fraction) => (
          <line
            key={fraction}
            x1={x(fraction * duration)}
            x2={x(fraction * duration)}
            y1={PAD_T}
            y2={H - PAD_B}
            stroke="rgba(255,255,255,0.045)"
          />
        ))}
        {[0, 0.25, 0.5, 0.75, 1].map((fraction) => {
          const value = lo + fraction * span;
          return (
            <line
              key={fraction}
              x1={PAD_L}
              x2={W - PAD_R}
              y1={y(value)}
              y2={y(value)}
              stroke="rgba(255,255,255,0.045)"
            />
          );
        })}

        <line x1={PAD_L} x2={W - PAD_R} y1={y(0)} y2={y(0)} stroke="rgba(255,255,255,0.14)" />

        {showMarkers &&
          marks.map((value, index) => (
            <g key={value}>
              <line
                x1={PAD_L}
                x2={W - PAD_R}
                y1={y(value)}
                y2={y(value)}
                stroke={index === 1 ? "#fbbf24" : "rgba(251,191,36,0.35)"}
                strokeDasharray="4 4"
                strokeWidth="1"
              />
              <text
                x={W - PAD_R - 2}
                y={y(value) - 3}
                textAnchor="end"
                fill={index === 1 ? "#fbbf24" : "rgba(251,191,36,0.5)"}
                fontSize="8"
                fontFamily="monospace"
              >
                {index === 0 ? "10%" : index === 1 ? "63%" : "90%"}
              </text>
            </g>
          ))}

        <path d={path(vin)} fill="none" stroke="#7dd3fc" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.7" />
        <path d={path(vout)} fill="none" stroke="#5eead4" strokeWidth="1.8" />

        {ticks.map((fraction) => (
          <text
            key={fraction}
            x={x(fraction * duration)}
            y={H - 6}
            textAnchor="middle"
            fill="rgba(255,255,255,0.25)"
            fontSize="8"
            fontFamily="monospace"
          >
            {fraction === 0 ? "0" : fmtTime(fraction * duration)}
          </text>
        ))}

        <text x={4} y={y(hi) + 8} fill="rgba(255,255,255,0.25)" fontSize="8" fontFamily="monospace">
          {hi.toFixed(1)}V
        </text>
        <text x={4} y={y(lo)} fill="rgba(255,255,255,0.25)" fontSize="8" fontFamily="monospace">
          {lo.toFixed(1)}V
        </text>
      </svg>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-2 px-1 font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">
        <span className="text-azure/70">— input</span>
        <span className="text-mint/70">— output</span>
        <span>{fmtTime(duration)} window</span>
      </div>
    </div>
  );
}