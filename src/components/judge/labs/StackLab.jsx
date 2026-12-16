import { useState } from "react";
import { cn } from "@/lib/utils";

/** Each step is a whole machine state, so nothing has to be simulated at runtime. */
const STEPS = [
  { insn: "_start", note: "The kernel jumps here with no return address on the stack.", rsp: 0x7ff8, rax: "-", rbx: "-", stack: [] },
  { insn: "push 5", note: "The stack grows down: rsp decreases by 8 and the value is written there.", rsp: 0x7ff0, rax: "-", rbx: "-", stack: [5] },
  { insn: "push 7", note: "Two values on the stack, the newest at the lowest address.", rsp: 0x7fe8, rax: "-", rbx: "-", stack: [5, 7] },
  { insn: "pop rax", note: "The newest value comes off first. Last in, first out.", rsp: 0x7ff0, rax: "7", rbx: "-", stack: [5] },
  { insn: "pop rbx", note: "Now the stack is empty again and both registers hold what you pushed.", rsp: 0x7ff8, rax: "7", rbx: "5", stack: [] },
  { insn: "ret", note: "ret pops an address and jumps to it. Here there is none: this is why _start ends with the exit syscall.", rsp: 0x8000, rax: "7", rbx: "5", stack: [] },
];

export default function StackLab() {
  const [step, setStep] = useState(0);
  const state = STEPS[step];

  return (
    <div className="rounded-xl border border-white/[0.08] bg-background/60 p-3">
      <div className="flex flex-wrap items-center gap-2">
        {STEPS.map((entry, index) => (
          <button
            key={entry.insn}
            type="button"
            onClick={() => setStep(index)}
            className={cn(
              "rounded border px-2 py-0.5 font-mono text-[9.5px]",
              index === step ? "border-mint/50 bg-mint/15 text-mint" : "border-white/10 text-white/30 hover:text-white/60"
            )}
          >
            {entry.insn}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setStep(0)}
          className="ml-auto rounded-full border border-white/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-white/30 hover:text-white/60"
        >
          reset
        </button>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/25">stack</p>
          <div className="mt-1 grid gap-1">
            {state.stack.length === 0 && (
              <p className="rounded border border-dashed border-white/10 px-2 py-3 text-center font-mono text-[10px] text-white/25">
                empty
              </p>
            )}
            {[...state.stack].reverse().map((value, position) => (
              <p
                key={`${value}-${position}`}
                className={cn(
                  "rounded border px-2 py-1 font-mono text-[11px]",
                  position === 0 ? "border-mint/40 bg-mint/10 text-mint" : "border-white/10 text-white/50"
                )}
              >
                {value} {position === 0 && <span className="text-[8px] uppercase tracking-[0.14em] text-mint/60">top</span>}
              </p>
            ))}
          </div>
        </div>

        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/25">registers</p>
          <div className="mt-1 grid gap-1 font-mono text-[11px]">
            <p className="flex justify-between rounded border border-white/10 px-2 py-1">
              <span className="text-white/35">rsp</span>
              <span className="text-mint">0x{state.rsp.toString(16)}</span>
            </p>
            <p className="flex justify-between rounded border border-white/10 px-2 py-1">
              <span className="text-white/35">rax</span>
              <span className="text-foreground/70">{state.rax}</span>
            </p>
            <p className="flex justify-between rounded border border-white/10 px-2 py-1">
              <span className="text-white/35">rbx</span>
              <span className="text-foreground/70">{state.rbx}</span>
            </p>
          </div>
        </div>
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-white/35">
        <span className="font-mono text-mint/70">{state.insn}</span> — {state.note}
      </p>

      <div className="mt-2 flex gap-2">
        <button
          type="button"
          onClick={() => setStep((n) => Math.max(0, n - 1))}
          disabled={step === 0}
          className="rounded-full border border-white/10 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-white/40 hover:text-white/70 disabled:opacity-30"
        >
          back
        </button>
        <button
          type="button"
          onClick={() => setStep((n) => Math.min(STEPS.length - 1, n + 1))}
          disabled={step === STEPS.length - 1}
          className="rounded-full border border-mint/30 bg-mint/10 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-mint hover:bg-mint/20 disabled:opacity-30"
        >
          step
        </button>
      </div>
    </div>
  );
}