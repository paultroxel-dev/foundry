import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowUpRight,
  CheckCircle2,
  Compass,
  FileSearch,
  Github,
  GraduationCap,
  MessagesSquare,
  PenLine,
  Users,
} from "lucide-react";
import {
  CAREER_COURSES,
  CAREER_SOURCES,
  CAREER_STATS,
  CAREER_TRACKS,
  CAREER_VIDEO,
} from "@/content/career";
import WorksCited from "@/components/citations/WorksCited";

export const Route = createFileRoute("/career")({
  head: () => ({
    meta: [
      { title: "Career, portfolio and networking — Foundry" },
      {
        name: "description",
        content:
          "How to turn lab work into a GitHub record, a portfolio that survives scrutiny, a professional network built on purpose, a disclosure habit and a consulting scope you can defend.",
      },
    ],
  }),
  component: CareerPage,
});

const ACCENT = {
  mint: "text-mint",
  violet: "text-violet",
  amber: "text-amber",
  azure: "text-azure",
  ember: "text-ember",
};

function CareerPage() {
  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-14 lg:px-10">
      <div className="max-w-3xl">
        <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-mint/80">
          <Users className="h-3.5 w-3.5" /> career & craft
        </p>
        <h1 className="mt-4 font-heading text-[clamp(2rem,4.4vw,3.2rem)] font-medium leading-[1.03] tracking-[-0.03em] text-foreground">
          The work is invisible until you record it.
        </h1>
        <p className="mt-4 text-[14.5px] leading-relaxed text-foreground/65">
          Nobody can verify what you claim about yourself, and they can verify a commit history. This
          section is the professional half of the bench: how lab work becomes a public record, how a
          portfolio is built from three projects rather than twenty, how a network is assembled by
          being useful in public, and how a finding is written up so it survives being read by
          someone who does this for a living.
        </p>
      </div>

      <div className="mt-9 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.06] sm:grid-cols-3">
        {[
          { value: CAREER_STATS.tracks, label: "tracks, in order" },
          { value: CAREER_STATS.steps, label: "concrete steps with a check" },
          { value: CAREER_STATS.links, label: "primary sources and tools" },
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
        to="/interview"
        className="group mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-mint/25 bg-mint/[0.05] px-5 py-4 transition-colors hover:border-mint/50"
      >
        <span className="flex items-start gap-3">
          <MessagesSquare className="mt-0.5 h-4 w-4 shrink-0 text-mint" />
          <span>
            <span className="block font-heading text-[14px] font-medium text-foreground">
              The interview, start to finish
            </span>
            <span className="mt-0.5 block text-[12.5px] leading-relaxed text-foreground/60">
              How the hour is scored, what changes between an internship and a principal role, and
              the question bank from generic to the hardest material in the discipline.
            </span>
          </span>
        </span>
        <span className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-mint/80">
          interview prep
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5" />
        </span>
      </Link>

      <Link
        to="/career-path"
        className="group mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.09] bg-panel/30 px-5 py-4 transition-colors hover:border-mint/40"
      >
        <span className="flex items-start gap-3">
          <Compass className="mt-0.5 h-4 w-4 shrink-0 text-mint" />
          <span>
            <span className="block font-heading text-[14px] font-medium text-foreground">
              Pick the job, then work backwards
            </span>
            <span className="mt-0.5 block text-[12.5px] leading-relaxed text-foreground/60">
              Four roles this material leads to, each with the order to study in, the questions asked
              in the room, and the artefacts that make the claim checkable.
            </span>
          </span>
        </span>
        <span className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-mint/80">
          career path
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5" />
        </span>
      </Link>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {[
          {
            to: "/courses/$courseId",
            params: { courseId: "career" },
            icon: GraduationCap,
            title: "Career & craft course",
            blurb:
              "Eight lessons: the resume level by level, annotated examples, beating the ATS, portfolio, GitHub, networking, interview study, and the first ninety days.",
            cta: "eight lessons",
          },
          {
            to: "/resume-grader",
            icon: FileSearch,
            title: "Resume grader",
            blurb:
              "Paste a resume and get the seven-second screen decision for intern, early career, senior or principal, with the weakest lines rewritten.",
            cta: "grade a resume",
          },
        ].map((card) => (
          <Link
            key={card.title}
            to={card.to}
            params={card.params}
            className="group rounded-2xl border border-white/[0.08] bg-panel/40 p-4 transition-colors hover:border-white/25"
          >
            <span className="flex items-start gap-3">
              <card.icon className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
              <span>
                <span className="block font-heading text-[13.5px] font-medium text-foreground">
                  {card.title}
                </span>
                <span className="mt-1 block text-[12.5px] leading-relaxed text-foreground/60">
                  {card.blurb}
                </span>
                <span className="mt-2 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-amber/70">
                  {card.cta}
                  <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5" />
                </span>
              </span>
            </span>
          </Link>
        ))}
      </div>

      <nav className="sticky top-16 z-30 -mx-5 mt-10 border-y border-white/[0.06] bg-ink/85 px-5 py-3 backdrop-blur-xl lg:-mx-10 lg:px-10">
        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {CAREER_TRACKS.map((t) => (
            <a
              key={t.id}
              href={`#${t.id}`}
              className="shrink-0 rounded-full border border-white/[0.08] px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/40 transition-colors hover:border-mint/30 hover:text-mint"
            >
              {t.title}
            </a>
          ))}
          <a
            href="#resources"
            className="shrink-0 rounded-full border border-mint/25 bg-mint/[0.06] px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-mint/80 transition-colors hover:border-mint/50"
          >
            courses & books
          </a>
        </div>
      </nav>

      <div className="grid gap-16 pt-12">
        {CAREER_TRACKS.map((t, ti) => (
          <section key={t.id} id={t.id} className="scroll-mt-32">
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-white/[0.07] pb-3">
              <div className="max-w-3xl">
                <p
                  className={`font-mono text-[9.5px] uppercase tracking-[0.2em] ${
                    ACCENT[t.accent] || "text-mint"
                  }`}
                >
                  {String(ti + 1).padStart(2, "0")} · {t.steps.length} steps
                </p>
                <h2 className="mt-2 font-heading text-[clamp(1.4rem,2.6vw,1.9rem)] font-medium leading-tight tracking-[-0.02em] text-foreground">
                  {t.title}
                </h2>
              </div>
            </div>

            <p className="mt-4 max-w-3xl text-[13.5px] leading-relaxed text-foreground/60">
              {t.dek}
            </p>
            <div className="mt-3 max-w-3xl whitespace-pre-line text-[13px] leading-relaxed text-foreground/55">
              {t.body}
            </div>

            <ol className="mt-6 grid gap-3 md:grid-cols-2">
              {t.steps.map((s, i) => (
                <li
                  key={s.title}
                  className="rounded-2xl border border-white/[0.07] bg-panel/40 p-5"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 font-mono text-[10px] text-mint/60">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <p className="font-heading text-[13.5px] font-medium leading-snug text-foreground">
                        {s.title}
                      </p>
                      <p className="mt-1.5 text-[12.5px] leading-relaxed text-foreground/65">
                        {s.body}
                      </p>
                      {s.check && (
                        <p className="mt-2.5 flex items-start gap-1.5 text-[12px] leading-relaxed text-mint/75">
                          <CheckCircle2 className="mt-[2px] h-3.5 w-3.5 shrink-0" />
                          {s.check}
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ol>

            {t.links?.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {t.links.map((l) => (
                  <a
                    key={l.url}
                    href={l.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex items-center gap-2 rounded-full border border-white/[0.09] px-3.5 py-1.5 text-[12px] text-foreground/70 transition-colors hover:border-mint/35 hover:text-mint"
                  >
                    {l.label}
                    <span className="text-white/25 group-hover:text-mint/60">{l.note}</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0" />
                  </a>
                ))}
              </div>
            )}
          </section>
        ))}

        <section id="resources" className="scroll-mt-32">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-white/[0.07] pb-3">
            <div>
              <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-amber/70">
                06 · courses, books and training
              </p>
              <h2 className="mt-2 flex items-center gap-2 font-heading text-[clamp(1.4rem,2.6vw,1.9rem)] font-medium leading-tight tracking-[-0.02em] text-foreground">
                <GraduationCap className="h-4 w-4 text-amber/70" /> further reading, with the price
                on it
              </h2>
            </div>
            <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
              {CAREER_COURSES.length} resources · {CAREER_COURSES.filter((c) => c.cost === "free").length} free
            </span>
          </div>
          <p className="mt-4 max-w-3xl text-[13.5px] leading-relaxed text-foreground/60">
            Free first, always. Everything here is linked to the source, labelled with what it
            costs, and picked because it teaches something this academy does not: the paid items are
            the ones worth asking an employer to fund, not the ones you need to start.
          </p>
          <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {CAREER_COURSES.map((c) => (
              <a
                key={c.url}
                href={c.url}
                target="_blank"
                rel="noreferrer"
                className="group flex flex-col rounded-2xl border border-white/[0.07] bg-panel/40 p-4 transition-colors hover:border-mint/30"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-heading text-[13.5px] font-medium leading-snug text-foreground">
                    {c.label}
                  </p>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-white/25 group-hover:text-mint" />
                </div>
                <p className="mt-1.5 flex-1 text-[12.5px] leading-relaxed text-foreground/55">
                  {c.note}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em]">
                  <span
                    className={
                      c.cost === "free"
                        ? "rounded-full border border-mint/30 bg-mint/[0.07] px-2 py-0.5 text-mint/85"
                        : c.cost === "paid"
                          ? "rounded-full border border-violet/30 bg-violet/[0.07] px-2 py-0.5 text-violet/85"
                          : "rounded-full border border-amber/30 bg-amber/[0.07] px-2 py-0.5 text-amber/85"
                    }
                  >
                    {c.cost}
                  </span>
                  <span className="rounded-full border border-white/10 px-2 py-0.5 text-white/30">
                    {c.kind}
                  </span>
                </div>
              </a>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-white/[0.07] bg-panel/40 p-6">
          <p className="flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/35">
            <Github className="h-3 w-3" /> the shortest version
          </p>
          <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-foreground/65">
            One repository per lab, a README that is the write-up, commit messages that explain why,
            issues that hold what you did not understand, a tagged release for each finished result,
            and a Pages site that indexes them. Do that for a year and you have a portfolio, a
            notebook and an interview script without writing a single application.
          </p>
          <p className="mt-3 flex items-start gap-2 text-[12.5px] leading-relaxed text-white/35">
            <PenLine className="mt-[2px] h-3.5 w-3.5 shrink-0" />
            The worksheets you fill in on any lab are already in the shape a README wants: aim, setup,
            observations, results, conclusion, next step.
          </p>
        </section>
      </div>

      <WorksCited kind="page" ids={CAREER_SOURCES} />
    </div>
  );
}