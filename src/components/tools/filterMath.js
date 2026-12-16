const E12 = [1, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];

export const TOPOLOGIES = [
  { id: "rc-lp", label: "RC low-pass", parts: ["r", "c"], blurb: "One resistor, one capacitor. The first-order roll-off everything else is measured against." },
  { id: "rc-hp", label: "RC high-pass", parts: ["r", "c"], blurb: "The same pair, taken from across the resistor: DC is blocked, everything above the corner survives." },
  { id: "rl-lp", label: "RL low-pass", parts: ["r", "l"], blurb: "An inductor instead of a capacitor, which is what a ferrite bead looks like to a fast edge." },
  { id: "rlc-bp", label: "RLC band-pass", parts: ["r", "l", "c"], blurb: "Series resonance across the resistor: a peak at one frequency, and a skirt either side of it." },
  { id: "sk-lp", label: "Sallen-Key low-pass", parts: ["r", "c", "k"], blurb: "Two equal RC sections and an op-amp follower with gain. Second order, and the corner sharpens." },
];

export const PRESETS = [
  { id: "mains", label: "mains hum", topology: "rc-lp", params: { r: 10, c: 100, l: 10, k: 1.586 } },
  { id: "coupling", label: "audio coupling", topology: "rc-hp", params: { r: 10, c: 10000, l: 10, k: 1.586 } },
  { id: "antialias", label: "20 kHz anti-alias", topology: "sk-lp", params: { r: 10, c: 0.82, l: 10, k: 1.586 } },
  { id: "bead", label: "ferrite bead", topology: "rl-lp", params: { r: 0.1, c: 100, l: 0.159, k: 1.586 } },
];

// Display units: kΩ, nF, mH, so the numbers stay bench-sized.
export const toSI = (params) => ({
  r: Math.max(params.r, 1e-6) * 1e3,
  c: Math.max(params.c, 1e-9) * 1e-9,
  l: Math.max(params.l, 1e-6) * 1e-3,
  k: params.k,
});

const divide = (nr, ni, dr, di) => {
  const d = dr * dr + di * di || 1e-30;
  return { re: (nr * dr + ni * di) / d, im: (ni * dr - nr * di) / d };
};

/** H(jω) for the selected topology, normalised to a 0 dB pass band. */
export function transfer(topology, si, f) {
  const w = 2 * Math.PI * f;
  const { r, c, l, k } = si;
  let n = { re: 1, im: 0 };
  let d = { re: 1, im: 0 };
  if (topology === "rc-lp") {
    d = { re: 1, im: w * r * c };
  } else if (topology === "rc-hp") {
    n = { re: 0, im: w * r * c };
    d = { re: 1, im: w * r * c };
  } else if (topology === "rl-lp") {
    d = { re: 1, im: (w * l) / r };
  } else if (topology === "rlc-bp") {
    n = { re: 0, im: w * r * c };
    d = { re: 1 - w * w * l * c, im: w * r * c };
  } else if (topology === "sk-lp") {
    d = { re: 1 - w * w * r * r * c * c, im: w * r * c * (3 - k) };
  }
  const h = divide(n.re, n.im, d.re, d.im);
  const mag = Math.hypot(h.re, h.im);
  return {
    mag,
    db: 20 * Math.log10(Math.max(mag, 1e-9)),
    phase: (Math.atan2(h.im, h.re) * 180) / Math.PI,
  };
}

export function analyze(topology, params) {
  const si = toSI(params);
  const { r, c, l, k } = si;
  const fc = topology === "rl-lp" ? r / (2 * Math.PI * l) : topology === "rlc-bp" ? 1 / (2 * Math.PI * Math.sqrt(l * c)) : 1 / (2 * Math.PI * r * c);
  const safeFc = Number.isFinite(fc) && fc > 0 ? fc : 1;
  const q = topology === "rlc-bp" ? (1 / r) * Math.sqrt(l / c) : topology === "sk-lp" ? (k < 3 ? 1 / (3 - k) : Infinity) : null;
  const atFc = transfer(topology, si, safeFc);
  const aDecade = transfer(topology, si, safeFc * 10);
  return {
    fc: safeFc,
    q,
    phaseAtFc: atFc.phase,
    slope: aDecade.db - atFc.db,
    atTenX: aDecade.db,
    atHundredX: transfer(topology, si, safeFc * 100).db,
    unstable: topology === "sk-lp" && k >= 3,
  };
}

export function sample(topology, params, fc) {
  const si = toSI(params);
  const center = Number.isFinite(fc) && fc > 0 ? fc : 1;
  const fmin = center / 100;
  const fmax = center * 100;
  return Array.from({ length: 260 }, (_, i) => {
    const f = 10 ** (Math.log10(fmin) + (i / 259) * (Math.log10(fmax) - Math.log10(fmin)));
    const { db, phase } = transfer(topology, si, f);
    return { f, db: Math.max(-100, Math.min(40, db)), phase };
  });
}

const nearestE12 = (value, min, max) => {
  let best = value;
  let bestError = Infinity;
  for (let decade = -15; decade <= 9; decade += 1) {
    for (const step of E12) {
      const candidate = step * 10 ** decade;
      if (candidate < min || candidate > max) continue;
      const error = Math.abs(Math.log(candidate / value));
      if (error < bestError) {
        bestError = error;
        best = candidate;
      }
    }
  }
  return best;
};

/** The closest pair of standard parts to the corner you asked for. */
export function suggestPair(topology, params, fc) {
  const si = toSI(params);
  if (topology === "rl-lp") {
    const r = nearestE12(si.r, 0.1, 1e6);
    const l = nearestE12(r / (2 * Math.PI * fc), 1e-9, 1);
    return { parts: { r: r / 1e3, l: l * 1e3 }, fc: r / (2 * Math.PI * l), label: "R / L" };
  }
  if (!["rc-lp", "rc-hp", "sk-lp"].includes(topology)) return null;
  const r = nearestE12(si.r, 10, 1e7);
  const c = nearestE12(1 / (2 * Math.PI * fc * r), 1e-12, 1e-3);
  return { parts: { r: r / 1e3, c: c * 1e9 }, fc: 1 / (2 * Math.PI * r * c), label: "R / C" };
}