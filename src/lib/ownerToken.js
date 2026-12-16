const KEY = "foundry.owner.token";
const isBrowser = typeof window !== "undefined";

/** The local-owner unlock token: kept in localStorage, attached by the
 *  auth middleware and the raw fetch helpers as `Authorization: Bearer ...`,
 *  verified server-side against OWNER_TOKEN (see src/lib/auth-middleware.js). */
export function getOwnerToken() {
  return isBrowser ? window.localStorage.getItem(KEY) : null;
}

export function setOwnerToken(token) {
  if (!isBrowser) throw new Error("setOwnerToken is browser-only");
  window.localStorage.setItem(KEY, token);
}

export function clearOwnerToken() {
  if (isBrowser) window.localStorage.removeItem(KEY);
}
