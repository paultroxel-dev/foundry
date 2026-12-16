const PREFIXES = [
  { e: 9, p: "G" },
  { e: 6, p: "M" },
  { e: 3, p: "k" },
  { e: 0, p: "" },
  { e: -3, p: "m" },
  { e: -6, p: "µ" },
  { e: -9, p: "n" },
  { e: -12, p: "p" },
  { e: -15, p: "f" },
];

/** Engineering notation that keeps its sign: -0.5 V reads as -500 mV, not -500 mV of the wrong decade. */
export function formatEng(value, unit = "", digits = 3) {
  if (!Number.isFinite(value)) return "—";
  if (value === 0) return `0 ${unit}`.trim();
  const abs = Math.abs(value);
  let prefix = PREFIXES[PREFIXES.length - 1];
  for (const candidate of PREFIXES) {
    if (abs >= 10 ** candidate.e) {
      prefix = candidate;
      break;
    }
  }
  const scaled = value / 10 ** prefix.e;
  const size = Math.abs(scaled);
  const decimals = size >= 100 ? Math.max(0, digits - 3) : size >= 10 ? Math.max(0, digits - 2) : Math.max(0, digits - 1);
  return `${scaled.toFixed(decimals)} ${prefix.p}${unit}`.trim();
}

export const formatDb = (value, digits = 1) => (Number.isFinite(value) ? `${value.toFixed(digits)} dB` : "—");