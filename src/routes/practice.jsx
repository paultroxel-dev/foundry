import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Search } from "lucide-react";
import ProblemCard from "@/components/practice/ProblemCard";
import WorksCited from "@/components/citations/WorksCited";
import {
  PRACTICE_STATS,
  problemGroups,
  searchProblems,
} from "@/content/practice";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/practice")({
  validateSearch: (search) => ({
    q: typeof search.q === "string" ? search.q : undefined,
    track: typeof search.track === "string" ? search.track : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Practice — Foundry" },
      {
        name: "description",
        content:
          "Worked examples and practice problems across every subject and course, each with a full solution and a textbook or free problem set to read next.",
      },
    ],
  }),
  component: PracticePage,
});

const ACCENT_TEXT = {
  violet: "text-violet",
  azure: "text-azure",
  amber: "text-amber",
  mint: "text-mint",
  ember: "text-ember",
};

function PracticePage() {
  const { q, track } = Route.useSearch();
  const [query, setQuery] = useState(q || "");

  const allGroups = problemGroups();
  const active = allGroups.find((g) => g.id === track);
  const groups = track ? allGroups.filter((g) => g.id === track) : allGroups;
  const matches = query.trim() ? new Set(searchProblems(query).map((p) => p.id)) : null;
  const shown = groups
    .map((g) => ({
      ...g,
      problems: matches ? g.problems.filter((p) => matches.has(p.id)) : g.problems,
    }))
    .filter((g) => g.problems.length);

  const total = shown.reduce((n, g) => n + g.problems.length, 0);

  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-12 lg:px-10">
      <div className="max-w-3xl">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mint/70">
          practice · {PRACTICE_STATS.total} problems
        </p>
        <h1 className="mt-3 font-heading text-[clamp(1.9rem,4vw,2.9rem)] font-medium leading-[1.06] tracking-[-0.03em] text-foreground">
          The part where it becomes yours.
        </h1>
        <p className="mt-4 text-[14.5px] leading-relaxed text-foreground/65">
          Every problem here is a real one: numbers from a datasheet, a crash dump, a capture. Each
          has a hint, a full worked solution with the arithmetic shown, and a textbook chapter or
          free problem set to read afterwards. {PRACTICE_STATS.worked} are worked examples that
          teach the method; {PRACTICE_STATS.practice} are for you to attempt first.
        </p>
        {active && (
          <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-mint/70">
            track · {active.title} · {active.problems.length} problems
          </p>
        )}
      </div>

      <nav className="mt-6 flex flex-wrap items-center gap-1.5 border-y border-white/[0.06] py-3">
        <span className="mr-1 font-mono text-[9px] uppercase tracking-[0.18em] text-white/25">
          practice tracks
        </span>
        <Link
          to="/practice"
          className={cn(
            "rounded-full border px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-colors",
            track
              ? "border-white/10 text-white/40 hover:border-mint/30 hover:text-mint"
              : "border-mint/40 bg-mint/10 text-mint"
          )}
        >
          all
        </Link>
        {allGroups.map((g) => (
          <Link
            key={g.key}
            to="/practice"
            search={{ track: g.id }}
            className={cn(
              "rounded-full border px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-colors",
              track === g.id
                ? "border-mint/40 bg-mint/10 text-mint"
                : "border-white/10 text-white/40 hover:border-mint/30 hover:text-mint"
            )}
          >
            {g.title}
          </Link>
        ))}
      </nav>

      <div className="mt-7 flex flex-wrap items-center gap-2">
        <label className="flex flex-1 items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2.5 focus-within:border-mint/40 sm:max-w-md">
          <Search className="h-4 w-4 text-white/30" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search problems: impedance, overflow, metastability"
            aria-label="Search practice problems"
            className="w-full bg-transparent text-[13px] text-foreground outline-none placeholder:text-white/25"
          />
        </label>
        <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
          {query.trim() ? `${total} matching` : `${PRACTICE_STATS.sets} sets`}
        </span>
      </div>

      <nav className="mt-4 flex flex-wrap gap-1.5">
        {groups.map((g) => (
          <a
            key={g.key}
            href={`#set-${g.id}`}
            className="rounded-full border border-white/10 px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/40 transition-colors hover:border-mint/30 hover:text-mint"
          >
            {g.title} · {g.problems.length}
          </a>
        ))}
      </nav>

      {shown.length === 0 && (
        <p className="mt-12 rounded-2xl border border-white/[0.07] bg-panel/40 px-5 py-10 text-center text-[13px] text-white/40">
          Nothing matches “{query}”. Try “impedance”, “overflow” or “leakage”.
        </p>
      )}

      <div className="mt-12 grid min-w-0 gap-14">
        {shown.map((g) => (
          <section key={g.key} id={`set-${g.id}`} className="min-w-0 scroll-mt-24">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/[0.07] pb-3">
              <div>
                <p
                  className={cn(
                    "font-mono text-[9.5px] uppercase tracking-[0.18em]",
                    ACCENT_TEXT[g.accent] || "text-mint"
                  )}
                >
                  {g.kind === "foundations" ? "foundations" : "curriculum"} ·{" "}
                  {g.problems.length} problems
                </p>
                <h2 className="mt-1.5 font-heading text-[21px] font-medium tracking-tight text-foreground">
                  {g.title}
                </h2>
              </div>
              <Link
                to={g.to}
                params={g.params}
                className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/35 hover:text-mint"
              >
                the lessons <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="mt-4 grid min-w-0 gap-3">
              {g.problems.map((p, i) => (
                <ProblemCard key={p.id} problem={p} index={i} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <WorksCited
        ids={[
          "stewart-calculus",
          "nilsson-circuits",
          "art-of-electronics",
          "clrs",
          "casella-berger",
        ]}
      />
    </div>
  );
}