// Physics problems: the same shape as the rest of the practice library, with
// the numbers carried through so you can check your own arithmetic.

export const PROBLEMS_PHYSICS = [
  {
    id: "phys-thermal-tj",
    subject: "physics",
    lesson: "thermal-resistance",
    kind: "worked",
    level: "core",
    title: "Does the regulator survive the enclosure?",
    prompt:
      "A linear regulator drops 5 V to 3.3 V and delivers 500 mA. Its θJA is 65 °C/W in the package you are using, and the enclosure sits at 40 °C.\n\n**(a)** How much power does it dissipate?\n**(b)** What is the junction temperature?\n**(c)** The part's limit is 125 °C. What is the largest current it can deliver in that enclosure?",
    hint:
      "A linear regulator burns the voltage it drops times the current it passes: P = (Vin − Vout)·I. Then Tj = Ta + P·θJA.",
    solution:
      "**(a)** P = (5 − 3.3) × 0.5 = **0.85 W**. This is the whole argument against linear regulators on a wide input: the load gets 1.65 W, the regulator burns 0.85 W as heat.\n\n**(b)** Tj = 40 + 0.85 × 65 = 40 + 55.3 = **95.3 °C**. That is inside the limit, but with only 30 °C of margin in a 40 °C room — a warm enclosure will take it over.\n\n**(c)** Solve (125 − 40) / 65 = **1.31 W** of allowed dissipation, then I = 1.31 / 1.7 = **0.77 A**. So 500 mA is fine, but a 1 A load would put the junction at 40 + 1.7 × 65 = 150 °C and the part would shut down or die.\n\nThe fix is never a bigger capacitor: it is a heatsink (lower θ), a switching regulator (lower P), or less current.",
    refs: ["openstax_phys2", "hyperphysics"],
  },
  {
    id: "phys-johnson-averages",
    subject: "physics",
    lesson: "thermal-noise",
    kind: "practice",
    level: "core",
    title: "How many traces does the noise floor allow?",
    prompt:
      "You measure across a 100 Ω shunt with a front end limited to 1 MHz of bandwidth at room temperature (T = 300 K).\n\n**(a)** What is the RMS Johnson noise of the shunt?\n**(b)** The leakage signal you want is 0.1 µV RMS. What is the per-trace SNR?\n**(c)** How many traces must you average to reach an SNR of 10?",
    hint:
      "v_n = √(4kTRB) with k = 1.38×10⁻²³. Averaging N traces multiplies the SNR by √N.",
    solution:
      "**(a)** v_n = √(4 × 1.38×10⁻²³ × 300 × 100 × 10⁶) = √(1.66×10⁻¹²) ≈ **1.29 µV RMS**.\n\n**(b)** SNR = 0.1 / 1.29 ≈ **0.078** — the signal is more than 20 dB under the noise. You cannot see it in a single trace, which is exactly why nobody attacks with one.\n\n**(c)** You need a factor of 10 / 0.078 ≈ 128 improvement, and SNR grows as √N, so N ≈ 128² ≈ **16 400 traces**. Capturing 20 000 is the honest answer.\n\nNote what did not help: more gain. Gain raises signal and noise together. What does help is less bandwidth (noise falls as √B) and a lower shunt resistance — both change the 1.29 µV figure itself.",
    refs: ["openstax_phys2", "hyperphysics"],
  },
  {
    id: "phys-reflection-power",
    subject: "physics",
    lesson: "transmission-lines",
    kind: "worked",
    level: "core",
    title: "The 100 Ω load on a 50 Ω line",
    prompt:
      "A 50 Ω line drives a 100 Ω load. The source is matched to the line.\n\n**(a)** What is the reflection coefficient at the load?\n**(b)** What fraction of the incident power is reflected?\n**(c)** The load is changed to 50 Ω. What happens to the reflection, and why does that matter for a clock?",
    hint:
      "Γ = (Z_L − Z₀)/(Z_L + Z₀). Reflected power fraction is Γ².",
    solution:
      "**(a)** Γ = (100 − 50)/(100 + 50) = 50/150 = **+1/3**.\n\n**(b)** Γ² = **1/9 ≈ 11%** of the incident power comes back. In voltage terms the reflected wave is a third of the incident one, in phase, so the load first sees 1.33× the incident amplitude before settling.\n\n**(c)** Γ = 0: no reflection, no overshoot, no ringing. For a clock this is the difference between a clean edge and one that crosses the receiver threshold twice, which a flip-flop reads as two edges. That is why series termination at the driver — making the source match the line — is standard on point-to-point clocks.",
    refs: ["openstax_phys2", "aac_ac"],
  },
  {
    id: "phys-dynamic-power",
    subject: "physics",
    lesson: "mosfet",
    kind: "practice",
    level: "core",
    title: "What a node costs, and why the rail matters",
    prompt:
      "A node of 8 pF switches at 200 MHz on a 1.2 V rail.\n\n**(a)** What is its dynamic power?\n**(b)** How much energy does one transition take?\n**(c)** The rail is lowered to 1.0 V. By what percentage does the power fall, and what does that do to the trace you can see?",
    hint: "P = C·V²·f, and energy per transition is P/f.",
    solution:
      "**(a)** P = 8×10⁻¹² × 1.2² × 200×10⁶ = 8×10⁻¹² × 1.44 × 2×10⁸ = **2.3 mW**.\n\n**(b)** E = P/f = 2.3×10⁻³ / 2×10⁸ ≈ **11.5 pJ per transition**. Small, but it is the number a side-channel attack integrates over millions of operations.\n\n**(c)** Power scales with V²: (1.0/1.2)² = 0.69, so about **31% less**. That also makes each switching event smaller in the trace, which is why lowering the core voltage makes power analysis harder — and why a chip running from a lower rail needs more averages, not fewer.",
    refs: ["openstax_phys3", "sedra"],
  },
  {
    id: "phys-photon-gap",
    subject: "physics",
    lesson: "photons",
    kind: "worked",
    level: "intro",
    title: "Which wavelengths get through the die",
    prompt:
      "Silicon's band gap is 1.12 eV. Use E(eV) = 1.24 / λ(µm).\n\n**(a)** What is the photon energy at 1.55 µm?\n**(b)** And at 0.85 µm?\n**(c)** Which of the two can pass through the substrate, and what does that mean for backside imaging?",
    hint: "A photon is absorbed only if its energy exceeds the band gap.",
    solution:
      "**(a)** E = 1.24 / 1.55 = **0.80 eV** — below the 1.12 eV gap, so the photon is not absorbed.\n\n**(b)** E = 1.24 / 0.85 = **1.46 eV** — above the gap, so it is absorbed and creates an electron-hole pair.\n\n**(c)** The 1.55 µm light passes through; the 0.85 µm light does not. Backside imaging therefore works in the near infrared beyond about 1.1 µm, where the substrate is transparent — and the same physics means a focused 1.1 µm laser can inject carriers deliberately, which is a fault-injection technique rather than a measurement.",
    refs: ["openstax_phys3", "hyperphysics"],
  },
  {
    id: "phys-shot-noise",
    subject: "physics",
    lesson: "shot-noise",
    kind: "practice",
    level: "core",
    title: "Shot noise and the price of a clean trace",
    prompt:
      "A junction carries 1 mA of DC current and you measure it over 1 MHz of bandwidth.\n\n**(a)** What is the shot noise current?\n**(b)** Your data-dependent signal is 10 nA. What is the per-trace SNR?\n**(c)** How many averages reach an SNR of 10?",
    hint: "i_n = √(2qIB) with q = 1.6×10⁻¹⁹ C. SNR improves as √N.",
    solution:
      "**(a)** i_n = √(2 × 1.6×10⁻¹⁹ × 1×10⁻³ × 1×10⁶) = √(3.2×10⁻¹⁶) ≈ **17.9 nA RMS**.\n\n**(b)** SNR = 10 / 17.9 ≈ **0.56**. Below 1, so the signal is buried.\n\n**(c)** You need 10 / 0.56 ≈ 18× improvement, so N ≈ 18² ≈ **320 traces**, and 400 is a sensible capture.\n\nThat is the honest arithmetic behind every attack writeup: the trace count is not a detail, it is the result. Reducing the bandwidth to 100 kHz would cut the noise by √10 and the trace count by 10 — usually a better investment than a faster digitiser.",
    refs: ["openstax_phys3", "aac_semi"],
  },
];