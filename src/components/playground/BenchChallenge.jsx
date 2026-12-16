import { useState } from "react";
import { Check, Gauge, NotebookPen } from "lucide-react";
import PageHead from "@/components/playground/PageHead";
import { BENCH_CHALLENGES } from "@/content/playground";
import { addEntry } from "@/lib/benchLog";
import { cn } from "@/lib/utils";

const number = (value) => {
  const parsed = Number(String(value).replace(/[^0-9.\-]/g, ""));
  return Number.isFinite(parsed) ? parsed : null;
};

/** Read the instrument, enter the value, get told how you misread it. */
export default function BenchChallenge() {
  const [index, setIndex] = useState(0);
  const [value, setValue] = useState("");
  const [result, setResult] = useState(null);
  const [logged, setLogged] = useState(false);

  const challenge = BENCH_CHALLENGES[index];

  const pick = (i) => {
    setIndex(i);
    setValue("");
    setResult(null);
    setLogged(false);
  };

  const check = () => {
    const entered = number(value);
    if (entered === null) {
      setResult({ ok: false, text: "that is not a number" });
      return;
    }
    if (Math.abs(entered - challenge.expected) <= challenge.tolerance) {
      setResult({ ok: true, text: `right: ${challenge.expected} ${challenge.unit}` });
      return;
    }
    if (Math.abs(entered - challenge.misread.value) <= challenge.tolerance) {
      setResult({ ok: false, text: challenge.misread.why });
      return;
    }
    setResult({
      ok: false,
      text: `not it. ${challenge.hint}. The answer is in ${challenge.unit}.`,
    });
  };

  const log = () => {
    addEntry({
      device: challenge.title,
      tool: challenge.instrument,
      date: new Date().toISOString().slice(0, 10),
      summary: `${challenge.question} → ${challenge.expected} ${challenge.unit}`,
      notes: `Instrument read ${challenge.reading}. ${challenge.setup}`,
    });
    setLogged(true);
  };

  return (
    <PageHead
      kicker="measurement"
      title="Bench challenges"
      blurb="An instrument, a reading and one question. Enter the value you would write down, and if it is wrong the app names the mistake instead of just failing you."
      icon={Gauge}
    >
      <div className="flex flex-wrap gap-1.5">
        {BENCH_CHALLENGES.map((c, i) => (
          <button
            key={c.id}
            onClick={() => pick(i)}
            className={cn(
              "rounded-full border px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-colors",
              i === index
                ? "border-mint/40 bg-mint/[0.08] text-mint"
                : "border-white/[0.08] text-white/30 hover:border-white/25"
            )}
          >
            {c.title}
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-5">
          <div className="rounded-xl border border-white/[0.08] bg-ink/70 p-5">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/25">
                {challenge.instrument}
              </p>
              <span className="h-1.5 w-1.5 rounded-full bg-mint animate-pulse-soft" />
            </div>
            <p className="mt-3 font-mono text-[30px] leading-none tracking-tight text-mint">
              {challenge.reading}
            </p>
            <p className="mt-2 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
              as displayed
            </p>
          </div>

          <p className="mt-4 text-[13px] leading-relaxed text-foreground/60">{challenge.setup}</p>
          <p className="mt-2 text-[13px] font-medium text-foreground/85">{challenge.question}</p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              check();
            }}
            className="mt-4 flex flex-wrap items-center gap-2"
          >
            <input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="your reading"
              autoComplete="off"
              className="w-36 rounded-lg border border-white/10 bg-ink/60 px-3 py-2 font-mono text-[13px] text-foreground/85 outline-none placeholder:text-white/20 focus:border-mint/40"
            />
            <span className="font-mono text-[10px] text-white/30">{challenge.unit}</span>
            <button
              type="submit"
              className="rounded-full bg-mint px-4 py-1.5 text-[12.5px] font-medium text-ink hover:bg-mint/85"
            >
              check it
            </button>
          </form>

          {result && (
            <div
              className={cn(
                "mt-3 rounded-lg border px-3 py-2 font-mono text-[11px] leading-relaxed",
                result.ok
                  ? "border-mint/35 bg-mint/[0.06] text-mint/85"
                  : "border-ember/35 bg-ember/[0.06] text-ember/85"
              )}
            >
              {result.text}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-4">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
            your bench log
          </p>

          {result?.ok ? (
            <div className="mt-3 grid gap-2">
              <p className="text-[12.5px] leading-relaxed text-foreground/60">
                A correct reading is worth keeping. Log it and it appears in the bench log with the
                instrument and the setup that produced it.
              </p>
              {logged ? (
                <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-mint">
                  <Check className="h-3 w-3" /> logged
                </p>
              ) : (
                <button
                  onClick={log}
                  className="flex w-fit items-center gap-1.5 rounded-full border border-mint/40 bg-mint/10 px-3.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-mint"
                >
                  <NotebookPen className="h-3 w-3" /> log this measurement
                </button>
              )}
            </div>
          ) : (
            <p className="mt-3 text-[12.5px] leading-relaxed text-foreground/55">
              Get the reading right and you can log it. The point is the units: every wrong answer
              here is a real mistake people make with a probe in one hand.
            </p>
          )}
        </div>
      </div>
    </PageHead>
  );
}