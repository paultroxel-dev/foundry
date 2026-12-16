import { useState } from "react";
import { CheckCircle2, Play, TriangleAlert } from "lucide-react";
import CodeText from "@/components/judge/CodeText";
import JudgeEditor from "@/components/judge/JudgeEditor";
import JudgeWidget from "@/components/judge/JudgeWidget";
import RunResults from "@/components/judge/RunResults";
import { useJudge } from "@/lib/judgeRun";
import { cn } from "@/lib/utils";

/** The teaching step that comes before a batch of exercises: read, run, then answer one question. */
export default function ModuleLearn({ module, language, learned, onLearned, tidbit }) {
  const { execute, running, result, error, isAuthenticated } = useJudge();
  const [picked, setPicked] = useState(null);
  const example = module.teach.example;
  const check = module.teach.check;
  const answered = picked === check.answer;

  const runExample = () => {
    if (!isAuthenticated) return;
    execute(language, example.code, [{ stdin: example.stdin, expected: example.expected }]);
  };

  return (
    <section className="rounded-2xl border border-mint/20 bg-mint/[0.03] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-mint/70">learn this first</p>
        {learned && (
          <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.12em] text-mint">
            <CheckCircle2 className="h-3 w-3" /> done
          </span>
        )}
      </div>

      <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-foreground/75">
        <CodeText>{module.teach.lead}</CodeText>
      </p>

      <ul className="mt-3 grid gap-1.5">
        {module.teach.points.map((point) => (
          <li key={point} className="flex gap-2 text-[12.5px] leading-relaxed text-foreground/60">
            <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-mint/60" />
            <CodeText>{point}</CodeText>
          </li>
        ))}
      </ul>

      {tidbit && (
        <div className="mt-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2.5">
          <p className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-white/25">on the job</p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-foreground/55">{tidbit}</p>
        </div>
      )}

      {module.widget && <JudgeWidget name={module.widget} />}

      <div className="mt-4 rounded-xl border border-white/[0.07] bg-background/60 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">{example.caption}</p>
          <button
            type="button"
            onClick={runExample}
            disabled={running}
            className="inline-flex items-center gap-1.5 rounded-full border border-mint/30 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-mint hover:bg-mint/10 disabled:opacity-40"
          >
            <Play className="h-2.5 w-2.5" /> run it
          </button>
        </div>
        <div className="mt-2">
          <JudgeEditor value={example.code} onChange={() => {}} readOnly minHeight="min-h-[120px]" />
        </div>
        <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-white/25">expected output</p>
        <pre className="mt-1 whitespace-pre-wrap rounded-lg bg-background px-2 py-1.5 font-mono text-[11px] text-mint/70">
          {example.expected}
        </pre>
        <div className="mt-2">
          <RunResults result={result} error={error} running={running} />
        </div>
      </div>

      <p className="mt-4 flex gap-2 rounded-xl border border-amber/25 bg-amber/[0.04] px-3 py-2.5 text-[12.5px] leading-relaxed text-amber/80">
        <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <CodeText>{module.teach.gotcha}</CodeText>
      </p>

      <div className="mt-4">
        <p className="text-[13px] font-medium text-foreground/85">
          <CodeText>{check.q}</CodeText>
        </p>
        <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
          {check.options.map((option, index) => (
            <button
              key={option}
              type="button"
              onClick={() => {
                setPicked(index);
                if (index === check.answer) onLearned();
              }}
              className={cn(
                "rounded-lg border px-3 py-2 text-left text-[12.5px] transition-colors",
                answered && index === check.answer
                  ? "border-mint/40 bg-mint/10 text-mint"
                  : picked === index
                    ? "border-ember/40 text-ember"
                    : "border-white/10 text-foreground/65 hover:border-mint/30 hover:text-mint"
              )}
            >
              {option}
            </button>
          ))}
        </div>
        {answered ? (
          <p className="mt-2 text-[12.5px] leading-relaxed text-mint/70">{check.why}</p>
        ) : picked !== null ? (
          <p className="mt-2 text-[12.5px] leading-relaxed text-ember/80">not that one. read the points above again.</p>
        ) : null}
      </div>
    </section>
  );
}