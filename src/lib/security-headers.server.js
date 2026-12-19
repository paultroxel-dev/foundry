// Pass 1 chunk 1: security headers applied to every response from the Worker.
// Pure additive wrapper — does not touch Base44-managed handler internals.
// CSP note: script-src includes 'unsafe-inline' because TanStack Start streams
// inline hydration scripts; tightening via hashes/nonces is a later chunk
// (must be probed with Report-Only first — never blind-tighten CSP).

export function wrapWithSecurityHeaders(fetchHandler) {
  return async (request, env, ctx) => {
    const response = await fetchHandler(request, env, ctx);
    // 204/304 and HEAD-ish empty bodies: still safe to set headers on a clone.
    const headers = new Headers(response.headers);
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("X-Frame-Options", "DENY");
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    headers.set(
      "Permissions-Policy",
      "camera=(), microphone=(), geolocation=(), payment=(), usb=()"
    );
    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    headers.set(
      "Content-Security-Policy",
      [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: https://i.ytimg.com https://i.vimeocdn.com",
        "font-src 'self'",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
      ].join("; ")
    );
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  };
}
