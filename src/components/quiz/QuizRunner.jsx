import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, ChevronLeft, ChevronRight, Lightbulb, RotateCcw, X } from "lucide-react";
import MathInput from "./MathInput";
import Markdown from "@/components/Markdown";
import { gradeAnswer } from "@/lib/quiz";
import { recordQuizResult } from "@/lib/quizScores";
import { cn } from "@/lib/utils";

const LETTER = ["A", "B", "C", "D", "E", "F"];

const CONFIDENCE_LABEL = { low: "guessing", mid: "fairly sure", high: "certain" };

function QuestionBody({ q, value, onChange, disabled, onEnter }) {
  if (q.kind === "mc") {
    return (
      <div className="mt-4 grid gap-2">
        {q.choices.map((c, i) => {
          const chosen = value === c.id;
          const state = q.state;
          const tone =
            state && c.id === q.answer
              ? "border-mint/50 bg-mint/[0.08]"
              : state && chosen
                ? "border-ember/50 bg-ember/[0.08]"
                : chosen
                  ? "border-mint/40 bg-white/[0.05]"
                  : "border-white/[0.09] bg-white/[0.02] hover:border-white/20";
          return (
            <button
              key={c.id}
              type="button"
              disabled={disabled}
              onClick={() => onChange(c.id)}
              className={cn(
                "flex items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors",
                tone
              )}
            >
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-white/15 font-mono text-[10px] text-white/50">
                {state && c.id === q.answer ? (
                  <Check className="h-3 w-3 text-mint" />
                ) : state && chosen ? (
                  <X className="h-3 w-3 text-ember" />
                ) : (
                  LETTER[i]
                )}
              </span>
              <span className="min-w-0 text-[13.5px] leading-relaxed text-foreground/85">
                {c.text}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="mt-4">
      <MathInput value={value} onChange={onChange} disabled={disabled} onSubmit={onEnter} />
    </div>
  );
}

function Feedback({ q, result, confidence }) {
  if (!result) return null;
  return (
    <div
      className={cn(
        "mt-4 rounded-xl border px-4 py-3",
        result.correct ? "border-mint/30 bg-mint/[0.06]" : "border-ember/30 bg-ember/[0.06]"
      )}
    >
      <p
        className={cn(
          "flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.16em]",
          result.correct ? "text-mint" : "text-ember"
        )}
      >
        {result.correct ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
        {result.correct ? "correct" : "not quite"}
      </p>
      {confidence && (
        <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">
          you said: {CONFIDENCE_LABEL[confidence] || confidence}
        </p>
      )}
      <div className="mt-2 text-[13px] leading-relaxed text-foreground/75">
        <Markdown compact>{q.solution}</Markdown>
      </div>
      {!result.correct && q.remedial && (
        <div className="mt-3 border-t border-white/[0.08] pt-3">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-amber/80">
            the two-minute refresher
          </p>
          <div className="mt-1.5 text-[13px] leading-relaxed text-foreground/70">
            <Markdown compact>{q.remedial}</Markdown>
          </div>
        </div>
      )}
    </div>
  );
}

function Summary({ set, questions, results, answers, confidence = {}, onRetry }) {
  const correct = questions.filter((q) => results[q.id]?.correct).length;
  const percent = Math.round((correct / questions.length) * 100);
  const missed = questions.filter((q) => !results[q.id]?.correct);
  const wrongButSure = questions.filter(
    (q) => confidence[q.id] === "high" && !results[q.id]?.correct
  );

  return (
    <div>
      <div className="flex flex-wrap items-end gap-4">
        <p className="font-heading text-[44px] font-medium leading-none tracking-tight text-foreground">
          {percent}%
        </p>
        <p className="pb-1 font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">
          {correct} of {questions.length} correct
        </p>
      </div>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div
          className={cn("h-full rounded-full", percent >= 80 ? "bg-mint" : percent >= 50 ? "bg-amber" : "bg-ember")}
          style={{ width: `${percent}%` }}
        />
      </div>

      <p className="mt-4 text-[13.5px] leading-relaxed text-foreground/70">
        {percent === 100
          ? "Clean sweep. Move on, or take the exam for this track."
          : percent >= 70
            ? "Solid. Read the refreshers below and retake it once; the missed ideas are the ones that show up in the lab."
            : "Worth another pass. The refreshers below are short on purpose: read them, then retake it before moving on."}
      </p>

      {missed.length > 0 && (
        <div className="mt-6 grid gap-3">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/30">
            what to read again
          </p>
          {missed.map((q) => (
            <div key={q.id} className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
              <p className="text-[13px] leading-relaxed text-foreground/85">{q.prompt}</p>
              <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-white/30">
                you answered: {answers[q.id] ? String(answers[q.id]).slice(0, 80) : "—"}
              </p>
              <div className="mt-2 text-[12.5px] leading-relaxed text-foreground/65">
                <Markdown compact>{q.remedial || q.solution}</Markdown>
              </div>
            </div>
          ))}
        </div>
      )}

      {wrongButSure.length > 0 && (
        <div className="mt-6 rounded-xl border border-amber/30 bg-amber/[0.06] p-4">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-amber/80">
            you were certain and wrong
          </p>
          <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/70">
            These first: a wrong answer you were sure about is a wrong idea, not a slip.
          </p>
          <div className="mt-3 grid gap-3">
            {wrongButSure.map((q) => (
              <div key={q.id}>
                <p className="text-[12.5px] leading-relaxed text-foreground/85">{q.prompt}</p>
                <div className="mt-1 text-[12px] leading-relaxed text-foreground/60">
                  <Markdown compact>{q.remedial || q.solution}</Markdown>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-full bg-mint px-4 py-2 text-[13px] font-medium text-ink transition-colors hover:bg-mint/85"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Retake
        </button>
        {set.deeper && (
          <Link
            to={set.deeper.href}
            className="text-[13px] text-mint underline decoration-mint/30 underline-offset-2"
          >
            {set.deeper.label}
          </Link>
        )}
      </div>
    </div>
  );
}

/**
 * Quiz and exam runner. A quiz checks each answer as you go and hands you a
 * refresher when you miss; an exam holds every result until you submit.
 */
export default function QuizRunner({ set, mode, compact = false }) {
  const isExam = (mode || set.kind) === "exam";
  const questions = set.questions || [];
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [results, setResults] = useState({});
  const [finished, setFinished] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [confidence, setConfidence] = useState({});

  if (!questions.length) return null;

  const q = questions[index];
  const result = results[q.id];
  const value = answers[q.id] ?? "";
  const conf = confidence[q.id] || null;
  const answered = questions.filter((x) => String(answers[x.id] ?? "").trim()).length;
  const checked = !isExam && Boolean(result);

  const setAnswer = (next) => {
    if (checked) return;
    setAnswers((prev) => ({ ...prev, [q.id]: next }));
  };

  const check = () => {
    if (checked || !String(value).trim()) return;
    const graded = gradeAnswer(q, value);
    setResults((prev) => ({ ...prev, [q.id]: graded }));
    setShowHint(false);
  };

  const go = (delta) => {
    setShowHint(false);
    setIndex((i) => Math.max(0, Math.min(questions.length - 1, i + delta)));
  };

  const finish = () => {
    const all = {};
    for (const item of questions) {
      all[item.id] = results[item.id] || gradeAnswer(item, answers[item.id] ?? "");
    }
    setResults(all);
    setFinished(true);
    recordQuizResult(
      set.id,
      questions.filter((item) => all[item.id]?.correct).length,
      questions.length
    );
  };

  const retry = () => {
    setAnswers({});
    setResults({});
    setFinished(false);
    setIndex(0);
    setShowHint(false);
    setConfidence({});
  };

  const shell = compact
    ? "rounded-2xl border border-white/[0.08] bg-panel/40 p-5"
    : "rounded-2xl border border-white/[0.08] bg-panel/40 p-6 sm:p-7";

  if (finished) {
    return (
      <div className={shell}>
        <Summary
          set={set}
          questions={questions}
          results={results}
          answers={answers}
          confidence={confidence}
          onRetry={retry}
        />
      </div>
    );
  }

  return (
    <div className={shell}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/30">
            {isExam ? "exam" : "quiz"} · {questions.length} questions
          </p>
          <p className="mt-1 truncate font-heading text-[15px] text-foreground">{set.title}</p>
        </div>
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-mint/70">
          {index + 1} / {questions.length}
        </p>
      </div>

      <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-mint transition-all duration-300"
          style={{ width: `${((index + 1) / questions.length) * 100}%` }}
        />
      </div>

      <div className="mt-5">
        <div className="text-[14.5px] leading-relaxed text-foreground/90">
          <Markdown compact>{q.prompt}</Markdown>
        </div>

        <QuestionBody
          q={{ ...q, state: result }}
          value={value}
          onChange={setAnswer}
          disabled={checked}
          onEnter={isExam ? undefined : check}
        />

        {!isExam && !result && String(value).trim() && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
              how sure are you?
            </span>
            {Object.entries(CONFIDENCE_LABEL).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setConfidence((prev) => ({ ...prev, [q.id]: id }))}
                className={cn(
                  "rounded-full border px-2.5 py-1 font-mono text-[10px] transition-colors",
                  conf === id
                    ? "border-mint/45 bg-mint/10 text-mint"
                    : "border-white/10 text-white/35 hover:text-foreground"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {!isExam && !result && q.hint && (
          <div className="mt-3">
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/35 hover:text-amber"
            >
              <Lightbulb className="h-3 w-3" />
              {showHint ? "hide the hint" : "hint"}
            </button>
            {showHint && (
              <p className="mt-2 border-l-2 border-amber/40 pl-3 text-[12.5px] leading-relaxed text-foreground/65">
                {q.hint}
              </p>
            )}
          </div>
        )}

        {!isExam && <Feedback q={q} result={result} confidence={conf} />}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/[0.07] pt-4">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={index === 0}
          className="inline-flex items-center gap-1 rounded-full border border-white/10 px-3 py-1.5 text-[12px] text-white/60 transition-colors hover:text-foreground disabled:opacity-30"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          back
        </button>

        {!isExam && !checked && (
          <button
            type="button"
            onClick={check}
            disabled={!String(value).trim()}
            className="rounded-full bg-mint px-4 py-1.5 text-[12.5px] font-medium text-ink transition-colors hover:bg-mint/85 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Check answer
          </button>
        )}

        <div className="ml-auto flex items-center gap-2">
          {isExam && (
            <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
              {answered} answered
            </span>
          )}
          {index < questions.length - 1 ? (
            <button
              type="button"
              onClick={() => go(1)}
              className="inline-flex items-center gap-1 rounded-full border border-white/10 px-3 py-1.5 text-[12px] text-foreground/80 transition-colors hover:border-mint/40"
            >
              next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={finish}
              className="rounded-full bg-mint px-4 py-1.5 text-[12.5px] font-medium text-ink transition-colors hover:bg-mint/85"
            >
              {isExam ? "Submit exam" : "See result"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}