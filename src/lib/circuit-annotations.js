/** Geometry is grounded once in full-image units; steps only reference its ids. */
export const FULL_CIRCUIT_IMAGE = { x: 0, y: 0, width: 1000, height: 1000 };
export const circuitPoint = (x, y, crop) => ({ x: 100 * (x - crop.x) / crop.width, y: 100 * (y - crop.y) / crop.height });

export function circuitMarksThrough(labels, steps, stepIndex) {
  const marks = new Map((labels || []).map((mark) => [mark.id, mark]));
  for (const step of steps.slice(0, stepIndex + 1)) {
    for (const mark of step.emphasis?.marks || []) marks.set(mark.id, mark);
  }
  return [...marks.values()];
}

export function circuitChangesThrough(steps, stepIndex) {
  const changes = new Map();
  for (const step of steps.slice(0, stepIndex + 1)) {
    for (const change of step.emphasis?.value_changes || []) {
      const previous = changes.get(change.id);
      changes.set(change.id, { ...change, previous: previous?.after });
    }
  }
  return [...changes.values()];
}