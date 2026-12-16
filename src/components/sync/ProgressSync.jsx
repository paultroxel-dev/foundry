import { useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import { startSync } from "@/lib/progressSync";

export default function ProgressSync() {
  const { user } = useAuth();
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return undefined;
    return startSync(userId);
  }, [userId]);

  return null;
}