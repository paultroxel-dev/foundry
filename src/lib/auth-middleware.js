import { createClientFromRequest } from "@base44/sdk";
import { getOwnerToken } from "@/lib/ownerToken";
import { createMiddleware } from "@tanstack/react-start";
import { getRequest, setResponseStatus } from "@tanstack/react-start/server";

// Both middlewares hand handlers the same lazy `context.getBase44()`: a
// function, not the client, because the client needs the platform headers and
// a handler that never touches Base44 must still answer without them. The
// platform sets those headers on every request that reaches the server; a
// visitor's Authorization header makes the client act as that visitor.
const withGetBase44 = (next, request = getRequest()) => {
  let client;
  return next({ context: { getBase44: () => (client ??= createClientFromRequest(request)) } });
};

// Applied to every server function by src/start.js: sends the visitor's Base44
// access token with the call so `context.getBase44()` acts as the visitor (entity
// access rules apply). Anonymous visitors send nothing and get an anonymous client.
export const authMiddleware = createMiddleware({ type: "function" })
  .client(async ({ next }) => {
    // Local-owner mode: attach the unlock token from localStorage; the server
    // middleware verifies it against OWNER_TOKEN. getBase44() stays available
    // for handlers that still need the platform client (file uploads, slab 2's target).
    const token = typeof window === "undefined" ? null : getOwnerToken();
    return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
  })
  .server(({ next }) => withGetBase44(next));

// Applied to every request by src/start.js, so a server route handler
// (`server.handlers`) receives the same `context.getBase44()` as a server function.
export const base44RequestMiddleware = createMiddleware({ type: "request" }).server(({ next, request }) =>
  withGetBase44(next, request),
);

// Local-owner mode: the caller proves itself with the OWNER_TOKEN secret
// (constant-time compare), not a platform session. No Base44 round trip.
// env: OWNER_TOKEN in .dev.vars (dev) or a platform secret (prod). If unset,
// the middleware allows every caller and warns once — dev-only convenience,
// never deploy like that (the LLM endpoints spend Venice credits).
const OWNER_USER = { id: "owner", name: "Paul" };

let warnedNoOwnerToken = false;
const ownerFromRequest = (request) => {
  const expected = process.env.OWNER_TOKEN;
  if (!expected) {
    if (!warnedNoOwnerToken) {
      warnedNoOwnerToken = true;
      console.warn("[auth] OWNER_TOKEN unset: allowing all callers (dev-only)");
    }
    return OWNER_USER;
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
