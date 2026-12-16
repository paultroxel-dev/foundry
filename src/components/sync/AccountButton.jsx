import { LogOut, UserRound } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

export default function AccountButton() {
  const { user, isAuthenticated, isLoadingAuth, navigateToLogin, logout } = useAuth();

  if (isLoadingAuth) {
    return <div className="h-8 w-20 animate-pulse rounded-full bg-white/[0.06]" />;
  }

  if (!isAuthenticated) {
    return (
      <button
        onClick={() => navigateToLogin()}
        className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[12px] text-white/55 transition-colors hover:border-mint/40 hover:text-foreground"
      >
        <UserRound className="h-3.5 w-3.5" />
        Sign in to sync
      </button>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <span className="hidden max-w-[120px] truncate font-mono text-[10.5px] uppercase tracking-[0.1em] text-mint/70 md:inline">
        {user.full_name || user.email}
      </span>
      <button
        onClick={() => logout()}
        className="rounded-full p-1.5 text-white/35 transition-colors hover:bg-white/[0.06] hover:text-foreground"
        aria-label="Sign out"
      >
        <LogOut className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}