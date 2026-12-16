// The logical path through Foundry. Every course in curriculum order, each one
// followed by its bench work, its challenge, its checkpoint and its quiz, then
// the bench exam, cold reps, and the capstone. Nothing here is a guess about
// what is popular: the order is the order the material depends on.

import { COURSES } from "./courses";
import { quizForCourse } from "./quizzes";
import { CHECKPOINTS } from "./checkpoints";
import { LABS } from "./labs";
import { CTF } from "./ctf";

// Which bench category belongs to each course. A course with no honest mapping
// gets no bench step rather than a random one.
const LAB_CATEGORY = {
  signals: "circuits",
  circuits: "circuits",
  cfw: "firmware",
  logic: "logic",
  surface: "hardware",
  firmware: "firmware",
  sidechannel: "sidechannel",
  faults: "hardware",
  ctfcraft: "foundations",
  buses: "hardware",
  debug: "hardware",
  ai: "ai",
  crypto: "crypto",
};

const CTF_CATEGORY = {
  cfw: "memory",
  surface: "hardware",
  firmware: "firmware",
  faults: "fault",
  buses: "hardware",
  debug: "hardware",
  ai: "ai",
  crypto: "crypto",
};

export const KIND = {
  lesson: "Lesson",
  lab: "Lab bench",
  checkpoint: "Checkpoint",
  quiz: "Quiz",
  ctf: "CTF challenge",
  arena: "CTF arena",
  drill: "Drills",
  capstone: "Capstone",
};

function lessonStep(lesson, course) {
  return {
    key: `lesson:${lesson.id}`,
    id: lesson.id,
    kind: "lesson",
    title: lesson.title,
    minutes: lesson.minutes,
    to: "/lessons/$lessonId",
    params: { lessonId: lesson.id },
    why: `Next lesson in ${course.short}`,
    stage: course.id,
    stageLabel: course.short,
    accent: course.accent,
  };
}

function labStep(lab, course) {
  return {
    key: `lab:${lab.id}`,
    id: lab.id,
    kind: "lab",
    title: lab.title,
    minutes: lab.minutes,
    to: "/labs/$labId",
    params: { labId: lab.id },
    why: `Put ${course.short} on the bench`,
    stage: course.id,
    stageLabel: course.short,
    accent: course.accent,
  };
}

function ctfStep(challenge, course) {
  return {
    key: `ctf:${challenge.id}`,
    id: challenge.id,
    kind: "ctf",
    title: challenge.title,
    minutes: 20,
    to: "/ctf/$challengeId",
    params: { challengeId: challenge.id },
    why: `${course.short}, as a puzzle with one answer`,
    stage: course.id,
    stageLabel: course.short,
    accent: course.accent,
  };
}

function checkpointStep(cp, course, why) {
  return {
    key: `checkpoint:${cp.id}`,
    id: cp.id,
    kind: "checkpoint",
    title: cp.title,
    minutes: 6,
    to: "/checkpoints/$checkpointId",
    params: { checkpointId: cp.id },
    why,
    stage: course?.id || "bench",
    stageLabel: course?.short || "Bench exam",
    accent: course?.accent || "mint",
  };
}

function quizStep(quiz, course) {
  return {
    key: `quiz:${quiz.id}`,
    id: quiz.id,
    kind: "quiz",
    title: quiz.title,
    minutes: quiz.minutes || 8,
    to: "/quizzes/$quizId",
    params: { quizId: quiz.id },
    why: `Check what stuck in ${course.short}`,
    stage: course.id,
    stageLabel: course.short,
    accent: course.accent,
  };
}

function courseStage(course) {
  const labCat = LAB_CATEGORY[course.id];
  const labs = labCat ? LABS.filter((l) => l.category === labCat).slice(0, 2) : [];
  const ctfCat = CTF_CATEGORY[course.id];
  const challenges = ctfCat ? CTF.filter((c) => c.category === ctfCat).slice(0, 1) : [];
  const cp = CHECKPOINTS.find((c) => c.courseId === course.id);
  const quiz = quizForCourse(course.id);

  return {
    id: course.id,
    label: course.short,
    title: course.title,
    blurb: course.blurb,
    icon: course.icon,
    accent: course.accent,
    steps: [
      ...course.lessons.map((l) => lessonStep(l, course)),
      ...labs.map((l) => labStep(l, course)),
      ...challenges.map((c) => ctfStep(c, course)),
      ...(cp ? [checkpointStep(cp, course, `Check what stuck in ${course.short}`)] : []),
      ...(quiz ? [quizStep(quiz, course)] : []),
    ],
  };
}

const benchExam = CHECKPOINTS.find((c) => c.id === "bench-exam");

const tailStages = [
  {
    id: "bench",
    label: "Bench exam",
    title: "The bench exam",
    blurb: "Twelve questions drawn across every course, at 80 %.",
    icon: "clipboard",
    accent: "mint",
    steps: benchExam
      ? [checkpointStep(benchExam, null, "Twelve questions across every course")]
      : [],
  },
  {
    id: "arena",
    label: "Cold reps",
    title: "Cold reps",
    blurb: "Challenges and drills with nothing to look up.",
    icon: "flag",
    accent: "ember",
    steps: [
      {
        key: "arena:ctf",
        id: "ctf",
        kind: "arena",
        title: "Work a challenge in the arena",
        minutes: 20,
        to: "/ctf",
        why: "Pick one and solve it without the walkthrough",
        stage: "arena",
        stageLabel: "Cold reps",
        accent: "ember",
      },
      {
        key: "drills:reps",
        id: "drills",
        kind: "drill",
        title: "Five minutes of drills",
        minutes: 5,
        to: "/drills",
        why: "Speed is a skill you can practise",
        stage: "arena",
        stageLabel: "Cold reps",
        accent: "amber",
      },
    ],
  },
  {
    id: "capstone",
    label: "Capstone",
    title: "One job, end to end",
    blurb: "Scope a device, take it apart, write it up.",
    icon: "clipboard",
    accent: "violet",
    steps: [
      {
        key: "capstone:run",
        id: "capstone",
        kind: "capstone",
        title: "Run the capstone engagement",
        minutes: 180,
        to: "/capstone",
        why: "Everything above, on a device you own",
        stage: "capstone",
        stageLabel: "Capstone",
        accent: "violet",
      },
    ],
  },
];

export const WORKFLOW = [...COURSES.map(courseStage), ...tailStages];