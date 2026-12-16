import { Link } from "@tanstack/react-router";
import { ArrowRight, X } from "lucide-react";
import { clearBookmark, useBookmark } from "@/lib/bookmark";

/** One click back to the activity you stopped in the middle of. */
export default function ResumeCard() {
  const bookmark = useBookmark();
  if (!bookmark) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-panel/40 px-4 py-3">
      <div className="min-w-0">
        <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/30">
          pick up where you stopped
        </p>
        <p className="mt-1 truncate font-heading text-[14px] tracking-tight text-foreground">
          {bookmark.title}
        </p>
        <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-white/25">
          {bookmark.kind}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Link
          to={bookmark.to}
          params={bookmark.params}
          className="inline-flex items-center gap-1.5 rounded-full border border-mint/30 bg-mint/10 px-4 py-2 text-[12.5px] text-mint transition-colors hover:bg-mint/15"
        >
          Back to it <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <button
          type="button"
          onClick={clearBookmark}
          aria-label="Dismiss the resume card"
          className="rounded-full border border-white/10 p-1.5 text-white/35 transition-colors hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}