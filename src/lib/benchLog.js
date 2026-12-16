import { useSyncExternalStore } from "react";

const KEY = "foundry.benchlog.v1";
const EMPTY = { entries: [] };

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

export function addEntry(entry) {
  const state = load();
  const record = {
    id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    created: new Date().toISOString(),
    ...entry,
  };
  commit({ entries: [record, ...state.entries] });
  return record;
}

export function updateEntry(id, patch) {
  const state = load();
  commit({
    entries: state.entries.map((e) => (e.id === id ? { ...e, ...patch } : e)),
  });
}

export function removeEntry(id) {
  const state = load();
  commit({ entries: state.entries.filter((e) => e.id !== id) });
}

export function useBenchLog() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return { entries: snapshot.entries, addEntry, updateEntry, removeEntry };
}