import { useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, ChevronDown, MessagesSquare, Mic } from "lucide-react";
import Markdown from "@/components/Markdown";
import QuestionCard from "@/components/interview/QuestionCard";
import FilterPills from "@/components/interview/FilterPills";
import WorksCited from "@/components/citations/WorksCited";
import {
  ALL_QUESTIONS,
  INTERVIEW_AREAS,
  INTERVIEW_LEVELS,
  INTERVIEW_STATS,
  PROTOCOL,
  areaLabel,
} from "@/content/interview";

export const Route = createFileRoute("/interview")({
  head: () => ({
    meta: [
      { title: "Interview prep — Foundry" },
      {
        name: "description",
        content:
          "How engineering interviews are scored, what an answer has to contain, and question after question from generic to the hardest material in the discipline — with the derivation, the follow-ups and the trap.",
      },
    ],
  }),
  component: InterviewPage,
});

const CITES = [
  "knr-c",
  "harris-ddc",
  "intel-sdm",
  "armv7-m",
  "practical-re",
  "cwe-top25",
  "sp800-115",
];

const LEVEL_OPTIONS = [
  { id: "all", label: "every level", hint: "Every question, whatever your experience." },
  ...INTERVIEW_LEVELS.map((l) => ({ id: l.id, label: l.label, hint: l.hint })),
];

const AREA_OPTIONS = [
  { id: "all", label: "everything" },
  ...INTERVIEW_AREAS.map((a) => ({ id: a.id, label: a.label })),
];

