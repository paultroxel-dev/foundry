// The models behind ModelLab. One entry per thing you can slide and watch:
// a domain, a formula, the parameters, and the numbers worth reading out.
// Everything is in SI-ish bench units so the readouts mean something.

const RANGE = (min, max, step = 1) => ({ min, max, step });

export const MODELS = {
  exp: {
    label: "exponential decay",
    title: "Decay: what a time constant means",
    hint: "One time constant takes you to 37% of the start; five of them and you are done.",
    x: RANGE(0, 5, 0.05),
    xLabel: "time (τ)",
    yLabel: "value",
    params: [
      { k: "A", l: "start value", min: 1, max: 10, step: 0.5, v: 5 },
      { k: "tau", l: "time constant", min: 0.2, max: 3, step: 0.1, v: 1 },
    ],
    f: (x, p) => p.A * Math.exp(-x / p.tau),
    reads: [
      { l: "after 1 τ", v: (p) => (p.A * Math.exp(-1)).toFixed(2) },
      { l: "half-life", v: (p) => (0.693 * p.tau).toFixed(2) + " τ" },
      { l: "after 5 τ", v: (p) => (p.A * Math.exp(-5) * 100).toFixed(1) + "% left" },
    ],
  },

  log: {
    label: "logarithm",
    title: "A logarithm is a question about exponents",
    hint: "The base sets how many symbols you need per doubling. Base 2 counts bits.",
    x: RANGE(0.1, 64, 0.1),
    xLog: true,
    xLabel: "x",
    yLabel: "log_base(x)",
    params: [{ k: "base", l: "base", min: 2, max: 16, step: 1, v: 2 }],
    f: (x, p) => Math.log(x) / Math.log(p.base),
    reads: [
      { l: "log2(1024)", v: () => "10" },
      { l: "log10(1000)", v: () => "3" },
      { l: "bits per decade", v: (p) => (Math.log(10) / Math.log(p.base)).toFixed(2) },
    ],
  },

  sine: {
    label: "harmonics",
    title: "Add odd harmonics and watch a square wave appear",
    hint: "Three harmonics and it already looks square. That is why bandwidth is a lie you can see.",
    x: RANGE(0, 2, 0.01),
    xLabel: "cycles",
    yLabel: "amplitude",
    params: [{ k: "h", l: "odd harmonics", min: 1, max: 15, step: 2, v: 3 }],
    f: (x, p) => {
      let s = 0;
      for (let n = 1; n <= p.h; n += 2) s += Math.sin(2 * Math.PI * n * x) / n;
      return (4 / Math.PI) * s;
    },
    reads: [
      { l: "harmonics", v: (p) => String(p.h) },
      { l: "highest", v: (p) => `${p.h}× f0` },
      { l: "bandwidth needed", v: (p) => `${p.h} × f0` },
    ],
    bars: true,
  },

  quad: {
    label: "rate of change",
    title: "Where the slope is zero, something is optimal",
    hint: "The derivative is the slope of this curve. Set it to zero and you have found the peak.",
    x: RANGE(-5, 5, 0.1),
    xLabel: "x",
    yLabel: "y",
    params: [
      { k: "a", l: "a", min: -2, max: 2, step: 0.1, v: -1 },
      { k: "b", l: "b", min: -5, max: 5, step: 0.5, v: 2 },
    ],
    f: (x, p) => p.a * x * x + p.b * x,
    reads: [
      { l: "dy/dx", v: (p) => `2·(${p.a})x + ${p.b}` },
      { l: "turning point", v: (p) => (p.a === 0 ? "none" : (-p.b / (2 * p.a)).toFixed(2)) },
      { l: "value there", v: (p) => (p.a === 0 ? "—" : (-(p.b * p.b) / (4 * p.a)).toFixed(2)) },
    ],
  },

  rc: {
    label: "RC transient",
    title: "Charging a capacitor: τ = RC",
    hint: "Bigger R or bigger C, slower edge. The shape never changes, only the clock on it.",
    x: RANGE(0, 5, 0.05),
    xLabel: "time (τ)",
    yLabel: "volts",
    params: [
      { k: "V", l: "supply (V)", min: 1, max: 12, step: 0.1, v: 3.3 },
      { k: "R", l: "R (kΩ)", min: 0.1, max: 100, step: 0.1, v: 10 },
      { k: "C", l: "C (nF)", min: 1, max: 1000, step: 1, v: 100 },
    ],
    f: (x, p) => p.V * (1 - Math.exp(-x)),
    reads: [
      { l: "τ = RC", v: (p) => (p.R * p.C / 1000).toFixed(3) + " ms" },
      { l: "to 50%", v: (p) => (0.693 * p.R * p.C / 1000).toFixed(3) + " ms" },
      { l: "to 90%", v: (p) => (2.303 * p.R * p.C / 1000).toFixed(3) + " ms" },
    ],
  },

  divider: {
    label: "loading",
    title: "A divider is only a divider when nothing is connected",
    hint: "The load sits in parallel with the bottom leg. Watch the error grow as the load gets heavier.",
    x: RANGE(1, 10000, 10),
    xLog: true,
    xLabel: "load (kΩ)",
    yLabel: "output (V)",
    params: [
      { k: "Vin", l: "input (V)", min: 1, max: 24, step: 0.1, v: 12 },
      { k: "R1", l: "R1 (kΩ)", min: 0.1, max: 100, step: 0.1, v: 10 },
      { k: "R2", l: "R2 (kΩ)", min: 0.1, max: 100, step: 0.1, v: 10 },
    ],
    f: (x, p) => {
      const lower = (p.R2 * x) / (p.R2 + x);
      return (p.Vin * lower) / (p.R1 + lower);
    },
    reads: [
      { l: "open circuit", v: (p) => (p.Vin * p.R2 / (p.R1 + p.R2)).toFixed(2) + " V" },
      { l: "into 100k", v: (p) => {
        const lower = (p.R2 * 100) / (p.R2 + 100);
        return (p.Vin * lower / (p.R1 + lower)).toFixed(2) + " V";
      } },
      { l: "source impedance", v: (p) => ((p.R1 * p.R2) / (p.R1 + p.R2)).toFixed(2) + " kΩ" },
    ],
  },

  thermal: {
    label: "thermal",
    title: "Power in, temperature out",
    hint: "Tj = Ta + P·θJA. The only ways down are less power, a better package, or a colder room.",
    x: RANGE(0, 2, 0.02),
    xLabel: "dissipation (W)",
    yLabel: "junction (°C)",
    params: [
      { k: "Ta", l: "ambient (°C)", min: -10, max: 60, step: 1, v: 40 },
      { k: "th", l: "θJA (°C/W)", min: 10, max: 150, step: 1, v: 65 },
    ],
    f: (x, p) => p.Ta + x * p.th,
    reads: [
      { l: "at 0.5 W", v: (p) => (p.Ta + 0.5 * p.th).toFixed(0) + " °C" },
      { l: "at 1 W", v: (p) => (p.Ta + p.th).toFixed(0) + " °C" },
      { l: "max power to 125 °C", v: (p) => Math.max(0, (125 - p.Ta) / p.th).toFixed(2) + " W" },
    ],
  },

  diode: {
    label: "junction",
    title: "The diode curve, and why 0.7 V is a story",
    hint: "It is exponential. Every 60 mV at room temperature multiplies the current by ten.",
    x: RANGE(0, 1.2, 0.01),
    xLabel: "forward voltage (V)",
    yLabel: "current (mA)",
    params: [
      { k: "n", l: "ideality", min: 1, max: 2, step: 0.05, v: 1 },
      { k: "T", l: "temperature (°C)", min: -20, max: 125, step: 5, v: 25 },
    ],
    f: (x, p) => {
      const Vt = 0.02585 * (1 + (p.T - 25) / 300);
      return 1e-9 * (Math.exp(x / (p.n * Vt)) - 1);
    },
    reads: [
      { l: "Vf at 1 mA", v: (p) => {
        const Vt = 0.02585 * (1 + (p.T - 25) / 300);
        return (p.n * Vt * Math.log(1e-3 / 1e-9)).toFixed(3) + " V";
      } },
      { l: "Vf at 10 mA", v: (p) => {
        const Vt = 0.02585 * (1 + (p.T - 25) / 300);
        return (p.n * Vt * Math.log(1e-2 / 1e-9)).toFixed(3) + " V";
      } },
      { l: "shift per 10×", v: (p) => (p.n * 0.02585 * (1 + (p.T - 25) / 300) * Math.log(10) * 1000).toFixed(0) + " mV" },
    ],
  },

  power: {
    label: "switching power",
    title: "Dynamic power scales with the square of the voltage",
    hint: "Halve the voltage and you quarter the switching power. Then leakage starts to matter.",
    x: RANGE(1, 1000, 1),
    xLog: true,
    xLabel: "frequency (MHz)",
    yLabel: "power (mW)",
    params: [
      { k: "a", l: "activity", min: 0.01, max: 1, step: 0.01, v: 0.1 },
      { k: "C", l: "C (nF)", min: 1, max: 50, step: 1, v: 10 },
      { k: "V", l: "core (V)", min: 0.8, max: 5, step: 0.1, v: 1.8 },
    ],
    f: (x, p) => p.a * p.C * 1e-9 * p.V * p.V * x * 1e6 * 1000,
    reads: [
      { l: "at 100 MHz", v: (p) => (p.a * p.C * 1e-9 * p.V * p.V * 1e8 * 1000).toFixed(1) + " mW" },
      { l: "energy per cycle", v: (p) => (p.a * p.C * 1e-9 * p.V * p.V * 1e9).toFixed(2) + " nJ" },
      { l: "voltage halved", v: (p) => (p.a * p.C * 1e-9 * (p.V / 2) ** 2 * 1e8 * 1000).toFixed(1) + " mW" },
    ],
  },

  quant: {
    label: "quantisation",
    title: "What a bit is worth",
    hint: "Each extra bit halves the step and adds about 6 dB of signal-to-noise.",
    x: RANGE(0, 2, 0.01),
    xLabel: "cycles",
    yLabel: "volts",
    params: [{ k: "bits", l: "bits", min: 2, max: 12, step: 1, v: 8 }],
    f: (x, p) => {
      const step = 2 / (2 ** p.bits - 1);
      const ideal = Math.sin(2 * Math.PI * x);
      return Math.round(ideal / step) * step;
    },
    reads: [
      { l: "levels", v: (p) => String(2 ** p.bits) },
      { l: "step (2 V range)", v: (p) => (2 / (2 ** p.bits)).toFixed(4) + " V" },
      { l: "ideal SNR", v: (p) => (6.02 * p.bits + 1.76).toFixed(1) + " dB" },
    ],
  },

  alias: {
    label: "aliasing",
    title: "Every frequency above Nyquist comes back as a different one",
    hint: "The fold is a reflection around fs/2. Nothing downstream can tell the difference.",
    x: RANGE(0, 50, 0.1),
    xLabel: "input frequency (kHz)",
    yLabel: "observed (kHz)",
    params: [{ k: "fs", l: "sample rate (kHz)", min: 2, max: 50, step: 1, v: 10 }],
    f: (x, p) => {
      const m = ((x + p.fs / 2) % p.fs + p.fs) % p.fs;
      return Math.abs(m - p.fs / 2);
    },
    reads: [
      { l: "Nyquist", v: (p) => (p.fs / 2).toFixed(1) + " kHz" },
      { l: "1.2 kHz at fs", v: (p) => {
        const m = ((1.2 + p.fs / 2) % p.fs + p.fs) % p.fs;
        return Math.abs(m - p.fs / 2).toFixed(2) + " kHz";
      } },
      { l: "safe oversampling", v: (p) => (5 * p.fs / 2).toFixed(1) + " kHz" },
    ],
  },

  bits: {
    label: "width",
    title: "One bit is a doubling of range",
    hint: "Every width you add doubles the range and halves the resolution of the low end.",
    x: RANGE(1, 32, 1),
    xLabel: "bits",
    yLabel: "unsigned max",
    yLog: true,
    params: [{ k: "n", l: "width (bits)", min: 1, max: 32, step: 1, v: 8 }],
    f: (x) => 2 ** Math.round(x) - 1,
    reads: [
      { l: "unsigned", v: (p) => `0 … ${(2 ** p.n - 1).toLocaleString("en-US")}` },
      { l: "signed", v: (p) => `−${(2 ** (p.n - 1)).toLocaleString("en-US")} … ${(2 ** (p.n - 1) - 1).toLocaleString("en-US")}` },
      { l: "hex digits", v: (p) => String(Math.ceil(p.n / 4)) },
    ],
  },

  avg: {
    label: "averaging",
    title: "Noise falls as the square root of the count",
    hint: "100 averages is 20 dB. 10 000 is 40 dB. Every 3 dB costs a doubling.",
    x: RANGE(1, 10000, 1),
    xLog: true,
    xLabel: "averages",
    yLabel: "SNR gain (dB)",
    params: [],
    f: (x) => 10 * Math.log10(Math.max(1, x)),
    reads: [
      { l: "16 averages", v: () => "12.0 dB" },
      { l: "100 averages", v: () => "20.0 dB" },
      { l: "1000 averages", v: () => "30.0 dB" },
    ],
  },

  filter: {
    label: "filter",
    title: "A single pole, twenty decibels per decade",
    hint: "Past the cutoff the slope is fixed. Only more poles make it steeper.",
    x: RANGE(10, 1e6, 10),
    xLog: true,
    xLabel: "frequency (Hz)",
    yLabel: "gain (dB)",
    params: [
      { k: "R", l: "R (kΩ)", min: 0.1, max: 100, step: 0.1, v: 1 },
      { k: "C", l: "C (nF)", min: 1, max: 1000, step: 1, v: 100 },
    ],
    f: (x, p) => {
      const fc = 1 / (2 * Math.PI * p.R * 1e3 * p.C * 1e-9);
      return -20 * Math.log10(Math.sqrt(1 + (x / fc) ** 2));
    },
    reads: [
      { l: "cutoff", v: (p) => (1 / (2 * Math.PI * p.R * 1e3 * p.C * 1e-9)).toFixed(0) + " Hz" },
      { l: "at 10× fc", v: () => "−20.0 dB" },
      { l: "at 100× fc", v: () => "−40.0 dB" },
    ],
  },

  budget: {
    label: "timing",
    title: "Build the budget, then read the clock",
    hint: "Tclk ≥ tco + tlogic + tsetup + skew. The slowest path sets the frequency, not the average.",
    x: RANGE(0.5, 12, 0.1),
    xLabel: "logic delay (ns)",
    yLabel: "max clock (MHz)",
    params: [
      { k: "tco", l: "tco (ns)", min: 0.2, max: 5, step: 0.1, v: 2 },
      { k: "tsu", l: "setup (ns)", min: 0.1, max: 5, step: 0.1, v: 1.5 },
      { k: "skew", l: "skew (ns)", min: 0, max: 2, step: 0.1, v: 0.5 },
    ],
    f: (x, p) => 1000 / (x + p.tco + p.tsu + p.skew),
    reads: [
      { l: "period at 2 ns", v: (p) => (2 + p.tco + p.tsu + p.skew).toFixed(1) + " ns" },
      { l: "max at 2 ns", v: (p) => (1000 / (2 + p.tco + p.tsu + p.skew)).toFixed(0) + " MHz" },
      { l: "hold check", v: (p) => (p.tco + 1 >= 0.8 + p.skew ? "passes" : "fails") },
    ],
  },

  entropy: {
    label: "information",
    title: "A biased coin carries less information than it looks",
    hint: "Shannon entropy peaks at one bit for a fair coin. Min-entropy cares about the likely outcome.",
    x: RANGE(0.01, 0.99, 0.01),
    xLabel: "p(1)",
    yLabel: "bits",
    params: [],
    f: (x) => -x * Math.log2(x) - (1 - x) * Math.log2(1 - x),
    reads: [
      { l: "at p = 0.5", v: () => "1.000 bits" },
      { l: "min-entropy at 0.9", v: () => "0.152 bits" },
      { l: "at p = 0.99", v: () => "0.081 bits" },
    ],
  },

  bayes: {
    label: "inference",
    title: "A positive test is not a diagnosis",
    hint: "When the thing you are testing for is rare, most positives are false positives.",
    x: RANGE(0.001, 0.5, 0.001),
    xLog: true,
    xLabel: "prevalence",
    yLabel: "P(true | positive)",
    params: [
      { k: "sens", l: "sensitivity", min: 0.5, max: 1, step: 0.01, v: 0.99 },
      { k: "spec", l: "specificity", min: 0.5, max: 1, step: 0.01, v: 0.95 },
    ],
    f: (x, p) => {
      const tp = x * p.sens;
      const fp = (1 - x) * (1 - p.spec);
      return tp / (tp + fp);
    },
    reads: [
      { l: "at 1%", v: (p) => ((0.01 * p.sens) / (0.01 * p.sens + 0.99 * (1 - p.spec)) * 100).toFixed(1) + "%" },
      { l: "at 0.1%", v: (p) => ((0.001 * p.sens) / (0.001 * p.sens + 0.999 * (1 - p.spec)) * 100).toFixed(1) + "%" },
      { l: "at 10%", v: (p) => ((0.1 * p.sens) / (0.1 * p.sens + 0.9 * (1 - p.spec)) * 100).toFixed(1) + "%" },
    ],
  },

  resonance: {
    label: "resonance",
    title: "An LC pair has one frequency it loves",
    hint: "f = 1/(2π√(LC)). Below it the capacitor dominates, above it the inductor does.",
    x: RANGE(1e3, 1e8, 1e3),
    xLog: true,
    xLabel: "frequency (Hz)",
    yLabel: "impedance (Ω)",
    params: [
      { k: "L", l: "L (µH)", min: 0.1, max: 1000, step: 0.1, v: 100 },
      { k: "C", l: "C (nF)", min: 0.1, max: 1000, step: 0.1, v: 100 },
      { k: "R", l: "R (Ω)", min: 0.1, max: 100, step: 0.1, v: 1 },
    ],
    f: (x, p) => {
      const w = 2 * Math.PI * x;
      const Xl = w * p.L * 1e-6;
      const Xc = 1 / (w * p.C * 1e-9);
      return Math.sqrt(p.R * p.R + (Xl - Xc) ** 2);
    },
    reads: [
      { l: "f0", v: (p) => (1 / (2 * Math.PI * Math.sqrt(p.L * 1e-6 * p.C * 1e-9)) / 1000).toFixed(1) + " kHz" },
      { l: "Q", v: (p) => ((1 / p.R) * Math.sqrt((p.L * 1e-6) / (p.C * 1e-9))).toFixed(1) },
      { l: "at f0", v: (p) => p.R.toFixed(2) + " Ω" },
    ],
  },

  leak: {
    label: "leakage",
    title: "Leakage doubles every ten degrees",
    hint: "A part that idles cool can leak more than it computes when it is hot.",
    x: RANGE(0, 125, 1),
    xLabel: "junction (°C)",
    yLabel: "leakage (µA)",
    params: [{ k: "I0", l: "at 25 °C (µA)", min: 0.1, max: 100, step: 0.1, v: 5 }],
    f: (x, p) => p.I0 * 2 ** ((x - 25) / 10),
    reads: [
      { l: "at 85 °C", v: (p) => (p.I0 * 2 ** 6).toFixed(1) + " µA" },
      { l: "at 125 °C", v: (p) => (p.I0 * 2 ** 10).toFixed(0) + " µA" },
      { l: "ratio 25→125", v: () => "1024×" },
    ],
  },
};

export function modelFor(key) {
  return MODELS[key] || null;
}