import { createFileRoute, Link } from "@tanstack/react-router";
import { Cpu, Hammer, Play, ShieldCheck, Terminal } from "lucide-react";
import TrackCard from "@/components/judge/TrackCard";
import { JUDGE_STATS, TRACKS } from "@/content/judge";
import { useJudgeProgress } from "@/lib/judgeProgress";

export const Route = createFileRoute("/judge/")({
  head: () => ({
    meta: [
      { title: "Online judge — Foundry" },
      {
        name: "description",
        content:
          "Write C, C++, Python or x86-64 assembly against real test cases and get a verdict: every exercise is checked by running it, not by reading it.",
      },
    ],
  }),
  component: JudgePage,
});

const STEPS = [
  { icon: Play, title: "Write it", text: "Each exercise ships a starter file. Type over it, or write from nothing." },
  { icon: Terminal, title: "Run every case", text: "The program is compiled and run against each hidden case on a sandboxed machine." },
  { icon: ShieldCheck, title: "Read the verdict", text: "Accepted, wrong answer, compilation error or runtime error, with the case that failed." },
];

function JudgePage() {
  const { solved } = useJudgeProgress();
  const total = JUDGE_STATS.exercises;
  const done = Object.keys(solved).length;

  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-12 lg:px-10">
      <div className="max-w-3xl">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mint/70">
          practice · {JUDGE_STATS.exercises} exercises · {done} solved
        </p>
        <h1 className="mt-3 font-heading text-[clamp(1.9rem,4vw,2.9rem)] font-medium leading-[1.06] tracking-[-0.03em] text-foreground">
          Write it, run it, get it wrong, fix it.
        </h1>
        <p className="mt-4 text-[14.5px] leading-relaxed text-foreground/65">
          An online judge for the languages firmware is written in: C, C++, Python and x86-64 assembly.
          Every track opens with a short lesson you can run, then a batch of exercises that a machine
          checks by executing them against test cases. The ladder runs from variables and integer width
          to data structures, then to the parsers and checksums a hardware security job actually asks for.
        </p>
      </div>

      <div className="mt-7 grid gap-3 border-y border-white/[0.06] py-5 sm:grid-cols-3">
        {STEPS.map((step) => (
          <div key={step.title} className="flex gap-3">
            <step.icon className="mt-0.5 h-4 w-4 shrink-0 text-mint/70" />
            <div>
              <p className="text-[13px] font-medium text-foreground/85">{step.title}</p>
              <p className="mt-0.5 text-[12px] leading-relaxed text-foreground/50">{step.text}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {TRACKS.map((track) => (
          <TrackCard key={track.id} track={track} solved={solved} />
        ))}
      </div>

      <Link
        to="/judge/projects"
        className="group mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-mint/25 bg-mint/[0.05] px-5 py-4 transition-colors hover:border-mint/50"
      >
        <span className="flex items-start gap-3">
          <Hammer className="mt-0.5 h-4 w-4 shrink-0 text-mint" />
          <span>
            <span className="block font-heading text-[14px] font-medium text-foreground">
              {JUDGE_STATS.projects} projects: build the tool, not another exercise
            </span>
            <span className="mt-0.5 block text-[12.5px] leading-relaxed text-foreground/60">
              A triage script, a bounded parser, a decoder that does not leak, a hex dumper in assembly.
              Each one belongs on a review bench, and each one starts from the exercises.
            </span>
          </span>
        </span>
        <span className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-mint/80">
          the projects
          <span className="transition-transform group-hover:translate-x-0.5">→</span>
        </span>
      </Link>

      <p className="mt-10 flex items-start gap-2 border-t border-white/[0.06] pt-5 text-[12.5px] leading-relaxed text-white/30">
        <Cpu className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>
          Runs are limited to a couple of seconds of processor time and a small amount of memory, on a
          machine that is thrown away afterwards. Sign in to run code; the lessons, statements and
          starter files stay readable without an account.
        </span>
      </p>
      <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-white/20">
        {JUDGE_STATS.tracks} tracks · {JUDGE_STATS.modules} modules · {total} exercises
      </p>
    </div>
  );
}