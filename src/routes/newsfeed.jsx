import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Rss } from "lucide-react";
import { getNewsfeed } from "@/lib/server-fns";

export const Route = createFileRoute("/newsfeed")({
  loader: () => getNewsfeed(),
  head: () => ({
    meta: [
      { title: "The wire: live hardware security — Foundry" },
      {
        name: "description",
        content:
          "The newest posts from the public feeds worth reading: teardowns, disclosed vulnerabilities, and the research published before it reaches a conference talk.",
      },
    ],
  }),
  component: NewsfeedPage,
});

function when(iso) {
  if (!iso) return "undated";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "undated";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function NewsfeedPage() {
  const items = Route.useLoaderData();
  const sources = [...new Set(items.map((i) => i.source))];
  const [source, setSource] = useState("all");
  const shown = source === "all" ? items : items.filter((i) => i.source === source);

  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-14 lg:px-10">
      <div className="max-w-3xl">
        <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-mint/80">
          <Rss className="h-3.5 w-3.5" /> the wire
        </p>
        <h1 className="mt-4 font-heading text-[clamp(2rem,4.4vw,3.2rem)] font-medium leading-[1.03] tracking-[-0.03em] text-foreground">
          What was published this week.
        </h1>
        <p className="mt-4 text-[14.5px] leading-relaxed text-foreground/65">
          Pulled from the public feeds of people who publish their own work: teardowns, disclosed
          vulnerabilities, and research that is worth reading before it becomes a conference talk.
          Refreshed at most every ten minutes. Every item opens on the source's own site.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-white/[0.08] bg-panel/40 p-6">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-amber/70">
            no answer from the feeds
          </p>
          <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-foreground/70">
            None of the sources returned anything just now, which is usually their end rather than
            this page. The curated list of feeds is always available and does not depend on anyone
            else's server.
          </p>
          <Link
            to="/community"
            className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-mint/30 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-mint/80 hover:border-mint/60 hover:text-mint"
          >
            the feed list <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-8 flex flex-wrap items-center gap-2 border-b border-white/[0.07] pb-3">
            <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
              {items.length} items · {sources.length} sources
            </span>
            <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/20">
              newest first
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {["all", ...sources].map((name) => {
              const active = source === name;
              return (
                <button
                  key={name}
                  onClick={() => setSource(name)}
                  aria-pressed={active}
                  className={`rounded-full border px-3 py-1.5 text-[11.5px] transition-colors ${
                    active
                      ? "border-mint/50 bg-mint/12 text-mint"
                      : "border-white/12 text-foreground/65 hover:border-mint/35 hover:text-foreground"
                  }`}
                >
                  {name === "all" ? "everything" : name}
                  <span className="ml-1.5 font-mono text-[9.5px] text-white/30">
                    {name === "all" ? items.length : items.filter((i) => i.source === name).length}
                  </span>
                </button>
              );
            })}
          </div>

          <ul className="mt-2 divide-y divide-white/[0.06]">
            {shown.map((item) => (
              <li key={item.url}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-start gap-4 py-4 transition-colors hover:bg-white/[0.02]"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[14.5px] font-medium leading-snug text-foreground/90 group-hover:text-mint">
                      {item.title}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/30">
                      <span className="text-mint/60">{item.source}</span>
                      <span>·</span>
                      <span>{when(item.date)}</span>
                    </p>
                  </div>
                  <ArrowUpRight className="mt-1 h-3.5 w-3.5 shrink-0 text-white/20 group-hover:text-mint/70" />
                </a>
              </li>
            ))}
          </ul>
        </>
      )}

      <p className="mt-10 border-t border-white/[0.06] pt-4 text-[11.5px] leading-relaxed text-white/30">
        Sources: Hackaday, Schneier on Security, Google Project Zero, Trail of Bits. Their words,
        their sites, no summary in between.
      </p>
    </div>
  );
}