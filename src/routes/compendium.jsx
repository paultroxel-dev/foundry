import { useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Layers, Library, Search } from "lucide-react";
import Reader from "@/components/Reader";
import WorksCited from "@/components/citations/WorksCited";
import { COMPENDIUM, COMPENDIUM_CATEGORIES, searchCompendium } from "@/content/compendium";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/compendium")({
  head: () => ({
    meta: [
      { title: "Compendium — Foundry" },
      {
        name: "description",
        content:
          "A searchable reference for every formula, protocol, register convention and countermeasure in the curriculum.",
      },
    ],
  }),
  component: Compendium,
});

function Compendium() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const entries = useMemo(() => searchCompendium(query, category), [query, category]);
  const spoken = useMemo(
    () =>
      entries
        .slice(0, 24)
        .map((e) => `${e.term}. ${e.body}`)
        .join(" "),
    [entries]
  );

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-14 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <div>
          <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-azure/80">
            <Library className="h-3.5 w-3.5" /> compendium
          </p>
          <h1 className="mt-4 max-w-2xl font-heading text-[clamp(2rem,4vw,3.2rem)] font-medium leading-[1.02] tracking-[-0.03em] text-foreground">
            The glossary: one entry, one idea.
          </h1>
          <p className="mt-4 max-w-xl text-[14px] leading-relaxed text-muted-foreground">
            {COMPENDIUM.length} entries across {COMPENDIUM_CATEGORIES.length} areas. Every formula,
            convention and countermeasure the courses rely on, short enough to scan mid-task and
            readable aloud. When a term needs the full story, it has an article in the{" "}
            <Link to="/encyclopedia" className="text-violet underline decoration-violet/30 underline-offset-2">
              encyclopedia
            </Link>
            .
          </p>
        </div>
      </div>

      <div className="mt-9 flex flex-col gap-4 lg:flex-row lg:items-center">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="search a term, a formula, a tag"
            className="w-full rounded-full border border-white/10 bg-white/[0.03] py-3 pl-11 pr-4 text-[13.5px] text-foreground outline-none focus:border-azure/40"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["All", ...COMPENDIUM_CATEGORIES].map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-[11.5px] transition-colors",
                category === c
                  ? "border-azure/40 bg-azure/12 text-azure"
                  : "border-white/10 text-white/40 hover:border-white/25 hover:text-white/70"
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/25">
          {entries.length} {entries.length === 1 ? "entry" : "entries"}
        </p>
        <Link
          to="/flashcards"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/40 transition-colors hover:border-mint/40 hover:text-mint"
        >
          <Layers className="h-3 w-3" /> drill these as flashcards
        </Link>
      </div>

      {entries.length > 0 && (
        <div className="mt-4">
          <Reader text={spoken} label={`Listen to these ${Math.min(entries.length, 24)} entries`} />
        </div>
      )}

      <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {entries.map((e) => (
          <article
            key={e.id}
            className="rounded-2xl border border-white/[0.07] bg-panel/40 p-5 transition-colors hover:border-white/15 hover:bg-panel/60"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-heading text-[14.5px] leading-snug tracking-tight text-foreground">
                {e.term}
              </h2>
              <span className="shrink-0 rounded-full border border-white/10 px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-white/30">
                {e.category}
              </span>
            </div>
            <p className="mt-2.5 whitespace-pre-line text-[12.5px] leading-relaxed text-foreground/65">
              {e.body}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {e.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-white/[0.04] px-2 py-0.5 font-mono text-[9px] text-white/30"
                >
                  {t}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>

      {entries.length === 0 && (
        <p className="mt-10 text-[13.5px] text-white/30">
          Nothing matches that yet. Try a broader term, or clear the category filter.
        </p>
      )}

      <WorksCited kind="term" entries={COMPENDIUM} />
    </div>
  );
}