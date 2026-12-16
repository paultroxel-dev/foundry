function tracePath() {
  const pts = [];
  for (let i = 0; i <= 260; i++) {
    const x = (i / 260) * 560;
    const round = Math.floor(i / 32);
    const phase = (i % 32) / 32;
    const wobble = 0.11 * Math.sin(i * 0.83) + 0.05 * Math.sin(i * 2.1);
    const spike = Math.exp(-Math.pow((phase - 0.44) * 6.4, 2)) * (0.3 + 0.055 * ((round * 37) % 7));
    const tail = Math.exp(-Math.pow((phase - 0.78) * 11, 2)) * 0.12;
    const y = 104 - (0.34 + wobble + spike + tail) * 74;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(" ");
}

export default function TraceCard() {
  const points = tracePath();
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-b from-panel/90 to-ink/90 p-5 hairline">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-ember" />
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">
            live capture
          </p>
        </div>
        <p className="font-mono text-[10px] text-white/30">1.8 MS/s</p>
      </div>

      <div className="relative mt-4">
        <svg viewBox="0 0 560 116" className="h-[132px] w-full" preserveAspectRatio="none">
          <defs>
            <linearGradient id="traceFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5eead4" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#5eead4" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 1, 2, 3].map((r) => (
            <line
              key={r}
              x1="0"
              x2="560"
              y1={18 + r * 26}
              y2={18 + r * 26}
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="1"
            />
          ))}
          <polygon points={`0,116 ${points} 560,116`} fill="url(#traceFill)" opacity="0.5" />
          <polyline
            points={points}
            fill="none"
            stroke="#5eead4"
            strokeWidth="1.6"
            strokeLinejoin="round"
            className="animate-trace"
          />
        </svg>
        <div className="absolute left-0 top-0 h-full w-px bg-mint/40" />
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3 border-t border-white/[0.07] pt-4">
        {[
          ["round", "08 / 10"],
          ["guess", "0x2b"],
          ["peak ρ", "0.61"],
        ].map(([k, v]) => (
          <div key={k}>
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">{k}</p>
            <p className="mt-1 font-mono text-[13px] text-foreground/90">{v}</p>
          </div>
        ))}
      </div>
    </div>
  );
}