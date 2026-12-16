import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Check, RotateCcw } from "lucide-react";
import { ALL_LESSONS, COURSES, TRACKS } from "@/content/courses";
import { LABS } from "@/content/labs";
import { CTF } from "@/content/ctf";
import { DRILLS } from "@/content/drills";
import { resetProgress, useProgress } from "@/lib/progress";
import { iconFor, ACCENT_TEXT } from "@/lib/icons";
import ProgressTransfer from "@/components/progress/ProgressTransfer";
import NextUpPanel from "@/components/next/NextUpPanel";

export const Route = createFileRoute("/progress")({
  head: () => ({
    meta: [
      { title: "Progress — Foundry" },
      { name: "description", content: "Everything you have completed across courses, labs, CTF and drills." },
    ],
  }),
  component: Progress,
});

function Progress() {
  const { progress, ctfState, drillState } = useProgress();
  const [confirming, setConfirming] = useState(false);

  const lessonsDone = ALL_LESSONS.filter((l) => progress.lessons[l.id]?.done).length;
  const lessonPct = Math.round((lessonsDone / ALL_LESSONS.length) * 100);
  const labsDone = LABS.filter((l) => progress.labs[l.id]?.done).length;

  const solved = CTF.filter((c) => ctfState(c.id)?.solved).length;
  const score = CTF.reduce((s, c) => {
    const st = ctfState(c.id);
    if (!st?.solved || st.revealed) return s;
    return s + Math.round(c.points * Math.max(0.2, 1 - 0.2 * (st.hints || 0)));
  }, 0);

  const drillRuns = DRILLS.reduce((s, d) => s + (drillState(d.id)?.reps || 0), 0);
  const bestDrill = DRILLS.reduce(
    (best, d) => {
      const st = drillState(d.id);
      return st && st.best > best.best ? { best: st.best, title: d.title } : best;
    },
    { best: 0, title: "—" }
  );

  const nothing =
    lessonsDone === 0 && labsDone === 0 && solved === 0 && drillRuns === 0;

  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-14 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-mint/70">progress</p>
          <h1 className="mt-4 font-heading text-[clamp(1.9rem,3.6vw,2.8rem)] font-medium leading-[1.04] tracking-[-0.03em] text-foreground">
            {nothing ? "Nothing recorded yet." : "Where you stand."}
          </h1>
          <p className="mt-3 max-w-lg text-[13.5px] leading-relaxed text-muted-foreground">
            Progress lives in this browser. No account, no sync, nothing leaving the device.
          </p>
        </div>
        <button
          onClick={() => {
            if (confirming) {
              resetProgress();
              setConfirming(false);
            } else {
              setConfirming(true);
            }
          }}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-white/40 transition-colors hover:border-ember/40 hover:text-ember"
        >
          <RotateCcw className="h-3 w-3" /> {confirming ? "confirm reset" : "reset"}
        </button>
      </div>

      <div className="mt-4">
        <ProgressTransfer />
      </div>

      <div className="mt-4">
        <NextUpPanel />
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["lessons", `${lessonsDone}/${ALL_LESSONS.length}`, `${lessonPct}%`, "text-mint"],
          ["labs", `${labsDone}/${LABS.length}`, `${Math.round((labsDone / LABS.length) * 100)}%`, "text-azure"],
          ["ctf solved", `${solved}/${CTF.length}`, `${score} pts`, "text-ember"],
          ["drill runs", `${drillRuns}`, bestDrill.best ? `best ${bestDrill.best}` : "—", "text-amber"],
        ].map(([label, value, sub, color]) => (
          <div key={label} className="rounded-2xl border border-white/[0.08] bg-panel/40 p-5">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
              {label}
            </p>
            <p className={`mt-2 font-heading text-2xl ${color}`}>{value}</p>
            <p className="mt-1 font-mono text-[10px] text-white/25">{sub}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <section>
          <h2 className="border-b border-white/[0.07] pb-3 font-heading text-[15px] font-medium tracking-tight text-foreground">
            Courses
          </h2>
          <div className="mt-4 grid gap-3">
            {TRACKS.map((track) => {
              const courses = COURSES.filter((c) => c.track === track.id);
              if (!courses.length) return null;
              return (
                <div key={track.id}>
                  <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/25">
                    {track.label}
                  </p>
                  <div className="mt-2 grid gap-2">
                    {courses.map((c) => {
                      const done = c.lessons.filter((l) => progress.lessons[l.id]?.done).length;
                      const pct = Math.round((done / c.lessons.length) * 100);
                      const Icon = iconFor(c.icon);
                      return (
                        <Link
                          key={c.id}
                          to="/courses/$courseId"
                          params={{ courseId: c.id }}
                          className="group rounded-xl border border-white/[0.06] bg-white/[0.015] px-4 py-3 transition-colors hover:border-white/15"
                        >
                          <div className="flex items-center gap-3">
                            <Icon className={`h-3.5 w-3.5 ${ACCENT_TEXT[c.accent] || "text-mint"}`} />
                            <span className="min-w-0 flex-1 truncate text-[13px] text-foreground/85">
                              {c.short}
                            </span>
                            <span className="font-mono text-[10px] text-white/30">
                              {done}/{c.lessons.length}
                            </span>
                          </div>
                          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/[0.07]">
                            <div className="h-full rounded-full bg-mint/70" style={{ width: `${pct}%` }} />
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <h2 className="border-b border-white/[0.07] pb-3 font-heading text-[15px] font-medium tracking-tight text-foreground">
            Practice
          </h2>

          <div className="mt-4 grid gap-2">
            {LABS.map((l) => (
              <Link
                key={l.id}
                to="/labs/$labId"
                params={{ labId: l.id }}
                className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.015] px-4 py-2.5 transition-colors hover:border-white/15"
              >
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                    progress.labs[l.id]?.done
                      ? "border-mint bg-mint/20 text-mint"
                      : "border-white/15 text-transparent"
                  }`}
                >
                  <Check className="h-2.5 w-2.5" />
                </span>
                <span className="min-w-0 flex-1 truncate text-[12.5px] text-foreground/80">
                  {l.title}
                </span>
                <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-white/25">
                  {l.difficulty}
                </span>
              </Link>
            ))}
          </div>

          <h3 className="mt-8 border-b border-white/[0.07] pb-3 font-heading text-[15px] font-medium tracking-tight text-foreground">
            CTF
          </h3>
          <div className="mt-4 grid gap-2">
            {CTF.map((c) => {
              const st = ctfState(c.id);
              return (
                <Link
                  key={c.id}
                  to="/ctf/$challengeId"
                  params={{ challengeId: c.id }}
                  className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.015] px-4 py-2.5 transition-colors hover:border-white/15"
                >
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                      st?.solved ? "border-ember bg-ember/20 text-ember" : "border-white/15 text-transparent"
                    }`}
                  >
                    <Check className="h-2.5 w-2.5" />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[12.5px] text-foreground/80">
                    {c.title}
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-white/25">
                    {st?.solved ? (st.revealed ? "revealed" : `${st.hints} hints`) : `${c.points} pts`}
                  </span>
                </Link>
              );
            })}
          </div>

          <h3 className="mt-8 border-b border-white/[0.07] pb-3 font-heading text-[15px] font-medium tracking-tight text-foreground">
            Drills
          </h3>
          <div className="mt-4 grid gap-2">
            {DRILLS.map((d) => {
              const st = drillState(d.id);
              return (
                <Link
                  key={d.id}
                  to="/drills/$drillId"
                  params={{ drillId: d.id }}
                  className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.015] px-4 py-2.5 transition-colors hover:border-white/15"
                >
                  <span className="min-w-0 flex-1 truncate text-[12.5px] text-foreground/80">
                    {d.title}
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-white/25">
                    {st ? `best ${st.best} · ${st.accuracy}%` : "—"}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}