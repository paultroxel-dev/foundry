import { base44 } from "@/api/base44Client";
import { getSnapshot, mergeProgress, replaceAll, subscribe } from "@/lib/progress";

// Offline / self-hosted mode: when the app runs without a Base44 backend
// (VITE_BASE44_APP_BASE_URL unset), progress simply stays in localStorage.
// The sync layer becomes a no-op instead of failing requests forever.
const SYNC_ENABLED = Boolean(import.meta.env.VITE_BASE44_APP_BASE_URL);

let recordId = null;
let timer = null;

async function findMine(userId) {
  if (!SYNC_ENABLED) return null;
  const records = (await base44.entities.Progress.list()) || [];
  return records.find((r) => r.created_by_id === userId) || null;
}

async function push(userId) {
  if (!SYNC_ENABLED) return;
  const payload = getSnapshot();
  const synced_at = new Date().toISOString();
  if (recordId) {
    await base44.entities.Progress.update(recordId, { payload, synced_at });
    return;
  }
  const created = await base44.entities.Progress.create({ payload, synced_at });
  recordId = created?.id || null;
  void userId;
}

/**
 * Pulls the signed-in copy, merges it with whatever this browser already has,
 * then keeps pushing changes. Local storage stays the source of truth while
 * offline; nothing here blocks the UI.
 */
export function startSync(userId) {
  if (!SYNC_ENABLED) return () => {};
  let stopped = false;

  (async () => {
    try {
      const remote = await findMine(userId);
      if (stopped) return;
      if (remote) {
        recordId = remote.id;
        replaceAll(mergeProgress(getSnapshot(), remote.payload || {}));
      } else {
        await push(userId);
      }
    } catch {
      /* sync is best effort: the local copy keeps working */
    }
  })();

  const unsubscribe = subscribe(() => {
    if (stopped) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      push(userId).catch(() => {});
    }, 1500);
  });

  return () => {
    stopped = true;
    if (timer) clearTimeout(timer);
    timer = null;
    unsubscribe();
  };
}

export function forgetSyncTarget() {
  recordId = null;
}