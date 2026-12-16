import { useMemo, useState } from "react";
import SimShell from "./SimShell";

const GRAY = [0, 1, 3, 2]; // 2-bit Gray code order for the row and column axes
const VARS = [
  ["A", "B"],
  ["C", "D"],
];

function bit(v, i) {
  return (v >> i) & 1;
}

function intervals() {
  const out = [];
  for (const size of [1, 2, 4]) {
    for (let s = 0; s < 4; s++) {
      const idx = [];
      for (let k = 0; k < size; k++) idx.push((s + k) % 4);
      out.push(idx);
    }
  }
  const seen = new Set();
  return out.filter((iv) => {
    const key = iv.join(",");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const IVS = intervals();

function literalsFor(iv, varPair) {
  const vals = iv.map((i) => GRAY[i]);
  if (vals.length === 4) return [];
  if (vals.length === 2) {
    const hiConst = bit(vals[0], 1) === bit(vals[1], 1);
    const pos = hiConst ? 1 : 0;
    const value = bit(vals[0], pos);
    return [{ name: varPair[pos === 1 ? 0 : 1], neg: value === 0 }];
  }
  return [
    { name: varPair[0], neg: bit(vals[0], 1) === 0 },
    { name: varPair[1], neg: bit(vals[0], 0) === 0 },
  ];
}

function minimise(cells) {
  const cands = [];
  for (const ri of IVS) {
    for (const ci of IVS) {
      const covered = [];
      let all = true;
      for (const r of ri) {
        for (const c of ci) {
          const m = (GRAY[r] << 2) | GRAY[c];
          if (!cells[m]) {
            all = false;
            break;
          }
          covered.push(m);
        }
        if (!all) break;
      }
      if (all && covered.length) {
        cands.push({ ri, ci, covered: covered.sort((x, y) => x - y), size: covered.length });
      }
    }
  }

  const maximal = cands.filter(
    (c) =>
      !cands.some(
        (o) =>
          o !== c &&
          o.size > c.size &&
          c.covered.every((m) => o.covered.includes(m))
      )
  );

  const terms = maximal.map((c) => {
    const lits = [...literalsFor(c.ri, VARS[0]), ...literalsFor(c.ci, VARS[1])];
    return {
      text: lits.length
        ? lits.map((l) => l.name + (l.neg ? "′" : "")).join("")
        : "1",
      covered: c.covered,
    };
  });

  const unique = [];
  for (const t of terms) {
    if (!unique.some((u) => u.text === t.text)) unique.push(t);
  }
  return unique;
}

export default function KMapLab() {
  const [cells, setCells] = useState(() => {
    const init = new Array(16).fill(false);
    [0, 1, 2, 5, 6, 7].forEach((m) => (init[m] = true));
    return init;
  });
  const [hover, setHover] = useState(null);

  const terms = useMemo(() => minimise(cells), [cells]);
  const minterms = cells.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
  const expression = terms.length ? terms.map((t) => t.text).join(" + ") : "0";

  const toggle = (m) => {
    const next = [...cells];
    next[m] = !next[m];
    setCells(next);
  };

  return (
    <SimShell
      subtitle="simulator · boolean minimisation"
      title="4-variable Karnaugh map"
      onReset={() => setCells(new Array(16).fill(false))}
      footer={
        <span>
          Adjacent cells differ in one variable, and the edges wrap. Click cells to add or remove
          minterms.
        </span>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
        <div className="overflow-x-auto">
          <table className="border-collapse font-mono text-[11px]">
            <thead>
              <tr>
                <th className="p-1 text-white/25">AB\CD</th>
                {GRAY.map((c) => (
                  <th key={c} className="p-1 text-center text-white/35">
                    {bit(c, 1)}
                    {bit(c, 0)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {GRAY.map((r) => (
                <tr key={r}>
                  <th className="p-1 text-right text-white/35">
                    {bit(r, 1)}
                    {bit(r, 0)}
                  </th>
                  {GRAY.map((c) => {
                    const m = (r << 2) | c;
                    const on = cells[m];
                    const inHover = hover !== null && hover.includes(m);
                    return (
                      <td key={c} className="p-0.5">
                        <button
                          onClick={() => toggle(m)}
                          className={`flex h-12 w-14 flex-col items-center justify-center rounded-md border transition-all ${
                            on
                              ? inHover
                                ? "border-mint bg-mint/25 text-mint"
                                : "border-mint/40 bg-mint/12 text-mint"
                              : inHover
                              ? "border-white/25 bg-white/[0.06] text-white/50"
                              : "border-white/[0.08] bg-white/[0.015] text-white/25 hover:border-white/20"
                          }`}
                          aria-label={`Minterm ${m}`}
                        >
                          <span className="text-[13px]">{on ? 1 : 0}</span>
                          <span className="text-[8px] opacity-50">{m}</span>
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid content-start gap-3">
          <div className="rounded-xl border border-white/[0.08] bg-[#07080c] p-4">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
              minimal sum of products
            </p>
            <p className="mt-2 break-words font-mono text-[15px] text-mint">F = {expression}</p>
            <p className="mt-3 font-mono text-[10px] text-white/35">
              minterms: {minterms.length ? minterms.join(", ") : "none"} · terms: {terms.length}
            </p>
          </div>

          <div className="grid gap-1.5">
            {terms.map((t) => (
              <button
                key={t.text}
                onMouseEnter={() => setHover(t.covered)}
                onMouseLeave={() => setHover(null)}
                onClick={() => setHover(hover === t.covered ? null : t.covered)}
                className="flex items-center justify-between rounded-lg border border-white/[0.08] px-3 py-2 text-left transition-colors hover:border-mint/30 hover:bg-mint/[0.06]"
              >
                <span className="font-mono text-[12px] text-foreground/85">{t.text}</span>
                <span className="font-mono text-[10px] text-white/30">
                  covers {t.covered.length}
                </span>
              </button>
            ))}
            {!terms.length && (
              <p className="rounded-lg border border-dashed border-white/10 px-3 py-3 text-[12px] text-white/30">
                The map is empty. Click any cell to begin.
              </p>
            )}
          </div>
        </div>
      </div>
    </SimShell>
  );
}