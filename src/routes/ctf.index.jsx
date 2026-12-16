import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Check, Flag, Trophy, Wrench } from "lucide-react";
import { CTF } from "@/content/ctf";
import { useProgress } from "@/lib/progress";

export const Route = createFileRoute("/ctf/")({
  head: () => ({
    meta: [
      { title: "CTF Arena — Foundry" },
      {
        name: "description",
        content:
          `${CTF.length} hardware, firmware and fault-injection capture-the-flag challenges. Hints cost points, never access. Every challenge can be finished.`,
      },
    ],
  }),
  component: CtfIndex,
});

export function ctfScore(c, state) {
  if (!state?.solved) return 0;
  const penalty = 0.2 * (state.hints || 0);
  const raw = state.revealed ? 0 : Math.round(c.points * Math.max(0.2, 1 - penalty));
  return raw;
}

const DIFF_TONE = {
  Easy: "border-mint/30 bg-mint/10 text-mint",
  Medium: "border-azure/30 bg-azure/10 text-azure",
  Hard: "border-ember/30 bg-ember/10 text-ember",
};

const CAT_LABEL = {
  crypto: "crypto",
  hardware: "hardware",
  memory: "memory",
  firmware: "firmware",
  fault: "fault injection",
  ai: "ai assistance",
};

function CtfIndex() {
  const { progress } = useProgress();
  const solved = CTF.filter((c) => progress.ctf[c.id]?.solved).length;
  const score = CTF.reduce((s, c) => s + ctfScore(c, progress.ctf[c.id]), 0);
  const max = CTF.reduce((s, c) => s + c.points, 0);

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-14 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <div>
          <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-ember/80">
            <Flag className="h-3.5 w-3.5" /> ctf arena
          </p>
          <h1 className="mt-4 max-w-2xl font-heading text-[clamp(2rem,4vw,3.2rem)] font-medium leading-[1.02] tracking-[-0.03em] text-foreground">
            {CTF.length} objectives. None of them lock you out.
          </h1>
          <p className="mt-4 max-w-xl text-[14px] leading-relaxed text-muted-foreground">
            Each challenge ships with a working toolbox, a hint ladder and a full walkthrough. Hints
            cost points. Being stuck costs nothing but time.
          </p>
        </div>

        <div className="flex gap-8">
          <div>
            <p className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
              <Trophy className="h-3 w-3" /> score
            </p>
            <p className="mt-1 font-heading text-2xl text-foreground">
              {score}
              <span className="ml-1 font-mono text-[11px] text-white/25">/ {max}</span>
            </p>
          </div>
          <div>
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">solved</p>
            <p className="mt-1 font-heading text-2xl text-foreground">
              {solved}
              <span className="ml-1 font-mono text-[11px] text-white/25">/ {CTF.length}</span>
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 h-1 w-full overflow-hidden rounded-full bg-white/[0.07]">
        <div
          className="h-full rounded-full bg-ember/70 transition-all"
          style={{ width: `${max ? (score / max) * 100 : 0}%` }}
        />
      </div>

      {CTF.some((c) => c.series === "board") && (
        <section className="mt-8 rounded-2xl border border-violet/20 bg-violet/[0.05] p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-violet/80">
              storyline · one board, six stages
            </p>
            <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
              {CTF.filter((c) => c.series === "board" && progress.ctf[c.id]?.solved).length}/
              {CTF.filter((c) => c.series === "board").length} cleared
            </span>
          </div>
          <p className="mt-2 max-w-2xl text-[12.5px] leading-relaxed text-foreground/60">
            The same fictional device, escalated from an open console to a key extraction. Play them
            in order, or jump to the stage that interests you.
          </p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {CTF.filter((c) => c.series === "board").map((c, i) => {
              const done = progress.ctf[c.id]?.solved;
              return (
                <Link
                  key={c.id}
                  to="/ctf/$challengeId"
                  params={{ challengeId: c.id }}
                  className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors ${
                    done
                      ? "border-mint/25 bg-mint/[0.06]"
                      : "border-white/[0.08] bg-white/[0.02] hover:border-violet/40"
                  }`}
                >
                  <span className="font-mono text-[10px] text-violet/70">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[12.5px] text-foreground/85">
                    {c.title}
                  </span>
                  {done && <Check className="h-3 w-3 text-mint" />}
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <Link
        to="/ctf/walkthroughs"
        className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ember/25 bg-ember/[0.05] px-5 py-4 transition-colors hover:border-ember/50"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-ember/30 bg-ember/10">
            <Wrench className="h-4 w-4 text-ember" />
          </span>
          <div>
            <p className="font-heading text-[15px] tracking-tight text-foreground">Solutions</p>
            <p className="mt-0.5 max-w-xl text-[12.5px] leading-relaxed text-white/45">
              Every challenge, step by step: the next move when you are stuck, and the check when an
              answer that should work does not.
            </p>
          </div>
        </div>
        <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ember/80">
          {CTF.length} solutions <ArrowRight className="h-3 w-3" />
        </span>
      </Link>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {CTF.map((c) => {
          const state = progress.ctf[c.id];
          return (
            <Link
              key={c.id}
              to="/ctf/$challengeId"
              params={{ challengeId: c.id }}
              className={`group flex flex-col justify-between rounded-2xl border p-5 transition-all duration-300 hover:-translate-y-1 ${
                state?.solved
                  ? "border-mint/25 bg-mint/[0.05]"
                  : "border-white/[0.07] bg-panel/40 hover:border-ember/25 hover:bg-panel/70"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] ${
                      DIFF_TONE[c.difficulty] || DIFF_TONE.Easy
                    }`}
                  >
                    {c.difficulty}
                  </span>
                  <span className="font-mono text-[10px] text-white/35">{c.points} pts</span>
                </div>
                <h2 className="mt-6 font-heading text-[15px] leading-snug tracking-tight text-foreground">
                  {c.title}
                </h2>
                <p className="mt-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/25">
                  {CAT_LABEL[c.category] || c.category}
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between">
                {state?.solved ? (
                  <span className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-mint">
                    <Check className="h-3 w-3" /> solved · {ctfScore(c, state)} pts
                  </span>
                ) : (
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
                    unsolved
                  </span>
                )}
                <ArrowRight className="h-3.5 w-3.5 text-white/25 transition-transform group-hover:translate-x-0.5 group-hover:text-ember" />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-10 rounded-2xl border border-white/[0.07] bg-panel/30 p-6">
        <p className="font-heading text-[15px] text-foreground">How scoring works</p>
        <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
          Each challenge is worth its full points with no hints. Every hint you open costs 20% of the
          base value, down to a floor of 20%. The walkthrough reveals the answer for zero points but
          still marks the challenge solved, because finishing matters more than the score.
        </p>
      </div>
    </div>
  );
}