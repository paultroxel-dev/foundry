import { Check, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";

const VERDICT = {
  accepted: { label: "accepted", tone: "border-mint/40 bg-mint/[0.07] text-mint" },
  wrong: { label: "wrong answer", tone: "border-amber/40 bg-amber/[0.07] text-amber" },
  compile: { label: "compilation error", tone: "border-ember/40 bg-ember/[0.07] text-ember" },
  runtime: { label: "runtime error", tone: "border-ember/40 bg-ember/[0.07] text-ember" },
};

/** The verdict, the failing case, and what the program actually printed. */
export default function RunResults({ result, error, running }) {
  if (running) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-panel/30 px-3 py-3 font-mono text-[10.5px] uppercase tracking-[0.14em] text-white/40">
        <Loader2 className="h-3.5 w-3.5 animate-spin text-mint" /> running the test cases
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-ember/30 bg-ember/[0.05] px-3 py-3 text-[12.5px] leading-relaxed text-ember/90">
        {error}
      </div>
    );
  }

  if (!result) return null;

  const verdict = VERDICT[result.verdict] || VERDICT.wrong;

  return (
    <div className="grid gap-2">
      <div className={cn("flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2.5", verdict.tone)}>
        <span className="font-mono text-[10.5px] uppercase tracking-[0.16em]">{verdict.label}</span>
        <span className="font-mono text-[10.5px] text-white/45">
          {result.passed}/{result.total} cases
        </span>
      </div>

      {result.compileOutput && (
        <pre className="max-h-52 overflow-auto rounded-xl border border-white/[0.07] bg-background px-3 py-2.5 font-mono text-[11px] leading-relaxed text-ember/80">
          {result.compileOutput}
        </pre>
      )}

      {result.cases.map((test, index) => (
        <div key={index} className="rounded-xl border border-white/[0.07] bg-panel/20 px-3 py-2.5">
          <div className="flex items-center gap-2">
            {test.passed ? <Check className="h-3.5 w-3.5 text-mint" /> : <X className="h-3.5 w-3.5 text-ember" />}
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/40">
              case {index + 1} · {test.passed ? "passed" : test.status === "Accepted" ? "wrong output" : test.status}
            </span>
            {test.time && <span className="ml-auto font-mono text-[9.5px] text-white/25">{test.time}s</span>}
          </div>

          {!test.passed && (
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <div>
                <p className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-white/25">expected</p>
                <pre className="mt-1 max-h-32 overflow-auto whitespace-pre-wrap rounded-lg bg-background px-2 py-1.5 font-mono text-[11px] text-mint/80">
                  {test.expected || "(no output)"}
                </pre>
              </div>
              <div>
                <p className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-white/25">your output</p>
                <pre className="mt-1 max-h-32 overflow-auto whitespace-pre-wrap rounded-lg bg-background px-2 py-1.5 font-mono text-[11px] text-ember/80">
                  {test.stdout || "(no output)"}
                </pre>
              </div>
            </div>
          )}

          {test.stderr && (
            <pre className="mt-2 max-h-32 overflow-auto whitespace-pre-wrap rounded-lg bg-background px-2 py-1.5 font-mono text-[11px] text-ember/70">
              {test.stderr}
            </pre>
          )}
        </div>
      ))}
    </div>
  );
}