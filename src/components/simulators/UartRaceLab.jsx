import { useEffect, useRef, useState } from "react";
import SimShell, { Readout } from "./SimShell";

const SPEEDS = [
  { id: "slow", label: "slow", ms: 850 },
  { id: "normal", label: "normal", ms: 480 },
  { id: "fast", label: "fast", ms: 240 },
];

const TICKS = 12;

export default function UartRaceLab() {
  const [speed, setSpeed] = useState("normal");
  const [byte, setByte] = useState(0x46);
  const [tick, setTick] = useState(0);
  const [phase, setPhase] = useState("idle");
  const [answer, setAnswer] = useState("");
  const [verdict, setVerdict] = useState(null);
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const timer = useRef(null);

  const ms = SPEEDS.find((s) => s.id === speed).ms;
  const shown = Math.min(tick, 8);
  const running = phase === "running";

  useEffect(() => () => clearInterval(timer.current), []);

  const finish = (ok) => {
    clearInterval(timer.current);
    setPhase("done");
    setVerdict(ok ? "correct" : "wrong");
    if (ok) {
      setScore((s) => s + 1);
      setStreak((s) => {
        const next = s + 1;
        setBest((b) => (next > b ? next : b));
        return next;
      });
    } else {
      setMissed((m) => m + 1);
      setStreak(0);
    }
  };

  const start = () => {
    clearInterval(timer.current);
    setByte(Math.floor(Math.random() * 256));
    setTick(0);
    setAnswer("");
    setVerdict(null);
    setPhase("running");
    let n = 0;
    timer.current = setInterval(() => {
      n += 1;
      setTick(n);
      if (n >= TICKS) {
        clearInterval(timer.current);
        setPhase("done");
        setVerdict("missed");
        setMissed((m) => m + 1);
        setStreak(0);
      }
    }, ms);
  };

  const submit = (e) => {
    e.preventDefault();
    if (!running) return;
    const cleaned = answer.replace(/^0x/i, "").replace(/[^0-9a-f]/gi, "").toUpperCase();
    finish(cleaned === byte.toString(16).toUpperCase().padStart(2, "0"));
  };

  const bits = Array.from({ length: 8 }, (_, i) => (byte >> i) & 1);
  const hex = byte.toString(16).toUpperCase().padStart(2, "0");

  return (
    <SimShell
      subtitle="simulator · uart decode race"
      title="Read the frame before the console goes quiet"
      onReset={() => {
        clearInterval(timer.current);
        setPhase("idle");
        setTick(0);
        setAnswer("");
        setVerdict(null);
        setScore(0);
        setMissed(0);
        setStreak(0);
        setBest(0);
      }}
      footer={
        <span>
          The start bit is the first low. The eight data bits follow it, LSB first, and the stop bit
          ends the frame. You have eight bit times plus three ticks of grace before it counts as a
          miss.
        </span>
      }
    >
      <div className="rounded-xl border border-white/[0.07] bg-[#07080c] p-4">
        <div className="flex items-end gap-[3px]">
          <div className="flex flex-1 flex-col items-center gap-1">
            <div className="h-3 w-full rounded-sm bg-mint/70" />
            <span className="font-mono text-[9px] text-mint/70">S</span>
          </div>
          {bits.map((b, i) => {
            const visible = i < shown;
            return (
              <div key={i} className="flex flex-1 flex-col items-center gap-1">
                <div
                  className={`w-full rounded-sm transition-all duration-200 ${
                    visible
                      ? b
                        ? "h-[34px] bg-mint/70"
                        : "h-[12px] bg-white/10"
                      : "h-[22px] bg-white/[0.03]"
                  }`}
                />
                <span
                  className={`font-mono text-[9px] ${
                    visible ? "text-white/45" : "text-white/15"
                  }`}
                >
                  {visible ? b : "·"}
                </span>
              </div>
            );
          })}
          <div className="flex flex-1 flex-col items-center gap-1">
            <div className="h-[34px] w-full rounded-sm bg-mint/40" />
            <span className="font-mono text-[9px] text-white/30">P</span>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/30">
            {phase === "idle" ? "waiting for a frame" : `bit ${shown} of 8 revealed`}
          </span>
          <span className="font-mono text-[10px] text-white/35">
            LSB first · {ms} ms per bit
          </span>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_240px]">
        <div className="grid content-start gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {SPEEDS.map((s) => (
              <button
                key={s.id}
                onClick={() => setSpeed(s.id)}
                className={`rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors ${
                  speed === s.id
                    ? "bg-mint/15 text-mint"
                    : "text-white/40 hover:bg-white/[0.06] hover:text-white/70"
                }`}
              >
                {s.label}
              </button>
            ))}
            <button
              onClick={start}
              className="ml-auto rounded-full bg-mint px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink hover:bg-mint/85"
            >
              {phase === "idle" ? "send a frame" : "next frame"}
            </button>
          </div>

          <form onSubmit={submit} className="flex items-center gap-2">
            <div className="relative flex-1">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-[11px] text-white/25">
                0x
              </span>
              <input
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                disabled={!running}
                placeholder="two hex digits"
                aria-label="Decoded byte"
                className="w-full rounded-lg border border-white/10 bg-ink py-2.5 pl-8 pr-3 font-mono text-[13px] uppercase tracking-[0.16em] text-foreground outline-none placeholder:tracking-normal placeholder:text-white/20 focus:border-mint/50 disabled:opacity-40"
              />
            </div>
            <button
              type="submit"
              disabled={!running}
              className="rounded-lg border border-mint/40 bg-mint/10 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-mint disabled:opacity-30"
            >
              lock in
            </button>
          </form>

          <div
            className={`rounded-lg border px-3 py-2 font-mono text-[11px] ${
              verdict === "correct"
                ? "border-mint/30 bg-mint/[0.07] text-mint"
                : verdict
                ? "border-ember/30 bg-ember/[0.07] text-ember"
                : "border-white/[0.07] bg-white/[0.02] text-white/40"
            }`}
          >
            {verdict === "correct" && `correct · 0x${hex}`}
            {verdict === "wrong" && `not that one · the byte was 0x${hex}`}
            {verdict === "missed" && `the console went quiet · the byte was 0x${hex}`}
            {!verdict && (running ? "decode it now" : "press send a frame to start")}
          </div>
        </div>

        <div className="grid content-start gap-2">
          <div className="grid grid-cols-2 gap-2">
            <Readout label="correct" value={score} accent="text-mint" />
            <Readout label="missed" value={missed} accent="text-ember" />
            <Readout label="streak" value={streak} accent="text-amber" />
            <Readout label="best" value={best} accent="text-violet" />
          </div>
          <div className="rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">
              last answer
            </p>
            <p className="mt-1 font-mono text-[11px] text-white/55">
              {phase === "idle" ? "—" : `0x${hex} = 0b${bits.slice().reverse().join("")}`}
            </p>
          </div>
        </div>
      </div>
    </SimShell>
  );
}