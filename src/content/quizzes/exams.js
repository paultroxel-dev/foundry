// Exams: longer, no feedback until the end, and a pass mark that means
// something. Same written-answer grading as the quizzes.

export const EXAMS = [
  {
    id: "exam-foundations",
    title: "Foundations comprehensive",
    kind: "exam",
    track: "Exams",
    subject: null,
    accent: "violet",
    minutes: 25,
    blurb:
      "Sixteen questions across mathematics, circuits, signals, timing and solid state. No per-question feedback: answer everything, then submit.",
    deeper: { label: "Review the whole Foundations library", href: "/foundations" },
    questions: [
      {
        id: "ex1",
        kind: "mc",
        prompt: "What does 0x80 represent as a signed 8-bit integer?",
        choices: [
          { id: "a", text: "128" },
          { id: "b", text: "−128" },
          { id: "c", text: "−127" },
          { id: "d", text: "0" },
        ],
        answer: "b",
        solution: "The top bit is the sign bit with weight −128, so 0x80 is −128.",
        remedial: "In two's complement the most significant bit carries a negative weight.",
      },
      {
        id: "ex2",
        kind: "written",
        prompt:
          "A divider has 1 kΩ from 3.3 V to the output and 2 kΩ to ground. What is the output voltage?",
        accepted: ["2.2"],
        units: ["v", "volt", "volts"],
        solution: "Vout = 3.3 × 2/(1 + 2) = 2.2 V.",
        remedial: "The output is the bottom resistor's share of the total resistance.",
      },
      {
        id: "ex3",
        kind: "mc",
        prompt: "A 2 MHz signal is sampled at 3 MS/s. What happens?",
        choices: [
          { id: "a", text: "It is captured correctly" },
          { id: "b", text: "It aliases to 1 MHz" },
          { id: "c", text: "It disappears" },
          { id: "d", text: "The ADC saturates" },
        ],
        answer: "b",
        solution:
          "Sampling below 4 MS/s violates Nyquist for 2 MHz; the signal folds to |3 − 2| = 1 MHz.",
        remedial: "Above fs/2, content folds down by fs. Filter before the converter.",
      },
      {
        id: "ex4",
        kind: "written",
        prompt: "How much power does a 100 Ω resistor dissipate with 5 V across it, in watts?",
        accepted: ["0.25", "1/4"],
        units: ["w", "watt", "watts"],
        solution: "P = V²/R = 25/100 = 0.25 W.",
        remedial: "Use P = V²/R when you know the voltage across the part.",
      },
      {
        id: "ex5",
        kind: "mc",
        prompt: "Silicon's band gap at room temperature is about:",
        choices: [
          { id: "a", text: "0.7 eV" },
          { id: "b", text: "1.12 eV" },
          { id: "c", text: "2.5 eV" },
          { id: "d", text: "3.26 eV" },
        ],
        answer: "b",
        solution: "1.12 eV — which is why silicon is transparent beyond about 1.1 µm.",
        remedial: "The band gap sets both the absorption edge and the leakage behaviour.",
      },
      {
        id: "ex6",
        kind: "written",
        prompt: "What is the time constant of a 10 kΩ resistor with a 1 µF capacitor, in milliseconds?",
        accepted: ["10"],
        units: ["ms", "milliseconds"],
        solution: "τ = RC = 10⁴ × 10⁻⁶ = 0.01 s = 10 ms.",
        remedial: "kΩ × µF = ms makes this mental arithmetic.",
      },
      {
        id: "ex7",
        kind: "mc",
        prompt: "An open-ended 50 Ω line reflects what fraction of the incident wave?",
        choices: [
          { id: "a", text: "+1 (all of it, in phase)" },
          { id: "b", text: "−1 (all of it, inverted)" },
          { id: "c", text: "0" },
          { id: "d", text: "+1/2" },
        ],
        answer: "a",
        solution: "Γ = (∞ − 50)/(∞ + 50) → +1: the wave returns in phase, doubling the voltage.",
        remedial: "An open reflects everything in phase; a short reflects everything inverted.",
      },
      {
        id: "ex8",
        kind: "written",
        prompt: "What makes power analysis possible? Answer in a sentence.",
        accepted: ["the switching current depends on the data"],
        solution:
          "The current drawn from the rail depends on how many nodes change state and what they change to, so the instantaneous power carries information about the data being processed.",
        remedial:
          "Every transition charges capacitance, so rail current tracks switching activity. Correlate a model of that activity against the trace and the key stands out.",
      },
    ],
  },
  {
    id: "exam-physics",
    title: "Physics comprehensive",
    kind: "exam",
    track: "Exams",
    subject: "physics",
    accent: "azure",
    minutes: 20,
    blurb:
      "Eight questions on noise, thermal design, photon energy and field behaviour. Written answers are graded on value, so 4, 4.0 and 4.07 all count.",
    deeper: { label: "Review the physics subject", href: "/foundations/physics" },
    questions: [
      {
        id: "px1",
        kind: "written",
        prompt:
          "What is the RMS Johnson noise of a 1 kΩ resistor over 1 MHz at room temperature, in microvolts? (v = √(4kTRB), k = 1.38×10⁻²³)",
        accepted: ["4", "4.07", "4.1"],
        units: ["uv", "µv", "μv", "microvolts"],
        tolerance: 0.03,
        solution: "v = √(4 × 1.38×10⁻²³ × 300 × 1000 × 10⁶) ≈ 4.07 µV.",
        remedial:
          "Noise voltage grows as the square root of resistance and bandwidth. Doubling the bandwidth only multiplies noise by √2, which is why filtering helps but does not work miracles.",
      },
      {
        id: "px2",
        kind: "mc",
        prompt:
          "A part dissipates 1 W with θJA = 50 °C/W in a 30 °C room. What is its junction temperature?",
        choices: [
          { id: "a", text: "50 °C" },
          { id: "b", text: "80 °C" },
          { id: "c", text: "30 °C" },
          { id: "d", text: "130 °C" },
        ],
        answer: "b",
        solution: "Tj = Ta + P·θJA = 30 + 1×50 = 80 °C.",
        remedial: "Heat flow behaves like current through a resistor: temperature rise is power times thermal resistance.",
      },
      {
        id: "px3",
        kind: "written",
        prompt: "How much energy does a 100 µF capacitor store at 10 V, in millijoules?",
        accepted: ["5"],
        units: ["mj", "millijoule", "millijoules"],
        hint: "E = ½CV²",
        solution: "E = ½ × 100×10⁻⁶ × 100 = 5×10⁻³ J = 5 mJ.",
        remedial: "Capacitor energy is ½CV², so it grows with the square of the voltage.",
      },
      {
        id: "px4",
        kind: "mc",
        prompt: "Why can a silicon die be imaged from the backside?",
        choices: [
          { id: "a", text: "Silicon is transparent to light longer than about 1.1 µm" },
          { id: "b", text: "Silicon emits light when biased" },
          { id: "c", text: "The metal layers are transparent" },
          { id: "d", text: "Backside imaging uses X-rays" },
        ],
        answer: "a",
        solution:
          "Photons below the 1.12 eV band gap pass through silicon, so near-infrared light reaches the transistors through the thinned substrate.",
        remedial: "Transparency is a band-gap effect: photons with less energy than the gap are not absorbed.",
      },
      {
        id: "px5",
        kind: "written",
        prompt: "What is the wavelength of a 1 GHz signal in air, in centimetres?",
        accepted: ["30"],
        units: ["cm", "centimetres", "centimeters"],
        solution: "λ = c/f = 3×10⁸ / 1×10⁹ = 0.3 m = 30 cm.",
        remedial: "Divide the speed of light by the frequency. In FR-4, halve the answer for the guided wavelength.",
      },
      {
        id: "px6",
        kind: "mc",
        prompt: "The near field extends to roughly:",
        choices: [
          { id: "a", text: "λ/2π from the source" },
          { id: "b", text: "One wavelength from the source" },
          { id: "c", text: "Ten wavelengths from the source" },
          { id: "d", text: "There is no boundary" },
        ],
        answer: "a",
        solution: "The boundary is about λ/2π — 5 cm at 1 GHz — where the reactive field gives way to a radiated wave.",
        remedial: "Inside λ/2π the electric and magnetic fields can be probed separately; that is the region side-channel work uses.",
      },
      {
        id: "px7",
        kind: "written",
        prompt:
          "A trace runs 40 mm across a board with a 1 ns edge. Is termination needed? Answer yes or no, and say why in one sentence.",
        accepted: ["yes, the trace is longer than the edge's electrical length"],
        solution:
          "At roughly 150 mm/ns in FR-4, a 1 ns edge makes anything past about 25 mm a transmission line, so 40 mm will reflect without termination.",
        remedial:
          "The rule of thumb is one-sixth of the rise-time distance. Past that, the trace is a line and its ends matter.",
      },
      {
        id: "px8",
        kind: "mc",
        prompt: "Subthreshold leakage in a modern process, as temperature rises:",
        choices: [
          { id: "a", text: "Falls, because mobility drops" },
          { id: "b", text: "Rises steeply, roughly doubling every 10 K" },
          { id: "c", text: "Stays constant" },
          { id: "d", text: "Rises linearly with temperature" },
        ],
        answer: "b",
        solution:
          "Thermal generation is exponential, so leakage roughly doubles every 10 K even though mobility is falling.",
        remedial: "Leakage is exponential in temperature; on-current is not. That asymmetry is why hot chips leak and cold chips do not.",
      },
    ],
  },
];