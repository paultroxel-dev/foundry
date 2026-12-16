import { MATH } from "./math";
import { PROGRAMMING } from "./programming";
import { ELECTRICAL } from "./electrical";
import { SIGNALS } from "./signals";
import { DEVICES } from "./devices";
import { TIMING } from "./timing";
import { PHYSICS } from "./physics";

export const SUBJECTS = [MATH, PROGRAMMING, ELECTRICAL, SIGNALS, DEVICES, TIMING, PHYSICS];

// One flat list, in teaching order, with everything a lesson page or a search
// result needs attached. Built once at module load.
export const FOUNDATION_LESSONS = (() => {
  const out = [];
  for (const subject of SUBJECTS) {
    for (const mod of subject.modules) {
      for (const lesson of mod.lessons) {
        out.push({
          ...lesson,
          subjectId: subject.id,
          subjectTitle: subject.title,
          subjectShort: subject.short,
          accent: subject.accent,
          moduleId: mod.id,
          moduleTitle: mod.title,
          index: out.length,
        });
      }
    }
  }
  return out;
})();

export const FOUNDATION_STATS = {
  subjects: SUBJECTS.length,
  lessons: FOUNDATION_LESSONS.length,
  minutes: FOUNDATION_LESSONS.reduce((n, l) => n + (l.minutes || 0), 0),
  get hours() {
    return Math.round((this.minutes / 60) * 10) / 10;
  },
};

export function getSubject(id) {
  return SUBJECTS.find((s) => s.id === id) || null;
}

export function subjectLessons(subjectId) {
  return FOUNDATION_LESSONS.filter((l) => l.subjectId === subjectId);
}

export function getFoundationLesson(id) {
  return FOUNDATION_LESSONS.find((l) => l.id === id) || null;
}

// A few ids repeat across subjects (capacitance, inductance, pn-junction), so a
// lesson page has to resolve within its own subject or it opens the wrong one.
export function getFoundationLessonIn(subjectId, id) {
  return FOUNDATION_LESSONS.find((l) => l.id === id && l.subjectId === subjectId) || null;
}

export function foundationNeighbours(id) {
  const i = FOUNDATION_LESSONS.findIndex((l) => l.id === id);
  if (i === -1) return { prev: null, next: null };
  return {
    prev: i > 0 ? FOUNDATION_LESSONS[i - 1] : null,
    next: i < FOUNDATION_LESSONS.length - 1 ? FOUNDATION_LESSONS[i + 1] : null,
  };
}

/** Every word must appear in the title, summary, body or the essential cut. */
const plain = (value) =>
  String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

export function searchFoundations(query) {
  const tokens = plain(query).split(/\s+/).filter(Boolean);
  if (!tokens.length) return FOUNDATION_LESSONS;
  return FOUNDATION_LESSONS.filter((l) => {
    const hay = plain(
      [l.title, l.summary, l.body, (l.essential || []).join(" "), l.subjectTitle].join(" ")
    );
    return tokens.every((t) => hay.includes(t));
  });
}