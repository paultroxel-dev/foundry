import { useMemo, useState } from "react";
import { requestMark } from "@/lib/scoreAnswer";
import { INTERVIEW_LEVELS, questionsFor } from "@/content/interview";
import { averageOf, bandFor, shuffle } from "@/lib/interviewScore";
import { useAuth } from "@/lib/AuthContext";
import MockSetup from "./MockSetup";
import MockQuestion from "./MockQuestion";
import MockResult from "./MockResult";
import MockSummary from "./MockSummary";

const ROUND = 5;

/** A scored round: setup, then one question at a time with the mark carried through. */
export default function MockSession() {
  const { isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();

  const [config, setConfig] = useState({ level: "early", area: "all" });
  const [queue, setQueue] = useState(null);
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState("");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const pool = useMemo(() => questionsFor(config), [config]);
  const levelLabel = INTERVIEW_LEVELS.find((l) => l.id === config.level)?.label || config.level;

  const start = () => {
    setQueue(shuffle(pool).slice(0, ROUND));
    setIndex(0);
    setDraft("");
    setResult(null);
    setHistory([]);
    setError(null);
  };

  const current = queue?.[index];

  const submit = async () => {
    if (!current || busy || draft.trim().length < 20) return;
    setBusy(true);
    setError(null);
    try {
      const answer = await requestMark({
        question: current.q,
        intent: current.why,
        reference: current.answer,
        trap: current.trap,
        level: levelLabel,
        answer: draft,
      });
      setResult(answer);
      setHistory((h) => [
        ...h,
        { id: current.id, q: current.q, score: answer.score, gaps: answer.gaps },
      ]);
    } catch (err) {
      setError(err?.message || "the marker could not answer just now");
    } finally {
      setBusy(false);
    }
  };

  const next = () => {
    setResult(null);
    setDraft("");
    setError(null);
    setIndex((i) => i + 1);
  };

  if (!queue) {
    return (
      <MockSetup
        level={config.level}
        area={config.area}
        onLevel={(level) => setConfig((c) => ({ ...c, level }))}
        onArea={(area) => setConfig((c) => ({ ...c, area }))}
        count={Math.min(pool.length, ROUND)}
        onStart={start}
        checking={isLoadingAuth}
        signedIn={isAuthenticated}
        onSignIn={() => navigateToLogin()}
      />
    );
  }

  if (index >= queue.length) {
    return <MockSummary history={history} total={queue.length} onAgain={() => setQueue(null)} />;
  }

  const average = averageOf(history);
  const band = bandFor(average);

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-panel/30 px-4 py-3">
        <div className="flex items-center gap-2">
          {queue.map((q, i) => (
            <span
              key={q.id}
              className={`h-1.5 w-6 rounded-full ${
                i < index ? "bg-mint" : i === index ? "bg-mint/40" : "bg-white/10"
              }`}
            />
          ))}
          <span className="ml-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/35">
            question {index + 1} of {queue.length} · {levelLabel}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">
            running
          </span>
          <span className={`font-mono text-[12px] ${band.tone}`}>
            {average == null ? "—" : average}
          </span>
          <span className={`font-mono text-[9px] uppercase tracking-[0.12em] ${band.tone}`}>
            {band.label}
          </span>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => setIndex(queue.length)}
              className="ml-2 rounded-full border border-white/[0.1] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-white/35 transition-colors hover:border-white/25 hover:text-white/60"
            >
              end round
            </button>
          )}
        </div>
      </div>

      <MockQuestion
        question={current}
        draft={draft}
        onChange={setDraft}
        onSubmit={submit}
        busy={busy}
        error={error}
      />

      {result && (
        <MockResult
          result={result}
          onNext={next}
          nextLabel={index + 1 >= queue.length ? "read the round" : "next question"}
        />
      )}
    </div>
  );
}