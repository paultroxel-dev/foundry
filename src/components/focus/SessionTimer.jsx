import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw, Timer } from "lucide-react";
import { cn } from "@/lib/utils";

const DURATIONS = [5, 10, 15, 25];

const clock = (seconds) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

/**
 * A session timer with a soft stop: when it runs out it offers two more
 * minutes rather than simply ending, which is easier than deciding cold.
 */
export default function SessionTimer() {
  const [minutes, setMinutes] = useState(10);
  const [left, setLeft] = useState(10 * 60);
  const [running, setRunning] = useState(false);
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (running && left === 0) {
      setRunning(false);
      setEnded(true);
    }
  }, [left, running]);

  const choose = (m) => {
    setMinutes(m);
    setLeft(m * 60);
    setRunning(false);
    setEnded(false);
  };

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
          <Timer className="h-3 w-3" /> session
        </p>
        <p className="font-heading text-[20px] leading-none tracking-tight text-foreground">
          {clock(left)}
        </p>
      </div>

      <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/[0.07]">
        <div
          className="h-full rounded-full bg-mint/70 transition-all duration-1000"
          style={{ width: `${minutes ? (left / (minutes * 60)) * 100 : 0}%` }}
        />
      </div>

      {ended ? (
        <div className="mt-3">
          <p className="text-[12.5px] leading-relaxed text-foreground/80">
            Time is up. Two more minutes, or stop here with the step still saved?
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setLeft(120);
                setEnded(false);
                setRunning(true);
              }}
              className="rounded-full bg-mint px-3.5 py-1.5 text-[12px] font-medium text-ink"
            >
              Two more minutes
            </button>
            <button
              type="button"
              onClick={() => choose(minutes)}
              className="rounded-full border border-white/12 px-3.5 py-1.5 text-[12px] text-foreground/75 hover:border-mint/40"
            >
              Stop here
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setRunning((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3.5 py-1.5 text-[12px] font-medium text-ink"
          >
            {running ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {running ? "Pause" : left === minutes * 60 ? "Start" : "Resume"}
          </button>
          <button
            type="button"
            onClick={() => choose(minutes)}
            aria-label="Reset the timer"
            className="rounded-full border border-white/10 p-1.5 text-white/40 hover:text-foreground"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
          <div className="flex items-center gap-1">
            {DURATIONS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => choose(m)}
                className={cn(
                  "rounded-full border px-2 py-1 font-mono text-[10px]",
                  m === minutes
                    ? "border-mint/40 bg-mint/10 text-mint"
                    : "border-white/10 text-white/35 hover:text-foreground"
                )}
              >
                {m}m
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}