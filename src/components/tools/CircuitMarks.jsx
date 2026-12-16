import CircuitValueChange from "@/components/tools/CircuitValueChange";
import { circuitPoint } from "@/lib/circuit-annotations";

/** Stop the leader just short of the anchor so it points at the junction instead of covering it. */
const leader = (mark, ratio) => {
  const ax = mark.x;
  const ay = mark.y * ratio;
  const tx = mark.text_x;
  const ty = mark.text_y * ratio;
  const length = Math.hypot(ax - tx, ay - ty) || 1;
  const gap = Math.min(12, length * 0.45);
  return { x1: tx, y1: ty, x2: ax - ((ax - tx) / length) * gap, y2: ay - ((ay - ty) / length) * gap };
};

/** The overlay and the photograph share the exact same crop and source aspect ratio. */
export default function CircuitMarks({ marks = [], changes = [], crop, sourceSize }) {
  const ratio = sourceSize.height / sourceSize.width;
  const replaced = new Set(changes.map((change) => change.id));
  const visible = marks.filter((mark) => !replaced.has(mark.id));
  return (
    <div className="pointer-events-none absolute inset-0" data-circuit-overlay>
      <svg viewBox={`${crop.x} ${crop.y * ratio} ${crop.width} ${crop.height * ratio}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
        {visible.map((mark) => {
          const line = mark.kind === "loop" ? null : leader(mark, ratio);
          return (
            <g key={mark.id} data-circuit-anchor={mark.id}>
              {mark.kind === "loop" && <ellipse cx={mark.x} cy={mark.y * ratio} rx={mark.rx} ry={mark.ry * ratio} className="circuit-mark-loop" vectorEffect="non-scaling-stroke" strokeDasharray="6 4" />}
              {line && <line {...line} className="circuit-mark-loop" vectorEffect="non-scaling-stroke" />}
              {mark.kind === "node" && <circle cx={mark.x} cy={mark.y * ratio} r="3.5" className="circuit-mark-dot" vectorEffect="non-scaling-stroke" />}
            </g>
          );
        })}
        {changes.filter((change) => change.value_box).map((change) => {
          const box = change.value_box;
          return <line key={change.id} data-circuit-strike={change.id} x1={box.x - 3} x2={box.x + box.width + 3} y1={(box.y + box.height / 2) * ratio} y2={(box.y + box.height / 2) * ratio} className="circuit-mark-loop" vectorEffect="non-scaling-stroke" />;
        })}
      </svg>
      {visible.map((mark) => {
        const point = circuitPoint(mark.text_x, mark.text_y, crop);
        return <span key={mark.id} data-circuit-label={mark.id} className="circuit-mark absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded px-1 text-[14px] leading-tight" style={{ left: `${point.x}%`, top: `${point.y}%` }}>{mark.text}</span>;
      })}
      {changes.map((change) => <CircuitValueChange key={change.id} change={change} crop={crop} />)}
    </div>
  );
}