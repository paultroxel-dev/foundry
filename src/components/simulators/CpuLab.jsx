import { useMemo, useState } from "react";
import { Pause, Play, SkipForward } from "lucide-react";
import SimShell, { Readout } from "./SimShell";

const PRESETS = {
  sum: {
    label: "Sum 1..10",
    src: `; sum 1..10 into r0
  MOVI r0, 0
  MOVI r1, 1
loop:
  ADD  r0, r1
  MOVI r2, 1
  ADD  r1, r2
  MOVI r3, 11
  SUB  r3, r1
  JNZ  r3, loop
  OUT  r0
  HALT`,
  },
  multiply: {
    label: "3 × 7",
    src: `; multiply by repeated addition
  MOVI r0, 0
  MOVI r1, 3
  MOVI r2, 7
loop:
  ADD  r0, r1
  MOVI r3, 1
  SUB  r2, r3
  JNZ  r2, loop
  OUT  r0
  HALT`,
  },
  cipher: {
    label: "XOR cipher",
    src: `; one-byte XOR with key 0x5A
  MOVI r0, 0x41   ; 'A'
  MOVI r1, 0x5A   ; key
  XOR  r0, r1
  OUT  r0
  HALT`,
  },
};

function assemble(src) {
  const labels = {};
  const lines = src
    .split("\n")
    .map((l) => l.replace(/;.*$/, "").trim())
    .filter(Boolean);
  const prog = [];
  for (const line of lines) {
    if (line.endsWith(":")) {
      labels[line.slice(0, -1).trim()] = prog.length;
      continue;
    }
    const parts = line.split(/[\s,]+/);
    prog.push({ op: parts[0].toUpperCase(), args: parts.slice(1) });
  }
  return prog.map((ins) => ({
    ...ins,
    args: ins.args.map((a) => (labels[a] !== undefined ? String(labels[a]) : a)),
  }));
}

const RIDX = (x) => {
  const m = /^r([0-3])$/i.exec(x || "");
  return m ? Number(m[1]) : null;
};

function step(s, prog) {
  if (s.halted || s.pc >= prog.length) return { ...s, halted: true };
  const ins = prog[s.pc];
  const regs = [...s.regs];
  const R = RIDX;
  const V = (x) => {
    const r = R(x);
    if (r !== null) return regs[r] >>> 0;
    const n = Number(x);
    return Number.isFinite(n) ? n >>> 0 : 0;
  };
  let pc = s.pc + 1;
  let halted = false;
  let output = s.output;
  let z = s.z;

  switch (ins.op) {
    case "MOVI":
      if (R(ins.args[0]) !== null) regs[R(ins.args[0])] = V(ins.args[1]);
      break;
    case "ADD":
    case "SUB":
    case "AND":
    case "XOR": {
      const d = R(ins.args[0]);
      if (d !== null) {
        const a = regs[d] >>> 0;
        const b = V(ins.args[1]);
        let r = 0;
        if (ins.op === "ADD") r = (a + b) >>> 0;
        else if (ins.op === "SUB") r = (a - b) >>> 0;
        else if (ins.op === "AND") r = a & b;
        else r = a ^ b;
        regs[d] = r >>> 0;
        z = regs[d] === 0;
      }
      break;
    }
    case "JMP":
      pc = V(ins.args[0]);
      break;
    case "JNZ":
      if (V(ins.args[0]) !== 0) pc = V(ins.args[1]);
      break;
    case "OUT":
      output = (output ? output + " " : "") + "0x" + V(ins.args[0]).toString(16).toUpperCase();
      break;
    case "HALT":
      halted = true;
      break;
    default:
      break;
  }

  return { regs, pc, halted, output, z, executed: s.executed + 1 };
}

const initial = (prog) => ({
  regs: [0, 0, 0, 0],
  pc: 0,
  halted: false,
  output: "",
  z: true,
  executed: 0,
});

