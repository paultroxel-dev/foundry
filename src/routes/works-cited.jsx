import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, BookMarked } from "lucide-react";
import { citedEverywhere } from "@/content/citations";
import { SOURCE_KIND_LABELS, sourceLink } from "@/content/sources";

export const Route = createFileRoute("/works-cited")({
  head: () => ({
    meta: [
      { title: "Works cited — Foundry" },
      {
        name: "description",
        content:
          "Every reference cited anywhere in Foundry, aggregated into one alphabetical works-cited list with the pages that cite it.",
      },
    ],
  }),
  component: WorksCitedPage,
});

const GROUPS = [
  { label: SOURCE_KIND_LABELS.book, kinds: ["book"] },
  { label: SOURCE_KIND_LABELS.standard, kinds: ["standard", "spec"] },
  { label: SOURCE_KIND_LABELS.paper, kinds: ["paper"] },
  { label: SOURCE_KIND_LABELS.report, kinds: ["report"] },
  { label: SOURCE_KIND_LABELS.web, kinds: ["web", "reference"] },
];

function WorksCitedPage() {
  const records = citedEverywhere();

  const claimed = new Set();
  const grouped = GROUPS.map((group) => {
    const items = records.filter((r) => group.kinds.includes(r.source.kind || "web"));
    items.forEach((i) => claimed.add(i.id));
    return { label: group.label, items };
  });

  const rest = records.filter((r) => !claimed.has(r.id));
  if (rest.length) grouped.push({ label: "Other sources", items: rest });

  const groups = grouped.filter((g) => g.items.length);

  const pages = new Set();
  records.forEach((r) => r.pages.forEach((p) => pages.add(p)));

  return (
    <div className="mx-auto max-w-[980px] px-5 pb-24 pt-14 lg:px-10">
      <Link
        to="/further-education"
        className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/35 hover:text-mint"
      >
        <ArrowLeft className="h-3 w-3" /> further education
      </Link>

      <p className="mt-6 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-mint/80">
        <BookMarked className="h-3.5 w-3.5" />
        works cited
      </p>
      <h1 className="mt-4 font-heading text-[clamp(1.9rem,4vw,2.9rem)] font-medium leading-[1.06] tracking-[-0.02em] text-foreground">
        Every source this app cites, in one list.
      </h1>
      <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-foreground/60">
        Each lesson, lab, challenge, procedure, article, glossary entry and quiz closes with its own
        works-cited section. This page aggregates all of them: alphabetised by author, grouped by the
        kind of source, with the number of pages that lean on each one.
      </p>

      <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.06] sm:grid-cols-4">
        {[
          { value: records.length, label: "works cited" },
          { value: records.filter((r) => r.source.kind === "book").length, label: "books" },
          { value: records.filter((r) => ["standard", "spec"].includes(r.source.kind)).length, label: "standards & specs" },
          { value: pages.size, label: "pages citing sources" },
        ].map((s) => (
          <div key={s.label} className="bg-ink px-4 py-5">
            <p className="font-heading text-[24px] font-medium tracking-tight text-foreground">
              {s.value}
            </p>
            <p className="mt-1 font-mono text-[9.5px] uppercase leading-tight tracking-[0.14em] text-white/35">
              {s.label}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-12 grid gap-12">
        {groups.map((g) => (
          <section key={g.label}>
            <div className="flex items-baseline justify-between gap-3 border-b border-white/[0.07] pb-3">
              <h2 className="font-heading text-[19px] font-medium tracking-tight text-foreground">
                {g.label}
              </h2>
              <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/25">
                {g.items.length}
              </span>
            </div>
            <ol className="mt-4 grid gap-3">
              {g.items.map((r) => {
                const link = sourceLink(r.source);
                return (
                <li
                  key={r.id}
                  className="grid gap-1 border-l border-white/[0.08] pl-3 text-[12.5px] leading-relaxed text-white/45 sm:grid-cols-[1fr_auto] sm:gap-4"
                >
                  <span>
                    {(r.source.author || "").replace(/\.$/, "")}.{" "}
                    <span className="italic text-foreground/85">{r.source.title}</span>
                    {r.source.edition ? `, ${r.source.edition.replace(/\.$/, "")}` : ""}.{" "}
                    {r.source.publisher},{" "}
                    {r.source.year}.
                    {link && (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        title={link.direct ? "Open the publisher's page" : "Search for this work"}
                        className="ml-1.5 text-mint/80 underline decoration-mint/25 underline-offset-2 hover:text-mint"
                      >
                        {link.label}
                      </a>
                    )}
                  </span>
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25 sm:text-right">
                    {r.places} page{r.places === 1 ? "" : "s"}
                  </span>
                </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>

      <p className="mt-14 border-t border-white/[0.07] pt-5 text-[12px] leading-relaxed text-white/30">
        Entries are formatted in MLA style. Each one opens the publisher's own page where that exists,
        and otherwise a search for the exact title, edition and imprint.
      </p>
    </div>
  );
}