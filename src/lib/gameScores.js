import { useCallback, useEffect, useState } from "react";

const KEY = "foundry.games.v1";

function read() {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}

export function bestScore(gameId) {
  return read()[gameId]?.best || 0;
}

export function recordScore(gameId, score) {
  const all = read();
  const prev = all[gameId] || { best: 0, plays: 0 };
  all[gameId] = {
    best: Math.max(prev.best, score),
    plays: prev.plays + 1,
    last: Date.now(),
  };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* private mode: the score simply does not persist */
  }
  return all[gameId].best;
}

export function allScores() {
  return read();
}

export function clearedCount() {
  return Object.values(read()).filter((r) => r.best > 0).length;
}

// Read the stored best after mount, so the server render and the first client
// render agree.
export function useGameBest(gameId) {
  const [best, setBest] = useState(0);
  useEffect(() => {
    setBest(bestScore(gameId));
  }, [gameId]);
  const submit = useCallback(
    (score) => {
      setBest(recordScore(gameId, score));
    },
    [gameId]
  );
  return [best, submit];
}