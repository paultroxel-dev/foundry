import { useSyncExternalStore } from "react";

const KEY = "foundry.judge.v1";
const DRAFTS = "foundry.judge.drafts.v1";
const EMPTY = { solved: {}, learned: {}, projects: {} };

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
      state = { solved: parsed.solved || {}, learned: parsed.learned || {}, projects: parsed.projects || {} };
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
    /* storage full or blocked: the session still works */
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

/** Which exercises are solved and which modules have been learned. */
export function useJudgeProgress() {
  const current = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
  return {
    solved: current.solved,
    learned: current.learned,
    projects: current.projects,
    isSolved: (id) => Boolean(current.solved[id]),
    isLearned: (id) => Boolean(current.learned[id]),
    isProjectShipped: (id) => Boolean(current.projects[id]),
    toggleProject: (id) => {
      load();
      const projects = { ...state.projects };
      if (projects[id]) delete projects[id];
      else projects[id] = Date.now();
      commit({ ...state, projects });
    },
    markSolved: (id) => {
      load();
      if (state.solved[id]) return;
      commit({ ...state, solved: { ...state.solved, [id]: Date.now() } });
    },
    markLearned: (id) => {
      load();
      if (state.learned[id]) return;
      commit({ ...state, learned: { ...state.learned, [id]: Date.now() } });
    },
  };
}

/** Drafts live outside the store: saving one must not re-render the editor's page. */
export function readDraft(id) {
  try {
    const all = JSON.parse(localStorage.getItem(DRAFTS) || "{}");
    return typeof all[id] === "string" ? all[id] : null;
  } catch {
    return null;
  }
}

export function writeDraft(id, code) {
  try {
    const all = JSON.parse(localStorage.getItem(DRAFTS) || "{}");
    all[id] = code;
    localStorage.setItem(DRAFTS, JSON.stringify(all));
  } catch {
    /* ignore */
  }
}