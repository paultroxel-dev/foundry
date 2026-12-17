import { useMemo, useState } from "react";
import { getExercise } from "@/content/judge";
import JudgeEditor from "@/components/judge/JudgeEditor";
import RunResults from "@/components/judge/RunResults";
import { useJudge } from "@/lib/judgeRun";
import { readDraft, useJudgeProgress, writeDraft } from "@/lib/judgeProgress";

/** Parse a ladder spec like "c:c-types-1,c-types-2,c-types-3" into exercises. */
function parseSpec(spec) {
  if (!spec) return [];
  const stripped = String(spec).replace(/^ladder-/, "");
  const [trackId, idsStr] = stripped.split(":");
  if (!trackId || !idsStr) return [];
  return idsStr
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean)
    .map((id) => getExercise(trackId, id))
    .filter(Boolean);
}

/**
 * The homework ladder: one problem visible at a time, the next unlocks on a
 * correct verdict. Placed in lesson bodies via ::widget ladder-c:<ids>:: or as
 * a course-end section. Progress persists via the judge progress system.
 */
export default function Ladder({ name }) {
  const exercises = useMemo(() => parseSpec(name), [name]);
  const { execute, running, result, error } = useJudge();
  const { isSolved, markSolved } = useJudgeProgress();

  const firstUnsolved = useMemo(
    () => exercises.findIndex((e) => !isSolved(e.exercise.id)),
    [exercises, isSolved]
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [code, setCode] = useState(() =>
    exercises.length === 0
      ? ""
      : readDraft(`draft-${exercises[0].exercise.id}`) ?? exercises[0].exercise.starter
  );

  if (exercises.length === 0) return null;

  const index = Math.max(0, exercises[firstUnsolved === -1 ? exercises.length - 1 : Math.min(activeIndex, firstUnsolved)]);
  const { track, module: mod, exercise } = exercises[index];
  const solvedCount = exercises.filter((e) => isSolved(e.exercise.id)).length;

  const draftKey = `draft-${exercise.id}`;
  const onChange = (value) => {
    setCode(value);
    writeDraft(draftKey, value);
  };

  const run = async () => {
    const answer = await execute(track.language, code, exercise.tests);
    if (answer?.verdict === "accepted") {
      markSolved(exercise.id);
      if (index < exercises.length - 1) {
        const next = index + 1;
        setActiveIndex(next);
        const nextDraft = readDraft(`draft-${exercises[next].exercise.id}`);
        setCode(nextDraft ?? exercises[next].exercise.starter);
      }
    }
  };

  return (
    <div className="not-prose my-6 rounded-2xl border border-violet/20 bg-violet/[0.04] p-4 sm:p-5">
      <p className="mb-1 font-mono text-[9px] uppercase tracking-[0.16em] text-violet/70">
        homework ladder
      </p>
      <h4 className="mb-1 text-[15px] font-semibold text-foreground">{mod.title} — the climb</h4>
      {/* progress ticks */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {exercises.map((e, i) => {
          const s = isSolved(e.exercise.id);
          const locked = i > Math.max(firstUnsolved, 0) && !s;
          return (
            <span
              key={e.exercise.id}
              className={`font-mono text-[10px] uppercase tracking-[0.1em] ${
                s
                  ? "rounded-full border border-mint/40 px-2 py-0.5 text-mint"
                  : locked
                    ? "rounded-full border border-white/10 px-2 py-0.5 text-white/25"
                    : "rounded-full border border-violet/40 px-2 py-0.5 text-violet"
              }`}
            >
              {s ? `✓ ${i + 1}` : locked ? `🔒 ${i + 1}` : i + 1}
            </span>
          );
        })}
        <span className="ml-auto self-center font-mono text-[10px] text-white/35">
          {solvedCount}/{exercises.length} cleared
        </span>
      </div>

      <p className="mb-1 text-[13.5px] leading-relaxed text-foreground/70">{exercise.prompt}</p>
      {exercise.io && <p className="mb-3 font-mono text-[11.5px] text-white/40">{exercise.io}</p>}
      <JudgeEditor value={code} onChange={onChange} onRun={run} />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          onClick={run}
          disabled={running}
          className="rounded-lg bg-violet px-4 py-1.5 text-[12.5px] font-medium text-white disabled:opacity-50"
        >
          {running ? "running…" : "submit"}
        </button>
        {isSolved(exercise.id) && (
          <span className="text-[12px] text-mint">cleared — on to the next rung</span>
        )}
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
      {solvedCount === exercises.length && (
        <p className="mt-2 text-[13px] font-medium text-mint">
          ladder cleared — muscle memory banked.
        </p>
      )}
    </div>
  );
}
