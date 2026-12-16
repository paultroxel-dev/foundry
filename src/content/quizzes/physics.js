// Physics quizzes: written answers are graded on value, so a fraction, a
// decimal or a LaTeX expression all pass.

export const PHYSICS_QUIZZES = [
  {
    id: "quiz-physics-measure",
    title: "Measurement, error and mechanics",
    kind: "quiz",
    track: "Foundations",
    subject: "physics",
    accent: "azure",
    minutes: 10,
    blurb:
      "Resolution, uncertainty propagation, dissipation and impulse — the arithmetic that decides whether a number means anything.",
    deeper: { label: "Read the measurement module", href: "/foundations/physics" },
    questions: [
      {
        id: "m1",
        kind: "mc",
        prompt:
          "A 12-bit ADC uses a 3.3 V reference. What is the size of one least significant bit?",
        choices: [
          { id: "a", text: "About 0.81 mV" },
          { id: "b", text: "About 3.3 mV" },
          { id: "c", text: "About 0.4 mV" },
          { id: "d", text: "About 12 mV" },
        ],
        answer: "a",
        solution: "LSB = Vref / 2ⁿ = 3.3 / 4096 ≈ 0.806 mV.",
        remedial:
          "An n-bit converter splits the reference into 2ⁿ steps. Count the steps, not the bits: 12 bits is 4096, so 3.3 V across 4096 steps is just under a millivolt.",
      },
      {
        id: "m2",
        kind: "written",
        prompt:
          "A 0.05 Ω shunt resistor carries 3 A. How much power does it dissipate, in watts?",
        accepted: ["0.45"],
        units: ["w", "watt", "watts"],
        hint: "Use P = I²R, not V²/R — you are given the current.",
        solution: "P = I²R = 3² × 0.05 = 0.45 W.",
        remedial:
          "P = I²R and P = V²/R are the same equation via Ohm's law. Pick the one whose inputs you already have: here current and resistance.",
      },
      {
        id: "m3",
        kind: "mc",
        prompt:
          "A divider is built from two 1% resistors. What is the worst-case error in the output ratio?",
        choices: [
          { id: "a", text: "About 0.5%" },
          { id: "b", text: "About 1%" },
          { id: "c", text: "About 2%" },
          { id: "d", text: "About 4%" },
        ],
        answer: "c",
        solution:
          "A ratio is a quotient, so relative errors add: 1% + 1% = 2% worst case (about 1.4% if the errors are independent and combine in quadrature).",
        remedial:
          "For products and quotients, relative errors add; for sums and differences, absolute errors add. A divider is a quotient, so both resistors contribute.",
      },
      {
        id: "m4",
        kind: "written",
        prompt:
          "A 100 g board is dropped from 1 m and stops in 2 ms. What average force acts on it, in newtons? (g = 9.81 m/s²)",
        accepted: ["221", "222", "221.5"],
        units: ["n", "newton", "newtons"],
        tolerance: 0.03,
        hint: "Find the impact speed with v = √(2gh), then the momentum, then divide by the stopping time.",
        solution:
          "v = √(2 × 9.81 × 1) = 4.43 m/s. p = mv = 0.4429 kg·m/s. F = Δp/Δt = 0.4429 / 0.002 ≈ 221 N.",
        remedial:
          "Impulse is F·Δt = Δp. Get the momentum from mass times impact speed, then divide by how long the stop took. A shorter stop means a bigger force for the same drop.",
      },
      {
        id: "m5",
        kind: "mc",
        prompt: "Averaging 10 000 traces instead of 1 improves the signal-to-noise ratio by:",
        choices: [
          { id: "a", text: "10 000×" },
          { id: "b", text: "100×" },
          { id: "c", text: "10×" },
          { id: "d", text: "2×" },
        ],
        answer: "b",
        solution: "Uncorrelated noise falls as 1/√N, so 10 000 traces give √10 000 = 100×.",
        remedial:
          "Averaging is a square-root law, not a linear one: quadrupling the traces doubles the SNR. That is why an attack needing a million traces is a front-end problem.",
      },
      {
        id: "m6",
        kind: "written",
        prompt:
          "Why does twisting a signal wire together with its return reduce interference? Answer in a sentence.",
        accepted: ["it reduces the loop area"],
        solution:
          "The two conductors form a loop, and induced EMF is proportional to the area of that loop. Twisting cancels the field turn by turn, so the effective loop area collapses and less flux is picked up.",
        remedial:
          "Faraday's law: EMF = −dΦ/dt, and Φ is field times area. Twisting is not shielding — it removes the area the field can pass through, which is why twisted pair works without any foil at all.",
      },
    ],
  },
  {
    id: "quiz-physics-em",
    title: "Fields, inductance and transmission lines",
    kind: "quiz",
    track: "Foundations",
    subject: "physics",
    accent: "azure",
    minutes: 12,
    blurb:
      "Reflection coefficients, loop area, probe ground leads and why a trace stops behaving like a wire.",
    deeper: { label: "Read the electromagnetism module", href: "/foundations/physics" },
    questions: [
      {
        id: "e1",
        kind: "written",
        prompt:
          "A 50 Ω line is terminated by a 100 Ω load. What is the reflection coefficient? (A fraction or a decimal is fine.)",
        accepted: ["1/3", "0.333", "0.33", "0.3333"],
        tolerance: 0.02,
        hint: "Γ = (Z_L − Z₀) / (Z_L + Z₀).",
        solution: "Γ = (100 − 50) / (100 + 50) = 50/150 = +1/3.",
        remedial:
          "The reflection coefficient compares the load to the line. Equal values give zero reflection; an open circuit gives +1; a short gives −1.",
      },
      {
        id: "e2",
        kind: "mc",
        prompt: "Which termination actually absorbs the wave at the far end of a point-to-point clock?",
        choices: [
          { id: "a", text: "A capacitor to ground at the receiver" },
          { id: "b", text: "A series resistor at the driver equal to Z₀" },
          { id: "c", text: "A ferrite bead in series with the trace" },
          { id: "d", text: "A longer trace to spread the edge" },
        ],
        answer: "b",
        solution:
          "A series resistor at the driver makes the source match the line, so the returning wave is absorbed instead of re-reflecting. Parallel termination at the receiver works too.",
        remedial:
          "Termination means matching the line's impedance at one end so the travelling wave has nowhere to reflect from. A capacitor is not a termination — it is a stub with its own resonances.",
      },
      {
        id: "e3",
        kind: "written",
        prompt:
          "A 1 cm² loop sits in a field that changes at 2 T/s. What EMF is induced, in millivolts?",
        accepted: ["0.2"],
        units: ["mv", "millivolt", "millivolts"],
        hint: "1 cm² is 1×10⁻⁴ m².",
        solution: "EMF = A·dB/dt = 1×10⁻⁴ × 2 = 2×10⁻⁴ V = 0.2 mV.",
        remedial:
          "Flux is field times area, and induced EMF is the rate of change of flux. Convert the area to square metres first — a factor of 10⁴ error hides easily there.",
      },
      {
        id: "e4",
        kind: "mc",
        prompt: "Why does a shield with a long pigtail connection to ground work poorly?",
        choices: [
          { id: "a", text: "The pigtail's inductance raises the impedance of the shield's return path" },
          { id: "b", text: "The pigtail's resistance blocks the shield current entirely" },
          { id: "c", text: "Shields only work when grounded at both ends" },
          { id: "d", text: "A pigtail makes the shield an antenna for electric fields only" },
        ],
        answer: "a",
        solution:
          "Shield current has to return through the pigtail. Its inductance — roughly 1 nH per millimetre — dominates at the frequencies you are trying to block.",
        remedial:
          "A shield is only as good as its connection. Inductance, not resistance, is what ruins a ground connection at high frequency, which is why a short, wide bond beats a long wire every time.",
      },
      {
        id: "e5",
        kind: "written",
        prompt:
          "Why can a scope's long ground lead create transients that are not in the circuit? Answer in a sentence.",
        accepted: ["it forms a large loop with high inductance"],
        solution:
          "The lead and probe tip form a loop of around 100 nH. Any changing current through it drops V = L·di/dt across the measurement, and that drop is displayed as if it were the signal.",
        remedial:
          "Inductance lives in the whole loop, not in a component. A long ground lead enlarges the loop, so a fast edge develops a voltage across the lead itself — the classic false glitch.",
      },
      {
        id: "e6",
        kind: "mc",
        prompt: "Capacitance between a trace and the ground plane increases when:",
        choices: [
          { id: "a", text: "The trace is made wider" },
          { id: "b", text: "The dielectric is made thicker" },
          { id: "c", text: "The trace is moved further from the plane" },
          { id: "d", text: "The trace is made shorter" },
        ],
        answer: "a",
        solution:
          "C = ε₀εᵣA/d. A wider trace is more facing area, so capacitance rises. Thickness and distance both reduce it.",
        remedial:
          "Capacitance is about facing area and separation. Widen or bring the conductors closer and you get more; thicken the dielectric or pull them apart and you get less.",
      },
    ],
  },
  {
    id: "quiz-physics-solid",
    title: "Semiconductors, leakage and noise",
    kind: "quiz",
    track: "Foundations",
    subject: "physics",
    accent: "azure",
    minutes: 12,
    blurb:
      "Band gaps, doping, switching power and the noise mechanisms that decide how many traces an attack needs.",
    deeper: { label: "Read the solid state module", href: "/foundations/physics" },
    questions: [
      {
        id: "s1",
        kind: "mc",
        prompt: "What is the band gap of silicon at room temperature?",
        choices: [
          { id: "a", text: "0.67 eV" },
          { id: "b", text: "1.12 eV" },
          { id: "c", text: "1.42 eV" },
          { id: "d", text: "3.26 eV" },
        ],
        answer: "b",
        solution:
          "Silicon is 1.12 eV. GaAs is 1.42 eV, germanium 0.67 eV, GaN 3.26 eV.",
        remedial:
          "The band gap sets almost everything: which wavelengths are absorbed, how much leakage flows at temperature, and how much voltage a junction drops. Silicon's 1.12 eV is worth memorising.",
      },
      {
        id: "s2",
        kind: "written",
        prompt:
          "What is the energy of a photon at 1.0 µm wavelength, in electron-volts? (Use E = 1.24/λ in µm.)",
        accepted: ["1.24", "1.2398"],
        units: ["ev", "electronvolt", "electron-volts"],
        tolerance: 0.01,
        solution: "E = 1.24 / 1.0 = 1.24 eV.",
        remedial:
          "The shortcut E(eV) = 1.24 / λ(µm) comes from hc. Compare the answer with the 1.12 eV gap: at 1.0 µm the photon can create a carrier, at 1.55 µm it cannot.",
      },
      {
        id: "s3",
        kind: "mc",
        prompt: "Adding phosphorus to silicon produces:",
        choices: [
          { id: "a", text: "p-type material, with holes as majority carriers" },
          { id: "b", text: "n-type material, with electrons as majority carriers" },
          { id: "c", text: "an intrinsic semiconductor" },
          { id: "d", text: "an insulator" },
        ],
        answer: "b",
        solution:
          "Phosphorus is pentavalent: it donates an electron. Donor doping gives n-type material.",
        remedial:
          "Pentavalent donors (phosphorus, arsenic) give electrons; trivalent acceptors (boron) give holes. Remember n for negative carriers, p for positive.",
      },
      {
        id: "s4",
        kind: "written",
        prompt:
          "A 10 pF node switches at 1.8 V and 100 MHz. What is the dynamic power, in milliwatts?",
        accepted: ["3.24"],
        units: ["mw", "milliwatt", "milliwatts"],
        tolerance: 0.01,
        hint: "P = C·V²·f",
        solution: "P = 10×10⁻¹² × 1.8² × 100×10⁶ = 3.24×10⁻³ W = 3.24 mW.",
        remedial:
          "Every transition charges and discharges a capacitance, so power scales with capacitance, voltage squared and frequency. Voltage squared is why lowering the rail saves so much.",
      },
      {
        id: "s5",
        kind: "mc",
        prompt: "The Johnson noise voltage across a resistor increases when:",
        choices: [
          { id: "a", text: "The measurement bandwidth increases" },
          { id: "b", text: "The resistance decreases" },
          { id: "c", text: "The temperature decreases" },
          { id: "d", text: "The amplifier gain increases" },
        ],
        answer: "a",
        solution:
          "v_n = √(4kTRB). More bandwidth means more noise; more resistance or temperature does too.",
        remedial:
          "Thermal noise is white, so every hertz you measure adds noise power. That is why you filter to the bandwidth the signal actually occupies — the cheapest SNR win available.",
      },
      {
        id: "s6",
        kind: "written",
        prompt:
          "Why does averaging many traces improve the signal-to-noise ratio? Answer in a sentence.",
        accepted: ["the noise is uncorrelated"],
        solution:
          "The data-dependent signal is identical in every capture, while the noise is random, so it adds incoherently and grows only as √N while the signal grows as N.",
        remedial:
          "Averaging only works when the signal repeats and the noise does not. That is also why a target with drifting timing smears instead of stacking: the signal stopped being identical.",
      },
    ],
  },
];