import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";
import { rateLimitRoute } from "@/lib/rate-limit.middleware";
const LIMITS = { capacity: 15, refillPerHour: 60 };

// The unlock page's round-trip check: same owner-token verification as every
// other gated route, so "Unlock" succeeded only if the live middleware
// accepted the token. No body, no LLM spend — the cheapest gated endpoint.
export const Route = createFileRoute("/api/unlock-verify")({
  server: {
    middleware: [requireUserRoute, rateLimitRoute(LIMITS)],
    handlers: {
      POST: async () => Response.json({ ok: true }),
    },
  },
});
