import { useMemo, useState } from "react";
import { getExercise } from "@/content/judge";
import JudgeEditor from "@/components/judge/JudgeEditor";
import RunResults from "@/components/judge/RunResults";
import { useJudge } from "@/lib/judgeRun";
import { readDraft, useJudgeProgress, writeDraft } from "@/lib/judgeProgress";

const TRACKS = ["c", "cpp", "python", "asm"];

/** An inline judge exercise embedded in a lesson body via ::widget drill-c-types-1::. */
export default function Drill({ name }) {
  const parsed = useMemo(() => {
    const exerciseId = String(name || "").replace(/^drill-/, "");
    if (!exerciseId) return null;
    for (const trackId of TRACKS) {
      const found = getExercise(trackId, exerciseId);
      if (found) return found;
    }
    return null;
  }, [name]);

  const { execute, running, result, error } = useJudge();
  const { isSolved, markSolved } = useJudgeProgress();

  const [code, setCode] = useState(() => {
    if (!parsed) return "";
    return readDraft(`draft-${parsed.exercise.id}`) ?? parsed.exercise.starter;
  });

  if (!parsed) return null;
  const { track, module: mod, exercise } = parsed;

  const draftKey = `draft-${exercise.id}`;
  const solved = isSolved(exercise.id);

  const onChange = (value) => {
    setCode(value);
    writeDraft(draftKey, value);
  };

  const run = async () => {
    const answer = await execute(track.language, code, exercise.tests);
    if (answer?.verdict === "accepted") markSolved(exercise.id);
  };

  return (
    <div className="not-prose my-6 rounded-2xl border border-mint/20 bg-mint/[0.04] p-4 sm:p-5">
      <p className="mb-1 font-mono text-[9px] uppercase tracking-[0.16em] text-mint/60">
        drill · {mod.title}
      </p>
      <h4 className="mb-1 flex items-center gap-2 text-[15px] font-semibold text-foreground">
        {exercise.title}
        {solved && (
          <span className="rounded-full border border-mint/40 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-mint">
            solved
          </span>
        )}
      </h4>
      <p className="mb-1 text-[13.5px] leading-relaxed text-foreground/70">{exercise.prompt}</p>
      {exercise.io && <p className="mb-3 font-mono text-[11.5px] text-white/40">{exercise.io}</p>}
      <JudgeEditor value={code} onChange={onChange} onRun={run} />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          onClick={run}
          disabled={running}
          className="rounded-lg bg-mint px-4 py-1.5 text-[12.5px] font-medium text-black disabled:opacity-50"
        >
          {running ? "running…" : "run"}
        </button>
        {exercise.hints?.length > 0 && (
          <details className="ml-auto">
            <summary className="cursor-pointer text-[11.5px] text-white/40 hover:text-white/60">
              hints
            </summary>
            <div className="mt-1 text-[12.5px] text-foreground/70">
              {exercise.hints.map((h, i) => (
                <p key={i}>{h}</p>
              ))}
            </div>
          </details>
        )}
      </div>
      <div className="mt-3">
        <RunResults result={result} error={error} running={running} />
      </div>
      {result?.verdict === "accepted" && (
        <p className="mt-2 text-[13px] font-medium text-mint">
          correct — the concept above is now yours. keep scrolling.
        </p>
      )}
      {result && result.verdict !== "accepted" && exercise.solution && (
        <details className="mt-2">
          <summary className="cursor-pointer text-[11.5px] text-white/40 hover:text-white/60">
            stuck? reveal the solution
          </summary>
          <pre className="mt-2 max-h-[300px] overflow-auto rounded-lg border border-white/[0.08] bg-black/40 p-3 font-mono text-[12px] leading-relaxed text-foreground/80">
            {exercise.solution}
          </pre>
        </details>
      )}
    </div>
  );
}
