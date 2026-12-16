// More drills: the conversions and judgements that come up on a real bench,
// each generated fresh so repetition does not become memorisation of one case.
const rnd = (n) => Math.floor(Math.random() * n);
const hex = (n, w = 2) => n.toString(16).toUpperCase().padStart(w, "0");

const pick = (arr) => arr[rnd(arr.length)];

export const DRILLS_MORE = [
  {
    id: "si-prefix",
    title: "SI Prefix Conversion",
    icon: "layers",
    accent: "mint",
    blurb: "Milli, micro, nano, pico. Getting these wrong is a factor of a thousand, every time.",
    seconds: 45,
    generate: () => {
      const cases = [
        { from: "4700 µF", q: "in millifarads", a: "4.7" },
        { from: "0.022 µF", q: "in nanofarads", a: "22" },
        { from: "100 nF", q: "in microfarads", a: "0.1" },
        { from: "2200 pF", q: "in nanofarads", a: "2.2" },
        { from: "1.5 kΩ", q: "in ohms", a: "1500" },
        { from: "0.047 Ω", q: "in milliohms", a: "47" },
        { from: "3.3 V", q: "in millivolts", a: "3300" },
        { from: "12 mV", q: "in microvolts", a: "12000" },
      ];
      const c = pick(cases);
      return {
        prompt: `${c.from}, ${c.q}`,
        answer: c.a,
        hint: "Each step down the prefixes multiplies by 1000.",
        format: "decimal",
      };
    },
  },
  {
    id: "divider-output",
    title: "Divider Output",
    icon: "circuit",
    accent: "azure",
    blurb: "The most common calculation on any bench, and the one people get wrong under time pressure.",
    seconds: 50,
    generate: () => {
      const vin = pick([3.3, 5, 12, 1.8]);
      const r1 = pick([1, 2, 4.7, 10, 22]);
      const r2 = pick([1, 2, 4.7, 10, 22]);
      const v = (vin * r2) / (r1 + r2);
      return {
        prompt: `${vin} V across ${r1} kΩ to the output and ${r2} kΩ to ground. Output voltage?`,
        answer: v.toFixed(2),
        tol: 0.02,
        hint: "The output is the bottom resistor's share: Vin × R2/(R1+R2).",
        format: "volts, two decimals",
      };
    },
  },
  {
    id: "trace-count",
    title: "Trace Count Estimate",
    icon: "wave",
    accent: "violet",
    blurb: "Noise falls as 1/√N. If you can do this in your head, you can plan a capture.",
    seconds: 50,
    generate: () => {
      const base = pick([4, 9, 16, 25]);
      const factor = pick([4, 9, 16]);
      const n = base * factor;
      return {
        prompt: `The noise floor is 1/${Math.sqrt(base)} at ${base} traces. How many traces to reach 1/${Math.sqrt(base) * Math.sqrt(factor)}?`,
        answer: String(n),
        hint: "Noise scales as 1/√N, so the trace count scales as the square of the improvement.",
        format: "integer",
      };
    },
  },
  {
    id: "power-budget",
    title: "On-state Dissipation",
    icon: "flame",
    accent: "ember",
    blurb: "I²R in milliwatts. The number that decides whether a part needs a heatsink.",
    seconds: 55,
    generate: () => {
      const i = pick([50, 100, 200, 500]);
      const r = pick([0.05, 0.1, 0.25, 0.5]);
      const p = (i / 1000) * (i / 1000) * r * 1000;
      return {
        prompt: `${i} mA through ${r} Ω. Dissipation in milliwatts?`,
        answer: p.toFixed(1),
        tol: 0.2,
        hint: "P = I²R, with I in amps and R in ohms.",
        format: "milliwatts, one decimal",
      };
    },
  },
  {
    id: "slack",
    title: "Timing Slack",
    icon: "clock",
    accent: "amber",
    blurb: "Period minus delay minus setup. Negative slack is a bug you have not seen yet.",
    seconds: 55,
    generate: () => {
      const period = pick([20, 50, 100, 200]);
      const delay = rnd(period - 10) + 5;
      const setup = pick([2, 5, 10]);
      const slack = period - delay - setup;
      return {
        prompt: `Period ${period} ns, delay ${delay} ns, setup ${setup} ns. Slack in ns?`,
        answer: String(slack),
        hint: "Slack is what is left of the period after the path and the setup time.",
        format: "integer, may be negative",
      };
    },
  },
  {
    id: "entropy",
    title: "Effective Entropy",
    icon: "dice",
    accent: "mint",
    blurb: "Stuck bits cost key length. This is the arithmetic that turns a finding into a number.",
    seconds: 45,
    generate: () => {
      const bits = pick([64, 128, 256]);
      const lost = pick([1, 2, 3]);
      const bytes = bits / 8;
      const eff = bits - bytes * lost;
      return {
        prompt: `A ${bits}-bit key from a source losing ${lost} bit(s) per byte. Effective length in bits?`,
        answer: String(eff),
        hint: "Bytes = bits/8, and each byte loses the stated number of bits.",
        format: "integer",
      };
    },
  },
];