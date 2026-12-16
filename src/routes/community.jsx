import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, CalendarDays, Rss, Users, Wrench } from "lucide-react";
import {
  COMMUNITY_HABITS,
  COMMUNITY_SOURCES,
  EVENTS,
  FEEDS,
  MAKER_HUBS,
  MEETUPS,
} from "@/content/community";
import WorksCited from "@/components/citations/WorksCited";

export const Route = createFileRoute("/community")({
  head: () => ({
    meta: [
      {
        title: "Community, feeds and events — Foundry",
        description:
          "Where hardware security actually happens: the feeds worth reading, the meetups worth attending three times, the maker spaces with a rework station, and the conferences where the work is presented first.",
      },
    ],
  }),
  component: CommunityPage,
});

function ListCard({ item, accent }) {
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noreferrer"
      className="group flex flex-col rounded-2xl border border-white/[0.07] bg-panel/40 p-5 transition-colors hover:border-mint/30"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-heading text-[14.5px] font-medium leading-snug tracking-tight text-foreground">
          {item.name}
        </h3>
        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-white/25 group-hover:text-mint" />
      </div>
      <p className="mt-2 flex-1 text-[12.5px] leading-relaxed text-foreground/55">{item.what}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
        {item.cadence && <span className="text-mint/60">{item.cadence}</span>}
        {item.when && <span className="text-amber/70">{item.when}</span>}
        {item.where && <span className="rounded-full border border-white/10 px-2 py-0.5">{item.where}</span>}
        {item.kind && <span className="rounded-full border border-white/10 px-2 py-0.5">{item.kind}</span>}
        {item.cost && <span className="rounded-full border border-white/10 px-2 py-0.5">{item.cost}</span>}
        {accent && <span>{accent}</span>}
        <span className="ml-auto flex items-center gap-1 text-mint/50 group-hover:text-mint">
          visit <ArrowUpRight className="h-2.5 w-2.5" />
        </span>
      </div>
    </a>
  );
}

function CommunityPage() {
  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-14 lg:px-10">
      <div className="max-w-3xl">
        <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-amber/80">
          <Users className="h-3.5 w-3.5" /> community
        </p>
        <h1 className="mt-4 font-heading text-[clamp(2rem,4.4vw,3.2rem)] font-medium leading-[1.03] tracking-[-0.03em] text-foreground">
          The field is a room you can walk into.
        </h1>
        <p className="mt-4 text-[14.5px] leading-relaxed text-foreground/65">
          Hardware security is unusually open: the talks are free within weeks, the tools are
          documented in public, and the local rooms are full of people with a scope on the table. What
          follows is the short list worth your attention, plus the four habits that turn a list into
          a network.
        </p>
      </div>

      <div className="mt-10 grid gap-16">
        <section>
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-white/[0.07] pb-3">
            <h2 className="flex items-center gap-2 font-heading text-[clamp(1.35rem,2.4vw,1.8rem)] font-medium tracking-[-0.02em] text-foreground">
              <Rss className="h-4 w-4 text-mint/70" /> feeds worth reading
            </h2>
            <Link
              to="/newsfeed"
              className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-mint/70 hover:text-mint"
            >
              {FEEDS.length} sources · open the live wire →
            </Link>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {FEEDS.map((f) => (
              <ListCard key={f.name} item={f} />
            ))}
          </div>
        </section>

        <section>
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-white/[0.07] pb-3">
            <h2 className="flex items-center gap-2 font-heading text-[clamp(1.35rem,2.4vw,1.8rem)] font-medium tracking-[-0.02em] text-foreground">
              <Users className="h-4 w-4 text-violet/70" /> meetups
            </h2>
            <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
              attend three times before judging
            </span>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {MEETUPS.map((m) => (
              <ListCard key={m.name} item={m} />
            ))}
          </div>
        </section>

        <section>
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-white/[0.07] pb-3">
            <h2 className="flex items-center gap-2 font-heading text-[clamp(1.35rem,2.4vw,1.8rem)] font-medium tracking-[-0.02em] text-foreground">
              <Wrench className="h-4 w-4 text-azure/70" /> maker hubs
            </h2>
            <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
              borrow the tool before you buy it
            </span>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {MAKER_HUBS.map((m) => (
              <ListCard key={m.name} item={m} />
            ))}
          </div>
        </section>

        <section>
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-white/[0.07] pb-3">
            <h2 className="flex items-center gap-2 font-heading text-[clamp(1.35rem,2.4vw,1.8rem)] font-medium tracking-[-0.02em] text-foreground">
              <CalendarDays className="h-4 w-4 text-amber/70" /> events
            </h2>
            <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
              {EVENTS.length} conferences
            </span>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {EVENTS.map((e) => (
              <ListCard key={e.name} item={e} />
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-white/[0.07] bg-panel/40 p-6">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/35">
            four habits that turn a list into a network
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {COMMUNITY_HABITS.map((h) => (
              <div key={h.title} className="rounded-xl border border-white/[0.06] bg-ink/40 p-4">
                <p className="font-heading text-[13.5px] font-medium text-foreground">{h.title}</p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-foreground/60">{h.body}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <WorksCited kind="page" ids={COMMUNITY_SOURCES} />
    </div>
  );
}