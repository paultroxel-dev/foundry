import { FOUNDATION_QUIZZES } from "./foundations";
import { PHYSICS_QUIZZES } from "./physics";
import { COURSE_QUIZZES } from "./courses";
import { AI_QUIZZES } from "./ai";
import { COURSE_QUIZZES_B } from "./courses-b";
import { EXAMS } from "./exams";
import { MORE_EXAMS, MORE_QUIZZES } from "./more";
import { MORE_EXAMS_B } from "./exams-more";
import { CALCULUS_QUIZZES } from "./calculus";

export const QUIZ_SETS = [
  ...FOUNDATION_QUIZZES,
  ...PHYSICS_QUIZZES,
  ...COURSE_QUIZZES,
  ...COURSE_QUIZZES_B,
  ...AI_QUIZZES,
  ...MORE_QUIZZES,
  ...CALCULUS_QUIZZES,
];
export const EXAMS_LIST = [...EXAMS, ...MORE_EXAMS, ...MORE_EXAMS_B];
export const ALL_QUIZZES = [...QUIZ_SETS, ...EXAMS_LIST];

export const QUIZ_STATS = {
  sets: QUIZ_SETS.length,
  exams: EXAMS_LIST.length,
  questions: ALL_QUIZZES.reduce((n, s) => n + s.questions.length, 0),
  written: ALL_QUIZZES.reduce(
    (n, s) => n + s.questions.filter((q) => q.kind !== "mc").length,
    0
  ),
};

export const QUIZ_TRACKS = ["All", "Foundations", "Courses", "Exams"];

export function getQuiz(id) {
  return ALL_QUIZZES.find((s) => s.id === id) || null;
}

export function quizForSubject(subjectId) {
  return QUIZ_SETS.find((s) => s.subject === subjectId && !s.lesson) || null;
}

export function quizForCourse(courseId) {
  return QUIZ_SETS.find((s) => s.course === courseId) || null;
}

export function quizForLesson(lessonId) {
  return QUIZ_SETS.find((s) => s.lesson === lessonId) || null;
}

const plain = (value) =>
  String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

export function searchQuizzes(query) {
  const tokens = plain(query).split(/\s+/).filter(Boolean);
  if (!tokens.length) return ALL_QUIZZES;
  return ALL_QUIZZES.filter((s) => {
    const hay = plain(
      [s.title, s.blurb, s.track, ...s.questions.map((q) => q.prompt)].join(" ")
    );
    return tokens.every((t) => hay.includes(t));
  });
}