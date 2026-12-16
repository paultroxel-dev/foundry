const mulberry32 = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const CIRCUITS = [
  {
    id: "divider",
    label: "Resistor divider",
    outputLabel: "Vout",
    unit: "V",
    parts: [
      { key: "r1", label: "R1", unit: "kΩ", value: 10 },
      { key: "r2", label: "R2", unit: "kΩ", value: 4.7 },
    ],
    fixed: [{ key: "vin", label: "Vin", unit: "V", value: 12 }],
    compute: (v, p) => (v.vin * p.r2) / (p.r1 + p.r2),
  },
  {
    id: "gain",
    label: "Inverting gain",
    outputLabel: "|gain|",
    unit: "×",
    parts: [
      { key: "rf", label: "Rf", unit: "kΩ", value: 100 },
      { key: "rin", label: "Rin", unit: "kΩ", value: 10 },
    ],
    fixed: [],
    compute: (v, p) => p.rf / p.rin,
  },
  {
    id: "corner",
    label: "RC corner",
    outputLabel: "fc",
    unit: "Hz",
    parts: [
      { key: "r", label: "R", unit: "kΩ", value: 10 },
      { key: "c", label: "C", unit: "nF", value: 100 },
    ],
    fixed: [],
    compute: (v, p) => 159154.94 / (p.r * p.c),
  },
  {
    id: "led",
    label: "LED current",
    outputLabel: "Iled",
    unit: "mA",
    parts: [{ key: "r", label: "R", unit: "Ω", value: 330 }],
    fixed: [
      { key: "vs", label: "Vs", unit: "V", value: 5 },
      { key: "vf", label: "Vf", unit: "V", value: 2 },
    ],
    compute: (v, p) => ((v.vs - v.vf) / p.r) * 1000,
  },
];

export const initialValues = (circuit) =>
  [...circuit.fixed, ...circuit.parts].reduce((acc, item) => ({ ...acc, [item.key]: item.value }), {});

/** Deterministic Monte Carlo: the same inputs always give the same picture. */
export function simulate(circuit, values, { tolerance, distribution, samples = 3000, specPct }) {
  const rand = mulberry32(20240617);
  const sigma = tolerance / 3;
  const results = [];
  for (let i = 0; i < samples; i += 1) {
    const drawn = {};
    for (const part of circuit.parts) {
      const base = values[part.key];
      if (distribution === "normal") {
        const u1 = Math.max(rand(), 1e-9);
        const u2 = rand();
        const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
        drawn[part.key] = base * (1 + (sigma / 100) * Math.max(-3, Math.min(3, z)));
      } else {
        drawn[part.key] = base * (1 + (tolerance / 100) * (2 * rand() - 1));
      }
    }
    results.push(circuit.compute(values, drawn));
  }

  const nominal = circuit.compute(values, values);
  const lsl = nominal * (1 - specPct / 100);
  const usl = nominal * (1 + specPct / 100);
  const sum = results.reduce((acc, value) => acc + value, 0);
  const mean = sum / results.length;
  const variance = results.reduce((acc, value) => acc + (value - mean) ** 2, 0) / results.length;
  const min = Math.min(...results);
  const max = Math.max(...results);

  const span = max - min || Math.abs(nominal) * 0.02 || 1;
  const low = min - span * 0.04;
  const high = max + span * 0.04;
  const binCount = 34;
  const width = (high - low) / binCount;
  const bins = Array.from({ length: binCount }, (_, i) => ({ x0: low + i * width, x1: low + (i + 1) * width, count: 0 }));
  results.forEach((value) => {
    const index = Math.min(binCount - 1, Math.max(0, Math.floor((value - low) / width)));
    bins[index].count += 1;
  });

  const corners = [];
  const combos = 2 ** circuit.parts.length;
  for (let mask = 0; mask < combos; mask += 1) {
    const drawn = {};
    circuit.parts.forEach((part, i) => {
      drawn[part.key] = values[part.key] * (1 + (((mask >> i) & 1 ? tolerance : -tolerance) / 100));
    });
    corners.push(circuit.compute(values, drawn));
  }

  return {
    nominal,
    lsl,
    usl,
    bins,
    low,
    high,
    stats: { mean, sd: Math.sqrt(variance), min, max },
    worst: { min: Math.min(...corners), max: Math.max(...corners) },
    yieldPct: (results.filter((value) => value >= lsl && value <= usl).length / results.length) * 100,
    samples,
  };
}