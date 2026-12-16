import { useSyncExternalStore } from "react";

// Best score per quiz, kept in the browser. Separate from lesson progress so a
// retake never touches what you have completed.
const KEY = "foundry.quizzes.v1";
const EMPTY = {};

let state = EMPTY;
let hydrated = false;
const listeners = new Set();

function load() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) state = JSON.parse(raw) || {};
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
      /* storage blocked: keep the in-memory copy */
    }
  }
  listeners.forEach((l) => l());
}

function subscribe(listener) {
  load();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useQuizScores() {
  return useSyncExternalStore(subscribe, () => state, () => EMPTY);
}

export function getQuizScore(id) {
  load();
  return state[id] || null;
}

export function clearQuizScore(id) {
  load();
  if (!id || !state[id]) return;
  const next = { ...state };
  delete next[id];
  commit(next);
}

export function recordQuizResult(id, correct, total) {
  load();
  if (!id || !total) return;
  const prev = state[id];
  const percent = Math.round((correct / total) * 100);
  const best = prev && prev.percent > percent ? prev.percent : percent;
  const bestCorrect = prev && prev.percent > percent ? prev.correct : correct;
  commit({
    ...state,
    [id]: {
      percent: best,
      correct: bestCorrect,
      total,
      attempts: (prev?.attempts || 0) + 1,
      last_percent: percent,
      last_at: new Date().toISOString(),
    },
  });
}