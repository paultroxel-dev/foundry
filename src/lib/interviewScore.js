/** What a mark means in interviewer language, so the number is readable at a glance. */
export function bandFor(score) {
  if (!Number.isFinite(score)) {
    return { label: "not marked yet", tone: "text-white/35" };
  }
  if (score >= 85) return { label: "strong hire", tone: "text-mint" };
  if (score >= 70) return { label: "hire", tone: "text-mint/80" };
  if (score >= 55) return { label: "borderline", tone: "text-amber" };
  if (score >= 35) return { label: "shallow", tone: "text-ember/80" };
  return { label: "no substance yet", tone: "text-ember" };
}

/** Average of the marks so far, or null before the first one lands. */
export function averageOf(history) {
  const marks = history.map((h) => h.score).filter((n) => Number.isFinite(n));
  if (!marks.length) return null;
  return Math.round(marks.reduce((sum, n) => sum + n, 0) / marks.length);
}

/** Fisher-Yates. Only ever called from a click, never during render. */
export function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}