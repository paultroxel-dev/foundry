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
    id: "code",
    label: "Code",
    school: "School of Code",
    blurb: "Languages the metal understands. The terminal and the C that sits under everything.",
    accent: "mint",
  },
  {
    id: "eecore",
    label: "EE Core",
    school: "School of EE Core",
    blurb: "The circuit and logic fundamentals a board sits on.",
    accent: "azure",
  },
  {
    id: "integrations",
    label: "Integrations",
    school: "Integrations",
    blurb: "A core subject, aimed straight at hardware security.",
    accent: "azure",
  },
  {
    id: "physical",
    label: "Physical",
    school: "School of Hardware Security",
    blurb: "The attack surface you can put a probe on.",
    accent: "mint",
  },
  {
    id: "firmware",
    label: "Firmware",
    school: "School of Hardware Security",
    blurb: "Read the code nobody meant you to read.",
    accent: "amber",
  },
  {
    id: "analysis",
    label: "Analysis",
    school: "School of Hardware Security",
    blurb: "Extract secrets from physics.",
    accent: "violet",
  },
  {
    id: "craft",
    label: "Craft & Career",
    school: "School of Craft & Career",
    blurb: "The tools and the habits that change how the work gets done.",
    accent: "azure",
  },
];

// Integration courses queued but not yet poured: shown as tiles, not links.
// One core subject -> one hardware-security payoff. Pure twins live in the
// /foundations library (or the 5-school roster).
export const QUEUED_INTEGRATIONS = [
  {
    id: "timing-clocks",
    short: "Timing & Clocks",
    blurb: "Setup, hold, metastability and clock-domain crossing — read as the fault-injection window.",
    integrates: "Digital timing",
    twinSubject: "timing",
    payoff: "Clock glitching, fault windows, races",
    icon: "signal",
    accent: "azure",
  },
  {
    id: "stats-sidechannel",
    short: "Statistics for Side-Channel",
    blurb: "Variance, correlation and hypothesis tests — the maths behind CPA, DPA and template attacks.",
    integrates: "Probability & statistics",
    twinSubject: "math",
    payoff: "CPA/DPA, SNR, trace alignment",
    icon: "radar",
    accent: "violet",
  },
  {
    id: "source-to-silicon",
    short: "From Source to Silicon",
    blurb: "Compilers, linkers, sections and symbols — reading a firmware image the way the build saw it.",
    integrates: "Compilers & linkers",
    twinSubject: "programming",
    payoff: "Finding main, patching, relocations",
    icon: "binary",
    accent: "amber",
  },
  {
    id: "instrumentation",
    short: "Instrumentation & Measurement",
    blurb: "Probes, loading, triggering — why the probe lies, and how to trust a measurement.",
    integrates: "Signals & measurement",
    twinSubject: "signals",
    payoff: "Scope and logic-analyzer probing",
    icon: "gauge",
    accent: "mint",
  },
];



// The five-school frame (v11 ruling): tracks are sub-groups inside a school.
// The School of Mathematics lives in the /foundations library (no course
// track yet); Integrations cross-cuts the rest.
export const SCHOOLS = [
  { id: "code", label: "School of Code", tracks: ["code"] },
  { id: "eecore", label: "School of EE Core", tracks: ["eecore"] },
  { id: "security", label: "School of Hardware Security", tracks: ["physical", "firmware", "analysis"] },
  { id: "craft", label: "School of Craft & Career", tracks: ["craft"] },
  { id: "integrations", label: "Integrations", tracks: ["integrations"] },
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