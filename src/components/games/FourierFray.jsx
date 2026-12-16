import { useState } from "react";
import { cn } from "@/lib/utils";
import GameShell from "./GameShell";
import { Panel, Select, ActionButton, Verdict } from "./parts";
import { Choice, Spec, useRoundGame, useRoundReset } from "./kit";

// Two questions in one game: where a harmonic sits relative to a cutoff, and
// what the harmonic series itself tells you about a waveform.
const ROUNDS = [
  {
    kind: "filter",
    f0: 1000,
    keep: [1, 2, 3],
    rejectFrom: 5,
    options: [2000, 3000, 3500, 4000, 4500, 5000, 6000],
    hint: "The cutoff has to sit above the third harmonic and below the fifth. Both are whole multiples of the fundamental.",
  },
  {
    kind: "filter",
    f0: 50,
    keep: [1],
    rejectFrom: 2,
    options: [40, 60, 80, 90, 100, 120],
    hint: "Keep 50 Hz, reject everything from 100 Hz up: the cutoff goes between them.",
  },
  {
    kind: "id",
    amps: [1, 0.33, 0.2, 0.14, 0.11],
    options: ["Square wave", "Triangle wave", "Sawtooth wave", "Sine wave"],
    answer: "Square wave",
    hint: "Odd harmonics only, falling as 1/n: that is the square wave's series.",
  },
  {
    kind: "id",
    amps: [1, 0.5, 0.33, 0.25, 0.2],
    options: ["Square wave", "Triangle wave", "Sawtooth wave", "Sine wave"],
    answer: "Sawtooth wave",
    hint: "Every harmonic, falling as 1/n. The even ones are the giveaway.",
  },
  {
    kind: "id",
    amps: [1, 0, 0.11, 0, 0.04, 0, 0.02],
    options: ["Square wave", "Triangle wave", "Sawtooth wave", "Sine wave"],
    answer: "Triangle wave",
    hint: "Odd harmonics falling as 1/n² — the third harmonic is already 20 dB down.",
  },
];

const HARMONICS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export default function FourierFray() {
  const g = useRoundGame("fourier-fray", ROUNDS.length);
  const r = ROUNDS[g.round];
  const [fc, setFc] = useState(r.kind === "filter" ? r.options[0] : 0);

  useRoundReset(g.round, () => setFc(r.kind === "filter" ? r.options[0] : 0));

  const passed = (h) => (r.kind === "filter" ? h * r.f0 < fc : false);
  const kept = r.kind === "filter" ? r.keep : [];
  const badKeep = kept.filter((h) => !passed(h));
  const badReject =
    r.kind === "filter" ? HARMONICS.filter((h) => h >= r.rejectFrom && passed(h)) : [];

  const submitFilter = () => {
    if (badKeep.length) return g.miss(`harmonic ${badKeep[0]} is filtered out — that is part of the signal`);
    if (badReject.length) return g.miss(`harmonic ${badReject[0]} still passes — it has to be rejected`);
    g.next(100, `cutoff ${fc} Hz · +100`);
  };

  const pick = (option) => {
    if (option === r.answer) return g.next(100, "correct · +100");
    g.miss(`${option} — check which harmonics are present, and how fast they fall`);
  };

  const maxAmp = r.kind === "id" ? Math.max(...r.amps) : 1;

  return (
    <GameShell
      round={g.round}
      rounds={ROUNDS.length}
      score={g.score}
      best={g.best}
      status={g.status}
      hint={r.hint}
      debrief="A waveform is its harmonic series. Read the series and you know the shape; pick the cutoff and you decide which part of that shape survives."
      onRestart={g.restart}
    >
      <div className="grid gap-4 lg:grid-cols-[1.05fr_1fr]">
        <div className="grid gap-3">
          <Panel title={r.kind === "filter" ? "harmonic spectrum" : "measured harmonics"}>
            <div className="flex h-28 items-end gap-1">
              {(r.kind === "filter" ? HARMONICS : r.amps.map((_, i) => i + 1)).map((h) => {
                const amp = r.kind === "id" ? r.amps[h - 1] ?? 0 : 1 / h;
                const on = passed(h);
                const required = kept.includes(h);
                const banned = r.kind === "filter" && h >= r.rejectFrom;
                return (
                  <div key={h} className="flex flex-1 flex-col items-center justify-end gap-1">
                    <div
                      className={cn(
                        "w-full rounded-t",
                        r.kind === "filter"
                          ? banned
                            ? on
                              ? "bg-ember/70"
                              : "bg-white/[0.06]"
                            : required
                              ? on
                                ? "bg-mint/70"
                                : "bg-ember/70"
                              : on
                                ? "bg-mint/35"
                                : "bg-white/[0.06]"
                          : "bg-azure/50"
                      )}
                      style={{ height: `${Math.max(3, (amp / maxAmp) * 90)}px` }}
                    />
                    <span className="font-mono text-[8px] text-white/20">{h}</span>
                  </div>
                );
              })}
            </div>
            {r.kind === "filter" && (
              <div className="mt-2 flex flex-wrap gap-3 font-mono text-[8.5px] uppercase tracking-[0.1em] text-white/20">
                <span className="text-mint/60">kept</span>
                <span className="text-ember/60">rejected</span>
                <span>f₀ {r.f0} Hz</span>
              </div>
            )}
          </Panel>

          {r.kind === "filter" ? (
            <Select
              label="filter cutoff"
              value={fc}
              onChange={(v) => setFc(Number(v))}
              options={r.options.map((o) => ({ value: o, label: `${o} Hz` }))}
            />
          ) : (
            <Choice options={r.options} onPick={pick} />
          )}
        </div>

        <div className="grid gap-3">
          <Panel title="requirement">
            {r.kind === "filter" ? (
              <Spec
                items={[
                  ["fundamental", `${r.f0} Hz`],
                  ["keep", r.keep.map((h) => `${h}×`).join(", ")],
                  ["reject from", `${r.rejectFrom}× = ${r.rejectFrom * r.f0} Hz`],
                  ["cutoff", `${fc} Hz`],
                ]}
              />
            ) : (
              <p className="font-mono text-[10.5px] leading-relaxed text-white/35">
                Amplitudes are normalised to the fundamental. Look at which harmonics exist before
                you look at how big they are.
              </p>
            )}
          </Panel>
          {r.kind === "filter" && <ActionButton onClick={submitFilter}>apply the filter</ActionButton>}
          {g.msg && <Verdict ok={g.msg.ok}>{g.msg.text}</Verdict>}
          <p className="font-mono text-[9.5px] text-white/20">lives {g.lives}</p>
        </div>
      </div>
    </GameShell>
  );
}