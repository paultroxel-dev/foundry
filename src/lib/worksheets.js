import { useSyncExternalStore } from "react";

// Lab worksheets: the standard six-field write-up, saved in this browser and
// listed in the order they were written. Same store shape as the bench log so
// the two read the same way.
const KEY = "foundry.worksheets.v1";
const EMPTY = { sheets: [] };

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
    /* keep the in-memory copy */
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

export function addWorksheet(sheet) {
  const state = load();
  const record = {
    id: `sheet-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    created: new Date().toISOString(),
    ...sheet,
  };
  commit({ sheets: [record, ...state.sheets] });
  return record;
}

export function updateWorksheet(id, patch) {
  const state = load();
  commit({
    sheets: state.sheets.map((s) =>
      s.id === id ? { ...s, ...patch, updated: new Date().toISOString() } : s
    ),
  });
}

export function deleteWorksheet(id) {
  const state = load();
  commit({ sheets: state.sheets.filter((s) => s.id !== id) });
}

export function sheetsForLab(labId) {
  return load().sheets.filter((s) => s.labId === labId);
}

export const WORKSHEET_FIELDS = [
  { id: "aim", label: "Aim", hint: "One sentence: what this lab establishes." },
  { id: "setup", label: "Setup", hint: "Bench, tools, settings, and anything you had to change." },
  { id: "observations", label: "Observations", hint: "What you saw, in order, including what surprised you." },
  { id: "results", label: "Results", hint: "The numbers, with units. One per line." },
  { id: "conclusion", label: "Conclusion", hint: "What the numbers mean, and what they do not." },
  { id: "next", label: "Next step", hint: "The one thing you would change or measure again." },
];

export function blankSheet(lab) {
  return {
    labId: lab?.id || "",
    labTitle: lab?.title || "",
    title: lab ? `${lab.title} — worksheet` : "Worksheet",
    bench: "",
    aim: lab?.objectives?.[0] ? `${lab.objectives[0]}.` : "",
    setup: "",
    observations: "",
    results: "",
    conclusion: "",
    next: "",
  };
}