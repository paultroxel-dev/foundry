import { useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import Frame from "./Frame";

function matches(input, answer) {
  const a = String(answer).trim().toLowerCase().replace(/[−–]/g, "-").replace(/\s+/g, "");
  const i = String(input).trim().toLowerCase().replace(/[−–]/g, "-").replace(/\s+/g, "");
  if (!i) return false;
  if (a === i) return true;
  const na = Number(a.replace(/,/g, ""));
  const ni = Number(i.replace(/,/g, ""));
  if (Number.isFinite(na) && Number.isFinite(ni)) {
    return Math.abs(na - ni) <= Math.max(1e-9, Math.abs(na) * 0.02);
  }
  return false;
}

export default function AskLab({ q, a, choices, unit, e, hint, title }) {
  const [value, setValue] = useState("");
  const [picked, setPicked] = useState(null);
  const [state, setState] = useState("idle");
  const [tries, setTries] = useState(0);

  const isChoice = Array.isArray(choices) && choices.length > 0;
  const correct = isChoice ? picked === a : matches(value, a);

  const submit = () => {
    const ok = isChoice ? picked === a : matches(value, a);
    setState(ok ? "right" : "wrong");
    setTries((t) => t + 1);
  };

  const reset = () => {
    setState("idle");
    setValue("");
    setPicked(null);
    setTries(0);
  };

  return (
    <Frame
      label="check yourself"
      title={title || "One quick question before you move on"}
      hint={hint}
      right={state === "right" ? "correct" : "no marks lost"}
    >
      <p className="text-[13.5px] leading-relaxed text-foreground/80">{q}</p>

      {isChoice ? (
        <div className="mt-3 grid gap-1.5">
          {choices.map((c) => {
            const chosen = picked === c;
            const isRight = state !== "idle" && c === a;
            return (
              <button
                key={c}
                aria-label={c}
                onClick={() => {
                  setPicked(c);
                  setState("idle");
                }}
                className={[
                  "rounded-lg border px-3 py-2 text-left text-[12.5px] transition-colors",
                  isRight
                    ? "border-mint/50 bg-mint/[0.08] text-mint"
                    : chosen
                      ? "border-white/25 bg-white/[0.06] text-foreground"
                      : "border-white/[0.08] text-foreground/65 hover:border-white/20 hover:text-foreground",
                ].join(" ")}
              >
                {c}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input
            value={value}
            onChange={(e2) => {
              setValue(e2.target.value);
              setState("idle");
            }}
            onKeyDown={(e2) => e2.key === "Enter" && submit()}
            placeholder="your answer"
            aria-label="your answer"
            inputMode="decimal"
            className="w-40 rounded-lg border border-white/10 bg-ink px-3 py-2 font-mono text-[12.5px] text-foreground outline-none focus:border-mint/50"
          />
          {unit && <span className="font-mono text-[10.5px] text-white/35">{unit}</span>}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          onClick={submit}
          disabled={isChoice ? !picked : !value.trim()}
          className="rounded-full bg-mint px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink transition-opacity disabled:opacity-30"
        >
          check
        </button>
        {state !== "idle" && (
          <button
            onClick={reset}
            className="flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/40 hover:text-white/75"
          >
            <RotateCcw className="h-3 w-3" /> again
          </button>
        )}
        {state === "right" && (
          <span className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.12em] text-mint">
            <Check className="h-3 w-3" /> right
          </span>
        )}
        {state === "wrong" && (
          <span className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ember">
            <X className="h-3 w-3" /> not yet
          </span>
        )}
      </div>

      {(state === "right" || tries >= 2) && (
        <p className="mt-3 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2 text-[12.5px] leading-relaxed text-foreground/70">
          {e}
        </p>
      )}
      {state === "wrong" && tries === 1 && hint && (
        <p className="mt-3 font-mono text-[10.5px] uppercase tracking-[0.1em] text-amber/70">
          hint: {hint}
        </p>
      )}
    </Frame>
  );
}