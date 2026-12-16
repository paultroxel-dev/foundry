import { useState } from "react";
import SimShell from "./SimShell";

const GATES = {
  AND: { fn: (a, b) => a & b, expr: "A · B", note: "1 only when both inputs are 1." },
  OR: { fn: (a, b) => a | b, expr: "A + B", note: "1 when either input is 1." },
  XOR: { fn: (a, b) => a ^ b, expr: "A ⊕ B", note: "1 when the inputs differ. This is parity." },
  NAND: { fn: (a, b) => (a & b) ^ 1, expr: "(A · B)′", note: "AND with the output inverted. Universal." },
  NOR: { fn: (a, b) => (a | b) ^ 1, expr: "(A + B)′", note: "OR inverted. Also universal." },
  XNOR: { fn: (a, b) => (a ^ b) ^ 1, expr: "(A ⊕ B)′", note: "1 when the inputs match. Equality." },
};

const ROWS = [
  [0, 0],
  [0, 1],
  [1, 0],
  [1, 1],
];

export default function LogicGateLab({ config = {} }) {
  const [gate, setGate] = useState((config.gate || "xor").toUpperCase());
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);

  const g = GATES[gate];
  const out = g.fn(a, b);

  const reset = () => {
    setGate("XOR");
    setA(0);
    setB(0);
  };

  return (
    <SimShell
      subtitle="simulator · combinational logic"
      title="Gate bench"
      onReset={reset}
      footer={<span>{g.note}</span>}
    >
      <div className="flex flex-wrap gap-1.5">
        {Object.keys(GATES).map((k) => (
          <button
            key={k}
            onClick={() => setGate(k)}
            className={`rounded-full border px-3 py-1.5 font-mono text-[11px] transition-colors ${
              gate === k
                ? "border-mint/40 bg-mint/12 text-mint"
                : "border-white/10 text-white/45 hover:border-white/25 hover:text-white/75"
            }`}
          >
            {k}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_240px]">
        <div className="rounded-xl border border-white/[0.07] bg-[#07080c] p-4">
          <svg viewBox="0 0 320 150" className="w-full">
            <line x1="20" y1="50" x2="105" y2="50" stroke="#2a323e" strokeWidth="2" />
            <line x1="20" y1="100" x2="105" y2="100" stroke="#2a323e" strokeWidth="2" />
            <text x="4" y="54" fill="#8b929e" fontSize="11" fontFamily="monospace">A</text>
            <text x="4" y="104" fill="#8b929e" fontSize="11" fontFamily="monospace">B</text>

            <circle cx="30" cy="50" r="5" fill={a ? "#5eead4" : "#1b2029"} stroke="#2a323e" />
            <circle cx="30" cy="100" r="5" fill={b ? "#5eead4" : "#1b2029"} stroke="#2a323e" />

            <rect
              x="105"
              y="34"
              width="110"
              height="82"
              rx="10"
              fill="#0e1116"
              stroke={out ? "#5eead4" : "#252c37"}
              strokeWidth="1.5"
            />
            <text
              x="160"
              y="72"
              textAnchor="middle"
              fill={out ? "#5eead4" : "#6b7280"}
              fontSize="15"
              fontFamily="monospace"
            >
              {gate}
            </text>
            <text x="160" y="92" textAnchor="middle" fill="#4b5563" fontSize="10" fontFamily="monospace">
              {g.expr}
            </text>

            <line x1="215" y1="75" x2="280" y2="75" stroke={out ? "#5eead4" : "#2a323e"} strokeWidth="2" />
            <circle
              cx="292"
              cy="75"
              r="9"
              fill={out ? "#5eead4" : "#12161c"}
              stroke={out ? "#5eead4" : "#2a323e"}
            />
            {out ? <circle cx="292" cy="75" r="16" fill="#5eead4" opacity="0.14" /> : null}
            <text x="292" y="105" textAnchor="middle" fill="#8b929e" fontSize="11" fontFamily="monospace">
              Y = {out}
            </text>
          </svg>

          <div className="mt-2 flex gap-2">
            {[
              ["A", a, setA],
              ["B", b, setB],
            ].map(([label, val, set]) => (
              <button
                key={label}
                onClick={() => set(val ? 0 : 1)}
                className={`flex-1 rounded-lg border px-3 py-2 font-mono text-[11px] transition-colors ${
                  val
                    ? "border-mint/40 bg-mint/12 text-mint"
                    : "border-white/10 text-white/45 hover:border-white/25"
                }`}
              >
                {label} = {val}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-white/[0.07]">
          <div className="grid grid-cols-3 border-b border-white/[0.07] bg-white/[0.02] px-3 py-2 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/35">
            <span>A</span>
            <span>B</span>
            <span className="text-right">Y</span>
          </div>
          {ROWS.map(([ra, rb]) => {
            const ry = g.fn(ra, rb);
            const active = ra === a && rb === b;
            return (
              <div
                key={`${ra}${rb}`}
                className={`grid grid-cols-3 px-3 py-2 font-mono text-[12px] transition-colors ${
                  active ? "bg-mint/10 text-mint" : "text-white/45"
                }`}
              >
                <span>{ra}</span>
                <span>{rb}</span>
                <span className="text-right">{ry}</span>
              </div>
            );
          })}
        </div>
      </div>
    </SimShell>
  );
}