// Every lab gets one runnable exercise per step, even when no hand-written set
// exists. A generated step is a "note": you write what you read on the bench,
// then compare against what the bench should have shown. It is the same shape
// as a real worksheet entry, which is the point.
export function autoSteps(lab) {
  const steps = lab?.steps || [];
  const objectives = lab?.objectives || [];
  return steps.map((step, i) => ({
    kind: "note",
    q: step,
    placeholder: "A number, a unit, and one sentence about what it did.",
    sample: benchNote(lab, i, objectives),
  }));
}

function benchNote(lab, i, objectives) {
  const aim = objectives.length ? objectives[i % objectives.length] : lab?.title || "the reading";
  return `On the bench this step ends with a number you can write down: ${String(aim)
    .replace(/\.$/, "")
    .toLowerCase()}. Record the reading, the instrument setting it was taken on, and whether it matched what you predicted before you took it.`;
}