import { SUBJECTS, subjectLessons } from "@/content/foundations";
import { QUIZ_SETS, quizForSubject } from "@/content/quizzes";
import { FLASHCARDS } from "@/content/flashcards";
import { dueIds } from "@/lib/flashcards";

/** Half coverage, half how it held up when tested. Coverage alone rewards clicking through. */
export function bandOf(score, started) {
  if (!started) return "untouched";
  if (score >= 80) return "solid";
  if (score >= 55) return "holding";
  return "shaky";
}

export function masteryRows({ foundationDone, scores }) {
  return SUBJECTS.map((subject) => {
    const lessons = subjectLessons(subject.id);
    const done = lessons.filter((l) => foundationDone(l.id)).length;
    const quiz = quizForSubject(subject.id);
    const best = quiz ? scores[quiz.id]?.percent ?? null : null;
    const ratio = lessons.length ? done / lessons.length : 0;
    const score = best == null ? Math.round(ratio * 100) : Math.round(ratio * 50 + best / 2);
    return {
      subjectId: subject.id,
      title: subject.title,
      lessons: lessons.length,
      done,
      quizId: quiz?.id || null,
      best,
      score,
      band: bandOf(score, done > 0 || best != null),
      next: lessons.find((l) => !foundationDone(l.id)) || null,
    };
  }).sort((a, b) => a.score - b.score);
}

/** The three things worth doing this week, drawn from what is actually weak. */
export function reviewQueue({ rows, scores, flashSnapshot, now = Date.now() }) {
  const weak = QUIZ_SETS.map((set) => ({ id: set.id, title: set.title, percent: scores[set.id]?.percent ?? null }))
    .filter((q) => q.percent != null && q.percent < 75)
    .sort((a, b) => a.percent - b.percent)
    .slice(0, 4);

  const byCategory = new Map();
  for (const card of FLASHCARDS) {
    const list = byCategory.get(card.category) || [];
    list.push(card.id);
    byCategory.set(card.category, list);
  }
  const due = Array.from(byCategory, ([category, ids]) => ({
    category,
    due: dueIds(ids, flashSnapshot, now).length,
    total: ids.length,
  }))
    .filter((c) => c.due > 0)
    .sort((a, b) => b.due - a.due)
    .slice(0, 3);

  const lagging = rows.find((r) => r.next) || null;

  return { weak, due, lagging };
}