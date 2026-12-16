import { useEffect, useState } from "react";
import { getLesson } from "@/content/courses";
import { getLab } from "@/content/labs";
import { CTF } from "@/content/ctf";
import { getQuiz } from "@/content/quizzes";
import { getCheckpoint } from "@/content/checkpoints";
import { DRILLS } from "@/content/drills";
import { SOPS } from "@/content/sops";
import { getGame } from "@/content/games";

// The last activity you actually opened, so the app can offer one click back.
// Kept in the browser, like the rest of the progress stores.
const KEY = "foundry.bookmark.v1";

let state = null;
let hydrated = false;
const listeners = new Set();

function load() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) state = JSON.parse(raw) || null;
  } catch {
    /* a corrupt bookmark should never break the app */
  }
}

function commit(next) {
  state = next;
  if (typeof window !== "undefined") {
    try {
      if (next) window.localStorage.setItem(KEY, JSON.stringify(next));
      else window.localStorage.removeItem(KEY);
    } catch {
      /* storage blocked: keep the in-memory copy */
    }
  }
  listeners.forEach((l) => l());
}

// How each kind of page is named and linked back to.
const KINDS = [
  {
    re: /^\/lessons\/([^/]+)$/,
    to: "/lessons/$lessonId",
    param: "lessonId",
    kind: "Lesson",
    title: (id) => getLesson(id)?.title,
  },
  {
    re: /^\/labs\/([^/]+)$/,
    to: "/labs/$labId",
    param: "labId",
    kind: "Lab bench",
    title: (id) => getLab(id)?.title,
  },
  {
    re: /^\/ctf\/([^/]+)$/,
    to: "/ctf/$challengeId",
    param: "challengeId",
    kind: "CTF challenge",
    title: (id) => CTF.find((c) => c.id === id)?.title,
  },
  {
    re: /^\/quizzes\/([^/]+)$/,
    to: "/quizzes/$quizId",
    param: "quizId",
    kind: (id) => (getQuiz(id)?.kind === "exam" ? "Exam" : "Quiz"),
    title: (id) => getQuiz(id)?.title,
  },
  {
    re: /^\/checkpoints\/([^/]+)$/,
    to: "/checkpoints/$checkpointId",
    param: "checkpointId",
    kind: "Checkpoint",
    title: (id) => getCheckpoint(id)?.title,
  },
  {
    re: /^\/drills\/([^/]+)$/,
    to: "/drills/$drillId",
    param: "drillId",
    kind: "Drill",
    title: (id) => DRILLS.find((d) => d.id === id)?.title,
  },
  {
    re: /^\/sops\/([^/]+)$/,
    to: "/sops/$sopId",
    param: "sopId",
    kind: "Tool SOP",
    title: (id) => SOPS.find((s) => s.id === id)?.title,
  },
  {
    re: /^\/games\/([^/]+)$/,
    to: "/games/$gameId",
    param: "gameId",
    kind: "Game",
    title: (id) => getGame(id)?.title,
  },
];

/** Record the page the visitor is on, if it is an activity worth returning to. */
export function rememberVisit(pathname) {
  load();
  const match = KINDS.map((k) => ({ k, m: k.re.exec(pathname || "") })).find((x) => x.m);
  if (!match) return;
  const id = decodeURIComponent(match.m[1]);
  const title = match.k.title(id);
  if (!title) return;
  const kind = typeof match.k.kind === "function" ? match.k.kind(id) : match.k.kind;
  if (state && state.to === match.k.to && state.params?.[match.k.param] === id) return;
  commit({
    to: match.k.to,
    params: { [match.k.param]: id },
    title,
    kind,
    at: Date.now(),
  });
}

export function getBookmark() {
  load();
  return state;
}

export function clearBookmark() {
  commit(null);
}

export function useBookmark() {
  const [value, setValue] = useState(null);
  useEffect(() => {
    setValue(getBookmark());
    const listener = () => setValue(getBookmark());
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, []);
  return value;
}