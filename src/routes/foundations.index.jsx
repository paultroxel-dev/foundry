import { useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Layers, Search } from "lucide-react";
import {
  FOUNDATION_LESSONS,
  FOUNDATION_STATS,
  SUBJECTS,
  searchFoundations,
} from "@/content/foundations";
import SubjectCard from "@/components/foundations/SubjectCard";
import LessonRow from "@/components/foundations/LessonRow";
import { PRACTICE_STATS } from "@/content/practice";
import { useProgress } from "@/lib/progress";

export const Route = createFileRoute("/foundations/")({
  head: () => ({
    meta: [
      { title: "Foundations — the companion curriculum" },
      {
        name: "description",
        content:
          "The underlying subjects in depth: mathematics, programming, electrical engineering, signals, silicon and digital timing, each cut down to what hardware security actually needs.",
      },
    ],
  }),
  component: Foundations,
});

const STATS = [
  { value: FOUNDATION_STATS.subjects, label: "subjects" },
  { value: FOUNDATION_STATS.lessons, label: "lessons" },
  { value: `${FOUNDATION_STATS.hours}`, label: "hours of reading" },
  { value: FOUNDATION_LESSONS.filter((l) => l.essential?.length).length, label: "with an essential cut" },
];

function Foundations() {
  const [query, setQuery] = useState("");
  const { progress } = useProgress();
  const doneIds = useMemo(() => {
    const out = {};
    for (const [id, value] of Object.entries(progress.foundations || {})) {
      if (value?.done) out[id] = true;
    }
    return out;
  }, [progress.foundations]);

  const results = useMemo(() => searchFoundations(query), [query]);
  const searching = Boolean(query.trim());

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-14 lg:px-10">
      <div className="max-w-3xl">
        <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-mint/80">
          <Layers className="h-3.5 w-3.5" />
          Foundations
        </p>
        <h1 className="mt-4 font-heading text-[34px] font-medium leading-[1.08] tracking-tight text-foreground sm:text-[44px]">
          The subjects underneath, taught properly and then cut to size.
        </h1>
        <p className="mt-4 text-[14.5px] leading-relaxed text-foreground/65">
          Foundry's curriculum assumes you can read a schematic and a stack frame. This companion
          teaches the material that assumption rests on: mathematics, programming, electrical
          engineering, signals, silicon and digital timing. Each lesson teaches the subject as an
          engineer would, then draws a hard line around the part a hardware security person actually
          needs — and says plainly what is safe to skip.
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Link
          to="/practice"
          className="inline-flex items-center gap-2 rounded-full border border-mint/30 bg-mint/[0.06] px-4 py-2 text-[12.5px] text-mint transition-colors hover:bg-mint/[0.12]"
        >
          {PRACTICE_STATS.total} practice problems, every one with a full solution
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
          each with a textbook chapter to read next
        </span>
      </div>

      <div className="mt-9 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.06] lg:grid-cols-4">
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

      <div className="mt-6 rounded-2xl border border-mint/20 bg-mint/[0.04] p-5">
        <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-mint/80">
          How to read a lesson
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {[
            {
              t: "The essential cut",
              d: "A boxed list at the top: the four or five facts that carry the whole topic for security work. If you only have ten minutes, read that and move on.",
            },
            {
              t: "The full explanation",
              d: "The lesson body teaches the subject honestly — the mechanism, a worked example and where it bites — because half-knowledge is what makes a bench result untrustworthy.",
            },
            {
              t: "Safe to skip",
              d: "Named at the end of the essential box. Derivations, design procedures and theory you can hand to a tool or an engineer and never miss.",
            },
          ].map((c) => (
            <div key={c.t}>
              <p className="text-[13px] font-medium text-foreground">{c.t}</p>
              <p className="mt-1 text-[12px] leading-relaxed text-foreground/55">{c.d}</p>
            </div>
          ))}
        </div>
      </div>

      {!searching && (
        <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {SUBJECTS.map((s) => (
            <SubjectCard key={s.id} subject={s} doneIds={doneIds} />
          ))}
        </div>
      )}

      <section className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/[0.07] pb-4">
          <div>
            <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-white/25">
              every lesson · {results.length} shown
            </p>
            <h2 className="mt-2 font-heading text-[24px] font-medium tracking-tight text-foreground">
              {searching ? `Matching “${query}”` : "The whole companion, in order"}
            </h2>
          </div>
          <div className="relative w-full sm:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/25" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search the foundations: impedance, malloc, entropy…"
              className="w-full rounded-full border border-white/10 bg-ink/70 py-2 pl-9 pr-4 text-[13px] text-foreground outline-none placeholder:text-white/25 focus:border-mint/40"
            />
          </div>
        </div>

        {results.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-white/[0.07] bg-panel/30 px-6 py-12 text-center">
            <p className="font-heading text-[15px] text-foreground">No lesson covers that yet.</p>
            <p className="mt-2 text-[13px] text-foreground/50">
              Try a broader term, or look it up in the{" "}
              <Link to="/further-education" className="text-mint hover:underline">
                external library
              </Link>
              .
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-2 lg:grid-cols-2">
            {results.map((l) => (
              <LessonRow key={l.id} lesson={l} done={doneIds[l.id]} showSubject />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}