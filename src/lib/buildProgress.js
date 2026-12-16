import { useSyncExternalStore } from "react";

const KEY = "foundry.builds.v1";
const EMPTY = { steps: {} };

let state = EMPTY;
let loaded = false;
const listeners = new Set();

function load() {
  if (loaded) return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state = { steps: parsed.steps || {} };
    }
  } catch {
    state = EMPTY;
  }
}

function commit(next) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage blocked: the checklist still works for this session */
  }
  listeners.forEach((listener) => listener());
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const snapshot = () => {
  load();
  return state;
};

/** Which steps of which build have been ticked, kept in this browser. */
export function useBuildProgress() {
  const current = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
  return {
    steps: current.steps,
    checked: (buildId) => current.steps[buildId] || {},
    isDone: (buildId) => Boolean(current.steps[buildId]?.done),
    toggleStep: (buildId, index) => {
      load();
      const forBuild = { ...(state.steps[buildId] || {}) };
      if (forBuild[index]) delete forBuild[index];
      else forBuild[index] = Date.now();
      commit({ ...state, steps: { ...state.steps, [buildId]: forBuild } });
    },
    toggleDone: (buildId) => {
      load();
      const forBuild = { ...(state.steps[buildId] || {}) };
      if (forBuild.done) delete forBuild.done;
      else forBuild.done = Date.now();
      commit({ ...state, steps: { ...state.steps, [buildId]: forBuild } });
    },
  };
}