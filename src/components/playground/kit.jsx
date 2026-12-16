import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** A small labelled reading, for the playground benches. */
export function Meter({ label, value, note, tone = "default" }) {
  return (
    <div className="rounded-lg border border-white/[0.07] px-2.5 py-2">
      <p
        className={cn(
          "font-heading text-[15px] leading-none tracking-tight",
          tone === "bad" ? "text-ember" : tone === "good" ? "text-mint" : "text-foreground"
        )}
      >
        {value}
      </p>
      <p className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.1em] text-white/30">{label}</p>
      {note ? <p className="mt-1 font-mono text-[9px] leading-snug text-white/35">{note}</p> : null}
    </div>
  );
}

/** One answer in a scenario deck. */
export function Option({ children, onClick, state = "idle" }) {
  const tone =
    state === "correct"
      ? "border-mint/60 bg-mint/[0.12] text-mint"
      : state === "wrong"
        ? "border-ember/60 bg-ember/[0.08] text-ember"
        : state === "muted"
          ? "border-white/[0.05] text-white/25"
          : "border-white/10 text-foreground/70 hover:border-mint/35 hover:text-foreground";
  return (
    <button
      onClick={onClick}
      disabled={state !== "idle"}
      className={cn(
        "w-full rounded-xl border px-3 py-2 text-left text-[12.5px] leading-snug transition-colors",
        tone
      )}
    >
      {children}
    </button>
  );
}

/** Pass or fail, said plainly. */
export function Verdict({ pass, children }) {
  return (
    <div
      className={cn(
        "rounded-xl border px-3 py-2.5 text-[12.5px] leading-relaxed",
        pass
          ? "border-mint/40 bg-mint/[0.07] text-mint/90"
          : "border-ember/40 bg-ember/[0.06] text-ember/90"
      )}
    >
      {children}
    </div>
  );
}

/** Browser-local state that survives a reload without touching the account. */
export function useStored(key, initial) {
  const [value, setValue] = useState(initial);
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) setValue(JSON.parse(raw));
    } catch {
      /* start from the default */
    }
  }, [key]);
  const save = (next) => {
    setValue(next);
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* keep it in memory */
    }
  };
  return [value, save];
}