const TONES = {
  mint: "#5eead4",
  ember: "#fb7185",
  amber: "#fbbf24",
  violet: "#a78bfa",
  azure: "#7dd3fc",
};

export default function LabSchematic({ wiring }) {
  if (!wiring) return null;

  const rows = Math.max(wiring.left.pins.length, wiring.right.pins.length);
  const rowH = 34;
  const boxTop = 46;
  const boxH = rows * rowH + 22;
  const height = boxTop + boxH + 18;
  const leftX = 20;
  const leftW = 270;
  const rightX = 510;
  const rightW = 270;

  const pinY = (i) => boxTop + 20 + i * rowH;

  const indexOf = (side, label) => {
    const pins = side === "left" ? wiring.left.pins : wiring.right.pins;
    return pins.indexOf(label);
  };

  const wires = wiring.connections
    .map((c) => {
      const li = indexOf("left", c.from);
      const ri = indexOf("right", c.to);
      if (li === -1 || ri === -1) return null;
      return {
        ...c,
        x1: leftX + leftW,
        y1: pinY(li),
        x2: rightX,
        y2: pinY(ri),
        tone: TONES[c.color] || TONES.mint,
      };
    })
    .filter(Boolean);

  return (
    <figure className="min-w-0">
      <div className="overflow-x-auto rounded-2xl border border-white/[0.07] bg-[#07080c] p-3">
        <svg
          viewBox={`0 0 800 ${height}`}
          className="w-full min-w-[560px]"
          role="img"
          aria-label={wiring.title}
        >
          <defs>
            <pattern id="schematic-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M24 0H0V24" fill="none" stroke="rgba(255,255,255,0.035)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="800" height={height} fill="url(#schematic-grid)" />

          {/* left block */}
          <rect
            x={leftX}
            y={boxTop}
            width={leftW}
            height={boxH}
            rx="10"
            fill="#0e1117"
            stroke="rgba(255,255,255,0.12)"
          />
          <text x={leftX + 14} y={boxTop - 14} fill="rgba(255,255,255,0.55)" fontSize="11" fontFamily="var(--font-mono)">
            {wiring.left.label}
          </text>

          {/* right block */}
          <rect
            x={rightX}
            y={boxTop}
            width={rightW}
            height={boxH}
            rx="10"
            fill="#0e1117"
            stroke="rgba(255,255,255,0.12)"
          />
          <text
            x={rightX + rightW - 14}
            y={boxTop - 14}
            textAnchor="end"
            fill="rgba(255,255,255,0.55)"
            fontSize="11"
            fontFamily="var(--font-mono)"
          >
            {wiring.right.label}
          </text>

          {/* pins */}
          {wiring.left.pins.map((p, i) => (
            <g key={`l-${p}`}>
              <text
                x={leftX + 16}
                y={pinY(i) + 4}
                fill="rgba(255,255,255,0.72)"
                fontSize="12"
                fontFamily="var(--font-mono)"
              >
                {p}
              </text>
              <circle cx={leftX + leftW} cy={pinY(i)} r="3.5" fill="#0e1117" stroke="rgba(255,255,255,0.3)" />
            </g>
          ))}
          {wiring.right.pins.map((p, i) => (
            <g key={`r-${p}`}>
              <text
                x={rightX + rightW - 16}
                y={pinY(i) + 4}
                textAnchor="end"
                fill="rgba(255,255,255,0.72)"
                fontSize="12"
                fontFamily="var(--font-mono)"
              >
                {p}
              </text>
              <circle cx={rightX} cy={pinY(i)} r="3.5" fill="#0e1117" stroke="rgba(255,255,255,0.3)" />
            </g>
          ))}

          {/* wires */}
          {wires.map((w, i) => (
            <path
              key={`w-${i}`}
              d={`M ${w.x1} ${w.y1} C ${w.x1 + 80} ${w.y1}, ${w.x2 - 80} ${w.y2}, ${w.x2} ${w.y2}`}
              fill="none"
              stroke={w.tone}
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.85"
            />
          ))}
        </svg>
      </div>

      <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
        {wiring.connections.map((c) => (
          <div key={`${c.from}-${c.to}`} className="flex items-start gap-2">
            <span
              className="mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ background: TONES[c.color] || TONES.mint }}
            />
            <span className="font-mono text-[10.5px] leading-relaxed text-white/45">
              {c.from} <span className="text-white/25">→</span> {c.to}
            </span>
          </div>
        ))}
      </div>

      {wiring.notes?.length > 0 && (
        <ul className="mt-3 grid gap-1.5">
          {wiring.notes.map((n) => (
            <li key={n} className="flex gap-2 text-[12px] leading-relaxed text-white/40">
              <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-white/25" />
              {n}
            </li>
          ))}
        </ul>
      )}
    </figure>
  );
}