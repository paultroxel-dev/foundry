import { circuitPoint } from "@/lib/circuit-annotations";

/** Leave the printed value visible beneath its strike; add the replacement beside it. */
export default function CircuitValueChange({ change, crop }) {
  const box = change.value_box;
  const fitsRight = box && box.x + box.width + 120 < crop.x + crop.width;
  const position = box
    ? circuitPoint(fitsRight ? box.x + box.width + 8 : box.x - 8, box.y + box.height / 2, crop)
    : circuitPoint(change.text_x, change.text_y, crop);
  return (
    <span data-circuit-value-change={change.id} className={`circuit-mark absolute -translate-y-1/2 whitespace-nowrap rounded px-1 text-[14px] leading-tight ${box && !fitsRight ? "-translate-x-full" : ""}`} style={{ left: `${position.x}%`, top: `${position.y}%` }}>
      {(!box || change.previous) && <del className="mr-1.5 opacity-70">{change.previous || change.before}</del>}
      <span aria-label={`replaces ${change.previous || change.before}`}>{change.after}</span>
    </span>
  );
}