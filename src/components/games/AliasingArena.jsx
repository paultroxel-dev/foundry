import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import GameShell from "./GameShell";
import { Panel, Readout, ActionButton, Verdict, Bar } from "./parts";
import { useGameBest } from "@/lib/gameScores";

const FS = [1000, 2000, 4000, 8000, 16000];
const THRESHOLD_DB = -48;

const ROUNDS = [
  {
    tones: [300, 900],
    band: 400,
    hint: "900 Hz folds to 100 Hz at 1 kHz. Either sample at 2 kHz, or cut above 350 Hz.",
  },
  {
    tones: [150, 1300],
    band: 400,
    hint: "At 1 kHz, 1300 folds to 300 Hz — inside the band. At 2 kHz it lands at 700 Hz, outside.",
  },
  {
    tones: [120, 9000],
    band: 400,
    hint: "9000 is a multiple of 1000, so it folds to DC. The filter has to do it: a cutoff near 3.9 kHz still passes 120 Hz.",
  },
  {
    tones: [120, 780, 3900],
    band: 400,
    hint: "At 1 kHz there are two aliases: 780 → 220 and 3900 → 100. A cutoff near 300 Hz kills both and keeps 120 Hz.",
  },
];

export default function AliasingArena() {
  const [best, submit] = useGameBest("aliasing-arena");
  const [round, setRound] = useState(0);
  const [fs, setFs] = useState(4000);
  const [fc, setFc] = useState(1000);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [status, setStatus] = useState("playing");
  const [msg, setMsg] = useState(null);

  const r = ROUNDS[round];
  const rows = useMemo(
    () =>
      r.tones.map((f) => {
        const att = f > fc ? 40 * Math.log2(f / fc) : 0;
        const amp = -att;
        const folded = Math.abs(f - fs * Math.round(f / fs));
        const aliased = f > fs / 2 && folded <= r.band && amp > THRESHOLD_DB;
        return { f, folded, amp, att, aliased, wanted: f <= r.band };
      }),
    [r, fs, fc]
  );

  const filteredWanted = rows.filter((row) => row.wanted && row.att > 3);
  const aliases = rows.filter((row) => row.aliased);
  const passing = filteredWanted.length === 0 && aliases.length === 0;

  const restart = () => {
    setRound(0);
    setFs(4000);
    setFc(1000);
    setScore(0);
    setLives(3);
    setStatus("playing");
    setMsg(null);
  };

  const verify = () => {
    if (passing) {
      const points = 100 + Math.max(0, 40 - Math.round(fs / 1000) - Math.round(fc / 200));
      const total = score + points;
      setScore(total);
      if (round + 1 >= ROUNDS.length) {
        setStatus("won");
        submit(total);
      } else {
        setRound(round + 1);
        setMsg({ ok: true, text: `clean capture · +${points}` });
      }
    } else {
      const left = lives - 1;
      setLives(left);
      setMsg({
        ok: false,
        text: aliases.length
          ? `${aliases[0].f} Hz folds to ${aliases[0].folded.toFixed(0)} Hz at ${aliases[0].amp.toFixed(0)} dB — inside the band`
          : `${filteredWanted[0].f} Hz is the signal you wanted, and the filter removed it`,
      });
      if (left <= 0) {
        setStatus("lost");
        submit(score);
      }
    }
  };

  return (
    <GameShell
      round={round}
      rounds={ROUNDS.length}
      score={score}
      best={best}
      status={status}
      hint={r.hint}
      debrief="An alias is a real signal at the wrong frequency; the anti-alias filter is the last place the decision is reversible."
      onRestart={restart}
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="grid gap-3">
          <Panel title={`tones · protected band 0–${r.band} Hz`}>
            <div className="grid gap-1">
              {rows.map((row) => (
                <div
                  key={row.f}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-md border px-2 py-1 font-mono text-[10.5px]",
                    row.aliased
                      ? "border-ember/40 bg-ember/[0.1] text-ember"
                      : row.wanted && row.att > 3
                        ? "border-amber/40 bg-amber/[0.08] text-amber"
                        : row.wanted
                          ? "border-mint/30 bg-mint/[0.06] text-mint"
                          : "border-white/[0.07] bg-white/[0.02] text-white/45"
                  )}
                >
                  <span>{row.f} Hz</span>
                  <span className="text-[9.5px] opacity-70">
                    {row.att > 0.5 ? `−${row.att.toFixed(0)} dB` : "passband"}
                  </span>
                  <span className="text-[9.5px] opacity-80">
                    {row.aliased ? `→ ${row.folded.toFixed(0)} Hz` : row.wanted ? "wanted" : "out of band"}
                  </span>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="sampling">
            <div className="flex flex-wrap gap-1.5">
              {FS.map((v) => (
                <button
                  key={v}
                  onClick={() => setFs(v)}
                  className={cn(
                    "flex-1 rounded-lg border px-2 py-1.5 font-mono text-[10px] transition-colors",
                    fs === v
                      ? "border-mint/45 bg-mint/[0.1] text-mint"
                      : "border-white/[0.08] text-white/35 hover:border-white/20"
                  )}
                >
                  {v / 1000} kHz
                </button>
              ))}
            </div>

            <div className="mt-3">
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">
                  anti-alias cutoff
                </span>
                <span className="font-mono text-[10.5px] text-white/55">{fc} Hz</span>
              </div>
              <input
                type="range"
                min={50}
                max={4000}
                step={50}
                value={fc}
                onChange={(e) => setFc(Number(e.target.value))}
                className="mt-1.5 w-full accent-mint"
              />
              <div className="mt-1 flex justify-between font-mono text-[9px] text-white/20">
                <span>50 Hz</span>
                <span>Nyquist {(fs / 2).toFixed(0)} Hz</span>
                <span>4 kHz</span>
              </div>
            </div>
          </Panel>
        </div>

        <div className="grid gap-3">
          <div className="grid grid-cols-2 gap-1.5">
            <Readout label="sample rate" value={fs / 1000} unit="kHz" />
            <Readout label="nyquist" value={fs / 2} unit="Hz" />
            <Readout
              label="in-band aliases"
              value={aliases.length}
              tone={aliases.length ? "bad" : "ok"}
            />
            <Readout
              label="wanted preserved"
              value={filteredWanted.length ? "no" : "yes"}
              tone={filteredWanted.length ? "bad" : "ok"}
            />
          </div>

          <Panel title="band map">
            <div className="relative h-16 overflow-hidden rounded-lg border border-white/[0.07] bg-[#07080c]">
              <div className="absolute inset-x-0 top-0 h-8 border-b border-white/[0.06]">
                <div
                  className="absolute inset-y-0 left-0 bg-mint/[0.08]"
                  style={{ width: `${(r.band / 2000) * 100}%` }}
                />
                <span className="absolute left-1 top-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-mint/60">
                  protected
                </span>
                {rows
                  .filter((row) => row.wanted)
                  .map((row) => (
                    <span
                      key={row.f}
                      className="absolute bottom-0.5 h-3 w-0.5 bg-mint"
                      style={{ left: `${Math.min(99, (row.f / 2000) * 100)}%` }}
                    />
                  ))}
              </div>
              <div className="absolute inset-x-0 bottom-0 h-8">
                {rows
                  .filter((row) => row.aliased)
                  .map((row) => (
                    <span
                      key={row.f}
                      className="absolute bottom-1 h-3 w-0.5 bg-ember"
                      style={{ left: `${Math.min(99, (row.folded / 2000) * 100)}%` }}
                    />
                  ))}
                <span className="absolute left-1 top-1 font-mono text-[8px] uppercase tracking-[0.1em] text-white/25">
                  aliases
                </span>
              </div>
            </div>
            <div className="mt-2">
              <Bar value={fc} max={4000} tone="amber" />
            </div>
          </Panel>

          <ActionButton onClick={verify}>capture</ActionButton>
          {msg && <Verdict ok={msg.ok}>{msg.text}</Verdict>}
        </div>
      </div>
    </GameShell>
  );
}