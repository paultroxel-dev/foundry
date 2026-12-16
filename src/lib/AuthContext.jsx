import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useMemo } from "react";
import { currentUrl } from "@/lib/authReturnTo";
import { clearOwnerToken, getOwnerToken, setOwnerToken } from "@/lib/ownerToken";

/**
 * Local-owner mode: the session is the unlock token's presence in localStorage,
 * verified server-side per call against OWNER_TOKEN (src/lib/auth-middleware.js).
 * No platform round trip — authQuery resolves instantly and offline. Resolves to
 * `{ user, error }`: anonymous (no token) is `{ user: null, error: null }`.
 */
export const OWNER_USER = { id: "owner", full_name: "PAUL", email: "owner@foundry" };

export const authQuery = queryOptions({
  queryKey: ["auth", "me"],
  queryFn: async () => {
    const token = getOwnerToken();
    if (!token) return { user: null, error: null };
    return { user: OWNER_USER, error: null };
  },
  staleTime: Infinity,
  retry: false,
});

const AuthContext = createContext(null);

/**
 * Client-side session state. Server renders anonymously; the query only runs in
 * the browser after hydration, so the first client render matches the server
 * markup. Gate user-specific UI on `isLoadingAuth`.
 */
export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const { data, isPending } = useQuery(authQuery);

  const value = useMemo(
    () => ({
      user: data?.user ?? null,
      isAuthenticated: !!data?.user,
      isLoadingAuth: isPending,
      authError: null,
      refresh: () => queryClient.fetchQuery({ ...authQuery, staleTime: 0 }),
      logout: () => {
        queryClient.setQueryData(authQuery.queryKey, { user: null, error: null });
        clearOwnerToken();
      },
      // Hard navigation on purpose: the server renders /login, so the unlock
      // page mounts fresh on arrival. Drops the old token when reloading.
      navigateToLogin: () => {
        window.location.assign(`/login?returnTo=${encodeURIComponent(currentUrl())}`);
      },
    }),
    [data, isPending, queryClient],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
