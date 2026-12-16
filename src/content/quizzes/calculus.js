// One short quiz per new calculus lesson, so each of them has the same
// check-yourself ending as every other lesson on the site.

export const CALCULUS_QUIZZES = [
  {
    id: "quiz-calculus-limits",
    title: "Limits and approximation",
    kind: "quiz",
    track: "Foundations",
    subject: "math",
    lesson: "calculus-limits",
    accent: "violet",
    minutes: 5,
    blurb:
      "What a small-signal model actually claims, how big the lie is, and where the series stops being true.",
    questions: [
      {
        id: "cl1",
        kind: "mc",
        prompt: "A datasheet quotes a small-signal resistance. What did the author do to produce it?",
        choices: [
          { id: "a", text: "Measured it at the largest signal the part allows" },
          { id: "b", text: "Took the derivative of the I–V curve at one bias point" },
          { id: "c", text: "Averaged the resistance over the full swing" },
          { id: "d", text: "Divided the maximum current by the maximum voltage" },
        ],
        answer: "b",
        solution:
          "The small-signal value is the tangent — the first derivative — at a stated bias. Everything it does not tell you lives in the terms that were dropped.",
        remedial:
          "A small-signal parameter is a Taylor series stopped after the linear term, evaluated at one operating point. Change the bias and the number changes, because you are on a different part of the curve.",
      },
      {
        id: "cl2",
        kind: "written",
        prompt:
          "A diode carries 1 mA with nV_T = 26 mV. What is its small-signal resistance, in ohms?",
        accepted: ["26", "26 ohm", "26 ohms", "26Ω"],
        tolerance: 1,
        hint: "r_d = nV_T / I_D, with the current in amps.",
        solution: "26 mV / 1 mA = **26 Ω**.",
        remedial:
          "Divide the thermal voltage by the bias current, both in the same units: 0.026 V / 0.001 A = 26 Ω. At 10 mA it is 2.6 Ω — the resistance falls as the bias rises.",
      },
      {
        id: "cl3",
        kind: "mc",
        prompt:
          "You keep the bias point but halve the drive amplitude. The second-order error in the linear model:",
        choices: [
          { id: "a", text: "Halves" },
          { id: "b", text: "Quarters" },
          { id: "c", text: "Stays the same" },
          { id: "d", text: "Doubles" },
        ],
        answer: "b",
        solution:
          "The dropped term scales with h², so halving h divides the error by four. That is the whole argument for attenuating before you measure.",
        remedial:
          "The second-order term of a Taylor series carries h². Double the swing and the model's error quadruples; halve it and the error falls to a quarter.",
      },
    ],
  },
  {
    id: "quiz-calculus-differential-equations",
    title: "Equations that settle",
    kind: "quiz",
    track: "Foundations",
    subject: "math",
    lesson: "calculus-differential-equations",
    accent: "violet",
    minutes: 5,
    blurb:
      "Time constants, settling to the last bit, and why an inductor's current cannot jump.",
    questions: [
      {
        id: "cde1",
        kind: "written",
        prompt:
          "An RC circuit with τ = 1 ms is hit by a step. How long until it is within 1/256 of its final value, in milliseconds?",
        accepted: ["5.5", "5.54", "5.55", "5.5 ms"],
        tolerance: 0.15,
        hint: "t = τ·ln(1/ε) with ε = 1/256.",
        solution: "ln 256 = 5.545, so t = **5.5 ms** — five and a half time constants for eight bits.",
        remedial:
          "Each time constant removes about 63% of the remaining error, so reaching a small fraction takes a logarithm: t = τ·ln(1/ε). Eight bits is 5.5τ, twelve is 8.3τ.",
      },
      {
        id: "cde2",
        kind: "mc",
        prompt: "Why does the current through an inductor not jump when you hot-plug a supply?",
        choices: [
          { id: "a", text: "Because the resistance is too high for a fast change" },
          { id: "b", text: "Because changing the current instantly would require an infinite voltage" },
          { id: "c", text: "Because the inductor stores charge and must release it first" },
          { id: "d", text: "Because the supply cannot deliver the current immediately" },
        ],
        answer: "b",
        solution:
          "V = L·di/dt: a finite L and an infinite rate of change demand an infinite voltage. So the current stays continuous and the voltage across the part moves instead.",
        remedial:
          "An inductor's state variable is current and a capacitor's is voltage; neither can change instantly. The part that must change instantly is the other quantity — which is where the voltage spike at turn-off comes from.",
      },
      {
        id: "cde3",
        kind: "mc",
        prompt: "In a first-order system, what does the time constant τ describe?",
        choices: [
          { id: "a", text: "The time to reach 63% of the final step" },
          { id: "b", text: "The time to reach the final value" },
          { id: "c", text: "The time to reach half the final value" },
          { id: "d", text: "The period of the ringing that follows" },
        ],
        answer: "a",
        solution:
          "After one τ the remaining error is e⁻¹ ≈ 0.37, so 63% of the change has happened. A first-order system never quite arrives.",
        remedial:
          "1 − e⁻¹ = 0.632, and half the final value arrives at 0.69τ. There is no ringing in a first-order system; if you see ringing, a second energy-storage element is present.",
      },
    ],
  },
  {
    id: "quiz-calculus-multivariable",
    title: "Several variables at once",
    kind: "quiz",
    track: "Foundations",
    subject: "math",
    lesson: "calculus-multivariable",
    accent: "violet",
    minutes: 5,
    blurb: "Partial derivatives as sensitivities: which knob matters, by how much, and in which direction.",
    questions: [
      {
        id: "cmv1",
        kind: "mc",
        prompt:
          "A correlation peak is a function of the key guess and the alignment offset. At the true offset, the partial derivative with respect to the offset is:",
        choices: [
          { id: "a", text: "At its largest" },
          { id: "b", text: "Zero" },
          { id: "c", text: "Negative" },
          { id: "d", text: "Undefined" },
        ],
        answer: "b",
        solution:
          "A maximum is where the first derivative vanishes. Alignment search is the hunt for that zero, and a flat derivative is why the peak looks blunt near the top.",
        remedial:
          "At a maximum the slope is zero in every direction. That is why the peak of a correlation curve looks flat: near the top, a sample or two of misalignment barely moves the value.",
      },
      {
        id: "cmv2",
        kind: "written",
        prompt:
          "A divider's output moves 130 µV for every ohm you add to the bottom resistor. You need to correct the output upward by 5.2 mV. How many ohms do you add?",
        accepted: ["40", "40 ohm", "40 ohms", "40Ω"],
        tolerance: 1,
        hint: "Divide the correction by the sensitivity.",
        solution: "5.2 mV / 130 µV per Ω = **40 Ω**.",
        remedial:
          "A partial derivative is a sensitivity with units: volts out per ohm in. Divide the error you have by the sensitivity and you have the change you need — that is a Newton step with one variable.",
      },
      {
        id: "cmv3",
        kind: "mc",
        prompt: "Why write down a sensitivity matrix when two tolerances both affect one output?",
        choices: [
          { id: "a", text: "To prove the circuit is linear" },
          { id: "b", text: "To see which parameter the output is most sensitive to, and spend the tight tolerance there" },
          { id: "c", text: "To remove the need for a trim" },
          { id: "d", text: "To calculate the time constant" },
        ],
        answer: "b",
        solution:
          "The matrix holds every partial derivative. The largest one names the knob worth paying for: a 0.1% part there beats three 0.1% parts elsewhere.",
        remedial:
          "Tolerance costs money, and a sensitivity tells you where that money buys accuracy. The biggest partial derivative is the parameter to tighten; the smallest is the one you can leave at 1%.",
      },
    ],
  },
];