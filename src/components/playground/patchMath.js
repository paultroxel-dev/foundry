/** The patch bay's signal model: one sine, its noise, and what each stage does to it. */

export const STAGE_TYPES = [
  { id: "amp", label: "amplifier" },
  { id: "filter", label: "filter" },
  { id: "adc", label: "adc" },
];

export const DEFAULTS = {
  source: { vpp: 1, noise: 20, freq: 1000 },
  amp: { gain: 10, noise: 10, bw: 100 },
  filter: { kind: "lp", fc: 1000, order: 1 },
  adc: { bits: 12, vref: 3.3 },
};

let counter = 0;
export function makeStage(type, params) {
  counter += 1;
  return { id: `${type}-${counter}`, type, params: { ...DEFAULTS[type], ...params } };
}

const pseudo = (i) => {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

/** Walk the chain left to right, carrying signal and noise in volts RMS. */
export function analyze(stages) {
  let signal = 0;
  let noise = 0;
  let freq = 1000;
  const rows = [];

  for (const stage of stages) {
    let clipped = false;
    const p = stage.params;

    if (stage.type === "source") {
      freq = p.freq;
      signal = p.vpp / (2 * Math.SQRT2);
      noise = p.noise * 1e-6;
    } else if (stage.type === "amp") {
      const rolloff = 1 / Math.sqrt(1 + (freq / (p.bw * 1000)) ** 2);
      signal = signal * p.gain * rolloff;
      noise = Math.hypot(noise * p.gain, p.noise * 1e-6 * p.gain);
    } else if (stage.type === "filter") {
      const x = freq / p.fc;
      const mag =
        p.kind === "lp"
          ? 1 / Math.sqrt(1 + x ** (2 * p.order))
          : x ** p.order / Math.sqrt(1 + x ** (2 * p.order));
      signal *= mag;
      const band = p.kind === "lp" ? Math.min(1e6, p.fc * 1.57 * p.order) : Math.max(0, 1e6 - p.fc * 1.57 * p.order);
      noise *= Math.sqrt(Math.max(0, Math.min(1, band / 1e6)));
    } else if (stage.type === "adc") {
      const lsb = p.vref / 2 ** p.bits;
      if (signal * Math.SQRT2 > p.vref / 2) {
        clipped = true;
        signal = p.vref / (2 * Math.SQRT2);
      }
      noise = Math.hypot(noise, lsb / Math.sqrt(12));
    }

    rows.push({
      ...stage,
      freq,
      signal,
      noise,
      clipped,
      snr: signal > 0 && noise > 0 ? 20 * Math.log10(signal / noise) : 0,
    });
  }

  return rows;
}

/** A drawable trace: three cycles of the signal, with its noise riding on top. */
export function trace(row, ampMax, samples = 150) {
  const points = [];
  const scale = Math.max(1e-12, ampMax);
  for (let i = 0; i < samples; i += 1) {
    const t = i / (samples - 1);
    const sine = Math.sin(2 * Math.PI * 3 * t);
    const hiss = (pseudo(i) * 2 - 1) * (row.noise / Math.max(row.signal, 1e-12)) * 1.5;
    let v = sine + hiss;
    if (row.clipped) v = Math.max(-1, Math.min(1, v * 1.35));
    points.push(35 - v * (row.signal / scale) * 26);
  }
  return points.map((y) => Math.max(4, Math.min(66, Number(y.toFixed(1)))));
}

export const enobOf = (snr) => (snr - 1.76) / 6.02;