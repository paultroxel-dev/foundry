import { useEffect, useRef, useState } from "react";
import { Check, Play, RotateCcw, SkipForward, X } from "lucide-react";
import { recordDrill, useProgress } from "@/lib/progress";

const norm = (s) =>
  String(s || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/^0x/, "");

export default function DrillRunner({ drill }) {
  const { drillState } = useProgress();
  const prev = drillState(drill.id);

  const [phase, setPhase] = useState("idle");
  const [q, setQ] = useState(null);
  const [input, setInput] = useState("");
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [left, setLeft] = useState(drill.seconds);
  const [feedback, setFeedback] = useState(null);
  const inputRef = useRef(null);
  const timerRef = useRef(null);

  const next = () => {
    setQ(drill.generate());
    setInput("");
    setFeedback(null);
    if (inputRef.current) inputRef.current.focus();
  };

  const start = () => {
    setPhase("running");
    setHits(0);
    setMisses(0);
    setStreak(0);
    setBestStreak(0);
    setLeft(drill.seconds);
    next();
  };

  useEffect(() => {
    if (phase !== "running") return;
    const id = setInterval(() => setLeft((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase === "running" && left === 0) {
      setPhase("done");
      const total = hits + misses;
      recordDrill(drill.id, {
        score: hits,
        accuracy: total ? Math.round((hits / total) * 100) : 0,
      });
    }
  }, [left, phase, hits, misses, drill.id]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const grade = (value) => {
    if (!q) return;
    let ok;
    if (q.numeric) {
      const v = parseFloat(String(value).replace(/[^0-9.]/g, ""));
      ok = Number.isFinite(v) && Math.abs(v - parseFloat(q.answer)) <= (q.tolerance || 0);
    } else {
      const target = norm(q.answer);
      const alts = (q.alt || []).map(norm);
      const got = norm(value);
      ok = got === target || alts.includes(got);
    }
    setFeedback({ ok, answer: q.answer });
    if (ok) {
      setHits((h) => h + 1);
      setStreak((s) => {
        const ns = s + 1;
        setBestStreak((b) => Math.max(b, ns));
        return ns;
      });
    } else {
      setMisses((m) => m + 1);
      setStreak(0);
    }
    timerRef.current = setTimeout(() => {
      if (phase === "running") next();
    }, 520);
  };

  const submit = (e) => {
    e.preventDefault();
    if (!input.trim() || feedback) return;
    grade(input);
  };

  const skip = () => {
    if (!q || feedback) return;
    setFeedback({ ok: false, answer: q.answer, skipped: true });
    setMisses((m) => m + 1);
    setStreak(0);
    timerRef.current = setTimeout(() => {
      if (phase === "running") next();
    }, 700);
  };

  const total = hits + misses;

  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.09] bg-gradient-to-b from-panel/80 to-ink/70">
      <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-3">
        <div>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-amber/70">
            drill · {drill.seconds}s
          </p>
          <p className="mt-0.5 font-heading text-[14px] text-foreground">{drill.title}</p>
        </div>
        <div className="flex items-center gap-4 font-mono text-[11px]">
          <span className="text-white/35">
            best <span className="text-amber">{prev?.best ?? 0}</span>
          </span>
          <span className={left <= 10 && phase === "running" ? "text-ember" : "text-white/60"}>
            {left}s
          </span>
        </div>
      </div>

      <div className="h-[3px] w-full bg-white/[0.06]">
        <div
          className={`h-full transition-all duration-1000 ${left <= 10 ? "bg-ember" : "bg-amber"}`}
          style={{ width: `${(left / drill.seconds) * 100}%` }}
        />
      </div>

      <div className="p-5">
        {phase === "idle" && (
          <div className="grid gap-4">
            <p className="max-w-lg text-[13.5px] leading-relaxed text-muted-foreground">
              {drill.blurb}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={start}
                className="inline-flex items-center gap-2 rounded-full bg-amber px-5 py-2.5 text-[13px] font-medium text-ink transition-transform hover:-translate-y-0.5"
              >
                <Play className="h-4 w-4" /> Start {drill.seconds}s drill
              </button>
              {prev?.best > 0 && (
                <span className="inline-flex items-center rounded-full border border-white/10 px-4 py-2.5 font-mono text-[11px] text-white/45">
                  best {prev.best} · {prev.accuracy}% accuracy · {prev.reps} runs
                </span>
              )}
            </div>
          </div>
        )}

        {phase === "running" && q && (
          <div className="grid gap-4">
            <div className="flex items-center gap-4 font-mono text-[11px]">
              <span className="text-mint">{hits} correct</span>
              <span className="text-white/30">{misses} missed</span>
              <span className="text-amber">streak {streak}</span>
              <span className="ml-auto text-white/25">{total} answered</span>
            </div>

            <div
              className={`rounded-xl border px-5 py-7 text-center transition-colors ${
                feedback
                  ? feedback.ok
                    ? "border-mint/40 bg-mint/[0.08]"
                    : "border-ember/40 bg-ember/[0.08]"
                  : "border-white/[0.08] bg-[#07080c]"
              }`}
            >
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/30">
                {q.format}
              </p>
              <p className="mt-3 font-heading text-[19px] leading-snug text-foreground">{q.prompt}</p>
              {feedback && !feedback.ok && (
                <p className="mt-3 font-mono text-[12px] text-ember">answer: {feedback.answer}</p>
              )}
            </div>

            <form onSubmit={submit} className="flex gap-2">
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                autoComplete="off"
                spellCheck={false}
                className="flex-1 rounded-lg border border-white/12 bg-[#07080c] px-4 py-3 font-mono text-[14px] text-foreground outline-none focus:border-amber/50"
                placeholder="type the answer, enter to submit"
                aria-label="Answer"
              />
              <button
                type="submit"
                className="flex w-14 items-center justify-center rounded-lg bg-amber text-ink transition-colors hover:bg-amber/85"
                aria-label="Submit answer"
              >
                {feedback ? feedback.ok ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" /> : <Check className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={skip}
                className="flex w-12 items-center justify-center rounded-lg border border-white/12 text-white/40 hover:text-white/70"
                aria-label="Skip"
              >
                <SkipForward className="h-4 w-4" />
              </button>
            </form>

            <p className="text-[11.5px] leading-relaxed text-white/30">hint · {q.hint}</p>
          </div>
        )}

        {phase === "done" && (
          <div className="grid gap-4">
            <div className="grid grid-cols-3 gap-3">
              {[
                ["correct", hits, "text-mint"],
                ["missed", misses, "text-ember"],
                ["accuracy", `${total ? Math.round((hits / total) * 100) : 0}%`, "text-amber"],
              ].map(([label, value, color]) => (
                <div key={label} className="rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3">
                  <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">
                    {label}
                  </p>
                  <p className={`mt-1 font-heading text-2xl ${color}`}>{value}</p>
                </div>
              ))}
            </div>
            <p className="text-[13px] text-muted-foreground">
              Best streak {bestStreak}. {hits >= (prev?.best ?? 0) && hits > 0 ? "That is a new personal best." : "Run it again: the point is reflex, not score."}
            </p>
            <div className="flex gap-2">
              <button
                onClick={start}
                className="inline-flex items-center gap-2 rounded-full bg-amber px-5 py-2.5 text-[13px] font-medium text-ink"
              >
                <RotateCcw className="h-4 w-4" /> Again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}