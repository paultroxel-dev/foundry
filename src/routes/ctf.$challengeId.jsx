import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, Check, Flag, Lightbulb, X } from "lucide-react";
import Markdown from "@/components/Markdown";
import { getWalkthrough } from "@/content/walkthroughs";
import CtfPuzzle from "@/components/ctf/CtfPuzzle";
import BeginnerRamp from "@/components/primer/BeginnerRamp";
import { CTF_PRIMERS } from "@/content/primers";
import Toolbox from "@/components/ctf/Toolbox";
import WorksCited from "@/components/citations/WorksCited";
import { CTF, getChallenge, normalizeFlag } from "@/content/ctf";
import VideoEmbed from "@/components/media/VideoEmbed";
import { ctfVideo } from "@/content/media";
import { recordCtf, useProgress } from "@/lib/progress";

export const Route = createFileRoute("/ctf/$challengeId")({
  head: ({ params }) => {
    const c = getChallenge(params.challengeId);
    return {
      meta: [
        { title: `${c ? c.title : "Challenge"} — Foundry CTF` },
        { name: "description", content: c ? c.brief.slice(0, 150) : "A Foundry CTF challenge." },
      ],
    };
  },
  component: Challenge,
});

function scoreOf(c, state) {
  if (!state?.solved) return 0;
  if (state.revealed) return 0;
  return Math.round(c.points * Math.max(0.2, 1 - 0.2 * (state.hints || 0)));
}

