import { Search, X } from "lucide-react";
import { EDU_KINDS } from "@/content/further-education";
import { cn } from "@/lib/utils";

export default function EducationFilters({ query, onQuery, kind, onKind, total, shown }) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-panel/40 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/25" />
          <input
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Search the library: DPA, bootloader, heap, ARM…"
            className="w-full rounded-full border border-white/10 bg-ink/70 py-2 pl-9 pr-9 text-[13px] text-foreground outline-none placeholder:text-white/25 focus:border-mint/40"
          />
          {query && (
            <button
              onClick={() => onQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => onKind(null)}
            className={cn(
              "rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors",
              !kind
                ? "border-mint/40 bg-mint/10 text-mint"
                : "border-white/10 text-white/45 hover:text-white/80"
            )}
          >
            All
          </button>
          {EDU_KINDS.map((k) => (
            <button
              key={k.id}
              onClick={() => onKind(kind === k.id ? null : k.id)}
              className={cn(
                "rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors",
                kind === k.id
                  ? "border-mint/40 bg-mint/10 text-mint"
                  : "border-white/10 text-white/45 hover:text-white/80"
              )}
            >
              {k.label}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-3 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/25">
        {shown} of {total} resources · external links open in a new tab
      </p>
    </div>
  );
}