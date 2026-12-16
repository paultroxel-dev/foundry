import { useCallback, useEffect, useRef, useState } from "react";
import { useGameBest } from "@/lib/gameScores";

// Shared scaffolding for the parameter-model games: a round counter, a score, a
// life pool and a verdict line. Each game keeps its own design state and calls
// next() when its model says the round was solved.
export function useRoundGame(gameId, total, { lives: startLives = 3 } = {}) {
  const [best, submit] = useGameBest(gameId);
  const st = useRef({ score: 0, round: 0, lives: startLives });
  const [view, setView] = useState({
    score: 0,
    round: 0,
    lives: startLives,
    status: "playing",
    msg: null,
  });

  const publish = (patch) =>
    setView((v) => ({
      ...v,
      score: st.current.score,
      round: st.current.round,
      lives: st.current.lives,
      ...patch,
    }));

  const next = useCallback(
    (points = 100, text) => {
      st.current.score += points;
      const last = st.current.round + 1 >= total;
      if (!last) st.current.round += 1;
      if (last) submit(st.current.score);
      publish({ status: last ? "won" : "playing", msg: { ok: true, text: text || `+${points}` } });
    },
    [total, submit]
  );

  const miss = useCallback(
    (text) => {
      st.current.lives -= 1;
      const dead = st.current.lives <= 0;
      if (dead) submit(st.current.score);
      publish({ status: dead ? "lost" : "playing", msg: { ok: false, text } });
    },
    [submit]
  );

  const restart = useCallback(() => {
    st.current = { score: 0, round: 0, lives: startLives };
    publish({ status: "playing", msg: null });
  }, [startLives]);

  const clear = useCallback(() => publish({ msg: null }), []);

  return { best, ...view, next, miss, restart, clear };
}

// Reset a game's own design state whenever the round changes (and on mount).
export function useRoundReset(round, reset) {
  const ref = useRef(reset);
  ref.current = reset;
  useEffect(() => {
    ref.current();
  }, [round]);
}

export function Knob({ label, value, onChange, min, max, step = 1, unit = "", display }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">
        <span>{label}</span>
        <span className="font-mono text-[10.5px] tracking-normal text-mint/85">
          {display ?? value}
          {unit}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 w-full accent-mint"
      />
    </label>
  );
}

export function Choice({ options, onPick, disabled }) {
  return (
    <div className="grid gap-1">
      {options.map((o) => (
        <button
          key={o}
          onClick={() => onPick(o)}
          disabled={disabled}
          className="rounded-md border border-white/[0.08] bg-white/[0.02] px-2.5 py-1.5 text-left text-[11.5px] leading-snug text-white/55 transition-colors hover:border-mint/40 hover:text-mint disabled:opacity-40"
        >
          {o}
        </button>
      ))}
    </div>
  );
}

export function AnswerInput({ value, onChange, onSubmit, placeholder = "type a value", unit, cta = "check" }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="flex items-center gap-1.5"
    >
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        className="min-w-0 flex-1 rounded-lg border border-white/[0.1] bg-panel px-2.5 py-2 font-mono text-[12px] text-white/80 outline-none placeholder:text-white/20 focus:border-mint/40"
      />
      {unit && <span className="font-mono text-[10px] text-white/30">{unit}</span>}
      <button
        type="submit"
        className="rounded-lg border border-mint/45 bg-mint/[0.1] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-mint transition-colors hover:bg-mint/[0.16]"
      >
        {cta}
      </button>
    </form>
  );
}

export function Spec({ items }) {
  return (
    <ul className="grid gap-1.5">
      {items.map(([label, value]) => (
        <li key={label} className="flex items-baseline justify-between gap-2">
          <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/25">
            {label}
          </span>
          <span className="font-mono text-[10.5px] text-white/60">{value}</span>
        </li>
      ))}
    </ul>
  );
}