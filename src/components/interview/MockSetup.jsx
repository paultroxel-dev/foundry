import { Play } from "lucide-react";
import FilterPills from "./FilterPills";
import { INTERVIEW_AREAS, INTERVIEW_LEVELS } from "@/content/interview";

const LEVEL_OPTIONS = INTERVIEW_LEVELS.map((l) => ({ id: l.id, label: l.label, hint: l.hint }));
const AREA_OPTIONS = [
  { id: "all", label: "everything" },
  ...INTERVIEW_AREAS.map((a) => ({ id: a.id, label: a.label })),
];

/** Chooses who is interviewing you, then starts a scored round. */
export default function MockSetup({
  level,
  area,
  onLevel,
  onArea,
  count,
  onStart,
  checking,
  signedIn,
  onSignIn,
}) {
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-5">
      <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-mint/70">round setup</p>
      <h2 className="mt-2 font-heading text-[20px] font-medium tracking-tight text-foreground">
        Answer out loud, in writing
      </h2>
      <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-foreground/60">
        Type the answer you would actually say. It is marked against the reference answer for that
        question at the level you choose, and the score carries through the round so you can see
        whether you are climbing or repeating the same gap.
      </p>

      <div className="mt-5 grid gap-3">
        <FilterPills label="level" options={LEVEL_OPTIONS} value={level} onChange={onLevel} />
        <FilterPills label="area" options={AREA_OPTIONS} value={area} onChange={onArea} />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        {checking ? (
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/25">
            checking your session
          </p>
        ) : signedIn ? (
          <button
            type="button"
            onClick={onStart}
            disabled={count === 0}
            className="flex items-center gap-1.5 rounded-full bg-mint px-4 py-1.5 text-[12.5px] font-medium text-ink transition-colors hover:bg-mint/85 disabled:opacity-40"
          >
            <Play className="h-3.5 w-3.5" />
            start the round · {count} question{count === 1 ? "" : "s"}
          </button>
        ) : (
          <button
            type="button"
            onClick={onSignIn}
            className="rounded-full bg-mint px-4 py-1.5 text-[12.5px] font-medium text-ink transition-colors hover:bg-mint/85"
          >
            Sign in to be scored
          </button>
        )}
        <span className="font-mono text-[9.5px] uppercase leading-relaxed tracking-[0.1em] text-white/25">
          {signedIn
            ? "each answer is marked by a model, so a score takes a few seconds"
            : "the marker runs a model, so it needs an account"}
        </span>
      </div>
    </div>
  );
}