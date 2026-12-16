// Base44 managed file: error-capture v1. Keep it as it is, and keep it as `main` in wrangler.jsonc; Base44
// replaces it with newer versions. The Worker's entry: TanStack Start's default one, which also reports a
// page's loader and beforeLoad errors to Base44. What a visitor gets back is unchanged.
import { createStartHandler, defaultStreamHandler } from "@tanstack/react-start/server";
import { recordRouteError } from "@/lib/error-capture.server";
import { checkPinnedModels } from "@/lib/modelWatchdog";
import { wrapWithSecurityHeaders } from "@/lib/security-headers.server";

// Runs once the router has loaded the page.
const handler = createStartHandler((ctx) => {
  for (const match of ctx.router.state.matches) {
    if (match.status === "error") recordRouteError(ctx.request, match.error, match.routeId);
  }
  return defaultStreamHandler(ctx);
});

// Fire-and-forget boot check: verifies pinned Venice model IDs against the
// live catalog. Fail-open (logs on drift/outage, never blocks serving).
void checkPinnedModels();

// Security headers wrapped around the export (Pass 1 chunk 1).
export default { fetch: wrapWithSecurityHeaders(handler) };
