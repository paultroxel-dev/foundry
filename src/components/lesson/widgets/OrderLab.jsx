import { useMemo, useState } from "react";
import { RotateCcw, Trophy } from "lucide-react";
import Frame from "./Frame";

function shuffle(list, seed) {
  const a = [...list];
  let s = seed;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function OrderLab({ steps = [], prompt }) {
  const pool = useMemo(
    () => shuffle(steps.map((s, i) => ({ s, i })), steps.length * 31 + 7),
    [steps]
  );
  const [placed, setPlaced] = useState([]);
  const [misses, setMisses] = useState(0);
  const [flash, setFlash] = useState(null);

  if (!steps.length) return null;
  const complete = placed.length === steps.length;

  const pick = (item) => {
    if (item.i === placed.length) {
      setPlaced((p) => [...p, item.i]);
      setFlash(null);
    } else {
      setMisses((m) => m + 1);
      setFlash(item.i);
      window.setTimeout(() => setFlash(null), 420);
    }
  };

  const remaining = pool.filter((p) => !placed.includes(p.i));

  return (
    <Frame
      label="put it in order"
      title={prompt || "What comes next?"}
      hint="Click the step that comes next. Wrong answers are counted, not punished."
      right={complete ? "sequence correct" : `${placed.length}/${steps.length} · ${misses} misses`}
    >
      <div className="grid gap-1.5">
        {placed.map((i, n) => (
          <div
            key={i}
            className="flex items-start gap-2 rounded-lg border border-mint/25 bg-mint/[0.05] px-3 py-1.5 text-[12px] text-mint/90"
          >
            <span className="font-mono text-[9.5px] text-mint/60">{n + 1}</span>
            {steps[i]}
          </div>
        ))}
      </div>

      {!complete && (
        <>
          <p className="mt-3 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/30">
            which step is number {placed.length + 1}?
          </p>
          <div className="mt-1.5 grid gap-1.5">
            {remaining.map((item) => (
              <button
                key={item.i}
                aria-label={item.s}
                onClick={() => pick(item)}
                className={[
                  "rounded-lg border px-3 py-2 text-left text-[12.5px] transition-colors",
                  flash === item.i
                    ? "border-ember/60 bg-ember/[0.08] text-ember"
                    : "border-white/[0.08] text-foreground/65 hover:border-white/20 hover:text-foreground",
                ].join(" ")}
              >
                {item.s}
              </button>
            ))}
          </div>
        </>
      )}

      {complete && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-mint">
            <Trophy className="h-3 w-3" /> ordered · {misses} misses
          </span>
          <button
            onClick={() => {
              setPlaced([]);
              setMisses(0);
            }}
            className="flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/40 hover:text-white/75"
          >
            <RotateCcw className="h-3 w-3" /> again
          </button>
        </div>
      )}
    </Frame>
  );
}