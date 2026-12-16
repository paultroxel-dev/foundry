import { Link, createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { BookOpen, Search, ArrowRight } from "lucide-react";
import {
  ENCYCLOPEDIA,
  ENCYCLOPEDIA_CATEGORIES,
  searchEncyclopedia,
} from "@/content/encyclopedia";
import { cn } from "@/lib/utils";


export const Route = createFileRoute("/encyclopedia/")({
  head: () => ({
    meta: [
      { title: "Encyclopedia — Foundry" },
      {
        name: "description",
        content:
          "Long-form articles on the boot chain, debug ports, power analysis, fault injection, SPI flash and the rest of the hardware security stack.",
      },
    ],
  }),
  component: EncyclopediaIndex,
});

function EncyclopediaIndex() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const entries = useMemo(() => searchEncyclopedia(query, category), [query, category]);

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-14 lg:px-10">
      <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-violet/80">
        <BookOpen className="h-3.5 w-3.5" /> encyclopedia
      </p>
      <h1 className="mt-4 max-w-3xl font-heading text-[clamp(2rem,4vw,3.2rem)] font-medium leading-[1.02] tracking-[-0.03em] text-foreground">
        The long version, for when the summary is not enough.
      </h1>
      <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-muted-foreground">
        {ENCYCLOPEDIA.length} articles. Each one covers a system end to end: the mechanism, where
        the trust actually sits, the attacks that work, and the countermeasures that survive contact
        with a soldering iron. The glossary stays in the compendium for when you only need a
        definition.
      </p>

      <div className="mt-9 flex flex-col gap-4 lg:flex-row lg:items-center">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="search an article, a tool, a concept"
            className="w-full rounded-full border border-white/10 bg-white/[0.03] py-3 pl-11 pr-4 text-[13.5px] text-foreground outline-none focus:border-violet/40"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["All", ...ENCYCLOPEDIA_CATEGORIES].map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-[11.5px] transition-colors",
                category === c
                  ? "border-violet/40 bg-violet/12 text-violet"
                  : "border-white/10 text-white/40 hover:border-white/25 hover:text-white/70"
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {entries.map((e) => (
          <Link
            key={e.id}
            to="/encyclopedia/$entryId"
            params={{ entryId: e.id }}
            className="group flex flex-col rounded-2xl border border-white/[0.07] bg-panel/40 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-violet/25 hover:bg-panel/70"
          >
            <div className="flex items-center justify-between">
              <span className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-violet/70">
                {e.category}
              </span>
              <span className="font-mono text-[9.5px] text-white/25">{e.read} min</span>
            </div>
            <h2 className="mt-5 font-heading text-[16px] leading-snug tracking-tight text-foreground">
              {e.title}
            </h2>
            <p className="mt-2.5 flex-1 text-[12.5px] leading-relaxed text-muted-foreground">
              {e.dek}
            </p>
            <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4">
              <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
                {e.sections.length} sections
              </span>
              <span className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-violet/60 transition-colors group-hover:text-violet">
                read <ArrowRight className="h-3 w-3" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      {entries.length === 0 && (
        <p className="mt-10 text-[13.5px] text-white/30">
          Nothing matches that. Try a broader term, or clear the category filter.
        </p>
      )}
    </div>
  );
}