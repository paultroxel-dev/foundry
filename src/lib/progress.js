import { useSyncExternalStore } from "react";

const KEY = "foundry.progress.v1";
const EMPTY = {
  lessons: {},
  labs: {},
  ctf: {},
  drills: {},
  sops: {},
  measure: {},
  checkpoints: {},
  foundations: {},
  projects: {},
};

let state = EMPTY;
let hydrated = false;
const listeners = new Set();

function load() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw);
      state = {
        lessons: p.lessons || {},
        labs: p.labs || {},
        ctf: p.ctf || {},
        drills: p.drills || {},
        sops: p.sops || {},
        measure: p.measure || {},
        checkpoints: p.checkpoints || {},
        foundations: p.foundations || {},
        projects: p.projects || {},
      };
    }
  } catch {
    /* a corrupt store should never break the app */
  }
}

function commit(next) {
  state = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked: keep the in-memory copy */
    }
  }
  listeners.forEach((l) => l());
}

export function subscribe(listener) {
  load();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getSnapshot() {
  load();
  return state;
}

export function getServerSnapshot() {
  return EMPTY;
}

export function markLesson(id, done = true) {
  load();
  const lessons = { ...state.lessons };
  if (done) lessons[id] = { done: true, at: Date.now() };
  else delete lessons[id];
  commit({ ...state, lessons });
}

export function markLab(id, done = true) {
  load();
  const labs = { ...state.labs };
  if (done) labs[id] = { done: true, at: Date.now() };
  else delete labs[id];
  commit({ ...state, labs });
}

export function markFoundation(id, done = true) {
  load();
  const foundations = { ...state.foundations };
  if (done) foundations[id] = { done: true, at: Date.now() };
  else delete foundations[id];
  commit({ ...state, foundations });
}

export function recordCtf(id, { solved, hints = 0, revealed = false }) {
  load();
  const ctf = { ...state.ctf };
  ctf[id] = { solved, hints, revealed, at: Date.now() };
  commit({ ...state, ctf });
}

export function recordDrill(id, { score, accuracy }) {
  load();
  const drills = { ...state.drills };
  const prev = drills[id] || { best: 0, reps: 0 };
  drills[id] = {
    best: Math.max(prev.best || 0, score),
    last: score,
    accuracy,
    reps: (prev.reps || 0) + 1,
    at: Date.now(),
  };
  commit({ ...state, drills });
}

/* SOP runs: which steps of a procedure have been walked through. */
export function toggleSopStep(sopId, stepIndex, total) {
  load();
  const sops = { ...state.sops };
  const prev = sops[sopId] || { steps: {}, runs: 0 };
  const steps = { ...prev.steps };
  if (steps[stepIndex]) delete steps[stepIndex];
  else steps[stepIndex] = true;
  const checked = Object.keys(steps).length;
  const complete = total > 0 && checked >= total;
  sops[sopId] = {
    steps,
    checked,
    complete,
    runs: complete && !prev.complete ? (prev.runs || 0) + 1 : prev.runs || 0,
    at: Date.now(),
  };
  commit({ ...state, sops });
}

export function resetSop(sopId) {
  load();
  const sops = { ...state.sops };
  delete sops[sopId];
  commit({ ...state, sops });
}

/* Build ladder: which steps of a project are ticked off. */
export function toggleProjectStep(projectId, stepIndex) {
  load();
  const projects = { ...state.projects };
  const prev = projects[projectId] || { steps: {} };
  const steps = { ...prev.steps };
  if (steps[stepIndex]) delete steps[stepIndex];
  else steps[stepIndex] = true;
  projects[projectId] = { steps, at: Date.now() };
  commit({ ...state, projects });
}

/* Lab measurement sheets: one map of row index to the value typed in. */
export function setMeasurement(labId, row, value) {
  load();
  const measure = { ...state.measure };
  const sheet = { ...(measure[labId] || {}) };
  if (value === "") delete sheet[row];
  else sheet[row] = value;
  measure[labId] = sheet;
  commit({ ...state, measure });
}

export function clearMeasurements(labId) {
  load();
  const measure = { ...state.measure };
  delete measure[labId];
  commit({ ...state, measure });
}

/* Graded checkpoints: one record per checkpoint id. */
export function recordCheckpoint(id, { score, total, passed }) {
  load();
  const checkpoints = { ...state.checkpoints };
  const prev = checkpoints[id] || { best: 0, attempts: 0 };
  checkpoints[id] = {
    score,
    total,
    passed: Boolean(passed) || Boolean(prev.passed),
    best: Math.max(prev.best || 0, score),
    attempts: (prev.attempts || 0) + 1,
    at: Date.now(),
  };
  commit({ ...state, checkpoints });
}

/* Take a checkpoint back to not attempted, score included. */
export function clearCheckpoint(id) {
  load();
  const checkpoints = { ...state.checkpoints };
  delete checkpoints[id];
  commit({ ...state, checkpoints });
}

/* Replace the whole snapshot: used when a signed-in copy is merged in. */
export function replaceAll(next) {
  commit({ ...EMPTY, ...next });
}

/* Union of two snapshots, keeping the newest entry for each key. */
export function mergeProgress(a, b) {
  const out = { ...EMPTY };
  for (const slice of Object.keys(EMPTY)) {
    const left = a?.[slice] || {};
    const right = b?.[slice] || {};
    if (slice === "measure") {
      out.measure = { ...left, ...right };
      continue;
    }
    const merged = { ...left };
    for (const [key, value] of Object.entries(right)) {
      const existing = merged[key];
      const stamp = value?.at || 0;
      const previous = existing?.at || 0;
      if (!existing || stamp >= previous) merged[key] = value;
    }
    out[slice] = merged;
  }
  return out;
}

export function resetProgress() {
  commit({ ...EMPTY });
}

export function useProgress() {
  const s = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return {
    progress: s,
    lessonDone: (id) => Boolean(s.lessons[id]?.done),
    labDone: (id) => Boolean(s.labs[id]?.done),
    foundationDone: (id) => Boolean(s.foundations[id]?.done),
    ctfState: (id) => s.ctf[id] || null,
    drillState: (id) => s.drills[id] || null,
    sopState: (id) => s.sops[id] || null,
    checkpointState: (id) => s.checkpoints[id] || null,
    projectState: (id) => s.projects[id] || null,
    measureSheet: (id) => s.measure[id] || {},
    markLesson,
    markLab,
    markFoundation,
    recordCtf,
    recordDrill,
    toggleSopStep,
    resetSop,
    setMeasurement,
    clearMeasurements,
    recordCheckpoint,
    clearCheckpoint,
    toggleProjectStep,
    resetProgress,
  };
}