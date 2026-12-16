import { useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, BookMarked, Compass, Sparkles } from "lucide-react";
import {
  EDU_PICKS,
  EDU_STATS,
  EDU_TRACKS,
  eduByTrack,
  searchEdu,
} from "@/content/further-education";
import ResourceCard from "@/components/education/ResourceCard";
import EducationFilters from "@/components/education/EducationFilters";

export const Route = createFileRoute("/further-education")({
  head: () => ({
    meta: [
      { title: "Further education — Foundry" },
      {
        name: "description",
        content:
          "A curated library of external lectures, textbooks, papers and courses on electronics, embedded firmware, hardware security and side-channel analysis.",
      },
    ],
  }),
  component: FurtherEducation,
});

const STATS = [
  { value: EDU_STATS.total, label: "resources" },
  { value: EDU_STATS.free, label: "free to read or watch" },
  { value: EDU_STATS.textbooks, label: "textbooks" },
  { value: EDU_STATS.courses, label: "courses" },
  { value: EDU_STATS.videos, label: "lectures and videos" },
];

function FurtherEducation() {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState(null);
  const filtering = Boolean(query.trim() || kind);

  const results = useMemo(() => searchEdu(query, kind), [query, kind]);

  const tracks = EDU_TRACKS.map((t) => ({
    ...t,
    items: filtering ? results.filter((r) => r.track === t.id) : eduByTrack(t.id),
  })).filter((t) => t.items.length > 0);

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-14 lg:px-10">
      <div className="max-w-3xl">
        <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-mint/80">
          <Compass className="h-3.5 w-3.5" />
          Further education
        </p>
        <h1 className="mt-4 font-heading text-[34px] font-medium leading-[1.1] tracking-tight text-foreground sm:text-[44px]">
          Everything worth reading, watching and taking, made by other people.
        </h1>
        <p className="mt-4 text-[14.5px] leading-relaxed text-foreground/65">
          Foundry teaches the bench. This is the rest of the field: university courses, free
          textbooks, conference lectures and the papers the attacks were published in. Each entry
          says who made it, what it costs, and which chapters to open first. Nothing here is
          re-hosted and nothing is gated.
        </p>
      </div>

      <div className="mt-9 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.06] sm:grid-cols-3 lg:grid-cols-5">
        {STATS.map((s) => (
          <div key={s.label} className="bg-ink px-4 py-5">
            <p className="font-heading text-[26px] font-medium tracking-tight text-foreground">
              {s.value}
            </p>
            <p className="mt-1 font-mono text-[9.5px] uppercase leading-tight tracking-[0.14em] text-white/35">
              {s.label}
            </p>
          </div>
        ))}
      </div>

      <Link
        to="/works-cited"
        className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.07] bg-panel/40 px-5 py-4 transition-colors hover:border-mint/30"
      >
        <span className="flex items-center gap-3">
          <BookMarked className="h-4 w-4 text-mint/70" />
          <span>
            <span className="block font-mono text-[9.5px] uppercase tracking-[0.18em] text-mint/70">
              works cited
            </span>
            <span className="mt-1 block text-[13.5px] text-foreground/85">
              Every source the app cites, aggregated and alphabetised.
            </span>
          </span>
        </span>
        <span className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/35">
          open <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </Link>

      {!filtering && (
        <section className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-amber/80">
                <Sparkles className="h-3 w-3" />
                One per track, to start
              </p>
              <h2 className="mt-2 font-heading text-[20px] font-medium tracking-tight text-foreground">
                The highest return for the hours you have.
              </h2>
            </div>
            <p className="max-w-md text-[12px] leading-relaxed text-foreground/45">
              One per track, chosen because it is free and because it is where the rest of the
              library assumes you started.
            </p>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {EDU_PICKS.map((r) => (
              <ResourceCard key={r.id} resource={r} featured />
            ))}
          </div>
        </section>
      )}

      <div className="mt-12">
        <EducationFilters
          query={query}
          onQuery={setQuery}
          kind={kind}
          onKind={setKind}
          total={EDU_STATS.total}
          shown={results.length}
        />
      </div>

      {tracks.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-white/[0.07] bg-panel/30 px-6 py-14 text-center">
          <p className="font-heading text-[16px] text-foreground">Nothing in the library matches that.</p>
          <p className="mt-2 text-[13px] text-foreground/50">
            {kind
              ? `No ${kind}s match “${query}”. Try a broader term, or search every kind.`
              : "Try a broader term: “side channel”, “firmware”, “scope”, “heap”, “course”."}
          </p>
          <button
            onClick={() => {
              setQuery("");
              setKind(null);
            }}
            className="mt-5 rounded-full border border-mint/30 bg-mint/[0.07] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-mint hover:bg-mint/15"
          >
            Clear search and filters
          </button>
        </div>
      ) : (
        <div className="mt-10 grid gap-14">
          {tracks.map((track, i) => (
            <section key={track.id} id={track.id} className="scroll-mt-24">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/[0.07] pb-4">
                <div>
                  <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-white/25">
                    {String(i + 1).padStart(2, "0")} · {track.items.length} resources
                  </p>
                  <h2 className="mt-2 font-heading text-[24px] font-medium tracking-tight text-foreground">
                    {track.label}
                  </h2>
                  <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-foreground/50">
                    {track.blurb}
                  </p>
                </div>
              </div>
              <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {track.items.map((r) => (
                  <ResourceCard key={r.id} resource={r} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}