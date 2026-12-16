// Practice for the three lessons that close the calculus sequence: limits and
// approximation, the equations that describe anything settling, and functions
// of more than one variable. Every problem is a bench problem with numbers.

export const CALCULUS_PROBLEMS = [
  // ------------------------------------------------------- limits & approximation
  {
    id: "calc-diode-linearisation",
    subject: "math",
    lesson: "calculus-limits",
    kind: "worked",
    level: "core",
    title: "The diode you replaced with a resistor",
    prompt:
      "A diode is biased at 1 mA. At room temperature the thermal voltage times the ideality factor, nV_T, is 26 mV, so the small-signal resistance is nV_T / I_D.\n\n**(a)** What is r_d in ohms?\n**(b)** A ±5 mV signal is superimposed on the bias. What current swing does the linear model predict?\n**(c)** The true curve is exponential, so the second-order term is not zero. What is the size of that term relative to the linear one?\n**(d)** What swing keeps the model's error under 1%?\n**(e)** You halve the swing. What happens to the error?",
    hint:
      "For an exponential, f(x+h)/f(x) = 1 + h/V_T + h²/(2V_T²) + … The ratio of the second term to the first is h/(2V_T).",
    solution:
      "**(a)** r_d = 26 mV / 1 mA = **26 Ω**.\n\n**(b)** 5 mV / 26 Ω = **±192 µA**.\n\n**(c)** h/(2·nV_T) = 5 / 52 = **9.6%**. A 5 mV swing is already a 10% lie: the model is not wrong about the slope, it is wrong about how fast the slope changes.\n\n**(d)** 0.01 = h / 52 mV, so h = **0.52 mV**. Under half a millivolt, the tangent line is a 1% description.\n\n**(e)** The error goes with h², so halving the swing cuts it by four: 2.4%. This is the arithmetic behind every 'specified at' note on a datasheet, and the reason a 10× probe sees a cleaner waveform than a 1× probe on the same node.",
    refs: ["aoe", "ocw1801"],
  },
  {
    id: "calc-parallel-rule",
    subject: "math",
    lesson: "calculus-limits",
    kind: "practice",
    level: "intro",
    title: "1/(1+x), the approximation you use without noticing",
    prompt:
      "Two resistors in parallel: R = R_big·R_small / (R_big + R_small). Writing x = R_small / R_big, this is R_big / (1 + x), and 1/(1+x) ≈ 1 − x for small x.\n\n**(a)** 10 kΩ in parallel with 1 kΩ: give the exact value.\n**(b)** Give the approximation and its error.\n**(c)** At x = 0.5, what does the truncated form claim and what is the truth? What is the error?\n**(d)** A 10 MΩ probe is touched to a 1 MΩ node. What fraction of the voltage survives, and why is that the same approximation?",
    hint:
      "x² is the size of the first term you threw away, as a fraction of the answer.",
    solution:
      "**(a)** 10 000 × 1 000 / 11 000 = **909.1 Ω**.\n\n**(b)** x = 0.1, so R ≈ 10 000 × (1 − 0.1) = **9 000 Ω**... no: 10 000 × 0.9 = 9 000 Ω is wrong by a factor — the exact value is 909 Ω, because R_big/(1+x) already carries the divide. Do it in one step: 10 000 / 1.1 = **9 091 Ω**, and the truncated series 10 000 × 0.9 = 9 000 Ω is **1.0% low** — exactly x².\n\n**(c)** True: 1/1.5 = **0.667**. Truncated: 1 − 0.5 = **0.5**, which is 25% low. The series has stopped describing the circuit; past x ≈ 0.1 it is no longer useful for a tolerance argument.\n\n**(d)** The node is R_s = 1 MΩ, the probe is R_p = 10 MΩ, so x = 0.1 and the voltage that survives is 1/(1+x) = 0.909: **a 9.1% droop**. A 10× probe is 10 MΩ precisely so this number stays near 10% on high-impedance nodes; on a 100 kΩ node the same probe costs 0.9%. That is when you reach for an active probe.",
    refs: ["aoe", "aac_dc"],
  },

  // ------------------------------------------------ differential equations
  {
    id: "calc-rc-settling",
    subject: "math",
    lesson: "calculus-differential-equations",
    kind: "worked",
    level: "core",
    title: "How long until the last bit is right",
    prompt:
      "A 10 kΩ resistor charges a 100 nF capacitor from a step. The response is V(t) = V_final·(1 − e^(−t/τ)).\n\n**(a)** What is τ?\n**(b)** How long until the error is 1 part in 256, the last bit of an 8-bit converter?\n**(c)** The same question for 12 bits.\n**(d)** You need 12-bit settling inside 1 ms. What is the largest τ, and with the same 10 kΩ what is the largest capacitor?\n**(e)** Why is each extra bit so expensive?",
    hint:
      "Setting the error to ε means e^(−t/τ) = ε, so t = τ·ln(1/ε).",
    solution:
      "**(a)** τ = RC = 10 000 × 100 × 10⁻⁹ = **1.0 ms**.\n\n**(b)** ε = 1/256 → t = 1 ms × ln 256 = 1 ms × 5.545 = **5.5 ms**.\n\n**(c)** ln 4096 = 8.317 → **8.3 ms**. Four more bits cost 2.8 ms.\n\n**(d)** τ ≤ 1 ms / 8.317 = **120 µs**, so C ≤ 120 µs / 10 kΩ = **12 nF**.\n\n**(e)** Each bit multiplies the required accuracy by two, and ln 2 ≈ 0.69, so every bit costs about **0.69τ** of settling time. This is why a 16-bit ADC driven by a 10 kΩ source is a measurement of the settling of that source, not of the converter.",
    refs: ["ocw1801", "lamar_de"],
  },
  {
    id: "calc-inductor-inrush",
    subject: "math",
    lesson: "calculus-differential-equations",
    kind: "practice",
    level: "core",
    title: "The 50 A that lives in a hot-plug connector",
    prompt:
      "A board draws power through a 10 µH path with 0.1 Ω of winding and trace resistance, from a 5 V supply that is an ideal voltage source.\n\n**(a)** What is τ, and what current flows at t = τ?\n**(b)** What is the steady-state current, and how much energy is stored in the inductance there?\n**(c)** The connector is rated 1 A. Explain why the first 100 µs decide whether it survives.\n**(d)** The supply is actually current-limited to 2 A. Which part of the model above stops being true?",
    hint:
      "I(t) = (V/R)(1 − e^(−t/τ)) with τ = L/R. Energy in an inductor is ½LI².",
    solution:
      "**(a)** τ = L/R = 10 µH / 0.1 Ω = **100 µs**. At t = τ, I = (5/0.1)(1 − e⁻¹) = 50 × 0.632 = **31.6 A**.\n\n**(b)** Steady state: 5 / 0.1 = **50 A**. Energy: ½ × 10 µH × 50² = **12.5 mJ**.\n\n**(c)** At t = 0 the current is zero, so the only thing setting it is the inductance: the voltage source can push any current the resistance allows, and 0.1 Ω allows 50 A. Nothing in the connector's 1 A rating applies until the current has been limited by something else. In practice that limiter is a hot-plug controller or a resistor.\n\n**(d)** The supply is no longer an ideal voltage source, so V is not constant: the equation becomes I(t) with a source that folds back, and the simple exponential no longer describes it. When a source changes character mid-transient, the differential equation changes with it — that is a modelling decision, not an arithmetic one.",
    refs: ["ocw1801", "lamar_de"],
  },

  // ------------------------------------------------------ several variables
  {
    id: "calc-cpa-gradient",
    subject: "math",
    lesson: "calculus-multivariable",
    kind: "worked",
    level: "core",
    title: "The correlation peak is a hill, and you are climbing it",
    prompt:
      "A correlation attack produces ρ(k, t): the correlation between a power model for key guess k and the trace at sample offset t. For the true key the peak over t is a smooth hill, ρ(t) = ρ₀·e^(−(t−t₀)²/(2σ²)), with σ = 4 samples.\n\n**(a)** What is ∂ρ/∂t at the true offset, and why?\n**(b)** You are 4 samples away from t₀. What fraction of the peak height remains?\n**(c)** Write the update rule for climbing the hill, and say what the sign of the derivative tells you.\n**(d)** A full search is 256 key guesses over 200 offsets. How many correlations is that, and what is each one?",
    hint:
      "Differentiate the Gaussian: ∂ρ/∂t = −ρ·(t − t₀)/σ². A maximum is where the derivative is zero and the second derivative is negative.",
    solution:
      "**(a)** ∂ρ/∂t = −ρ₀·(t − t₀)/σ²·e^(…). At t = t₀ the factor (t − t₀) is zero, so **∂ρ/∂t = 0** — that is what 'peak' means, and it is why an alignment search is a search for a zero of the derivative rather than for the largest number you happened to sample.\n\n**(b)** (t − t₀)²/(2σ²) = 16/32 = 0.5, so ρ/ρ₀ = e^(−0.5) = **0.607**: 39% of the peak is gone after 4 samples of misalignment. Leakage is not lost, it is smeared.\n\n**(c)** t ← t + η·∂ρ/∂t, with a small step η. If the derivative is positive you are on the left slope and the step moves right; negative, and it moves left. Stop when the step stops changing the result — the derivative has gone to zero.\n\n**(d)** 256 × 200 = **51 200 correlations**, each a dot product of a 256-point model vector with one offset of the traces. That number is why the offset scan is done for a handful of candidate keys rather than for all of them.",
    refs: ["chipwhisperer", "ocw1806"],
  },
  {
    id: "calc-divider-trim",
    subject: "math",
    lesson: "calculus-multivariable",
    kind: "practice",
    level: "hard",
    title: "Two resistors, two tolerances, one output",
    prompt:
      "A divider from a 2.5 V reference uses R1 = 10 kΩ on top and R2 = 3.9 kΩ to ground, giving V_out = V_ref·R2/(R1 + R2).\n\n**(a)** What is V_out?\n**(b)** Give ∂V_out/∂R1 and ∂V_out/∂R2, with units.\n**(c)** What does a 1% error on each resistor do to the output? Which direction?\n**(d)** Both are 1% parts. What is the worst-case output error as a fraction, against a 1% budget?\n**(e)** The output is measured 5.2 mV low. R2 is the resistor you can change. By how much?",
    hint:
      "Quotient rule on R2/(R1+R2), then multiply each partial by the 1% change in its own resistor. Worst case is the two errors pointing the same way.",
    solution:
      "**(a)** 2.5 × 3900 / 13 900 = **0.7014 V**.\n\n**(b)** With (R1+R2)² = 193.21 × 10⁶:\n- ∂V_out/∂R1 = −2.5 × 3900 / 193.21e6 = **−50.5 µV/Ω** (raising R1 lowers the output)\n- ∂V_out/∂R2 = +2.5 × 10 000 / 193.21e6 = **+129.4 µV/Ω**\n\n**(c)** 1% of 10 kΩ is 100 Ω → 5.05 mV **down**. 1% of 3.9 kΩ is 39 Ω → 5.05 mV **up**. The magnitudes are equal, and that is not a coincidence: a 1% change in either resistor moves the output by 1% × R1/(R1+R2) of V_out, because the two shares multiply to the same product.\n\n**(d)** R1 high and R2 low: 5.05 + 5.05 = **10.1 mV**, which is 1.44% of 0.7014 V — over the 1% budget. If both parts come from the same batch and drift together, the errors partly cancel instead, which is why correlated tolerance is a different question from worst-case tolerance.\n\n**(e)** 5.2 mV / 129.4 µV per Ω = **40 Ω** more on R2 (3.94 kΩ), which is exactly what a trim pot is for.",
    refs: ["aoe", "ocw1806"],
  },
];