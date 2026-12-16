import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";
import { rememberVisit } from "@/lib/bookmark";

/** Remembers the last activity opened, so the app can offer one click back. */
export default function BookmarkRecorder() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => {
    rememberVisit(pathname);
  }, [pathname]);
  return null;
}