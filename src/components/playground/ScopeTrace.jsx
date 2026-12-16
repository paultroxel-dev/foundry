/** A scope screen: grid, one trace, and optionally the truth underneath it. */
export default function ScopeTrace({
  amp = 1,
  freq = 1000,
  shape = "sine",
  windowMs = 2,
  vScale = 2,
  clip = false,
  tau = 0.0005,
  color = "#5eead4",
  dashed = false,
  className = "",
}) {
  const W = 320;
  const H = 120;
  const mid = H / 2;
  const samples = 220;
  const points = [];

  for (let i = 0; i < samples; i += 1) {
    const t = (i / (samples - 1)) * (windowMs / 1000);
    let v = 0;
    if (shape === "sine") v = amp * Math.sin(2 * Math.PI * freq * t);
    else if (shape === "square") v = Math.sin(2 * Math.PI * freq * t) >= 0 ? amp : -amp;
    else if (shape === "dc") v = amp;
    else if (shape === "decay") v = amp * Math.exp(-t / tau);
    if (clip) v = Math.max(-vScale, Math.min(vScale, v));
    const y = mid - (v / vScale) * (mid - 10);
    points.push(`${((i / (samples - 1)) * W).toFixed(1)},${y.toFixed(1)}`);
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label="scope trace">
      <rect x="0" y="0" width={W} height={H} rx="8" fill="#08100e" />
      {Array.from({ length: 9 }, (_, i) => (
        <line key={`v${i}`} x1={(i / 8) * W} y1="0" x2={(i / 8) * W} y2={H} stroke="#14211d" strokeWidth="1" />
      ))}
      {Array.from({ length: 7 }, (_, i) => (
        <line key={`h${i}`} x1="0" y1={(i / 6) * H} x2={W} y2={(i / 6) * H} stroke="#14211d" strokeWidth="1" />
      ))}
      <line x1="0" y1={mid} x2={W} y2={mid} stroke="#22332d" strokeWidth="1" />
      <polyline
        points={points.join(" ")}
        fill="none"
        stroke={color}
        strokeWidth="1.7"
        strokeDasharray={dashed ? "5 3" : undefined}
        strokeLinejoin="round"
      />
    </svg>
  );
}