export default function CpuLab() {
  const [preset, setPreset] = useState("sum");
  const [src, setSrc] = useState(PRESETS.sum.src);
  const prog = useMemo(() => assemble(src), [src]);
  const [state, setState] = useState(() => initial(assemble(PRESETS.sum.src)));

  const loadPreset = (key) => {
    setPreset(key);
    setSrc(PRESETS[key].src);
    setState(initial(assemble(PRESETS[key].src)));
  };

  const edit = (text) => {
    setSrc(text);
    setState(initial(assemble(text)));
  };

  const one = () => setState((s) => step(s, prog));

  const run = () => {
    let s = state;
    for (let i = 0; i < 600 && !s.halted && s.pc < prog.length; i++) s = step(s, prog);
    setState(s);
  };

  const currentLine = state.pc;

  return (
    <SimShell
      subtitle="simulator · datapath"
      title="Four-register machine"
      onReset={() => setState(initial(prog))}
      footer={
        <span>
          Four registers, an ALU, a program counter and one flag. Every processor is this, with more
          of everything.
        </span>
      }
    >
      <div className="mb-4 flex flex-wrap gap-1.5">
        {Object.entries(PRESETS).map(([k, p]) => (
          <button
            key={k}
            onClick={() => loadPreset(k)}
            className={`rounded-full border px-3 py-1.5 font-mono text-[11px] transition-colors ${
              preset === k
                ? "border-mint/40 bg-mint/12 text-mint"
                : "border-white/10 text-white/45 hover:border-white/25 hover:text-white/75"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#07080c]">
          <div className="border-b border-white/[0.06] px-3 py-2 font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
            program
          </div>
          <div className="max-h-[240px] overflow-auto py-1">
            {prog.map((ins, i) => (
              <div
                key={i}
                className={`flex gap-3 px-3 py-[3px] font-mono text-[11.5px] ${
                  i === currentLine && !state.halted
                    ? "bg-mint/10 text-mint"
                    : i < currentLine
                    ? "text-white/25"
                    : "text-white/60"
                }`}
              >
                <span className="w-6 shrink-0 text-right opacity-40">{i}</span>
                <span className="w-12 shrink-0">{ins.op}</span>
                <span className="opacity-80">{ins.args.join(", ")}</span>
              </div>
            ))}
            {!prog.length && (
              <p className="px-3 py-4 font-mono text-[11px] text-white/30">
                no instructions — edit the source below
              </p>
            )}
          </div>
          <textarea
            value={src}
            onChange={(e) => edit(e.target.value)}
            spellCheck={false}
            className="h-[132px] w-full resize-none border-t border-white/[0.07] bg-[#05060a] p-3 font-mono text-[11.5px] leading-relaxed text-white/70 outline-none"
            aria-label="Assembly source"
          />
        </div>

        <div className="grid content-start gap-3">
          <div className="grid grid-cols-4 gap-2">
            {state.regs.map((v, i) => (
              <div
                key={i}
                className={`rounded-lg border px-2 py-2 text-center ${
                  i === 0 ? "border-mint/30 bg-mint/[0.07]" : "border-white/[0.08] bg-white/[0.02]"
                }`}
              >
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">
                  r{i}
                </p>
                <p className="mt-1 font-mono text-[12px] text-foreground/90">{v}</p>
                <p className="font-mono text-[9px] text-white/30">
                  0x{v.toString(16).toUpperCase().padStart(2, "0")}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2">
            <Readout label="pc" value={state.pc} />
            <Readout label="zero flag" value={state.z ? "1" : "0"} accent={state.z ? "text-mint" : "text-white/60"} />
            <Readout label="executed" value={state.executed} />
          </div>

          <div className="rounded-lg border border-white/[0.08] bg-[#07080c] px-3 py-2">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">output</p>
            <p className="mt-1 min-h-[18px] font-mono text-[12px] text-mint">
              {state.output || "—"}
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={one}
              disabled={state.halted}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-white/12 py-2 font-mono text-[11px] text-foreground/80 transition-colors hover:border-mint/40 hover:text-mint disabled:opacity-30"
            >
              <SkipForward className="h-3.5 w-3.5" /> step
            </button>
            <button
              onClick={run}
              disabled={state.halted}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-mint py-2 font-mono text-[11px] text-ink transition-colors hover:bg-mint/85 disabled:opacity-30"
            >
              {state.halted ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />} run
            </button>
          </div>
        </div>
      </div>
    </SimShell>
  );
}