function InterviewPage() {
  const [level, setLevel] = useState("all");
  const [area, setArea] = useState("all");
  const [open, setOpen] = useState(() => new Set());
  const [openProtocol, setOpenProtocol] = useState("scored");

  const matches = (q, { skipLevel, skipArea } = {}) => {
    if (!skipLevel && level !== "all" && !q.levels.includes(level)) return false;
    if (!skipArea && area !== "all" && q.area !== area) return false;
    return true;
  };

  const levelCounts = useMemo(() => {
    const out = { all: 0 };
    for (const l of INTERVIEW_LEVELS) out[l.id] = 0;
    for (const q of ALL_QUESTIONS) {
      if (!matches(q, { skipLevel: true })) continue;
      out.all += 1;
      for (const l of q.levels) out[l] += 1;
    }
    return out;
  }, [level, area]);

  const areaCounts = useMemo(() => {
    const out = { all: 0 };
    for (const a of INTERVIEW_AREAS) out[a.id] = 0;
    for (const q of ALL_QUESTIONS) {
      if (!matches(q, { skipArea: true })) continue;
      out.all += 1;
      out[q.area] = (out[q.area] || 0) + 1;
    }
    return out;
  }, [level, area]);

  const shown = useMemo(() => ALL_QUESTIONS.filter((q) => matches(q)), [level, area]);

  const grouped = useMemo(() => {
    const order = INTERVIEW_AREAS.map((a) => a.id);
    const map = new Map();
    for (const q of shown) {
      if (!map.has(q.area)) map.set(q.area, []);
      map.get(q.area).push(q);
    }
    return [...map.entries()].sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]));
  }, [shown]);

  const toggle = (id) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const allOpen = shown.length > 0 && shown.every((q) => open.has(q.id));

  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-14 lg:px-10">
      <div className="max-w-3xl">
        <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-mint/80">
          <MessagesSquare className="h-3.5 w-3.5" /> career & craft · the interview
        </p>
        <h1 className="mt-4 font-heading text-[clamp(2rem,4.4vw,3.2rem)] font-medium leading-[1.03] tracking-[-0.03em] text-foreground">
          The hour is scored on four things, and none of them are trivia.
        </h1>
        <p className="mt-4 text-[14.5px] leading-relaxed text-foreground/65">
          Fundamentals you can derive, reasoning when you do not know, whether a colleague could act
          on what you said, and what you did when nobody was checking. This section is the whole
          loop: how the hour is scored, the shape of an answer, what changes between an internship
          and a principal role, then question after question — generic, technical, and the material
          that decides a senior offer.
        </p>
      </div>

      <div className="mt-9 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.06] sm:grid-cols-4">
        {[
          { value: INTERVIEW_STATS.questions, label: "questions with answers" },
          { value: INTERVIEW_STATS.hardest, label: "of them, the hardest material" },
          { value: INTERVIEW_STATS.areas, label: "subject areas" },
          { value: INTERVIEW_STATS.levels, label: "experience levels" },
        ].map((s) => (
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
        to="/mock-interview"
        className="group mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-mint/25 bg-mint/[0.05] px-5 py-4 transition-colors hover:border-mint/50"
      >
        <span className="flex items-start gap-3">
          <Mic className="mt-0.5 h-4 w-4 shrink-0 text-mint" />
          <span>
            <span className="block font-heading text-[14px] font-medium text-foreground">
              Rehearse it: mock interview, scored as you answer
            </span>
            <span className="mt-0.5 block text-[12.5px] leading-relaxed text-foreground/60">
              Five questions at your level. Write the answer, get the mark, the gap and the
              follow-up a real interviewer would ask next.
            </span>
          </span>
        </span>
        <span className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-mint/80">
          start a round
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5" />
        </span>
      </Link>

      <Link
        to="/interview/roles"
        className="group mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet/25 bg-violet/[0.05] px-5 py-4 transition-colors hover:border-violet/50"
      >
        <span>
          <span className="block font-heading text-[14px] font-medium text-foreground">
            Role banks: the loop you will actually sit
          </span>
          <span className="mt-0.5 block text-[12.5px] leading-relaxed text-foreground/60">
            Firmware, hardware security, validation, analog and power, product security. Each round
            with its purpose, what they push on, and the questions to have ready.
          </span>
        </span>
        <span className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-violet/80">
          pick a role
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5" />
        </span>
      </Link>

      <section className="mt-12">
        <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-amber/70">
          01 · before the questions
        </p>
        <div className="mt-4 grid gap-2">
          {PROTOCOL.map((p) => {
            const isOpen = openProtocol === p.id;
            return (
              <article
                key={p.id}
                className="overflow-hidden rounded-2xl border border-white/[0.07] bg-panel/40"
              >
                <button
                  type="button"
                  onClick={() => setOpenProtocol(isOpen ? "" : p.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left hover:bg-white/[0.02]"
                >
                  <span className="font-heading text-[15px] font-medium text-foreground">
                    {p.title}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-white/30 transition-transform ${
                      isOpen ? "rotate-180 text-mint/70" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-white/[0.06] px-5 pb-5 pt-3 text-[13.5px] leading-relaxed [&_li]:mt-1 [&_ol]:mt-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mt-2 [&_strong]:text-foreground [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:pl-5">
                    <Markdown compact>{p.body}</Markdown>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <section className="mt-14">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-white/[0.07] pb-3">
          <div>
            <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-mint/70">
              02 · the question bank
            </p>
            <h2 className="mt-2 font-heading text-[clamp(1.4rem,2.6vw,1.9rem)] font-medium tracking-[-0.02em] text-foreground">
              {shown.length} question{shown.length === 1 ? "" : "s"} on this filter
            </h2>
          </div>
          <button
            type="button"
            onClick={() =>
              setOpen(allOpen ? new Set() : new Set(shown.map((q) => q.id)))
            }
            className="rounded-full border border-white/[0.1] px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/45 transition-colors hover:border-mint/35 hover:text-mint"
          >
            {allOpen ? "collapse all" : "show every answer"}
          </button>
        </div>

        <div className="sticky top-16 z-30 -mx-5 mt-4 space-y-2 border-b border-white/[0.06] bg-ink/90 px-5 py-3 backdrop-blur-xl lg:-mx-10 lg:px-10">
          <FilterPills
            label="level"
            options={LEVEL_OPTIONS}
            value={level}
            onChange={setLevel}
            counts={levelCounts}
          />
          <FilterPills
            label="area"
            options={AREA_OPTIONS}
            value={area}
            onChange={setArea}
            counts={areaCounts}
          />
        </div>

        <div className="mt-8 grid gap-10">
          {grouped.map(([areaId, list]) => (
            <div key={areaId}>
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-heading text-[16px] font-medium text-foreground/90">
                  {areaLabel(areaId)}
                </h3>
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/25">
                  {list.length} question{list.length === 1 ? "" : "s"}
                </span>
              </div>
              <div className="mt-3 grid gap-2">
                {list.map((q) => (
                  <QuestionCard
                    key={q.id}
                    q={q}
                    open={open.has(q.id)}
                    onToggle={() => toggle(q.id)}
                  />
                ))}
              </div>
            </div>
          ))}

          {shown.length === 0 && (
            <p className="rounded-2xl border border-white/[0.07] bg-panel/40 px-5 py-10 text-center text-[13px] text-foreground/55">
              Nothing matches that pair. Widen the level or the area.
            </p>
          )}
        </div>
      </section>

      <WorksCited ids={CITES} className="mt-16" />
    </div>
  );
}