// Engineering notation, so a bench reading reads like the instrument shows it.
const PREFIXES = [
  { e: 9, p: "G" },
  { e: 6, p: "M" },
  { e: 3, p: "k" },
  { e: 0, p: "" },
  { e: -3, p: "m" },
  { e: -6, p: "µ" },
  { e: -9, p: "n" },
  { e: -12, p: "p" },
];

export function eng(value, unit = "", digits = 3) {
  if (!Number.isFinite(value)) return "—";
  if (value === 0) return `0 ${unit}`.trim();
  const abs = Math.abs(value);
  const prefix = PREFIXES.find((p) => abs >= Math.pow(10, p.e)) || PREFIXES[PREFIXES.length - 1];
  const scaled = value / Math.pow(10, prefix.e);
  const size = Math.abs(scaled);
  const text =
    size >= 100 ? scaled.toFixed(0) : size >= 10 ? scaled.toFixed(1) : scaled.toFixed(2);
  return `${text} ${prefix.p}${unit}`.trim();
}

export function num(value, digits = 2) {
  if (!Number.isFinite(value)) return "—";
  return Number(value.toFixed(digits)).toString();
}