function Challenge() {
  const { challengeId } = Route.useParams();
  const c = getChallenge(challengeId);
  const { progress } = useProgress();
  const saved = progress.ctf[challengeId] || { solved: false, hints: 0, revealed: false };

  const [value, setValue] = useState("");
  const [wrong, setWrong] = useState(0);
  const [error, setError] = useState("");
  const [hints, setHints] = useState(saved.hints || 0);
  const [revealed, setRevealed] = useState(Boolean(saved.revealed));
  const [solved, setSolved] = useState(Boolean(saved.solved));
  const [justSolved, setJustSolved] = useState(false);

  if (!c) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-24 text-center">
        <p className="font-heading text-xl text-foreground">That challenge does not exist.</p>
        <Link to="/ctf" className="mt-4 inline-block text-[13px] text-ember">
          Back to the arena
        </Link>
      </div>
    );
  }

  const commit = (next) => recordCtf(c.id, next);

  const submit = (e) => {
    e.preventDefault();
    const got = normalizeFlag(value);
    if (!got) return;
    const ok = c.accept.some((a) => normalizeFlag(a) === got);
    if (ok) {
      setSolved(true);
      setJustSolved(true);
      setError("");
      commit({ solved: true, hints, revealed: false });
    } else {
      setWrong((w) => w + 1);
      setError(
        wrong >= 2
          ? "Still not it. The hint ladder is right there, and it costs points, not access."
          : "Not the right answer. Check the format and try again."
      );
    }
  };

  const openHint = () => {
    if (hints >= c.hints.length) return;
    const n = hints + 1;
    setHints(n);
    commit({ solved, hints: n, revealed });
  };

  const reveal = () => {
    setRevealed(true);
    setSolved(true);
    commit({ solved: true, hints, revealed: true });
  };

  const idx = CTF.findIndex((x) => x.id === c.id);
  const next = CTF[(idx + 1) % CTF.length];
  const showSolution = solved || revealed;

  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-10 lg:px-10">
      <Link
        to="/ctf"
        className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/35 hover:text-white/70"
      >
        <ArrowLeft className="h-3 w-3" /> arena
      </Link>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ember/80">
            <Flag className="h-3 w-3" /> {c.category} · {c.difficulty}
          </p>
          <h1 className="mt-3 font-heading text-[clamp(1.7rem,3.2vw,2.5rem)] font-medium leading-[1.06] tracking-[-0.03em] text-foreground">
            {c.title}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full border border-white/10 px-3 py-1.5 font-mono text-[10px] text-white/45">
            {c.points} pts base
          </span>
          {solved && (
            <span className="flex items-center gap-1.5 rounded-full border border-mint/40 bg-mint/12 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-mint">
              <Check className="h-3 w-3" /> solved
            </span>
          )}
        </div>
      </div>

      <BeginnerRamp
        text={`${c.title} ${c.brief}`}
        topics={CTF_PRIMERS[c.category]}
        className="mt-7"
      />

      <div className="mt-9 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <Markdown>{c.brief}</Markdown>

          <VideoEmbed
            url={ctfVideo(c).url}
            caption={`External lecture · ${ctfVideo(c).channel} — ${ctfVideo(c).title}`}
            className="max-w-md"
          />

          <div className="mt-8">
            <CtfPuzzle puzzle={c.puzzle} />
          </div>

          <div className="mt-8 rounded-2xl border border-white/[0.08] bg-panel/40 p-5">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
              submit the flag
            </p>

            {solved ? (
              <div className="mt-4 rounded-xl border border-mint/30 bg-mint/[0.07] px-4 py-3">
                <p className="font-mono text-[12px] text-mint">
                  {c.accept[0]}
                </p>
                <p className="mt-1 text-[12px] text-white/45">
                  {revealed
                    ? "Revealed with the walkthrough, so no points were awarded."
                    : `Solved for ${scoreOf(c, { solved: true, hints, revealed })} points.`}
                </p>
              </div>
            ) : (
              <form onSubmit={submit} className="mt-3 flex gap-2">
                <input
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="foundry{...}"
                  spellCheck={false}
                  className="flex-1 rounded-lg border border-white/12 bg-[#07080c] px-4 py-2.5 font-mono text-[13px] text-foreground outline-none focus:border-ember/50"
                  aria-label="Flag"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-ember px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink transition-colors hover:bg-ember/85"
                >
                  submit
                </button>
              </form>
            )}

            {error && !solved && (
              <p className="mt-3 flex items-start gap-2 text-[12px] leading-relaxed text-ember/80">
                <X className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {error}
              </p>
            )}
            {justSolved && (
              <p className="mt-3 text-[12px] text-mint">
                Correct. Recorded in your progress.
              </p>
            )}
          </div>

          {showSolution && (
            <div className="mt-6 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
              <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
                walkthrough
              </p>
              <div className="mt-2">
                <Markdown compact>{c.solution}</Markdown>
              </div>
              {getWalkthrough(c.id) && (
                <Link
                  to="/ctf/walkthroughs"
                  hash={c.id}
                  className="mt-3 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-mint/80 hover:text-mint"
                >
                  full step-by-step walkthrough
                </Link>
              )}
            </div>
          )}
        </div>

        <div className="grid content-start gap-4">
          <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-5">
            <p className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
              <Lightbulb className="h-3 w-3" /> hints · {hints}/{c.hints.length}
            </p>
            <div className="mt-3 grid gap-2">
              {c.hints.slice(0, hints).map((h, i) => (
                <p
                  key={i}
                  className="rounded-lg border border-amber/20 bg-amber/[0.06] px-3 py-2 text-[12px] leading-relaxed text-amber/85"
                >
                  {h}
                </p>
              ))}
              {hints < c.hints.length && !solved && (
                <button
                  onClick={openHint}
                  className="rounded-lg border border-white/12 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-white/50 transition-colors hover:border-amber/40 hover:text-amber"
                >
                  open hint {hints + 1} · −20% points
                </button>
              )}
              {hints >= c.hints.length && !solved && (
                <button
                  onClick={reveal}
                  className="rounded-lg border border-ember/30 bg-ember/[0.08] py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ember transition-colors hover:bg-ember/15"
                >
                  reveal the flag and walkthrough
                </button>
              )}
              {solved && !revealed && (
                <button
                  onClick={reveal}
                  className="rounded-lg border border-white/12 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-white/40 hover:text-white/70"
                >
                  show the walkthrough
                </button>
              )}
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-white/25">
              Hints are cumulative and never expire. Nothing here can stop you finishing.
            </p>
          </div>

          <Toolbox />
        </div>
      </div>

      <WorksCited kind="ctf" entry={c} />

      <div className="mt-12 flex justify-end border-t border-white/[0.07] pt-8">
        <Link
          to="/ctf/$challengeId"
          params={{ challengeId: next.id }}
          className="rounded-full border border-white/12 px-5 py-2.5 text-[12.5px] text-foreground/85 transition-colors hover:border-ember/40 hover:text-ember"
        >
          Next challenge: {next.title}
        </Link>
      </div>
    </div>
  );
}