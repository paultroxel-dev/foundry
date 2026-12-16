import { useSyncExternalStore } from "react";

const KEY = "foundry.flashcards.v1";
const EMPTY = { cards: {} };

let cache = null;
const listeners = new Set();

function load() {
  if (cache) return cache;
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(KEY);
    cache = raw ? JSON.parse(raw) : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function commit(next) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage full or blocked: keep the in-memory copy */
  }
  listeners.forEach((l) => l());
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getSnapshot() {
  return load();
}

export function getServerSnapshot() {
  return EMPTY;
}

export function review(id, grade) {
  const state = load();
  const now = Date.now();
  const prev = state.cards[id] || { ease: 2.5, interval: 0, reps: 0, lapses: 0 };
  let ease = prev.ease;
  let interval = prev.interval;
  let reps = prev.reps;
  let lapses = prev.lapses || 0;

  if (grade === "again") {
    ease = Math.max(1.3, ease - 0.2);
    interval = 0;
    reps = 0;
    lapses += 1;
  } else if (grade === "hard") {
    ease = Math.max(1.3, ease - 0.15);
    interval = Math.max(1, Math.round(interval * 1.2) || 1);
    reps += 1;
  } else if (grade === "good") {
    interval = interval === 0 ? 1 : Math.max(1, Math.round(interval * ease));
    reps += 1;
  } else {
    ease = Math.min(3.2, ease + 0.1);
    interval = interval === 0 ? 2 : Math.max(2, Math.round(interval * ease * 1.3));
    reps += 1;
  }

  const due = now + (grade === "again" ? 60 * 1000 : interval * 86400000);
  commit({
    ...state,
    cards: { ...state.cards, [id]: { ease, interval, due, reps, lapses } },
  });
}

export function resetFlashcards() {
  commit({ cards: {} });
}

export function dueIds(ids, snapshot, now = Date.now()) {
  return ids.filter((id) => {
    const card = snapshot.cards[id];
    if (!card) return true;
    return card.due <= now;
  });
}

export function useFlashcards() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return {
    snapshot,
    review,
    reset: resetFlashcards,
  };
}