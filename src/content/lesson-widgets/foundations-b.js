// Two interactive pieces per lesson: signals, devices, timing and physics.
// Physics lesson ids collide with other subjects (capacitance, inductance,
// pn-junction), so those are keyed as "physics:<lesson>".

export const FOUNDATIONS_B_WIDGETS = {
  // ---------------------------------------------------------------- signals
  "time-vs-frequency": {
    model: "sine",
    ask: {
      q: "Bandwidth ≈ 0.35 / rise time. A 1 ns edge needs about how many MHz?",
      a: 350,
      unit: "MHz",
      e: "0.35 / 1 ns = 350 MHz. A scope with less bandwidth shows you a rounded, ringing version of the edge.",
      hint: "0.35 divided by the rise time in seconds, then to MHz.",
    },
  },

  "sampling-quantization": {
    model: "quant",
    ask: {
      q: "What is the ideal signal-to-noise ratio of a 12-bit converter, in dB?",
      a: 74,
      unit: "dB",
      e: "6.02 × 12 + 1.76 = 74.0 dB. Real parts measure 68–71 dB, and that gap is what ENOB describes.",
      hint: "6.02N + 1.76.",
    },
  },

  aliasing: {
    model: "alias",
    ask: {
      q: "A 1.2 kHz sine is sampled at 1 kHz. It appears at what frequency, in Hz?",
      a: 200,
      unit: "Hz",
      e: "1200 − 1000 = 200 Hz. The samples are identical to a 200 Hz sine, and no filter afterwards can tell them apart.",
      hint: "Fold the frequency back below fs/2.",
    },
  },

  convolution: {
    model: "sine",
    ask: {
      q: "Convolving {1, 2, 3} with {1, 1} gives a sequence of what length?",
      a: 4,
      e: "3 + 2 − 1 = 4: the result is {1, 3, 5, 3}. Output length is the sum of the lengths minus one.",
    },
  },

  "fourier-dft": {
    model: "filter",
    ask: {
      q: "A 1024-point DFT runs at 1 MS/s. What is the bin width, to the nearest hertz?",
      a: 977,
      unit: "Hz",
      e: "fs/N = 1e6/1024 = 976.6 Hz. A tone that does not land on a bin leaks into its neighbours.",
      hint: "Divide the sample rate by the number of points.",
    },
  },

  filters: {
    model: "filter",
    ask: {
      q: "An RC low-pass has 1 kΩ and 100 nF. What is the cutoff, to the nearest 10 Hz?",
      a: 1590,
      unit: "Hz",
      e: "fc = 1/(2πRC) = 1/(2π × 10⁻⁴) = 1592 Hz. One pole then falls 20 dB per decade, forever.",
    },
  },

  correlation: {
    model: "avg",
    ask: {
      q: "What is the Pearson correlation of a signal with itself?",
      a: 1,
      e: "Exactly 1. Correlation with a delayed copy is the autocorrelation, which peaks at 1 at zero lag — that is how you find alignment.",
    },
  },

  "noise-averaging": {
    model: "avg",
    ask: {
      q: "You need 20 dB of noise reduction by averaging. How many traces?",
      a: 100,
      e: "20 dB is a factor of ten in amplitude, and averaging gives √N, so N = 100. Every extra 3 dB doubles the count.",
      hint: "√N = 10.",
    },
  },

  // ---------------------------------------------------------------- devices
  "bands-doping": {
    model: "diode",
    ask: {
      q: "Roughly how much does a silicon junction's forward drop change per decade of current, in volts?",
      a: 0.06,
      unit: "V",
      e: "60 mV per decade at room temperature — the slope of the exponential, and the reason a diode makes a log converter.",
    },
  },

  "pn-junction": {
    model: "diode",
    ask: {
      q: "A diode drops 0.70 V at 1 mA. What does it drop at 10 mA, in volts?",
      a: 0.76,
      unit: "V",
      e: "One decade up adds about 60 mV: 0.76 V. At 100 mA it would be 0.82 V, which is why a 0.7 V assumption breaks at current.",
    },
  },

  "mosfet-physics": {
    model: "thermal",
    ask: {
      q: "Vth = 1 V and Vgs = 3 V. What is the overdrive Vov, in volts?",
      a: 2,
      unit: "V",
      e: "Vov = Vgs − Vth = 2 V. Compare Vds against Vov to decide whether the device is in triode or saturation.",
    },
  },

  "cmos-power-leakage": {
    model: "power",
    ask: {
      q: "α = 0.1, C = 10 nF, V = 1.8 V, f = 100 MHz. Dynamic power, in mW?",
      a: 32.4,
      unit: "mW",
      e: "αCV²f = 0.1 × 10nF × 3.24 × 100 MHz = 32.4 mW. Note that the voltage is squared: halving it quarters this term.",
      hint: "α·C·V²·f, with C in farads and f in hertz.",
    },
  },

  thermal: {
    model: "thermal",
    ask: {
      q: "P = 0.85 W, θJA = 65 °C/W, ambient 40 °C. Junction temperature in °C?",
      a: 95.3,
      unit: "°C",
      e: "40 + 0.85 × 65 = 95.3 °C. That leaves 30 °C of margin to 125 °C, and a warm enclosure will eat most of it.",
    },
  },

  "memory-cells": {
    model: "leak",
    ask: {
      q: "A NOR flash sector rated 100 000 erases is erased once a minute. How many days does it last?",
      a: 69,
      unit: "days",
      e: "100 000 minutes = 69.4 days. Wear is counted in erases, not writes, which is why a naive settings sector dies in weeks.",
      hint: "100 000 minutes, then divide by 1440.",
    },
  },

  // ---------------------------------------------------------------- timing
  "clocks-oscillators": {
    model: "resonance",
    ask: {
      q: "A 24 MHz crystal: what is its period, in nanoseconds?",
      a: 41.7,
      unit: "ns",
      e: "1/24e6 = 41.7 ns. Every timing budget in the design is a fraction of that number.",
    },
  },

  "setup-hold-metastability": {
    model: "budget",
    ask: {
      q: "tco 2 ns, logic 4 ns, setup 1.5 ns, skew 0.5 ns. What is the maximum clock, in MHz?",
      a: 125,
      unit: "MHz",
      e: "Tclk ≥ 2 + 4 + 1.5 + 0.5 = 8 ns, so 125 MHz. The 1 ns minimum logic delay plays no part — setup is a longest-path question.",
    },
  },

  "bus-timing": {
    model: "rc",
    ask: {
      q: "A bus has 4.7 kΩ pull-ups and 200 pF. Rise time to 70%, in microseconds (2 dp)?",
      a: 1.13,
      unit: "µs",
      e: "τ = 0.94 µs and t = 1.204τ = 1.13 µs — four times the 300 ns fast-mode limit. The bus needs a smaller pull-up.",
      hint: "t = −RC·ln(0.3).",
    },
  },

  "reset-and-boot": {
    model: "rc",
    order: [
      "Bring the rails up in the required order",
      "Wait for the oscillator to start",
      "Wait for the PLL to lock",
      "Release reset",
      "Fetch the first instruction",
    ],
    prompt: "The order a board actually comes alive",
  },

  "power-sequencing": {
    model: "exp",
    order: [
      "Core rail rises and settles",
      "IO rail rises and settles",
      "Clock is stable",
      "Reset is released",
      "Boot ROM runs",
    ],
    prompt: "Sequence the power-up, or the board boots nine times out of ten",
  },

  // ---------------------------------------------------------------- physics
  "physics:units-dimensions": {
    model: "power",
    ask: {
      q: "A watt is one volt times one amp. In base SI units that is kg·m²/s³. True or false?",
      choices: ["true", "false"],
      a: "true",
      e: "V·A = (J/C)·(C/s) = J/s = kg·m²/s³. Dimensional analysis catches most wiring errors before you build them.",
    },
  },

  "physics:uncertainty": {
    model: "avg",
    ask: {
      q: "V = 1.00 ± 0.01 V and I = 2.00 ± 0.02 mA. What is the relative uncertainty on R, in percent (2 dp)?",
      a: 1.41,
      unit: "%",
      e: "√(1² + 1²) = 1.41%. Adding them linearly gives the worst case, 2%, which is what you use for a guaranteed bound.",
      hint: "Independent relative errors add in quadrature.",
    },
  },

  "physics:resolution-noise": {
    model: "quant",
    ask: {
      q: "A 12-bit ADC with a 3.3 V reference: one count is how many millivolts (2 dp)?",
      a: 0.806,
      unit: "mV",
      e: "3.3/4096 = 0.806 mV. Below that, you are reading noise, not signal.",
    },
  },

  "physics:forces-torque": {
    model: "quad",
    ask: {
      q: "A 2 N force applied 0.1 m from a pivot gives what torque, in N·m?",
      a: 0.2,
      unit: "N·m",
      e: "τ = F × r = 0.2 N·m. Torque is what strips a screw thread and what a connector latch has to resist.",
    },
  },

  "physics:energy-power": {
    model: "rc",
    ask: {
      q: "How much energy is stored in 10 µF at 3.3 V, in microjoules (1 dp)?",
      a: 54.5,
      unit: "µJ",
      e: "½CV² = 0.5 × 10 µF × 10.89 = 54.5 µJ. Charging it from the same rail costs twice that, and half is lost in the resistance.",
    },
  },

  "physics:momentum-shock": {
    model: "exp",
    ask: {
      q: "A 0.05 kg part moving at 30 m/s is stopped. Its kinetic energy, in joules?",
      a: 22.5,
      unit: "J",
      e: "½mv² = 0.5 × 0.05 × 900 = 22.5 J. Where that energy goes — a solder joint, a connector — is the whole mechanical design.",
    },
  },

  "physics:heat-temperature": {
    model: "thermal",
    ask: {
      q: "1 W heats 1 kg of copper (c = 385 J/kg·K) for 10 s. Temperature rise, in K (3 dp)?",
      a: 0.026,
      unit: "K",
      e: "10 J / 385 J/kg·K = 0.026 K. A big thermal mass barely notices; a 1 g die would rise 26 K.",
    },
  },

  "physics:thermal-resistance": {
    model: "thermal",
    ask: {
      q: "θJA = 65 °C/W, ambient 40 °C, dissipation 0.85 W. Junction temperature in °C?",
      a: 95.3,
      unit: "°C",
      e: "40 + 55.3 = 95.3 °C. Thermal resistance is just Ohm's law with temperature instead of voltage.",
    },
  },

  "physics:thermal-effects": {
    model: "leak",
    ask: {
      q: "Leakage is 5 µA at 25 °C. What is it at 85 °C, in µA?",
      a: 320,
      unit: "µA",
      e: "Six doublings for 60 °C: 5 × 64 = 320 µA. That is why a hot part can leak more than it computes.",
      hint: "Leakage doubles every 10 °C.",
    },
  },

  "physics:field-potential": {
    model: "divider",
    ask: {
      q: "A field of 1 V/m over 0.1 m gives what potential difference, in volts?",
      a: 0.1,
      unit: "V",
      e: "V = E × d = 0.1 V. Electric field is volts per metre, which is why trace spacing and dielectric thickness set the field a probe can see.",
    },
  },

  "physics:capacitance": {
    model: "rc",
    ask: {
      q: "A 100 nF capacitor at 3.3 V holds how many nanocoulombs?",
      a: 330,
      unit: "nC",
      e: "Q = CV = 100 nF × 3.3 V = 330 nC. That charge is what the capacitor can deliver in a nanosecond before the rail droops.",
    },
  },

  "physics:inductance": {
    model: "resonance",
    ask: {
      q: "100 µH and 100 nF resonate at what frequency, in kHz (nearest whole number)?",
      a: 50,
      unit: "kHz",
      e: "√(LC) = √(1e-4 × 1e-7) = 3.16e-6 s, so f = 1/(2π × 3.16e-6) = 50.3 kHz. Notice how far it is from the 1.59 kHz you get by forgetting the square root.",
      hint: "Compute √(LC) first, then divide by 2π.",
    },
  },

  "physics:faraday-loops": {
    model: "resonance",
    ask: {
      q: "A 0.01 m² loop sees 1 T collapse in 1 ms. What EMF appears, in volts?",
      a: 10,
      unit: "V",
      e: "|E| = A·dB/dt = 0.01 × 1000 = 10 V. That is how a magnetic probe works, and how a switching node injects noise into a loop.",
    },
  },

  "physics:transmission-lines": {
    model: "exp",
    ask: {
      q: "A 50 Ω line is terminated in 50 Ω. What is the reflection coefficient? Give a decimal.",
      a: 0,
      e: "Γ = (50 − 50)/(50 + 50) = 0. Termination is the whole trick: no reflection means no ringing.",
    },
  },

  "physics:waves-basics": {
    model: "sine",
    ask: {
      q: "A 1 MHz wave travels at 2×10⁸ m/s. What is its wavelength, in metres?",
      a: 200,
      unit: "m",
      e: "λ = v/f = 2e8/1e6 = 200 m. On a PCB at 100 MHz the same wave is 2 m, and a 10 cm trace is 5% of it — enough to matter.",
    },
  },

  "physics:reflection-refraction": {
    model: "sine",
    ask: {
      q: "Light enters glass (n = 1.5) from air at normal incidence. What is |Γ|, to 2 dp?",
      a: 0.2,
      e: "Γ = (1 − 1.5)/(1 + 1.5) = −0.2, so 20% of the amplitude reflects. The same formula describes a 50 Ω line into 33 Ω.",
    },
  },

  "physics:antennas-probes": {
    model: "sine",
    ask: {
      q: "A 300 MHz signal has a wavelength of how many centimetres?",
      a: 100,
      unit: "cm",
      e: "λ = c/f = 3e8/3e8 = 1 m = 100 cm. A probe or loop of a few centimetres is a significant fraction of that, which is why near-field probes are small.",
    },
  },

  "physics:lattice-bands": {
    model: "diode",
    ask: {
      q: "Silicon's bandgap is about 1.1 eV at room temperature. True or false?",
      choices: ["true", "false"],
      a: "true",
      e: "1.12 eV. Germanium is 0.66 eV and GaN is 3.4 eV, which is why the same junction behaves so differently across materials.",
    },
  },

  "physics:doping-carriers": {
    model: "diode",
    ask: {
      q: "Roughly doubling the doping does what to the resistivity of a semiconductor?",
      choices: ["halves it", "doubles it", "leaves it unchanged", "squares it"],
      a: "halves it",
      e: "Resistivity falls roughly as 1/n, so doubling the carrier concentration halves it. It is not exact once scattering and mobility change.",
    },
  },

  "physics:pn-junction": {
    model: "diode",
    ask: {
      q: "What is the built-in potential of a silicon PN junction at room temperature, in volts (1 dp)?",
      a: 0.7,
      unit: "V",
      e: "About 0.7 V. That number is the band diagram, not a magic constant, and it falls about 2 mV per °C.",
    },
  },

  "physics:mosfet": {
    model: "thermal",
    ask: {
      q: "k = 1 mA/V², Vov = 2 V, saturation. What is Id, in mA?",
      a: 2,
      unit: "mA",
      e: "Id = k·Vov²/2 = 2 mA. In triode the same device would conduct more for a given Vds.",
    },
  },

  "physics:thermal-noise": {
    model: "avg",
    ask: {
      q: "Johnson noise voltage grows as the square root of what?",
      choices: ["bandwidth", "temperature squared", "resistance squared", "current"],
      a: "bandwidth",
      e: "Vn = √(4kTRB). It grows as √B and √R, which is why halving the bandwidth buys 3 dB of SNR.",
    },
  },

  "physics:shot-noise": {
    model: "avg",
    ask: {
      q: "Shot noise of a 1 µA current in a 1 MHz bandwidth, in nanoamps (1 dp)?",
      a: 0.57,
      unit: "nA",
      e: "In = √(2qIB) = √(3.2e-19) = 5.7e-10 A = 0.57 nA. Below about 10 µA, a 1 kΩ resistor's thermal noise is bigger.",
    },
  },

  "physics:photons": {
    model: "exp",
    ask: {
      q: "A photon at 1.24 µm has what energy, in eV (1 dp)?",
      a: 1.0,
      unit: "eV",
      e: "E = 1.24/λ(µm) = 1.0 eV. That is the wavelength where a silicon detector is just barely sensitive, and the shortcut worth memorising.",
    },
  },
};