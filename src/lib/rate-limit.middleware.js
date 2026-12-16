// Pass 1 chunk 4: in-memory token-bucket rate limiter for expensive endpoints.
// Naming follows auth-middleware.js (no .server suffix): this module is imported
// by shared server-fn files evaluated in the client environment, so a .server
// name triggers TanStack's import-protection at build. Only the .server()
// middleware hooks execute server-side; the client never runs the bucket logic.
// Scope: per-isolate Map keyed by caller identity. Cloudflare runs many
// isolates, so this is a soft floor, not a hard wall — a determined attacker
// distributes across isolates and gets N× the limit. It kills the casual
// drain-your-budget spam loop, which is the realistic threat for a personal
// site. The hard wall (if ever needed) lives at the Cloudflare WAF, chunk TBD.
//
// Compose AFTER auth so the bucket keys on the verified identity:
//   .middleware([requireUser, rateLimit({ capacity: 5, refillPerHour: 20 })])
//   server: { middleware: [requireUserRoute, rateLimitRoute({ ... })] }

import { createMiddleware } from "@tanstack/react-start";

const buckets = new Map(); // key -> { tokens, lastRefillMs }

const MAX_KEYS = 10_000; // bound memory: evict oldest on overflow (LRU-ish)
function evictIfNeeded() {
  if (buckets.size <= MAX_KEYS) return;
  // Drop ~oldest third; crude but prevents unbounded growth from key spam.
  const victims = [...buckets.entries()]
    .sort((a, b) => a[1].lastRefillMs - b[1].lastRefillMs)
    .slice(0, Math.floor(MAX_KEYS / 3));
  for (const [k] of victims) buckets.delete(k);
}

function checkOptions({ capacity, refillPerHour }) {
  if (!Number.isFinite(capacity) || capacity < 1) throw new Error("rateLimit: capacity >= 1 required");
  if (!Number.isFinite(refillPerHour) || refillPerHour < 1) throw new Error("rateLimit: refillPerHour >= 1 required");
  return 3_600_000 / refillPerHour; // ms between refilled tokens
}

function ipOf(request) {
  return request?.headers?.get?.("cf-connecting-ip") || "unknown";
}

function makeDecision(options) {
  const refillIntervalMs = checkOptions(options);
  return ({ context, request }) => {
    const key = context?.user?.id || ipOf(request);
    const now = Date.now();
    let b = buckets.get(key);
    if (!b) {
      buckets.set(key, { tokens: options.capacity - 1, lastRefillMs: now });
      evictIfNeeded();
      return null; // allowed: first visit consumes one burst token
    }
    const refillTokens = (now - b.lastRefillMs) / refillIntervalMs;
    b.tokens = Math.min(options.capacity, b.tokens + refillTokens);
    b.lastRefillMs = now;
    if (b.tokens >= 1) {
      b.tokens -= 1;
      return null; // allowed
    }
    const waitSec = Math.max(1, Math.ceil(((1 - b.tokens) * refillIntervalMs) / 1000));
    return Response.json(
      { error: `too many requests — try again in ~${waitSec}s` },
      { status: 429, headers: { "Retry-After": String(waitSec) } }
    );
  };
}

/** Server-function middleware (use after requireUser). */
export function rateLimit(options) {
  const decide = makeDecision(options);
  return createMiddleware({ type: "function" }).server(async ({ next, request, context }) =>
    decide({ context, request }) ?? next()
  );
}

/** Route middleware for src/routes/api/* (use after requireUserRoute). */
export function rateLimitRoute(options) {
  const decide = makeDecision(options);
  return createMiddleware({ type: "request" }).server(async ({ next, request, context }) =>
    decide({ context, request }) ?? next()
  );
}
