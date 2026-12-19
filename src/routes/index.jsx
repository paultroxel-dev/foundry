import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CircuitBoard,
  Compass,
  Cpu,
  Dumbbell,
  Flag,
  FlaskConical,
  GraduationCap,
  Layers,
  Library,
  Radar,
  Rss,
  Sparkles,
  Sigma,
  Terminal,
  Volume2,
  Waves,
  Zap,
} from "lucide-react";
import TraceCard from "@/components/home/TraceCard";
import NextUpPanel from "@/components/next/NextUpPanel";
import ProgressTracker from "@/components/progress/ProgressTracker";
import ResumeCard from "@/components/home/ResumeCard";
import { COURSES, CURRICULUM_STATS, TRACKS as CURRICULUM_TRACKS } from "@/content/courses";
import { LABS as ALL_LABS } from "@/content/labs";
import { CTF } from "@/content/ctf";
import { DRILLS } from "@/content/drills";
import { COMPENDIUM } from "@/content/compendium";


export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Foundry — Hardware & Embedded Security Academy" },
      {
        name: "description",
        content:
          "A hardware and embedded security academy: simulator labs, a CTF arena you can always finish, rapid drills, and a searchable compendium. Every page opens with an optional beginner primer.",
      },
    ],
  }),
  component: Home,
});

const STATS = [
  [String(CURRICULUM_STATS.courses), "courses"],
  [String(CURRICULUM_STATS.lessons), "lessons"],
  [String(ALL_LABS.length), "simulator labs"],
  [String(CTF.length), "CTF challenges"],
  [String(DRILLS.length), "drills"],
  [String(COMPENDIUM.length), "reference entries"],
];

const TRACK_ICONS = {
  code: Terminal,
  eecore: CircuitBoard,
  integrations: Compass,
  physical: CircuitBoard,
  firmware: Cpu,
  analysis: Radar,
  craft: Sparkles,
};

const ACCENT_TEXT = {
  mint: "text-mint",
  ember: "text-ember",
  amber: "text-amber",
  violet: "text-violet",
  azure: "text-azure",
};

const TRACK_BLURB = {
  code: "Languages the metal understands. The terminal and the C under everything.",
  eecore: "The circuit and logic fundamentals a board sits on.",
  integrations: "A core subject, aimed straight at hardware security.",
  physical: "The attack surface you can put a probe on. Ports, boot chains, extraction.",
  firmware: "Read the code nobody meant you to read, then make it run somewhere else.",
  analysis: "Extract secrets from physics. Power, EM, timing, and a well-aimed glitch.",
  craft: "The tools and habits that change how the work gets done.",
};

const TRACKS = CURRICULUM_TRACKS.map((t, i) => ({
  n: String(i + 1).padStart(2, "0"),
  title: t.label,
  blurb: TRACK_BLURB[t.id] || t.blurb,
  courses: COURSES.filter((c) => c.track === t.id).length,
  icon: TRACK_ICONS[t.id] || Layers,
  accent: ACCENT_TEXT[t.accent] || "text-mint",
}));

const LAB_ICONS = {
  logic: CircuitBoard,
  circuits: Waves,
  firmware: Cpu,
  hardware: Zap,
  sidechannel: Radar,
};

const SPANS = ["lg:col-span-3", "lg:col-span-3", "lg:col-span-2", "lg:col-span-2", "lg:col-span-2"];

