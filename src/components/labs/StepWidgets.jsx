import { useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import { cn } from "@/lib/utils";

function Shell({ children, state, footer }) {
  return (
    <div className="mt-4 rounded-xl border border-white/[0.08] bg-ink/50 p-4">
      {children}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3">
        <span
          className={cn(
            "font-mono text-[9.5px] uppercase tracking-[0.14em]",
            state === "right" ? "text-mint" : state === "wrong" ? "text-ember" : "text-white/25"
          )}
        >
          {state === "right" ? "matches the bench" : state === "wrong" ? "not what the bench shows" : "no answer yet"}
        </span>
        {footer}
      </div>
    </div>
  );
}

export function ChoiceWidget({ step, onDone }) {
  const [picked, setPicked] = useState(null);
  const correct = picked === step.answer;

  return (
    <Shell
      state={picked === null ? "idle" : correct ? "right" : "wrong"}
      footer={
        picked !== null && !correct ? (
          <button
            onClick={() => setPicked(null)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/45 hover:text-white/80"
          >
            <RotateCcw className="h-3 w-3" /> try again
          </button>
        ) : null
      }
    >
      <p className="text-[13.5px] leading-relaxed text-foreground/85">{step.q}</p>
      <div className="mt-3 grid gap-2">
        {step.options.map((o, i) => {
          const isPicked = picked === i;
          const reveal = picked !== null;
          return (
            <button
              key={o}
              aria-label={o}
              onClick={() => {
                setPicked(i);
                if (i === step.answer) onDone();
              }}
              className={cn(
                "flex items-start gap-2.5 rounded-lg border px-3 py-2 text-left text-[12.5px] leading-relaxed transition-colors",
                !reveal && "border-white/[0.08] text-foreground/70 hover:border-mint/30 hover:text-foreground",
                reveal && i === step.answer && "border-mint/45 bg-mint/[0.07] text-mint",
                reveal && isPicked && i !== step.answer && "border-ember/45 bg-ember/[0.06] text-ember",
                reveal && !isPicked && i !== step.answer && "border-white/[0.05] text-white/30"
              )}
            >
              <span className="mt-0.5 shrink-0">
                {reveal && i === step.answer ? (
                  <Check className="h-3.5 w-3.5" />
                ) : reveal && isPicked ? (
                  <X className="h-3.5 w-3.5" />
                ) : (
                  <span className="font-mono text-[10px] text-white/30">{String.fromCharCode(65 + i)}</span>
                )}
              </span>
              {o}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <p className="mt-3 border-l-2 border-mint/40 pl-3 text-[12px] leading-relaxed text-white/45">
          {step.why}
        </p>
      )}
    </Shell>
  );
}

export function DialWidget({ step, onDone }) {
  const start = Math.round((step.min + step.max) / 2 * 10) / 10;
  const [value, setValue] = useState(start);
  const [checked, setChecked] = useState(false);
  const correct = Math.abs(value - step.target) <= step.tol;

  return (
    <Shell
      state={checked ? (correct ? "right" : "wrong") : "idle"}
      footer={
        <button
          onClick={() => {
            setChecked(true);
            if (correct) onDone();
          }}
          className="rounded-full bg-mint px-4 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink hover:bg-mint/85"
        >
          read the instrument
        </button>
      }
    >
      <p className="text-[13.5px] leading-relaxed text-foreground/85">{step.q}</p>
      <div className="mt-4 flex items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">{step.label}</p>
          <p className="mt-1 font-heading text-[26px] leading-none tracking-tight text-mint">
            {value}
            <span className="ml-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-white/40">
              {step.unit}
            </span>
          </p>
        </div>
        <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
          {step.min}–{step.max} {step.unit}
        </span>
      </div>
      <input
        type="range"
        min={step.min}
        max={step.max}
        step={step.step}
        value={value}
        onChange={(e) => {
          setValue(Number(e.target.value));
          setChecked(false);
        }}
        className="mt-4 w-full accent-[#5eead4]"
        aria-label={step.label}
      />
      {checked && (
        <p className="mt-3 border-l-2 border-mint/40 pl-3 text-[12px] leading-relaxed text-white/45">
          {correct ? "Within tolerance. " : `Target is ${step.target} ${step.unit}. `}
          {step.why}
        </p>
      )}
    </Shell>
  );
}

export function NoteWidget({ step, onDone }) {
  const [text, setText] = useState("");
  const [revealed, setRevealed] = useState(false);

  return (
    <Shell
      state={revealed ? "right" : "idle"}
      footer={
        <button
          onClick={() => {
            setRevealed(true);
            onDone();
          }}
          disabled={text.trim().length < 3}
          className="rounded-full bg-mint px-4 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink transition-opacity disabled:opacity-30"
        >
          compare with the bench
        </button>
      }
    >
      <p className="text-[13.5px] leading-relaxed text-foreground/85">{step.q}</p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={step.placeholder}
        rows={3}
        className="mt-3 w-full resize-none rounded-lg border border-white/[0.08] bg-ink px-3 py-2 font-mono text-[12px] text-foreground/85 outline-none placeholder:text-white/20 focus:border-mint/40"
      />
      {revealed && (
        <p className="mt-3 border-l-2 border-mint/40 pl-3 text-[12px] leading-relaxed text-white/45">
          <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-mint/60">
            what the bench shows ·{" "}
          </span>
          {step.sample}
        </p>
      )}
    </Shell>
  );
}