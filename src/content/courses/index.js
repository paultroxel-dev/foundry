import signals from "./signals";
import circuits from "./circuits";
import cfw from "./cfw";
import logic from "./logic";
import linuxcli from "./linuxcli";
import c from "./c";
import surface from "./surface";
import firmware from "./firmware";
import sidechannel from "./sidechannel";
import faults from "./faults";
import ctfcraft from "./ctfcraft";
import buses from "./buses";
import debug from "./debug";
import ai from "./ai";
import crypto from "./crypto";
import software from "./software";
import career from "./career";

export const TRACKS = [
  {
    id: "foundations",
    label: "Foundations",
    blurb: "Close the gaps a degree leaves behind.",
    accent: "azure",
  },
  {
    id: "physical",
    label: "Physical",
    blurb: "The attack surface you can put a probe on.",
    accent: "mint",
  },
  {
    id: "firmware",
    label: "Firmware",
    blurb: "Read the code nobody meant you to read.",
    accent: "amber",
  },
  {
    id: "analysis",
    label: "Analysis",
    blurb: "Extract secrets from physics.",
    accent: "violet",
  },
  {
    id: "programming",
    label: "Programming",
    blurb: "Languages the metal understands.",
    accent: "mint",
  },
  {
    id: "craft",
    label: "Craft",
    blurb: "The tools that change how the work gets done.",
    accent: "azure",
  },
];

export const COURSES = [
  signals,
  c,
  circuits,
  cfw,
  logic,
  linuxcli,
  surface,
  firmware,
  sidechannel,
  faults,
  ctfcraft,
  buses,
  debug,
  ai,
  crypto,
  software,
  career,
];

export const ALL_LESSONS = COURSES.flatMap((c) =>
  c.lessons.map((l, i) => ({ ...l, courseId: c.id, courseTitle: c.title, index: i }))
);

export function getCourse(id) {
  return COURSES.find((c) => c.id === id);
}

export function getLesson(id) {
  return ALL_LESSONS.find((l) => l.id === id);
}

export function lessonsOf(courseId) {
  const c = getCourse(courseId);
  return c ? c.lessons.map((l, i) => ({ ...l, courseId, index: i })) : [];
}

export function lessonNeighbours(lessonId) {
  const i = ALL_LESSONS.findIndex((l) => l.id === lessonId);
  if (i === -1) return { prev: null, next: null };
  return { prev: ALL_LESSONS[i - 1] || null, next: ALL_LESSONS[i + 1] || null };
}

export function trackOf(id) {
  return TRACKS.find((t) => t.id === id);
}

export const CURRICULUM_STATS = {
  courses: COURSES.length,
  lessons: ALL_LESSONS.length,
  minutes: ALL_LESSONS.reduce((s, l) => s + l.minutes, 0),
};