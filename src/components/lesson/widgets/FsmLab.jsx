import { useState } from "react";
import Frame from "./Frame";

const STATES = ["IDLE", "ADDR", "DATA", "DONE", "LOCKED"];
const INPUTS = ["START", "ADDR_OK", "ADDR_BAD", "BYTE", "STOP", "RESET"];

function next(state, input) {
  if (state === "LOCKED") return input === "RESET" ? "IDLE" : "LOCKED";
  if (state === "IDLE") return input === "START" ? "ADDR" : "IDLE";
  if (state === "ADDR") {
    if (input === "ADDR_OK") return "DATA";
    if (input === "ADDR_BAD") return "LOCKED";
    return "ADDR";
  }
  if (state === "DATA") {
    if (input === "BYTE") return "DATA";
    if (input === "STOP") return "DONE";
    return "DATA";
  }
  return "IDLE";
}

export default function FsmLab() {
  const [state, setState] = useState("IDLE");
  const [log, setLog] = useState([]);

  const fire = (input) => {
    const to = next(state, input);
    setLog((l) => [{ from: state, input, to }, ...l].slice(0, 6));
    setState(to);
  };

  const locked = state === "LOCKED";

  return (
    <Frame
      label="state machine"
      title="Drive the parser, then try to escape the locked state"
      hint="This is the machine from the lesson. Every input is legal; the question is what the machine does with it."
      right={state}
    >
      <div className="flex flex-wrap gap-1.5">
        {STATES.map((s) => (
          <span
            key={s}
            className={`rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.1em] ${
              state === s
                ? "border-mint/50 bg-mint/15 text-mint"
                : "border-white/10 bg-white/[0.02] text-white/30"
            }`}
          >
            {s}
          </span>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {INPUTS.map((i) => (
          <button
            key={i}
            onClick={() => fire(i)}
            className={`rounded-lg border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors ${
              locked && i !== "RESET"
                ? "border-ember/25 bg-ember/[0.06] text-ember/80 hover:bg-ember/15"
                : "border-white/12 bg-white/[0.03] text-foreground/75 hover:border-mint/40 hover:text-mint"
            }`}
          >
            {i}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-xl border border-white/[0.07] bg-ink/60 p-3">
        <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
          transition log
        </p>
        {log.length === 0 ? (
          <p className="mt-2 text-[11.5px] text-white/25">nothing fired yet</p>
        ) : (
          <div className="mt-2 grid gap-1 font-mono text-[10.5px] text-white/45">
            {log.map((l, i) => (
              <div key={i} className={i === 0 ? "text-foreground/80" : ""}>
                {`${l.from} -> ${l.to} on ${l.input}`}
                {l.from === "LOCKED" && l.to === "LOCKED" && (
                  <span className="ml-2 text-ember/70">ignored, fails closed</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {locked && (
        <p className="mt-3 rounded-lg border border-ember/25 bg-ember/[0.06] px-3 py-2 text-[11.5px] leading-relaxed text-ember/85">
          The machine is locked and no command gets out except an explicit reset. That is a security
          property, not a bug: a fail-open default here would be a vulnerability.
        </p>
      )}
    </Frame>
  );
}