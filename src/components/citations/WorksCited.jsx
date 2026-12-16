import { Link } from "@tanstack/react-router";
import { resolveSources, sourceLink } from "@/content/sources";
import { worksCited, worksCitedForAll } from "@/content/citations";

/**
 * The works-cited block that closes every page.
 * Pass `ids` for an explicit list (lessons), `entry` for one record, or
 * `entries` for a one-page collection such as the glossary.
 */
export default function WorksCited({
  kind,
  entry,
  entries,
  ids,
  heading = "Works cited",
  anchorPrefix = "cite",
  className = "mt-14",
}) {
  const resolved =
    ids && ids.length
      ? ids
      : entries && entries.length
        ? worksCitedForAll(kind, entries)
        : worksCited(kind, entry);

  const list = resolveSources(resolved);
  if (!list.length) return null;

  return (
    <section className={`${className} border-t border-white/[0.08] pt-6`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/30">{heading}</p>
        <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/20">
          {list.length} reference{list.length === 1 ? "" : "s"} · MLA
        </span>
      </div>

      <ol className="mt-4 grid gap-3">
        {list.map((s, i) => {
          const link = sourceLink(s);
          return (
          <li
            key={s.id}
            id={`${anchorPrefix}-${i + 1}`}
            className="scroll-mt-28 border-l border-white/[0.08] pl-3 text-[12px] leading-relaxed text-white/45"
          >
            <span className="font-mono text-[10px] text-mint/70">[{i + 1}]</span>{" "}
            {(s.author || "").replace(/\.$/, "")}.{" "}
            <span className="italic text-foreground/80">{s.title}</span>
            {s.edition ? `, ${s.edition.replace(/\.$/, "")}` : ""}. {s.publisher}, {s.year}.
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
            {s.note && <span className="mt-1 block text-[11.5px] text-white/30">{s.note}</span>}
          </li>
          );
        })}
      </ol>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3 text-[11px] leading-relaxed text-white/25">
        <span>Formatted in MLA style, with edition and publisher as printed.</span>
        <Link
          to="/works-cited"
          className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-mint/60 hover:text-mint"
        >
          every citation in Foundry →
        </Link>
      </div>
    </section>
  );
}