import { WORKFLOW } from "@/content/workflow";
import { CTF } from "@/content/ctf";
import { DRILLS } from "@/content/drills";

const QUIZ_PASS = 70;

// The score a finished step earned, in the units its own store keeps. Steps
// without a score return null rather than a placeholder.
function stepScore(step, progress, quizScores) {
  if (step.kind === "checkpoint") {
    const c = progress?.checkpoints?.[step.id];
    if (!c?.total) return null;
    return `${c.best ?? c.score}/${c.total}`;
  }
  if (step.kind === "quiz") {
    const q = quizScores?.[step.id];
    return q ? `${q.percent}%` : null;
  }
  if (step.kind === "ctf") {
    const s = progress?.ctf?.[step.id];
    if (!s?.solved) return null;
    const challenge = CTF.find((c) => c.id === step.id);
    if (!challenge) return null;
    if (s.revealed) return "0 pts";
    return `${Math.round(challenge.points * Math.max(0.2, 1 - 0.2 * (s.hints || 0)))} pts`;
  }
  if (step.kind === "arena") {
    const solved = Object.values(progress?.ctf || {}).filter((s) => s?.solved).length;
    return solved ? `${solved} solved` : null;
  }
  if (step.kind === "drill") {
    const best = DRILLS.reduce(
      (n, d) => Math.max(n, progress?.drills?.[d.id]?.best || 0),
      0
    );
    return best ? `best ${best}` : null;
  }
  return null;
}

// A step is done when the store that owns it says so. Nothing is inferred from
// neighbouring steps: a lab you skipped stays on the path.
function stepDone(step, progress, quizScores) {
  switch (step.kind) {
    case "lesson":
      return Boolean(progress?.lessons?.[step.id]?.done);
    case "lab":
      return Boolean(progress?.labs?.[step.id]?.done);
    case "checkpoint":
      return Boolean(progress?.checkpoints?.[step.id]?.passed);
    case "quiz":
      return Boolean(quizScores?.[step.id] && quizScores[step.id].percent >= QUIZ_PASS);
    case "ctf":
      return Boolean(progress?.ctf?.[step.id]?.solved);
    case "arena":
      return Object.values(progress?.ctf || {}).filter((s) => s?.solved).length >= 3;
    case "drill":
      return Object.values(progress?.drills || {}).reduce((n, d) => n + (d?.reps || 0), 0) >= 5;
    default:
      return false;
  }
}

/**
 * The whole path, with the next few moves pulled out of it.
 * `current` is the one suggestion worth showing large; `alternates` are the
 * optional links beside it, picked for variety rather than for adjacency.
 */
export function buildWorkflow(progress = {}, quizScores = {}) {
  const stages = WORKFLOW.map((stage) => {
    const steps = stage.steps.map((step) => ({
      ...step,
      done: stepDone(step, progress, quizScores),
      score: stepScore(step, progress, quizScores),
    }));
    const doneCount = steps.filter((s) => s.done).length;
    return {
      ...stage,
      steps,
      doneCount,
      total: steps.length,
      complete: steps.length > 0 && doneCount === steps.length,
    };
  });

  const remaining = stages.flatMap((s) => s.steps.filter((st) => !st.done));
  const total = stages.reduce((n, s) => n + s.total, 0);
  const current = remaining[0] || null;

  const alternates = [];
  if (current) {
    const seen = new Set([current.kind]);
    const nearby = remaining.filter((s) => s.key !== current.key && s.stage === current.stage);
    const elsewhere = remaining.filter((s) => s.stage !== current.stage);
    for (const step of [...nearby, ...elsewhere]) {
      if (alternates.length >= 3) break;
      if (seen.has(step.kind)) continue;
      seen.add(step.kind);
      alternates.push(step);
    }
  }

  return {
    stages,
    remaining,
    current,
    alternates,
    done: total - remaining.length,
    total,
    complete: remaining.length === 0,
    stage: current ? stages.find((s) => s.id === current.stage) || null : null,
  };
}