const FEATURED = ["gate-bench", "stack-smash", "power-trace-cpa", "glitch-window", "spi-decode"]
  .map((id) => ALL_LABS.find((l) => l.id === id))
  .filter(Boolean)
  .map((l) => ({ ...l, Icon: LAB_ICONS[l.category] || Cpu, cat: l.category }));

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-[1440px] px-5 pb-16 pt-16 lg:px-10 lg:pb-24 lg:pt-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-mint" />
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/45">
                  hardware · embedded · silicon security
                </p>
              </div>

              <h1 className="mt-7 font-heading text-[clamp(2.7rem,5.4vw,4.9rem)] font-medium leading-[0.95] tracking-[-0.035em] text-foreground">
                Hardware <span className="serif-accent text-mint">security</span>
                <br className="hidden sm:block" /> academy.
              </h1>

              <p className="mt-7 max-w-xl text-[15px] leading-relaxed text-muted-foreground lg:text-base">
                A hardware and embedded security academy in a browser tab: simulator labs you
                actually drive, a CTF arena you can always finish, and a compendium for the night
                before. Every page opens with an optional two-minute primer, so you can start from
                nothing or skip straight to the part you came for.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link
                  to="/learn"
                  className="group inline-flex items-center gap-2 rounded-full bg-mint px-6 py-3 text-[13px] font-medium tracking-wide text-ink transition-transform hover:-translate-y-0.5"
                >
                  Enter the curriculum
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  to="/labs"
                  className="inline-flex items-center gap-2 rounded-full border border-white/12 px-6 py-3 text-[13px] tracking-wide text-foreground/85 transition-colors hover:border-mint/40 hover:text-foreground"
                >
                  <FlaskConical className="h-4 w-4 text-mint" />
                  Open the lab bench
                </Link>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] text-white/30">
                <span>no login wall</span>
                <span className="text-white/15">/</span>
                <span>read-aloud on every lesson</span>
                <span className="text-white/15">/</span>
                <span>runs offline in the browser</span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <TraceCard />
            </div>
          </div>

          <div className="mt-16 grid grid-cols-2 gap-y-8 border-y border-white/[0.06] py-8 sm:grid-cols-3 lg:grid-cols-6">
            {STATS.map(([n, label]) => (
              <div key={label}>
                <p className="font-heading text-2xl font-medium tracking-tight text-foreground">{n}</p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-white/35">
                  {label}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 grid gap-3">
            <ResumeCard />
            <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <NextUpPanel />
              <ProgressTracker windowSize={4} />
            </div>
          </div>
        </div>
      </section>

      {/* Tracks */}
      <section className="mx-auto max-w-[1440px] px-5 py-20 lg:px-10 lg:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-mint/70">
              the curriculum
            </p>
            <h2 className="mt-4 max-w-xl font-heading text-3xl font-medium leading-tight tracking-tight text-foreground lg:text-[2.6rem]">
              Four tracks, one continuous climb
            </h2>
          </div>
          <Link
            to="/learn"
            className="group inline-flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground"
          >
            See every course
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {TRACKS.map((t) => (
            <Link
              key={t.n}
              to="/learn"
              className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-panel/50 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-white/15 hover:bg-panel/80"
            >
              <div className="flex items-start justify-between">
                <t.icon className={`h-5 w-5 ${t.accent}`} />
                <span className="font-mono text-[10px] text-white/20">{t.n}</span>
              </div>
              <h3 className="mt-8 font-heading text-lg font-medium tracking-tight text-foreground">
                {t.title}
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{t.blurb}</p>
              <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.16em] text-white/30">
                {t.courses} {t.courses === 1 ? "course" : "courses"}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Lab bench */}
      <section className="relative border-y border-white/[0.06] bg-panel/20">
        <div className="mx-auto max-w-[1440px] px-5 py-20 lg:px-10 lg:py-24">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-mint/70">
                the lab bench
              </p>
              <h2 className="mt-4 max-w-xl font-heading text-3xl font-medium leading-tight tracking-tight text-foreground lg:text-[2.6rem]">
                Simulators, not slideshows
              </h2>
            </div>
            <p className="max-w-sm text-[13px] leading-relaxed text-muted-foreground">
              Every lab is a working instrument. Break the circuit, overflow the buffer, sweep the
              glitch, and read the result yourself.
            </p>
          </div>

          <div className="mt-10 grid gap-4 lg:grid-cols-6">
            {FEATURED.map((l, i) => (
              <Link
                key={l.id}
                to="/labs/$labId"
                params={{ labId: l.id }}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.07] bg-gradient-to-br from-panel/80 to-ink p-6 transition-all duration-300 hover:-translate-y-1 hover:border-mint/30 ${SPANS[i] || "lg:col-span-2"}`}
              >
                <div className="flex items-center justify-between">
                  <l.Icon className="h-5 w-5 text-mint/80" />
                  <span className="rounded-full border border-white/10 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-white/40">
                    {l.cat}
                  </span>
                </div>
                <div className="mt-12">
                  <h3 className="font-heading text-[15px] font-medium tracking-tight text-foreground">
                    {l.title}
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">{l.blurb}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTF */}
      <section className="mx-auto max-w-[1440px] px-5 py-20 lg:px-10 lg:py-24">
        <div className="relative overflow-hidden rounded-3xl border border-ember/20 bg-gradient-to-br from-ember/[0.09] via-panel/40 to-ink p-8 lg:p-14">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-ember/10 blur-[90px]" />
          <div className="relative grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-2.5">
                <Flag className="h-4 w-4 text-ember" />
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-ember/80">
                  ctf arena
                </p>
              </div>
              <h2 className="mt-5 font-heading text-3xl font-medium leading-tight tracking-tight text-foreground lg:text-[2.6rem]">
                Every challenge can be finished.
              </h2>
              <p className="mt-4 max-w-lg text-[14px] leading-relaxed text-muted-foreground">
                Eight competitions against a real objective. Hints cost points, never access. Take
                the hint ladder as far as you need, and if you are still stuck the walkthrough is
                one click away. Nobody gets locked out of learning.
              </p>
              <Link
                to="/ctf"
                className="group mt-8 inline-flex items-center gap-2 rounded-full border border-ember/30 bg-ember/10 px-6 py-3 text-[13px] font-medium tracking-wide text-ember transition-colors hover:bg-ember/15"
              >
                Enter the arena
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
            <div className="lg:col-span-5">
              <div className="grid grid-cols-2 gap-3">
                {[
                  ["boot chain", "hardware"],
                  ["xor key", "crypto"],
                  ["offset 24", "memory"],
                  ["0x7f", "glitch"],
                ].map(([name, tag]) => (
                  <div
                    key={name}
                    className="rounded-xl border border-white/[0.08] bg-ink/60 px-4 py-3 backdrop-blur"
                  >
                    <p className="font-mono text-[12px] text-foreground/85">{name}</p>
                    <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">
                      {tag}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Drills + compendium */}
      <section className="mx-auto max-w-[1440px] px-5 pb-20 lg:px-10 lg:pb-24">
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-white/[0.07] bg-panel/40 p-8">
            <Dumbbell className="h-5 w-5 text-amber" />
            <h3 className="mt-6 font-heading text-xl font-medium tracking-tight text-foreground">
              Drills, for muscle memory
            </h3>
            <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
              Sixty seconds, generated questions, no ceiling. Hex to decimal until it is automatic.
              Bitfields, truth tables, resistor codes, byte order, baud maths.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {["hex ↔ dec", "bitfield extract", "truth tables", "resistor codes", "endianness", "baud"].map(
                (d) => (
                  <span
                    key={d}
                    className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-[10px] text-white/45"
                  >
                    {d}
                  </span>
                )
              )}
            </div>
            <Link
              to="/drills"
              className="mt-8 inline-flex items-center gap-1.5 text-[13px] text-amber/90 hover:text-amber"
            >
              Start a drill <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-panel/40 p-8">
            <Library className="h-5 w-5 text-azure" />
            <h3 className="mt-6 font-heading text-xl font-medium tracking-tight text-foreground">
              A compendium that covers the bases
            </h3>
            <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
              Every formula, protocol, register convention and countermeasure in one searchable
              place, written to be re-read the night before you need it.
            </p>
            <Link
              to="/compendium"
              className="mt-8 inline-flex items-center gap-1.5 text-[13px] text-azure/90 hover:text-azure"
            >
              Open the compendium <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* The wire + the new calculus sequence */}
      <section className="mx-auto max-w-[1440px] px-5 pb-20 lg:px-10 lg:pb-24">
        <div className="grid gap-8 rounded-2xl border border-white/[0.07] bg-panel/30 p-8 lg:grid-cols-2 lg:gap-12 lg:p-10">
          <div>
            <div className="flex items-center gap-2">
              <Rss className="h-4 w-4 text-mint" />
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-mint/70">
                the wire
              </p>
            </div>
            <h3 className="mt-5 font-heading text-xl font-medium tracking-tight text-foreground">
              What was published this week
            </h3>
            <p className="mt-2 max-w-md text-[13px] leading-relaxed text-muted-foreground">
              Live headlines from Hackaday, Schneier on Security, Project Zero and Trail of Bits.
              Every item opens on the source's own site.
            </p>
            <Link
              to="/newsfeed"
              className="mt-6 inline-flex items-center gap-1.5 text-[13px] text-mint/90 hover:text-mint"
            >
              Read the wire <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="border-t border-white/[0.07] pt-8 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
            <div className="flex items-center gap-2">
              <Sigma className="h-4 w-4 text-violet" />
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-violet/70">
                new in foundations
              </p>
            </div>
            <h3 className="mt-5 font-heading text-xl font-medium tracking-tight text-foreground">
              Calculus, for the bench
            </h3>
            <p className="mt-2 max-w-md text-[13px] leading-relaxed text-muted-foreground">
              Limits and approximation, the equations that describe anything settling, and several
              variables at once. Three lessons, each with practice problems and a quiz.
            </p>
            <Link
              to="/foundations/$subjectId"
              params={{ subjectId: "math" }}
              className="mt-6 inline-flex items-center gap-1.5 text-[13px] text-violet/90 hover:text-violet"
            >
              Open the mathematics subject <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Accessibility + close */}
      <section className="border-t border-white/[0.06] bg-panel/20">
        <div className="mx-auto max-w-[1440px] px-5 py-20 lg:px-10 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <Volume2 className="h-5 w-5 text-mint" />
              <h2 className="mt-6 max-w-md font-heading text-3xl font-medium leading-tight tracking-tight text-foreground">
                Every lesson reads itself aloud
              </h2>
              <p className="mt-4 max-w-md text-[14px] leading-relaxed text-muted-foreground">
                A reader sits at the top of every lesson: play, pause, scrub speed, choose a voice,
                and follow the highlighted sentence. Built for long sessions, tired eyes and screen
                readers alike.
              </p>
            </div>
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-white/[0.08] bg-ink/70 p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-mint/15">
                    <BookOpen className="h-4 w-4 text-mint" />
                  </div>
                  <div className="flex-1">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div className="h-full w-2/5 rounded-full bg-mint" />
                    </div>
                    <p className="mt-2 font-mono text-[10px] text-white/35">
                      reading · 1.0× · sentence 12 of 31
                    </p>
                  </div>
                </div>
                <p className="mt-5 text-[13px] leading-relaxed text-white/60">
                  &ldquo;The leakage model is a guess about what the power draw looks like. Hamming
                  weight says each bit that is set costs the same. It is wrong, and it is wrong in a
                  way that still recovers the key.&rdquo;
                </p>
              </div>
            </div>
          </div>

          <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-2xl border border-white/[0.08] bg-gradient-to-r from-mint/[0.07] to-transparent p-8 lg:flex-row lg:items-center">
            <div>
              <h3 className="font-heading text-xl font-medium tracking-tight text-foreground">
                Start where you are weakest.
              </h3>
              <p className="mt-1.5 text-[13px] text-muted-foreground">
                The foundations track exists for exactly that reason.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/learn"
                className="inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-[13px] font-medium text-ink transition-transform hover:-translate-y-0.5"
              >
                <GraduationCap className="h-4 w-4" /> Browse courses
              </Link>
              <Link
                to="/compendium"
                className="inline-flex items-center gap-2 rounded-full border border-white/12 px-5 py-2.5 text-[13px] text-foreground/85 hover:border-mint/40"
              >
                Look something up
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}