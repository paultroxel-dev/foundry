import { eng } from "@/components/tools/format";

export const COLS = 9;
export const ROWS = 6;
const STEP = 54;
const PAD = 32;
const W = PAD * 2 + (COLS - 1) * STEP;
const H = PAD * 2 + (ROWS - 1) * STEP;

export function pointOf(coord) {
  const [c, r] = String(coord || "0,0").split(",").map(Number);
  return { x: PAD + (c || 0) * STEP, y: PAD + (r || 0) * STEP };
}

export function valueLabel(part) {
  if (part.type === "R") return eng(part.value, "Ω");
  if (part.type === "C") return eng(part.value, "F");
  if (part.type === "L") return eng(part.value, "H");
  if (part.type === "V") {
    const wave = part.wave && part.wave !== "dc" ? ` ${part.wave}` : "";
    const freq = wave ? ` · ${eng(part.freq, "Hz")}` : "";
    return `${part.value} V${wave}${freq}`;
  }
  if (part.type === "I") return eng(part.value, "A");
  return "";
}

function Ground({ point, selected, onSelect }) {
  return (
    <g onClick={onSelect} className="cursor-pointer">
      <line x1={point.x} y1={point.y} x2={point.x} y2={point.y + 10} stroke="rgba(255,255,255,0.45)" />
      <line x1={point.x - 11} y1={point.y + 10} x2={point.x + 11} y2={point.y + 10} stroke={selected ? "#5eead4" : "rgba(255,255,255,0.55)"} strokeWidth="1.6" />
      <line x1={point.x - 7} y1={point.y + 15} x2={point.x + 7} y2={point.y + 15} stroke={selected ? "#5eead4" : "rgba(255,255,255,0.45)"} strokeWidth="1.4" />
      <line x1={point.x - 3} y1={point.y + 20} x2={point.x + 3} y2={point.y + 20} stroke={selected ? "#5eead4" : "rgba(255,255,255,0.35)"} strokeWidth="1.2" />
    </g>
  );
}

function Body({ part }) {
  const body = "#7dd3fc";
  if (part.type === "R") {
    return <rect x={-13} y={-6} width={26} height={12} rx={1.5} fill="none" stroke={body} strokeWidth="1.5" />;
  }
  if (part.type === "C") {
    return (
      <g stroke={body} strokeWidth="1.8">
        <line x1={-4} y1={-10} x2={-4} y2={10} />
        <line x1={4} y1={-10} x2={4} y2={10} />
      </g>
    );
  }
  if (part.type === "L") {
    return (
      <path
        d="M -14 0 a 4.7 4.7 0 0 1 9.33 0 a 4.7 4.7 0 0 1 9.33 0 a 4.7 4.7 0 0 1 9.33 0"
        fill="none"
        stroke={body}
        strokeWidth="1.5"
      />
    );
  }
  if (part.type === "V") {
    return (
      <g>
        <circle r={11} fill="none" stroke={body} strokeWidth="1.5" />
        <g stroke={body} strokeWidth="1.4">
          <line x1={-5} y1={-3} x2={-5} y2={3} />
          <line x1={-8} y1={0} x2={-2} y2={0} />
          <line x1={3} y1={0} x2={9} y2={0} />
        </g>
      </g>
    );
  }
  if (part.type === "I") {
    return (
      <g>
        <circle r={11} fill="none" stroke={body} strokeWidth="1.5" />
        <line x1={-5} y1={0} x2={4} y2={0} stroke={body} strokeWidth="1.4" />
        <path d="M 4 0 L 0 -3.5 L 0 3.5 Z" fill={body} />
      </g>
    );
  }
  return null;
}

function Part({ part, selected, onSelect }) {
  const a = pointOf(part.a);
  const b = pointOf(part.b);
  if (part.type === "GND") {
    return <Ground point={a} selected={selected} onSelect={onSelect} />;
  }

  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  const half = Math.hypot(b.x - a.x, b.y - a.y) / 2;
  const vertical = Math.abs(b.y - a.y) > Math.abs(b.x - a.x);
  const lead = part.type === "C" ? 4 : part.type === "R" ? 13 : 14;
  const stroke = selected ? "#5eead4" : "rgba(255,255,255,0.4)";

  return (
    <g onClick={onSelect} className="cursor-pointer">
      <g transform={`translate(${mid.x} ${mid.y}) rotate(${angle})`}>
        <line x1={-half} y1={0} x2={-lead} y2={0} stroke={stroke} strokeWidth="1.3" />
        <line x1={lead} y1={0} x2={half} y2={0} stroke={stroke} strokeWidth="1.3" />
        <Body part={part} />
        <rect x={-half} y={-12} width={half * 2} height={24} fill="transparent" />
      </g>
      <text
        x={vertical ? mid.x + 16 : mid.x}
        y={vertical ? mid.y + 3 : mid.y - 17}
        textAnchor={vertical ? "start" : "middle"}
        fill={selected ? "#5eead4" : "rgba(255,255,255,0.45)"}
        fontSize="9.5"
        fontFamily="monospace"
      >
        {valueLabel(part)}
      </text>
    </g>
  );
}

/** The schematic: a dot grid, the parts drawn on it, and the solved node voltages. */
export default function SchematicGrid({ parts, dc, pending, selectedId, onDot, onPart }) {
  const dots = [];
  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r < ROWS; r++) dots.push(`${c},${r}`);
  }
  const volts = dc?.ok ? dc.volts : {};

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full touch-manipulation select-none">
      <rect x="0" y="0" width={W} height={H} fill="transparent" />

      {parts.map((part) => (
        <Part
          key={part.id}
          part={part}
          selected={part.id === selectedId}
          onSelect={(e) => {
            e.stopPropagation();
            onPart(part.id);
          }}
        />
      ))}

      {dots.map((coord) => {
        const { x, y } = pointOf(coord);
        const hot = pending === coord;
        const live = volts[coord] !== undefined;
        return (
          <g key={coord} onClick={() => onDot(coord)} className="cursor-crosshair">
            <circle cx={x} cy={y} r={9} fill="transparent" />
            <circle
              cx={x}
              cy={y}
              r={hot ? 4.5 : 2.6}
              fill={hot ? "#5eead4" : live ? "rgba(94,234,212,0.6)" : "rgba(255,255,255,0.22)"}
            />
            {live ? (
              <text
                x={x}
                y={y + 15}
                textAnchor="middle"
                fill="rgba(94,234,212,0.55)"
                fontSize="8"
                fontFamily="monospace"
              >
                {Number(volts[coord].toFixed(3))}V
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}