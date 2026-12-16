import { PROBLEMS_A } from "./foundations-a";
import { PROBLEMS_B } from "./foundations-b";
import { PROBLEMS_PHYSICS } from "./physics";
import { COURSE_PROBLEMS } from "./courses";
import { PROBLEMS_HW_A } from "./homework-a";
import { PROBLEMS_HW_B } from "./homework-b";
import { AI_PROBLEMS } from "./ai";
import { PROBLEMS_COURSES_B } from "./courses-b";
import { CALCULUS_PROBLEMS } from "./calculus";
import { SUBJECTS } from "@/content/foundations";
import { COURSES } from "@/content/courses";
import { REFS, ref } from "./refs";

export { REFS, ref };

export const FOUNDATION_PROBLEMS = [
  ...PROBLEMS_A,
  ...PROBLEMS_B,
  ...PROBLEMS_PHYSICS,
  ...PROBLEMS_HW_A,
  ...CALCULUS_PROBLEMS,
];
export const ALL_PROBLEMS = [
  ...FOUNDATION_PROBLEMS,
  ...COURSE_PROBLEMS,
  ...PROBLEMS_COURSES_B,
  ...AI_PROBLEMS,
  ...PROBLEMS_HW_B,
];

export const PRACTICE_STATS = {
  total: ALL_PROBLEMS.length,
  worked: ALL_PROBLEMS.filter((p) => p.kind === "worked").length,
  practice: ALL_PROBLEMS.filter((p) => p.kind === "practice").length,
  sets: new Set(ALL_PROBLEMS.map((p) => p.subject || p.course)).size,
};

export function problemsForLesson(lessonId) {
  return ALL_PROBLEMS.filter((p) => p.lesson === lessonId);
}

export function problemsForSubject(subjectId) {
  return ALL_PROBLEMS.filter((p) => p.subject === subjectId);
}

export function problemsForCourse(courseId) {
  return ALL_PROBLEMS.filter((p) => p.course === courseId);
}

/** Every set that has problems, grouped for the practice hub. */
export function problemGroups() {
  const out = [];
  for (const s of SUBJECTS) {
    const problems = problemsForSubject(s.id);
    if (problems.length) {
      out.push({
        key: `subject-${s.id}`,
        kind: "foundations",
        id: s.id,
        title: s.title,
        sub: `${s.short} · ${problems.length} problems`,
        accent: s.accent,
        problems,
        to: "/foundations/$subjectId",
        params: { subjectId: s.id },
      });
    }
  }
  for (const c of COURSES) {
    const problems = problemsForCourse(c.id);
    if (problems.length) {
      out.push({
        key: `course-${c.id}`,
        kind: "course",
        id: c.id,
        title: c.title,
        sub: `${problems.length} problems`,
        accent: c.accent || "mint",
        problems,
        to: "/courses/$courseId",
        params: { courseId: c.id },
      });
    }
  }
  return out;
}

const plain = (value) =>
  String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

export function searchProblems(query) {
  const tokens = plain(query).split(/\s+/).filter(Boolean);
  if (!tokens.length) return ALL_PROBLEMS;
  return ALL_PROBLEMS.filter((p) => {
    const hay = plain([p.title, p.prompt, p.solution, p.hint].join(" "));
    return tokens.every((t) => hay.includes(t));
  });
}