import { Loader2 } from "lucide-react";
import { areaLabel } from "@/content/interview";

/** One question on the clock: prompt, what it is testing, and the answer box. */
export default function MockQuestion({ question, draft, onChange, onSubmit, busy, error }) {
  const short = draft.trim().length > 0 && draft.trim().length < 20;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="rounded-2xl border border-white/[0.08] bg-panel/40 p-5"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full border border-white/[0.1] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-white/40">
          {areaLabel(question.area)}
        </span>
        {question.levels.map((l) => (
          <span
            key={l}
            className="rounded-full border border-white/[0.07] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-white/25"
          >
            {l}
          </span>
        ))}
      </div>

      <h2 className="mt-4 font-heading text-[clamp(1.25rem,2.6vw,1.7rem)] font-medium leading-snug tracking-[-0.02em] text-foreground">
        {question.q}
      </h2>

      <p className="mt-3 border-l-2 border-amber/40 pl-3 text-[12.5px] leading-relaxed text-foreground/55">
        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-amber/70">
          what this is testing
        </span>
        <br />
        {question.why}
      </p>

      <label className="mt-4 grid gap-1.5">
        <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">
          your answer · {draft.trim().length} characters
        </span>
        <textarea
          value={draft}
          onChange={(e) => onChange(e.target.value)}
          rows={8}
          placeholder="Say it the way you would say it in the room. Name the mechanism, then the consequence."
          className="w-full resize-y rounded-lg border border-white/10 bg-ink/60 px-3 py-2 text-[13px] leading-relaxed text-foreground/85 outline-none placeholder:text-white/20 focus:border-mint/40"
        />
      </label>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="submit"
          disabled={busy || draft.trim().length < 20}
          className="flex items-center gap-1.5 rounded-full bg-mint px-4 py-1.5 text-[12.5px] font-medium text-ink transition-colors hover:bg-mint/85 disabled:opacity-40"
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
          {busy ? "marking it" : "score my answer"}
        </button>
        {short && (
          <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/25">
            a sentence or two, at least
          </span>
        )}
      </div>

      {error && (
        <p className="mt-3 rounded-lg border border-ember/35 bg-ember/[0.07] px-3 py-2 font-mono text-[10.5px] leading-relaxed text-ember/85">
          {error}
        </p>
      )}
    </form>
  );
}