import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import Markdown from "@/components/Markdown";
import Reader from "@/components/Reader";
import BeginnerRamp from "@/components/primer/BeginnerRamp";
import { ENCYCLOPEDIA_PRIMERS } from "@/content/primers";
import WorksCited from "@/components/citations/WorksCited";
import StepFigure from "@/components/labs/StepFigure";
import VideoEmbed from "@/components/media/VideoEmbed";
import { getWidget } from "@/components/lesson/widgets";
import { entryVideo } from "@/content/media";
import { figureForText } from "@/content/lab-figs";
import { widgetsAfter } from "@/content/encyclopedia-widgets";
import { ENCYCLOPEDIA, entryText, getEntry } from "@/content/encyclopedia";

export const Route = createFileRoute("/encyclopedia/$entryId")({
  head: ({ params }) => {
    const e = getEntry(params.entryId);
    return {
      meta: [
        { title: `${e ? e.title : "Article"} — Foundry` },
        { name: "description", content: e ? e.dek : "A Foundry encyclopedia article." },
      ],
    };
  },
  component: EntryPage,
});

function EntryPage() {
  const { entryId } = Route.useParams();
  const entry = getEntry(entryId);

  if (!entry) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-24 text-center">
        <p className="font-heading text-xl text-foreground">That article does not exist.</p>
        <Link to="/encyclopedia" className="mt-4 inline-block text-[13px] text-violet">
          Back to the encyclopedia
        </Link>
      </div>
    );
  }

  const idx = ENCYCLOPEDIA.findIndex((e) => e.id === entry.id);
  const next = ENCYCLOPEDIA[(idx + 1) % ENCYCLOPEDIA.length];
  const seeAlso = entry.seeAlso.map(getEntry).filter(Boolean);

  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-10 lg:px-10">
      <Link
        to="/encyclopedia"
        className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/35 hover:text-white/70"
      >
        <ArrowLeft className="h-3 w-3" /> encyclopedia
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_260px]">
        <article>
          <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-violet/70">
            <BookOpen className="h-3 w-3" /> {entry.category} · {entry.read} min read
          </p>
          <h1 className="mt-3 font-heading text-[clamp(1.8rem,3.6vw,2.8rem)] font-medium leading-[1.04] tracking-[-0.03em] text-foreground">
            {entry.title}
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-foreground/60">{entry.dek}</p>

          <BeginnerRamp
            text={entryText(entry)}
            topics={ENCYCLOPEDIA_PRIMERS[entry.category]}
            className="mt-6"
          />

          <div className="mt-6">
            <Reader text={entryText(entry)} label={`Listen to ${entry.title}`} />
          </div>

          <VideoEmbed
            url={entryVideo(entry).url}
            caption={`External lecture · ${entryVideo(entry).channel} — ${entryVideo(entry).title}`}
            className="mt-6 max-w-md"
          />

          <div className="mt-8">
            {entry.sections.map((s, i) => {
              const kind = s.fig || figureForText(`${s.h} ${s.body}`);
              const extras = widgetsAfter(entry.id, i);
              return (
                <section key={s.h} className="mt-2">
                  <Markdown>{`## ${s.h}\n\n${s.body}`}</Markdown>
                  <StepFigure
                    kind={kind}
                    legend={`figure · ${s.h.toLowerCase()}`}
                    className="mt-5 max-w-md"
                  />
                  {extras.map((x, j) => {
                    const Widget = getWidget(x.w);
                    return Widget ? <Widget key={`${x.w}-${j}`} {...x.props} /> : null;
                  })}
                </section>
              );
            })}
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-8">
            <div className="flex flex-wrap gap-1.5">
              {entry.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-white/[0.04] px-2.5 py-1 font-mono text-[9.5px] text-white/35"
                >
                  {t}
                </span>
              ))}
            </div>
            <Link
              to="/encyclopedia/$entryId"
              params={{ entryId: next.id }}
              className="group inline-flex items-center gap-2 rounded-full border border-white/12 px-5 py-2.5 text-[12.5px] text-foreground/85 transition-colors hover:border-violet/40 hover:text-violet"
            >
              Next: {next.title}
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </article>

        <aside className="grid content-start gap-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-white/[0.07] bg-panel/40 p-5">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
              in this article
            </p>
            <ol className="mt-3 grid gap-2">
              {entry.sections.map((s, i) => (
                <li key={s.h} className="flex gap-2 text-[12px] leading-snug text-foreground/65">
                  <span className="font-mono text-[10px] text-violet/60">{i + 1}</span>
                  {s.h}
                </li>
              ))}
            </ol>
          </div>

          {seeAlso.length > 0 && (
            <div className="rounded-2xl border border-white/[0.07] bg-panel/40 p-5">
              <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
                read next
              </p>
              <div className="mt-3 grid gap-2.5">
                {seeAlso.map((e) => (
                  <Link
                    key={e.id}
                    to="/encyclopedia/$entryId"
                    params={{ entryId: e.id }}
                    className="group block"
                  >
                    <p className="text-[12.5px] leading-snug text-foreground/80 group-hover:text-violet">
                      {e.title}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-white/30">{e.category}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>

      <WorksCited kind="encyclopedia" entry={entry} />
    </div>
  );
}