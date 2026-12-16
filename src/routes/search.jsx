import { useEffect, useMemo, useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { SEARCH_TYPES, searchContent, snippet } from "@/lib/searchIndex";

export const Route = createFileRoute("/search")({
  validateSearch: (search) => ({
    q: search.q || undefined,
    type: search.type || undefined,
  }),
  head: () => ({
    meta: [
      { title: "Search — Foundry" },
      {
        name: "description",
        content:
          "Search inside every lesson, lab, challenge, SOP, encyclopedia entry, glossary term and cheat sheet line.",
      },
    ],
  }),
  component: SearchPage,
});

const TYPE_TONE = {
  lesson: "text-azure",
  lab: "text-mint",
  ctf: "text-ember",
  drill: "text-amber",
  sop: "text-azure",
  article: "text-violet",
  term: "text-white/50",
  command: "text-mint",
};

function SearchPage() {
  const { q, type } = Route.useSearch();
  const navigate = useNavigate();
  const [draft, setDraft] = useState(q || "");

  useEffect(() => {
    setDraft(q || "");
  }, [q]);

  const results = useMemo(() => (q ? searchContent(q, type) : []), [q, type]);
  const shown = results.slice(0, 60);

  const go = (nextQ, nextType) =>
    navigate({ to: "/search", search: { q: nextQ || undefined, type: nextType || undefined } });

  return (
    <div className="mx-auto max-w-[1000px] px-5 pb-24 pt-14 lg:px-10">
      <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-mint/70">
        <Search className="h-3.5 w-3.5" /> search
      </p>
      <h1 className="mt-4 max-w-2xl font-heading text-[clamp(1.9rem,3.6vw,2.8rem)] font-medium leading-[1.04] tracking-[-0.03em] text-foreground">
        Search inside the material, not just the titles.
      </h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          go(draft, type);
        }}
        className="mt-7 flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2.5 focus-within:border-mint/40"
      >
        <Search className="h-4 w-4 shrink-0 text-white/30" />
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="mtbf, chip-off, hamming weight, binwalk…"
          className="min-w-0 flex-1 bg-transparent text-[14px] text-foreground outline-none placeholder:text-white/25"
        />
        <button
          type="submit"
          className="rounded-full bg-mint px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink"
        >
          search
        </button>
      </form>

      <div className="mt-4 flex flex-wrap gap-1.5">
        <button
          onClick={() => go(q, undefined)}
          className={`rounded-full border px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-colors ${
            !type
              ? "border-mint/40 bg-mint/10 text-mint"
              : "border-white/10 text-white/40 hover:text-white/70"
          }`}
        >
          all
        </button>
        {SEARCH_TYPES.map((t) => (
          <button
            key={t.id}
            onClick={() => go(q, t.id)}
            className={`rounded-full border px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-colors ${
              type === t.id
                ? "border-mint/40 bg-mint/10 text-mint"
                : "border-white/10 text-white/40 hover:text-white/70"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {!q && (
        <p className="mt-8 text-[13px] leading-relaxed text-white/40">
          {results.length === 0
            ? "Type a term. Every lesson body, lab step, SOP step, encyclopedia article and cheat sheet line is indexed."
            : null}
        </p>
      )}

      {q && (
        <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.14em] text-white/30">
          {results.length} result{results.length === 1 ? "" : "s"} for “{q}”
          {shown.length < results.length ? ` · showing ${shown.length}` : ""}
        </p>
      )}

      <div className="mt-3 grid gap-2">
        {shown.map((r) => (
          <Link
            key={r.key}
            to={r.to}
            params={r.params}
            className="group rounded-xl border border-white/[0.07] bg-panel/40 px-4 py-3 transition-colors hover:border-mint/25 hover:bg-panel/70"
          >
            <div className="flex items-baseline justify-between gap-3">
              <span className="min-w-0 truncate font-heading text-[14px] tracking-tight text-foreground">
                {r.label}
              </span>
              <span
                className={`shrink-0 font-mono text-[9px] uppercase tracking-[0.12em] ${TYPE_TONE[r.type] || "text-white/40"}`}
              >
                {r.type}
              </span>
            </div>
            <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
              {r.sub}
            </p>
            <p className="mt-1.5 line-clamp-2 text-[12px] leading-relaxed text-white/40">
              {snippet(r, q)}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}