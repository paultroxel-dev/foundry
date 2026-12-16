// Boot-time models watchdog: verifies our pinned Venice model IDs still exist
// in the live /v1/models catalog before the first request is served.
// Rationale (Thread 2 lesson): gemini_3_1_pro 404'd with ZERO telemetry when
// Venice rotated their catalog. Pinned model IDs are maintenance liabilities;
// this turns silent drift into a loud log line instead of a mystery outage.
//
// Fail-open by design: an API hiccup at boot must NOT take the site down.
// Runs once per isolate (module-level flag), fire from src/server.js.

const DEFAULT_BASE = "https://api.venice.ai/api/v1";

const PINNED_MODELS = [
  "qwen-3-8-27b",            // default_vision — used by every un-pinned call
  "gemini-3-1-pro-preview",  // circuit locator override
];

let checkStarted = false;

/**
 * One-shot catalog check. Logs PASS/DRIFT per pinned model, loud on drift:
 *   ✗ model watchdog DRIFT: "<id>" missing from provider catalog — expect 404s
 * on its call sites. Renaming at the provider or repinning in code is needed.
 */
export async function checkPinnedModels() {
  if (checkStarted) return;
  checkStarted = true;

  const key = process.env.VENICE_API_KEY;
  const base = (process.env.OPENAI_BASE_URL || DEFAULT_BASE).replace(/\/$/, "");

  if (!key) {
    console.warn("model watchdog: no VENICE_API_KEY configured — skipping catalog check");
    return;
  }

  try {
    const res = await fetch(`${base}/models`, {
      headers: { Authorization: `Bearer ${key}` },
    });
    if (!res.ok) {
      // Fail-open: transient provider error at boot shouldn't block serving.
      console.error(`model watchdog: catalog fetch failed (${res.status}) — cannot verify pinned models`);
      return;
    }
    const data = await res.json();
    const ids = new Set((Array.isArray(data?.data) ? data.data : []).map((m) => m?.id));

    let drift = 0;
    for (const pinned of PINNED_MODELS) {
      if (ids.has(pinned)) {
        console.log(`model watchdog OK: "${pinned}" present in catalog`);
      } else {
        drift++;
        console.error(
          `model watchdog DRIFT: "${pinned}" MISSING from provider catalog — ` +
            `its call sites will 404 until repinned`
        );
      }
    }
    if (drift === 0) console.log("model watchdog: all pinned models verified");
  } catch (err) {
    // Fail-open: network/parse failures log loud but never block boot.
    console.error("model watchdog: check threw, continuing anyway:", err?.message ?? err);
  }
}
