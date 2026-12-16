import { useState } from "react";
import Frame from "./Frame";

const VARS = ["A", "B", "C"];
const ORDER = [0, 1, 3, 2]; // BC in Gray order: 00, 01, 11, 10
const BC_LABELS = ["00", "01", "11", "10"];

function implicants(on) {
  const valid = [];
  for (let mask = 0; mask < 8; mask++) {
    for (let val = 0; val < 8; val++) {
      if ((val & mask) !== val) continue;
      const cover = [];
      for (let m = 0; m < 8; m++) if ((m & mask) === val) cover.push(m);
      if (cover.every((m) => on.includes(m))) valid.push({ mask, val, cover });
    }
  }
  const primes = valid.filter(
    (p) =>
      !valid.some(
        (q) => q.cover.length > p.cover.length && p.cover.every((m) => q.cover.includes(m))
      )
  );
  const seen = new Set();
  return primes.filter((p) => {
    const k = `${p.mask}:${p.val}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

// exact minimum cover: with at most eight minterms this is instant
function minimise(on) {
  if (!on.length) return [];
  const primes = implicants(on);
  let best = null;

  const search = (chosen, covered) => {
    if (best && chosen.length >= best.length) return;
    const uncovered = on.filter((m) => !covered.has(m));
    if (!uncovered.length) {
      best = chosen.slice();
      return;
    }
    let options = null;
    for (const m of uncovered) {
      const cand = primes
        .map((p, i) => ({ p, i }))
        .filter(({ p, i }) => p.cover.includes(m) && !chosen.includes(i));
      if (!options || cand.length < options.length) options = cand;
    }
    for (const { p, i } of options || []) {
      chosen.push(i);
      const next = new Set(covered);
      p.cover.forEach((m) => next.add(m));
      search(chosen, next);
      chosen.pop();
    }
  };

  search([], new Set());
  return best ? best.map((i) => primes[i]) : [];
}

function term(p) {
  let s = "";
  for (let i = 0; i < 3; i++) {
    const bit = 2 - i;
    if (p.mask & (1 << bit)) s += VARS[i] + ((p.val >> bit) & 1 ? "" : "'");
  }
  return s || "1";
}

const literalsOf = (p) => (term(p) === "1" ? 0 : term(p).length);

export default function KMapLab() {
  const [on, setOn] = useState([0, 1, 2, 5, 6, 7]);

  const toggle = (m) =>
    setOn((cur) =>
      cur.includes(m) ? cur.filter((x) => x !== m) : [...cur, m].sort((a, b) => a - b)
    );

  const terms = minimise(on);
  const expression = terms.length ? terms.map(term).join(" + ") : "0";
  const literals = terms.reduce((s, t) => s + literalsOf(t), 0);

  return (
    <Frame
      label="karnaugh map"
      title="Click minterms, watch the implicants collapse"
      hint="Cells are in Gray order, so any two neighbours differ in one variable. The minimiser below searches for the smallest set of prime implicants that covers every 1."
      right={`${terms.length} term${terms.length === 1 ? "" : "s"}`}
    >
      <div className="grid gap-4 sm:grid-cols-[auto_1fr] sm:items-start">
        <div>
          <div className="grid grid-cols-[30px_repeat(4,44px)] gap-1">
            <div />
            {BC_LABELS.map((b) => (
              <div key={b} className="pb-1 text-center font-mono text-[9.5px] text-white/30">
                {b}
              </div>
            ))}
            {[0, 1].map((row) => (
              <div key={row} className="contents">
                <div className="flex items-center justify-end pr-1 font-mono text-[9.5px] text-white/30">
                  A={row}
                </div>
                {ORDER.map((bc) => {
                  const m = row * 4 + bc;
                  const active = on.includes(m);
                  return (
                    <button
                      key={m}
                      onClick={() => toggle(m)}
                      className={`h-11 rounded-md border font-mono text-[11px] transition-colors ${
                        active
                          ? "border-mint/50 bg-mint/15 text-mint"
                          : "border-white/10 bg-white/[0.02] text-white/35 hover:border-white/25 hover:text-white/70"
                      }`}
                      aria-pressed={active}
                      aria-label={`minterm ${m}`}
                    >
                      {active ? "1" : "0"}
                      <span className="mt-0.5 block text-[8.5px] opacity-50">{m}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          <p className="mt-2 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/20">
            rows A · columns BC
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-ink/60 p-3">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
            minimal sum of products
          </p>
          <p className="mt-2 break-words font-mono text-[13px] leading-relaxed text-mint">
            F = {expression}
          </p>
          <div className="mt-3 grid gap-1.5">
            {terms.map((t, i) => (
              <div key={i} className="flex items-center justify-between gap-3 text-[11px]">
                <span className="font-mono text-foreground/80">{term(t)}</span>
                <span className="font-mono text-[10px] text-white/25">
                  covers {t.cover.join(", ")} · {literalsOf(t)} literals
                </span>
              </div>
            ))}
          </div>
          <p className="mt-3 border-t border-white/[0.06] pt-2 text-[11px] leading-relaxed text-white/30">
            {literals} literals in total, down from{" "}
            {on.length ? on.length * 3 : 0} in canonical form. Every term here is prime: it cannot be
            grown without swallowing a 0.
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          onClick={() => setOn([])}
          className="rounded-full border border-white/10 px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/40 hover:text-white/80"
        >
          clear
        </button>
        <button
          onClick={() => setOn([0, 1, 2, 3, 4, 5, 6, 7])}
          className="rounded-full border border-white/10 px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/40 hover:text-white/80"
        >
          all
        </button>
        <button
          onClick={() => setOn([0, 1, 2, 5, 6, 7])}
          className="rounded-full border border-white/10 px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/40 hover:text-white/80"
        >
          lesson example
        </button>
      </div>
    </Frame>
  );
}