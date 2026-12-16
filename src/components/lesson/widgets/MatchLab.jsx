import { useMemo, useState } from "react";
import { Check } from "lucide-react";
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

export default function MatchLab({ pairs = [], prompt }) {
  const rights = useMemo(
    () => shuffle(pairs.map((p) => p[1]), pairs.length * 7 + 13),
    [pairs]
  );
  const [picked, setPicked] = useState(null);
  const [done, setDone] = useState({});
  const [misses, setMisses] = useState(0);
  const [flash, setFlash] = useState(null);

  if (!pairs.length) return null;
  const complete = Object.keys(done).length === pairs.length;

  const choose = (right) => {
    if (picked === null) return;
    if (pairs[picked][1] === right) {
      setDone((d) => ({ ...d, [picked]: right }));
      setPicked(null);
    } else {
      setMisses((m) => m + 1);
      setFlash(right);
      window.setTimeout(() => setFlash(null), 420);
    }
  };

  return (
    <Frame
      label="match"
      title={prompt || "Match each idea to what it actually means"}
      hint="Pick a term on the left, then its meaning on the right."
      right={complete ? "all matched" : `${Object.keys(done).length}/${pairs.length} · ${misses} misses`}
    >
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="grid gap-1.5">
          {pairs.map(([term], i) => {
            const isDone = done[i];
            return (
              <button
                key={term}
                aria-label={term}
                disabled={!!isDone}
                onClick={() => setPicked(i)}
                className={[
                  "rounded-lg border px-3 py-2 text-left text-[12.5px] transition-colors",
                  isDone
                    ? "border-mint/40 bg-mint/[0.07] text-mint"
                    : picked === i
                      ? "border-mint/50 bg-white/[0.06] text-foreground"
                      : "border-white/[0.08] text-foreground/70 hover:border-white/20",
                ].join(" ")}
              >
                {term}
              </button>
            );
          })}
        </div>

        <div className="grid gap-1.5">
          {rights.map((right) => {
            const used = Object.values(done).includes(right);
            return (
              <button
                key={right}
                aria-label={right}
                disabled={used}
                onClick={() => choose(right)}
                className={[
                  "rounded-lg border px-3 py-2 text-left text-[12px] transition-colors",
                  used
                    ? "border-mint/30 text-mint/50"
                    : flash === right
                      ? "border-ember/60 bg-ember/[0.08] text-ember"
                      : "border-white/[0.08] text-white/55 hover:border-white/20 hover:text-foreground/80",
                ].join(" ")}
              >
                {right}
              </button>
            );
          })}
        </div>
      </div>

      {complete && (
        <p className="mt-3 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-mint">
          <Check className="h-3 w-3" /> every pair matched · {misses} misses
        </p>
      )}
    </Frame>
  );
}