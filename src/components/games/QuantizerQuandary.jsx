import { useState } from "react";
import GameShell from "./GameShell";
import { Panel, Readout, Select, ActionButton, Verdict, Bar } from "./parts";
import { Knob, Spec, useRoundGame, useRoundReset } from "./kit";

// SNR = 6.02N + 1.76 dB for a full-scale sine, plus 10·log10(OSR) for
// oversampling. Bits are expensive; rate is free until the part runs out.
const ROUNDS = [
  { bw: 10, fsMax: 200, target: 70, maxBits: 12, hint: "12 bits already clears 70 dB. The rate only has to satisfy Nyquist." },
  { bw: 20, fsMax: 100, target: 80, maxBits: 14, hint: "At 100 kHz you cannot oversample much: 12 bits plus the maximum oversampling still falls short." },
  { bw: 5, fsMax: 80, target: 76, maxBits: 12, hint: "The converter tops out at 12 bits, so the extra decibels have to come from oversampling." },
];

const BITS = [8, 10, 12, 14, 16];

export default function QuantizerQuandary() {
  const g = useRoundGame("quantizer-quandary", ROUNDS.length);
  const r = ROUNDS[g.round];
  const [bits, setBits] = useState(12);
  const [fs, setFs] = useState(Math.max(2 * r.bw, 20));

  useRoundReset(g.round, () => {
    setBits(Math.min(12, r.maxBits));
    setFs(Math.max(2 * r.bw, 20));
  });

  const osr = fs / (2 * r.bw);
  const snr = 6.02 * bits + 1.76 + 10 * Math.log10(Math.max(osr, 1));
  const nyquist = fs >= 2 * r.bw;
  const withinPart = fs <= r.fsMax;
  const enoughBits = bits <= r.maxBits;

  const run = () => {
    if (!enoughBits) return g.miss(`this part has ${r.maxBits} bits, not ${bits}`);
    if (!nyquist) return g.miss(`at ${fs} kHz the ${r.bw} kHz band is undersampled`);
    if (!withinPart) return g.miss(`${fs} kHz is past the part's ${r.fsMax} kHz limit`);
    if (snr < r.target) return g.miss(`${snr.toFixed(1)} dB against a ${r.target} dB target`);
    g.next(100, `${snr.toFixed(1)} dB · OSR ${osr.toFixed(2)} · +100`);
  };

  return (
    <GameShell
      round={g.round}
      rounds={ROUNDS.length}
      score={g.score}
      best={g.best}
      status={g.status}
      hint={r.hint}
      debrief="Resolution and speed are two different currencies. Oversampling buys signal-to-noise at 3 dB per doubling, which is often cheaper than another bit."
      onRestart={g.restart}
    >
      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <div className="grid gap-3">
          <Panel title="converter">
            <Select
              label="resolution"
              value={bits}
              onChange={(v) => setBits(Number(v))}
              options={BITS.map((b) => ({ value: b, label: `${b} bits` }))}
            />
            <div className="mt-3">
              <Knob
                label="sample rate"
                value={fs}
                onChange={setFs}
                min={2 * r.bw}
                max={r.fsMax}
                step={1}
                unit=" kHz"
              />
            </div>
          </Panel>

          <div className="grid grid-cols-3 gap-1.5">
            <Readout label="osr" value={osr.toFixed(2)} unit="×" />
            <Readout
              label="snr"
              value={snr.toFixed(1)}
              unit="dB"
              tone={snr >= r.target ? "ok" : "bad"}
            />
            <Readout label="target" value={r.target} unit="dB" />
          </div>
          <Bar value={Math.min(snr, 110)} max={110} tone={snr >= r.target ? "mint" : "ember"} />
        </div>

        <div className="grid gap-3">
          <Panel title="requirement">
            <Spec
              items={[
                ["signal bandwidth", `${r.bw} kHz`],
                ["minimum rate", `${2 * r.bw} kHz`],
                ["part maximum", `${r.fsMax} kHz`],
                ["bit limit", `${r.maxBits} bits`],
                ["snr target", `${r.target} dB`],
              ]}
            />
            <p className="mt-2 font-mono text-[9.5px] leading-relaxed text-white/25">
              6.02·N + 1.76 + 10·log₁₀(OSR), OSR = fs / (2·BW)
            </p>
          </Panel>
          <ActionButton onClick={run}>convert</ActionButton>
          {g.msg && <Verdict ok={g.msg.ok}>{g.msg.text}</Verdict>}
          <p className="font-mono text-[9.5px] text-white/20">lives {g.lives}</p>
        </div>
      </div>
    </GameShell>
  );
}