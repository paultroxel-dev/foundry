/**
 * One milestone, in plain words: how far the current stage is from finished.
 * No streak, no daily target, nothing to break by missing a day.
 */
export default function MilestoneLine({ stage, className = "" }) {
  if (!stage) return null;
  const left = Math.max(0, stage.total - stage.doneCount);

  return (
    <p className={`font-mono text-[10px] uppercase tracking-[0.12em] text-mint/70 ${className}`}>
      {left === 0
        ? `${stage.label} is finished`
        : `${left} ${left === 1 ? "step" : "steps"} from finishing ${stage.label}`}
    </p>
  );
}