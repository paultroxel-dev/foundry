import { ChevronDown, CornerDownRight, TriangleAlert } from "lucide-react";
import Markdown from "@/components/Markdown";
import { areaLabel } from "@/content/interview";

const LEVEL_STYLE = {
  intern: "border-azure/25 bg-azure/[0.06] text-azure/85",
  early: "border-mint/25 bg-mint/[0.06] text-mint/85",
  senior: "border-amber/25 bg-amber/[0.06] text-amber/85",
  staff: "border-violet/25 bg-violet/[0.06] text-violet/85",
};

const LEVEL_SHORT = { intern: "intern", early: "early", senior: "senior", staff: "staff" };

export default function QuestionCard({ q, open, onToggle, showArea = false }) {
  return (
    <article
      id={q.id}
      className="scroll-mt-32 overflow-hidden rounded-2xl border border-white/[0.07] bg-panel/40"
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-start gap-3 px-5 py-4 text-left transition-colors hover:bg-white/[0.02]"
      >
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-1.5">
            {showArea && (
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">
                {areaLabel(q.area)}
              </span>
            )}
            {q.levels.map((l) => (
              <span
                key={l}
                className={`rounded-full border px-2 py-[2px] font-mono text-[8.5px] uppercase tracking-[0.12em] ${
                  LEVEL_STYLE[l] || "border-white/15 text-white/40"
                }`}
              >
                {LEVEL_SHORT[l] || l}
              </span>
            ))}
          </span>
          <span className="mt-2 block font-heading text-[15px] font-medium leading-snug text-foreground">
            {q.q}
          </span>
        </span>
        <ChevronDown
          className={`mt-1 h-4 w-4 shrink-0 text-white/30 transition-transform ${
            open ? "rotate-180 text-mint/70" : ""
          }`}
        />
      </button>

      {open && (
        <div className="border-t border-white/[0.06] px-5 pb-5 pt-4">
          <p className="rounded-lg border border-white/[0.07] bg-ink/50 px-3 py-2 text-[12.5px] leading-relaxed text-foreground/60">
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-mint/70">
              what they are testing ·{" "}
            </span>
            {q.why}
          </p>

          <div className="mt-4 text-[13.5px] leading-relaxed [&_li]:mt-1 [&_ol]:mt-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mt-2 [&_strong]:text-foreground [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:pl-5">
            <Markdown compact>{q.answer}</Markdown>
          </div>

          {q.follow?.length > 0 && (
            <div className="mt-4 border-t border-white/[0.06] pt-3">
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">
                the follow-ups
              </p>
              <ul className="mt-1.5 grid gap-1">
                {q.follow.map((f) => (
                  <li
                    key={f}
                    className="flex items-start gap-1.5 text-[12.5px] leading-relaxed text-foreground/60"
                  >
                    <CornerDownRight className="mt-[3px] h-3 w-3 shrink-0 text-white/25" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {q.trap && (
            <p className="mt-3 flex items-start gap-1.5 text-[12.5px] leading-relaxed text-ember/75">
              <TriangleAlert className="mt-[2px] h-3.5 w-3.5 shrink-0" />
              <span>
                <span className="font-mono text-[9px] uppercase tracking-[0.12em]">the trap · </span>
                {q.trap}
              </span>
            </p>
          )}
        </div>
      )}
    </article>
  );
}