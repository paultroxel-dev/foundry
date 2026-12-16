import { KeyRound, Lock } from "lucide-react";
import { useState } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { setOwnerToken, getOwnerToken, clearOwnerToken } from "@/lib/ownerToken";
import { safeReturnTo } from "@/lib/authReturnTo";

// The /login page, local-owner mode: one field, paste the unlock token,
// verified server-side against OWNER_TOKEN on every API call. Token lives in
// localStorage (foundry.owner.token) and never leaves the browser except as
// the Authorization header the middleware checks.
export function UnlockPage() {
  const returnTo = safeReturnTo();
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const alreadyUnlocked = Boolean(getOwnerToken());

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      // Trimmed paste; whitespace from terminal copy is common.
      setOwnerToken(token.trim());
      // Verify against the live middleware before trusting the round trip:
      // a typo'd token would otherwise leave a dead session in localStorage.
      const response = await fetch("/api/unlock-verify", {
        method: "POST",
        headers: { Authorization: `Bearer ${token.trim()}` },
      });
      if (!response.ok) {
        clearOwnerToken();
        setError(response.status === 401 ? "That token was rejected — paste the value of OWNER_TOKEN from .dev.vars" : "Could not reach the unlock check — try again");
        setBusy(false);
        return;
      }
      window.location.assign(returnTo);
    } catch (err) {
      clearOwnerToken();
      setError(err?.message || "Could not reach the unlock check");
      setBusy(false);
    }
  }

  return (
    <AuthLayout icon={Lock} title="Unlock Foundry" subtitle="Owner access only">
      {alreadyUnlocked ? (
        <p className="text-center text-sm text-muted-foreground">
          This browser is already unlocked.
        </p>
      ) : null}
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="unlock-token" className="block font-mono text-[10.5px] uppercase tracking-[0.1em] text-white/45">
            Owner token
          </label>
          <div className="relative">
            <KeyRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              id="unlock-token"
              type="password"
              autoFocus
              placeholder="paste the OWNER_TOKEN value"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="h-12 w-full rounded-md border border-input bg-transparent pl-10 pr-3 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
              required
            />
          </div>
        </div>
        {error ? <p className="text-center text-sm text-red-400">{error}</p> : null}
        <button
          type="submit"
          disabled={busy}
          className="h-12 w-full rounded-md bg-primary font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
        >
          {busy ? "Verifying…" : "Unlock"}
        </button>
      </form>
    </AuthLayout>
  );
}
