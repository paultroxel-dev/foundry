import { useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import { useProgress } from "@/lib/progress";

export default function QuizRunner({ checkpoint }) {
  const { recordCheckpoint, checkpointState } = useProgress();
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const total = checkpoint.questions.length;
  const score = checkpoint.questions.reduce(
    (sum, q, i) => sum + (answers[i] === q.answer ? 1 : 0),
    0
  );
  const passMark = Math.round(total * (checkpoint.pass ?? 0.7));
  const passed = score >= passMark;
  const previous = checkpointState(checkpoint.id);

  const choose = (qi, oi) => {
    if (submitted) return;
    setAnswers((a) => ({ ...a, [qi]: oi }));
  };

  const submit = () => {
    setSubmitted(true);
    recordCheckpoint(checkpoint.id, { score, total, passed });
  };

  const retry = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-panel/40 px-4 py-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/35">
          {total} questions · {passMark} correct to pass
        </p>
        {previous && (
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-mint/60">
            best {previous.best}/{previous.total} · {previous.attempts} attempt
            {previous.attempts === 1 ? "" : "s"}
          </p>
        )}
      </div>

      <ol className="mt-6 grid gap-5">
        {checkpoint.questions.map((q, qi) => {
          const chosen = answers[qi];
          const right = submitted && chosen === q.answer;
          const wrong = submitted && chosen !== q.answer;
          return (
            <li
              key={qi}
              className={`rounded-2xl border p-5 transition-colors ${
                right
                  ? "border-mint/30 bg-mint/[0.04]"
                  : wrong
                    ? "border-ember/30 bg-ember/[0.04]"
                    : "border-white/[0.07] bg-panel/30"
              }`}
            >
              <div className="flex gap-3">
                <span className="font-mono text-[10px] text-white/25">
                  {String(qi + 1).padStart(2, "0")}
                </span>
                <p className="font-heading text-[15px] leading-snug tracking-tight text-foreground">
                  {q.q}
                </p>
              </div>

              <div className="mt-4 grid gap-2">
                {q.options.map((opt, oi) => {
                  const isChosen = chosen === oi;
                  const isAnswer = submitted && oi === q.answer;
                  return (
                    <button
                      key={oi}
                      onClick={() => choose(qi, oi)}
                      disabled={submitted}
                      className={`flex items-start gap-2.5 rounded-lg border px-3 py-2 text-left text-[13px] transition-colors ${
                        isAnswer
                          ? "border-mint/40 bg-mint/[0.08] text-foreground"
                          : isChosen
                            ? "border-white/20 bg-white/[0.05] text-foreground"
                            : "border-white/[0.07] text-foreground/70 hover:border-white/20"
                      }`}
                    >
                      <span className="mt-0.5 font-mono text-[10px] text-white/30">
                        {String.fromCharCode(65 + oi)}
                      </span>
                      {opt}
                      {isAnswer && <Check className="ml-auto h-3.5 w-3.5 shrink-0 text-mint" />}
                      {submitted && isChosen && !isAnswer && (
                        <X className="ml-auto h-3.5 w-3.5 shrink-0 text-ember" />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <p className="mt-3 border-t border-white/[0.06] pt-3 text-[12.5px] leading-relaxed text-white/50">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-mint/60">
                    why ·{" "}
                  </span>
                  {q.why}
                </p>
              )}
            </li>
          );
        })}
      </ol>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {!submitted ? (
          <button
            onClick={submit}
            disabled={Object.keys(answers).length !== total}
            className="rounded-full bg-mint px-5 py-2.5 text-[13px] font-medium text-ink transition-opacity hover:opacity-90 disabled:opacity-30"
          >
            Grade {total - Object.keys(answers).length === 0 ? "it" : `${total - Object.keys(answers).length} left`}
          </button>
        ) : (
          <>
            <div
              className={`rounded-full border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] ${
                passed
                  ? "border-mint/40 bg-mint/10 text-mint"
                  : "border-ember/40 bg-ember/10 text-ember"
              }`}
            >
              {score}/{total} · {passed ? "passed" : `needs ${passMark}`}
            </div>
            <button
              onClick={retry}
              className="flex items-center gap-2 rounded-full border border-white/12 px-4 py-2 text-[12.5px] text-foreground/80 transition-colors hover:border-mint/40"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Retry
            </button>
          </>
        )}
      </div>
    </div>
  );
}