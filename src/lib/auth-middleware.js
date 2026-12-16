import { createMiddleware } from "@tanstack/react-start";
import { setResponseStatus } from "@tanstack/react-start/server";
import { getOwnerToken } from "@/lib/ownerToken";

// Local-owner mode: no platform client. The auth middleware attaches the owner
// unlock token (localStorage) as the Authorization header on every server-fn
// call; requireUser/requireUserRoute verify it against OWNER_TOKEN below.
export const authMiddleware = createMiddleware({ type: "function" })
  .client(async ({ next }) => {
    const token = typeof window === "undefined" ? null : getOwnerToken();
    return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
  })
  .server(({ next }) => next());

// Local-owner mode: the caller proves itself with the OWNER_TOKEN secret
// (constant-time compare), not a platform session. No Base44 round trip.
// env: OWNER_TOKEN in .dev.vars (dev) or a platform secret (prod).
// Pass 1 chunk 2: fail-CLOSED. If OWNER_TOKEN is unset, every gated call is
// rejected with 401. The old dev convenience (allow-all on missing token) is
// now opt-in via ALLOW_MISSING_OWNER_TOKEN=1 in .dev.vars — so a prod deploy
// that forgot the secret locks its doors instead of quietly opening them.
const OWNER_USER = { id: "owner", name: "Paul" };

let warnedNoOwnerToken = false;
const ownerFromRequest = (request) => {
  const expected = process.env.OWNER_TOKEN;
  if (!expected) {
    if (process.env.ALLOW_MISSING_OWNER_TOKEN === "1") {
      if (!warnedNoOwnerToken) {
        warnedNoOwnerToken = true;
        console.warn("[auth] OWNER_TOKEN unset + ALLOW_MISSING_OWNER_TOKEN=1: allowing all callers (dev-only, never deploy like this)");
      }
      return OWNER_USER;
    }
    console.error("[auth] OWNER_TOKEN unset and not opted-in: rejecting (fail-closed). Set OWNER_TOKEN as a Worker secret.");
    return null;
  }
  const header = request.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  // Constant-time compare over the shorter length guards the prefix; the
  // length difference itself leaks nothing usable (fixed-width hex token).
  let diff = token.length ^ expected.length;
  for (let i = 0; i < Math.max(token.length, expected.length); i++) {
    diff |= (token.charCodeAt(i) || 0) ^ (expected.charCodeAt(i) || 0);
  }
  return diff === 0 ? OWNER_USER : null;
};

// Neither middleware authenticates anyone. Add this to a server function that
// needs a signed-in caller; it rejects anonymous callers and sets `context.user`:
//   createServerFn().middleware([requireUser]).handler(({ context }) => context.user.id)
export const requireUser = createMiddleware({ type: "function" }).server(async ({ next, request }) => {
  const user = ownerFromRequest(request);
  if (!user) {
    setResponseStatus(401);
    throw Object.assign(new Error("Unauthorized"), { status: 401, code: "UNAUTHORIZED" });
  }
  return next({ context: { user } });
});

// The same for a server route: `server: { middleware: [requireUserRoute], handlers }` answers
// anonymous callers with 401 and sets `context.user`. Only on src/routes/api/* files: a route's
// middleware also runs for every route under it, and page navigations carry no token.
export const requireUserRoute = createMiddleware({ type: "request" }).server(async ({ next, request }) => {
  const user = ownerFromRequest(request);
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  return next({ context: { user } });
});

// Routes under src/routes/api/public-routes/ answer anyone, even on a Private app (webhooks, calendar
// feeds, OAuth callbacks, unsubscribe links), so one whose caller can prove itself uses this middleware.
// `verify({ request, context })` checks a signature, shared secret or signed token on a copy of
// the request (the body stays readable) and returns the verified caller, or null for a 401:
//   server: { middleware: [verifyCaller(verifyStripeSignature)], handlers }  // handlers read context.caller
export const verifyCaller = (verify) =>
  createMiddleware({ type: "request" }).server(async ({ next, request, context }) => {
    const caller = await verify({ request: request.clone(), context });
    if (!caller) return Response.json({ error: "Unauthorized" }, { status: 401 });
    return next({ context: { caller } });
  });
