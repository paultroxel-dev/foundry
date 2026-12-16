import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Search, X } from "lucide-react";
import { ALL_LESSONS } from "@/content/courses";
import { LABS } from "@/content/labs";
import { SOPS } from "@/content/sops";
import { ENCYCLOPEDIA } from "@/content/encyclopedia";
import { COMPENDIUM } from "@/content/compendium";
import { DRILLS } from "@/content/drills";
import { CTF } from "@/content/ctf";
import { CHEATSHEET } from "@/content/cheatsheet";
import { FOUNDATION_LESSONS } from "@/content/foundations";
import { ALL_PROBLEMS } from "@/content/practice";
import { PRIVACY_SEARCH } from "@/content/privacy";
import { getSearchIndex } from "@/lib/searchIndex";

const TYPE_TONE = {
  lesson: "text-azure",
  foundation: "text-amber",
  problem: "text-violet",
  lab: "text-mint",
  ctf: "text-ember",
  drill: "text-amber",
  sop: "text-azure",
  article: "text-violet",
  term: "text-white/50",
  command: "text-mint",
  guide: "text-azure",
};

function buildIndex() {
  const items = [];

  ALL_LESSONS.forEach((l) =>
    items.push({
      key: `lesson-${l.id}`,
      label: l.title,
      sub: `${l.courseTitle} · lesson`,
      type: "lesson",
      to: "/lessons/$lessonId",
      params: { lessonId: l.id },
      hay: `${l.title} ${l.summary || ""} ${l.courseTitle}`.toLowerCase(),
    })
  );

  LABS.forEach((l) =>
    items.push({
      key: `lab-${l.id}`,
      label: l.title,
      sub: `lab bench · ${l.difficulty}`,
      type: "lab",
      to: "/labs/$labId",
      params: { labId: l.id },
      hay: `${l.title} ${l.blurb}`.toLowerCase(),
    })
  );

  CTF.forEach((c) =>
    items.push({
      key: `ctf-${c.id}`,
      label: c.title,
      sub: `ctf · ${c.category} · ${c.points} pts`,
      type: "ctf",
      to: "/ctf/$challengeId",
      params: { challengeId: c.id },
      hay: `${c.title} ${c.brief}`.toLowerCase(),
    })
  );

  DRILLS.forEach((d) =>
    items.push({
      key: `drill-${d.id}`,
      label: d.title,
      sub: "timed drill",
      type: "drill",
      to: "/drills/$drillId",
      params: { drillId: d.id },
      hay: `${d.title} ${d.blurb || ""} ${d.desc || ""}`.toLowerCase(),
    })
  );

  SOPS.forEach((s) =>
    items.push({
      key: `sop-${s.id}`,
      label: `${s.tool}: ${s.variant}`,
      sub: "tool procedure",
      type: "sop",
      to: "/sops/$sopId",
      params: { sopId: s.id },
      hay: `${s.tool} ${s.variant} ${s.purpose}`.toLowerCase(),
    })
  );

  ENCYCLOPEDIA.forEach((e) =>
    items.push({
      key: `enc-${e.id}`,
      label: e.title,
      sub: `encyclopedia · ${e.category}`,
      type: "article",
      to: "/encyclopedia/$entryId",
      params: { entryId: e.id },
      hay: `${e.title} ${e.dek} ${e.tags.join(" ")}`.toLowerCase(),
    })
  );

  COMPENDIUM.forEach((e) =>
    items.push({
      key: `term-${e.id}`,
      label: e.term,
      sub: `glossary · ${e.category}`,
      type: "term",
      to: "/compendium",
      params: {},
      hay: `${e.term} ${e.body} ${e.tags.join(" ")}`.toLowerCase(),
    })
  );

  CHEATSHEET.forEach((g) =>
    g.items.forEach((it) =>
      items.push({
        key: `cmd-${g.title}-${it.cmd}`,
        label: it.cmd,
        sub: `cheat sheet · ${g.title}`,
        type: "command",
        to: "/cheatsheet",
        params: {},
        hay: `${it.cmd} ${it.note}`.toLowerCase(),
      })
    )
  );

  FOUNDATION_LESSONS.forEach((l) =>
    items.push({
      key: `foundation-${l.id}`,
      label: l.title,
      sub: `foundations · ${l.subjectTitle}`,
      type: "foundation",
      to: "/foundations/$subjectId/$lessonId",
      params: { subjectId: l.subjectId, lessonId: l.id },
      hay: `${l.title} ${l.summary || ""} ${l.subjectTitle} ${(l.essential || []).join(" ")}`.toLowerCase(),
    })
  );

  ALL_PROBLEMS.forEach((p) =>
    items.push({
      key: `problem-${p.id}`,
      label: p.title,
      sub: `practice · ${p.level}`,
      type: "problem",
      to: "/practice",
      params: {},
      hay: `${p.title} ${p.prompt} ${p.hint || ""}`.toLowerCase(),
    })
  );

  PRIVACY_SEARCH.forEach((p) =>
    items.push({
      key: `privacy-${p.id}`,
      label: p.title,
      sub: p.sub,
      type: "guide",
      to: "/privacy",
      params: {},
      hay: `${p.title} ${p.sub} ${p.body}`.toLowerCase(),
    })
  );

  // Body text is indexed in one place; pull it in so a phrase from inside a
  // lesson or SOP matches here too, not just its title.
  const full = new Map(getSearchIndex().map((i) => [i.key, i.text]));
  items.forEach((i) => {
    const extra = full.get(i.key);
    if (extra) i.hay = `${i.hay} ${extra}`;
    i.hay = i.hay.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  });

  return items;
}

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const index = useMemo(buildIndex, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (!q) {
      return [
        ...LABS.slice(0, 3).map((l) => index.find((i) => i.key === `lab-${l.id}`)),
        ...CTF.slice(0, 2).map((c) => index.find((i) => i.key === `ctf-${c.id}`)),
        ...SOPS.slice(0, 2).map((s) => index.find((i) => i.key === `sop-${s.id}`)),
        ...ENCYCLOPEDIA.slice(0, 2).map((e) => index.find((i) => i.key === `enc-${e.id}`)),
      ].filter(Boolean);
    }
    const starts = [];
    const contains = [];
    for (const item of index) {
      if (item.label.toLowerCase().startsWith(q)) starts.push(item);
      else if (item.hay.includes(q)) contains.push(item);
      if (starts.length + contains.length > 40) break;
    }
    return [...starts, ...contains].slice(0, 9);
  }, [query, index]);

  const go = (item) => {
    setOpen(false);
    setQuery("");
    navigate({ to: item.to, params: item.params });
  };

  const toggle = () => {
    setOpen((v) => !v);
    setQuery("");
  };

  return (
    <>
      <button
        onClick={toggle}
        className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-[12.5px] text-white/45 transition-colors hover:border-mint/40 hover:text-foreground"
        aria-label="Search everything"
      >
        <Search className="h-3.5 w-3.5" />
        <span className="hidden xl:inline">Search everything</span>
        <span className="hidden rounded border border-white/10 px-1.5 py-0.5 font-mono text-[9px] text-white/30 xl:inline">
          ⌘K
        </span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-start justify-center bg-ink/80 px-4 pt-[12vh] backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/[0.12] bg-panel shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 border-b border-white/[0.08] px-4 py-3">
              <Search className="h-4 w-4 text-mint/70" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setOpen(false);
                  if (e.key === "Enter" && results[0]) go(results[0]);
                }}
                placeholder="lessons, foundations, labs, tools, terms"
                aria-label="Search everything"
                className="flex-1 bg-transparent font-body text-[14px] text-foreground outline-none placeholder:text-white/25"
              />
              <button
                onClick={() => setOpen(false)}
                className="rounded p-1 text-white/30 hover:text-white/70"
                aria-label="Close search"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[52vh] overflow-y-auto p-2">
              {results.length === 0 && (
                <p className="px-3 py-6 text-center text-[13px] text-white/30">
                  nothing matches “{query}”
                </p>
              )}
              {results.map((r) => (
                <Link
                  key={r.key}
                  to={r.to}
                  params={r.params}
                  onClick={() => {
                    setOpen(false);
                    setQuery("");
                  }}
                  className="flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 hover:bg-white/[0.06]"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-mono text-[12.5px] text-foreground/90">
                      {r.label}
                    </span>
                    <span className="block truncate text-[11px] text-white/30">{r.sub}</span>
                  </span>
                  <span
                    className={`shrink-0 font-mono text-[9px] uppercase tracking-[0.12em] ${TYPE_TONE[r.type]}`}
                  >
                    {r.type}
                  </span>
                </Link>
              ))}
            </div>

            {query.trim() && (
              <Link
                to="/search"
                search={{ q: query.trim(), type: undefined }}
                onClick={() => {
                  setOpen(false);
                  setQuery("");
                }}
                className="block border-t border-white/[0.08] px-4 py-2.5 text-[12px] text-mint/80 hover:bg-white/[0.04]"
              >
                Search every lesson, SOP and entry for “{query.trim()}”
              </Link>
            )}

            <div className="border-t border-white/[0.08] px-4 py-2 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
              enter opens the first result · esc closes
            </div>
          </div>
        </div>
      )}
    </>
  );
}