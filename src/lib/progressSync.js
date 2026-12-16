// Offline/self-owned mode: progress lives in localStorage only (key
// `foundry.progress.v1`, see src/lib/progress.js). The Base44 sync backend is
// gone; this module stays as a no-op so existing importers keep working.
// If cloud sync ever returns (e.g. Supabase or R2 JSON sync), reimplement here.

const noop = () => {};

export const syncNow = noop;
export const stopSyncLoop = noop;

// Matches the old contract: returns a cleanup function.
export function startSync(_userId) {
  // no remote to sync with — localStorage is the single source of truth
  return noop;
}
