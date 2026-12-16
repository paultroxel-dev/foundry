import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { trackExercises } from "@/content/judge";

const LANGUAGE_LABEL = { python: "python", c: "c", cpp: "c++", asm: "x86-64 asm" };

/** One language track on the judge index. */
export default function TrackCard({ track, solved }) {
  const exercises = trackExercises(track);
  const total = exercises.length;
  const done = exercises.filter((exercise) => solved[exercise.id]).length;
  const percent = total ? Math.round((done / total) * 100) : 0;

  return (
    <Link
      to="/judge/$trackId"
      params={{ trackId: track.id }}
      className="group flex flex-col rounded-2xl border border-white/[0.07] bg-panel/25 p-5 transition-colors hover:border-mint/30"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-[8.5px] uppercase tracking-[0.12em] text-white/40">
          {LANGUAGE_LABEL[track.language] || track.language}
        </span>
        <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">{track.level}</span>
      </div>

      <h3 className="mt-3 font-heading text-[19px] font-medium tracking-tight text-foreground group-hover:text-mint">
        {track.title}
      </h3>
      <p className="mt-2 flex-1 text-[12.5px] leading-relaxed text-foreground/55">{track.blurb}</p>

      <div className="mt-4 h-1 overflow-hidden rounded-full bg-white/[0.06]">
        <div className="h-full rounded-full bg-mint/70 transition-all" style={{ width: `${percent}%` }} />
      </div>
      <div className="mt-2 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">
        <span>
          {track.modules.length} modules · {total} exercises
        </span>
        <span className="inline-flex items-center gap-1 text-mint/70">
          {done}/{total} <ArrowRight className="h-3 w-3" />
        </span>
      </div>
    </Link>
  );
}