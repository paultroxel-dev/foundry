import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Eye, Lightbulb, Play, RotateCcw } from "lucide-react";
import CodeText from "@/components/judge/CodeText";
import JudgeEditor from "@/components/judge/JudgeEditor";
import RunResults from "@/components/judge/RunResults";
import { getExercise, trackExercises } from "@/content/judge";
import { readDraft, useJudgeProgress, writeDraft } from "@/lib/judgeProgress";
import { useJudge } from "@/lib/judgeRun";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/judge/$trackId_/$exerciseId")({
  head: () => ({
    meta: [{ title: "Exercise — Foundry online judge" }],
  }),
  component: ExercisePage,
});

function ExercisePage() {
  const { trackId, exerciseId } = Route.useParams();
  const found = getExercise(trackId, exerciseId);
  const { isSolved, markSolved } = useJudgeProgress();
  const { execute, running, result, error } = useJudge();
  const { isAuthenticated, navigateToLogin } = useAuth();
  const [code, setCode] = useState(found ? found.exercise.starter : "");
  const [hints, setHints] = useState(0);
  const [showSolution, setShowSolution] = useState(false);

  // Drafts live in the browser, so they are read after mount, never during render.
  useEffect(() => {
    if (!found) return;
    const draft = readDraft(found.exercise.id);
    if (draft) setCode(draft);
  }, [found?.exercise.id]);

  useEffect(() => {
    if (!found) return;
    const timer = setTimeout(() => writeDraft(found.exercise.id, code), 800);
    return () => clearTimeout(timer);
  }, [code, found?.exercise.id]);

  if (!found) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20">
        <p className="text-[13px] text-white/40">That exercise does not exist.</p>
        <Link to="/judge" className="mt-4 inline-block text-[13px] text-mint">
          Back to the judge
        </Link>
      </div>
    );
  }

  const { track, module, exercise } = found;
  const solved = isSolved(exercise.id);
  const all = trackExercises(track);
  const position = all.findIndex((entry) => entry.id === exercise.id);
  const next = all[position + 1] || null;

  const run = async () => {
    if (!isAuthenticated) {
      navigateToLogin();
      return;
    }
    const answer = await execute(
      track.language,
      code,
      exercise.tests.map((test) => ({ stdin: test.stdin, expected: test.expected }))
    );
    if (answer?.verdict === "accepted") markSolved(exercise.id);
  };

  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-10 lg:px-10">
      <Link
        to="/judge/$trackId"
        params={{ trackId: track.id }}
        className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30 hover:text-mint"
      >
        <ArrowLeft className="h-3 w-3" /> {track.title}
      </Link>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-3 border-b border-white/[0.07] pb-5">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-mint/70">
            {module.title} · {exercise.difficulty}
          </p>
          <h1 className="mt-2 font-heading text-[clamp(1.5rem,3vw,2.2rem)] font-medium tracking-[-0.02em] text-foreground">
            {exercise.title}
          </h1>
        </div>
        {solved && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-mint/30 bg-mint/10 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-mint">
            <Check className="h-3 w-3" /> solved
          </span>
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="min-w-0">
          <p className="text-[14px] leading-relaxed text-foreground/80">
            <CodeText>{exercise.prompt}</CodeText>
          </p>

          <p className="mt-3 rounded-xl border border-white/[0.07] bg-panel/25 px-3 py-2.5 font-mono text-[11px] leading-relaxed text-foreground/55">
            <CodeText>{exercise.io}</CodeText>
          </p>

          {module.use && (
            <p className="mt-3 border-l border-mint/25 pl-3 text-[12px] leading-relaxed text-foreground/45">
              {module.use}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setHints((n) => Math.min(n + 1, exercise.hints.length))}
              disabled={hints >= exercise.hints.length}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-white/40 hover:border-amber/30 hover:text-amber disabled:opacity-40"
            >
              <Lightbulb className="h-2.5 w-2.5" /> hint {Math.min(hints + 1, exercise.hints.length)}/{exercise.hints.length}
            </button>
            <button
              type="button"
              onClick={() => setShowSolution((value) => !value)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-white/40 hover:border-white/25 hover:text-white/70"
            >
              <Eye className="h-2.5 w-2.5" /> {showSolution ? "hide solution" : "solution"}
            </button>
          </div>

          {hints > 0 && (
            <ol className="mt-3 grid gap-1.5">
              {exercise.hints.slice(0, hints).map((hint, index) => (
                <li key={hint} className="flex gap-2 text-[12.5px] leading-relaxed text-amber/80">
                  <span className="font-mono text-[9px] text-white/25">{index + 1}</span>
                  <CodeText>{hint}</CodeText>
                </li>
              ))}
            </ol>
          )}

          {showSolution && (
            <pre className="mt-3 max-h-80 overflow-auto rounded-xl border border-white/[0.07] bg-background px-3 py-2.5 font-mono text-[11.5px] leading-relaxed text-mint/70">
              {exercise.solution}
            </pre>
          )}
        </div>

        <div className="min-w-0">
          <JudgeEditor value={code} onChange={setCode} onRun={run} />

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={run}
              disabled={running}
              className="inline-flex items-center gap-1.5 rounded-full bg-mint px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-primary-foreground hover:bg-mint/90 disabled:opacity-50"
            >
              <Play className="h-3 w-3" /> {running ? "running" : isAuthenticated ? "run tests" : "sign in to run"}
            </button>
            <button
              type="button"
              onClick={() => setCode(exercise.starter)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/40 hover:border-white/25 hover:text-white/70"
            >
              <RotateCcw className="h-3 w-3" /> starter
            </button>
            <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/20">
              {exercise.tests.length} test{exercise.tests.length > 1 ? "s" : ""} · ctrl+enter
            </span>
          </div>

          <div className="mt-3">
            <RunResults result={result} error={error} running={running} />
          </div>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-5">
        <Link
          to="/judge/$trackId"
          params={{ trackId: track.id }}
          className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30 hover:text-mint"
        >
          all modules
        </Link>
        {next && (
          <Link
            to="/judge/$trackId/$exerciseId"
            params={{ trackId: track.id, exerciseId: next.id }}
            className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-mint/80 hover:text-mint"
          >
            next: {next.title} <ArrowRight className="h-3 w-3" />
          </Link>
        )}
      </div>
    </div>
  );
}