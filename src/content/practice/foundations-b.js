// Worked examples and practice problems: signals, devices, timing.

export const PROBLEMS_B = [
  // ------------------------------------------------------------------- signals
  {
    id: "sig-square-harmonics",
    subject: "signals",
    lesson: "time-vs-frequency",
    kind: "worked",
    level: "core",
    title: "A 1 MHz square wave, and what your scope keeps",
    prompt:
      "A 1 MHz clock has 10 ns edges (10–90%).\n\n**(a)** What bandwidth does the edge imply?\n**(b)** Which harmonic of the clock does that correspond to?\n**(c)** A scope with 20 MHz of analogue bandwidth is used. What does the clock look like?\n**(d)** Why does a 5× probe not fix it?",
    hint: "BW ≈ 0.35/tr. Harmonic n sits at n × 1 MHz.",
    solution:
      "**(a)** BW ≈ 0.35 / 10 ns = **35 MHz**.\n\n**(b)** 35 MHz is the **35th harmonic** of a 1 MHz fundamental. To reproduce an edge you need harmonics out to roughly that number, which is why \"it is only 1 MHz\" is never an argument about signal integrity.\n\n**(c)** The 20 MHz front end keeps harmonics up to about the 20th, so the edge is rounded to roughly 0.35/20 MHz = 17.5 ns and the corners are gone. Amplitude reads low, and a fast glitch narrower than about 1/(2·BW) may not appear at all.\n\n**(d)** A 5× probe changes the resistive division, not the bandwidth; a passive probe's bandwidth comes from its tip capacitance and the scope's input. Only an active probe (1 pF or less) improves what you can see at the tip.\n\n**The habit:** bandwidth is about edges and glitches, not about the repetition rate.",
    refs: ["ocw6003", "aoe"],
  },
  {
    id: "sig-adc-numbers",
    subject: "signals",
    lesson: "sampling-quantization",
    kind: "worked",
    level: "intro",
    title: "12 bits, 3.3 V, and the noise that eats them",
    prompt:
      "A 12-bit ADC with a 3.3 V reference, ideal.\n\n**(a)** What is one LSB in volts?\n**(b)** What is the theoretical SNR for a full-scale sine?\n**(c)** The measured SNR is 68 dB. What is the effective number of bits?\n**(d)** The input has 300 µV RMS of noise. How many bits does that cost?",
    hint: "LSB = Vref/2^N. Ideal SNR = 6.02N + 1.76 dB. ENOB = (SNR − 1.76)/6.02.",
    solution:
      "**(a)** 3.3/4096 = **806 µV** per LSB.\n\n**(b)** 6.02 × 12 + 1.76 = **74 dB**.\n\n**(c)** (68 − 1.76)/6.02 = **11.0 bits**. The last bit is lost to real-world noise, which is normal and is why datasheets quote ENOB next to resolution.\n\n**(d)** 300 µV is 300/806 ≈ 0.37 LSB, so roughly 2 × 0.37 ≈ 0.75 LSB of added noise; in SNR terms it costs about 20·log10(1 + 0.37²·2)… the practical answer is **under one bit** — but it is the bit you were relying on. Averaging 16 samples buys 4× noise reduction (√16), recovering it, provided the signal is slower than your sampling and the noise is uncorrelated.\n\n**The habit:** a converter's resolution is a specification; its noise floor is a measurement.",
    refs: ["ocw6003", "aac_digital"],
  },
  {
    id: "sig-aliasing-numbers",
    subject: "signals",
    lesson: "aliasing",
    kind: "worked",
    level: "core",
    title: "Two aliases you will actually meet",
    prompt:
      "**(a)** A 1 kHz tone is sampled at 1.2 kS/s. What frequency appears in the record?\n**(b)** A 100 MS/s logic analyser watches a board with a 90 MHz switching component. Where does it land?\n**(c)** What is the minimum anti-alias filter order you need for (b) if the wanted signal ends at 20 MHz?",
    hint: "The alias is |f − k·fs| for the integer k that brings it into 0..fs/2.",
    solution:
      "**(a)** fs/2 = 600 Hz. 1000 − 1200 = −200, so the alias is at **200 Hz** — a clean, believable, completely false tone. Nothing in the record marks it as fake.\n\n**(b)** 90 MHz is above fs/2 = 50 MHz. 100 − 90 = 10, so it appears at **10 MHz**, right in the middle of the band you care about. A switching regulator can therefore impersonate a signal.\n\n**(c)** The alias frequency that must be suppressed is 100 − 20 = 80 MHz, so the filter must be down by the ADC's dynamic range (say 60 dB) at 80 MHz while flat to 20 MHz — a 4:1 transition. At 20 dB/decade per pole that is 60/(20·log10(4)) ≈ 5 poles. In practice you sample faster or use a proper anti-alias filter; you cannot fix it in software after the fact, which is the whole point.",
    refs: ["ocw6003"],
  },
  {
    id: "sig-convolution-step",
    subject: "signals",
    lesson: "convolution",
    kind: "practice",
    level: "core",
    title: "Run a 3-tap average over a step",
    prompt:
      "The filter is h = [1/3, 1/3, 1/3] and the input is x = [0, 0, 1, 1, 1, 1].\n\n**(a)** Compute the full convolution output.\n**(b)** What does the step edge become, in samples?\n**(c)** What is the −3 dB corner of this filter at a 1 MS/s sample rate?\n**(d)** What does h = [−1, 1] do to a step?",
    hint: "y[n] = Σ h[k]·x[n−k]. For a step, the output is the running sum of the taps.",
    solution:
      "**(a)** y = [0, 0, 0.333, 0.667, 1, 1, 1, 0.667, 0.333] (length 6 + 3 − 1 = 8 values from index 0, with the first two zeros included).\n\n**(b)** The step becomes a **three-sample ramp**: 0 → 0.33 → 0.67 → 1. A moving average is a low-pass filter, and every low-pass filter turns an edge into a ramp. That is the time-domain statement of the same fact as the frequency response.\n\n**(c)** A 3-tap average has a −3 dB point around 0.28·fs, so about **280 kHz** at 1 MS/s. Its first null is at fs/3 = 333 kHz, where a tone averages to exactly zero — the reason a moving average is used to reject a known periodic interferer.\n\n**(d)** y[n] = x[n] − x[n−1] returns **0 everywhere except one sample of 1 at the edge**: a differentiator. It is a high-pass filter, it amplifies noise, and it is how you find edges in a capture.",
    refs: ["ocw6003", "setosa"],
  },
  {
    id: "sig-dft-resolution",
    subject: "signals",
    lesson: "fourier-dft",
    kind: "practice",
    level: "core",
    title: "Bin width, leakage, and a 10 kHz tone",
    prompt:
      "You capture 1 ms of data at 100 kS/s and take a 100-point DFT.\n\n**(a)** What is the bin width?\n**(b)** A 10 kHz tone — which bin, and is it coherent?\n**(c)** The tone is 10.5 kHz instead. What do you see, and what does a window fix?\n**(d)** How do you get 100 Hz resolution?",
    hint: "Bin width = fs/N = 1/T. Coherent means the tone completes an integer number of cycles in the window.",
    solution:
      "**(a)** fs/N = 100,000/100 = **1 kHz** per bin (equivalently 1/T = 1/1 ms).\n\n**(b)** 10 kHz/1 kHz = bin **10** exactly, and 10 cycles fit in 1 ms, so the tone is **coherent**: all its energy lands in one bin and the rest of the spectrum is clean.\n\n**(c)** 10.5 kHz is between bins 10 and 11. The window cuts the waveform mid-cycle, so the energy **leaks** across many bins in a sinc-shaped skirt, and the peak reads low. A Hann window reduces the far-out leakage at the cost of widening the main lobe — you trade resolution for dynamic range.\n\n**(d)** 100 Hz resolution needs T = 10 ms, i.e. 1,000 samples at 100 kS/s. Resolution is set by **observation time**, never by adding zeros to the end of the buffer (zero-padding interpolates the same information, it does not create it).",
    refs: ["ocw6003"],
  },
  {
    id: "sig-averaging-budget",
    subject: "signals",
    lesson: "noise-averaging",
    kind: "practice",
    level: "core",
    title: "From −10 dB to +20 dB",
    prompt:
      "A single trace has the signal 10 dB *below* the noise. You need it 20 dB *above*.\n\n**(a)** How much SNR improvement is required?\n**(b)** How many averages does that take?\n**(c)** The traces drift by 2 samples. What happens, and what is the fix?\n**(d)** Where does the improvement stop?",
    hint: "Averaging improves SNR by √N. Misalignment turns signal into noise.",
    solution:
      "**(a)** You need to move from −10 dB to +20 dB: **30 dB**, i.e. a factor of 31.6 in amplitude.\n\n**(b)** √N = 31.6 → N ≈ **1,000 traces**.\n\n**(c)** A 2-sample shift between traces makes the signal average with a shifted copy of itself: the peak smears and, past a fraction of a sample, the improvement stalls completely — you converge to the average of many misaligned signals, which is a blurred version with lower amplitude. Fix: trigger on a stable event, then resynchronise in software (cross-correlate each trace against a reference and shift), which is standard practice in every serious capture tool.\n\n**(d)** When the remaining error is no longer random. Averaging only removes **uncorrelated** noise; a deterministic interferer (a switching regulator at a fixed phase, a 50 Hz hum locked to your trigger) averages to a constant offset, not to zero. Past that point you need filtering, shielding, or a different measurement.",
    refs: ["chipwhisperer", "ocw6003"],
  },
  {
    id: "sig-filter-choice",
    subject: "signals",
    lesson: "filters",
    kind: "practice",
    level: "hard",
    title: "Choose a filter for a 1 MHz clock you must not disturb",
    prompt:
      "You are measuring a 5 V rail with 1 MHz digital activity on it. Your signal of interest is below 10 kHz and your ADC samples at 50 kS/s.\n\n**(a)** What order of low-pass do you need to keep the 1 MHz content below −60 dB?\n**(b)** What corner frequency would you pick?\n**(c)** Why not simply average 100 samples in software?\n**(d)** What does the filter do to your 10 kHz signal?",
    hint: "A single RC pole is −20 dB/decade. 1 MHz/10 kHz is two decades.",
    solution:
      "**(a)** A first-order RC gives −20 dB/decade; two decades above the corner is about −40 dB, so one pole is not enough. Second order gives −40 dB/decade → about −80 dB at 1 MHz. **Two poles** is the minimum; three gives margin.\n\n**(b)** Put the corner at 20–50 kHz: high enough that your 10 kHz band is untouched, low enough that 1 MHz is two decades away. A 2-pole Sallen–Key at 30 kHz is a five-component build.\n\n**(c)** Software averaging is a filter too, but it happens *after* the ADC — the 1 MHz content has already aliased into your band at 50 kS/s, and no amount of averaging removes it. Anti-alias filtering has to be before the converter. This is the most common signal-chain mistake in the field.\n\n**(d)** At 10 kHz with a 30 kHz corner, a 2-pole filter gives about −0.6 dB and some phase shift. Acceptable, and known: you can calibrate it out, whereas an alias cannot be un-mixed.",
    refs: ["ocw6003", "aac_ac"],
  },

  // ------------------------------------------------------------------- devices
  {
    id: "dev-diode-temperature",
    subject: "devices",
    lesson: "pn-junction",
    kind: "worked",
    level: "core",
    title: "A diode as a thermometer, and a clamp that drifts",
    prompt:
      "A silicon diode drops 0.70 V at 25 °C, and Vf falls about 2 mV per °C at constant current.\n\n**(a)** What is Vf at 85 °C? At −40 °C?\n**(b)** A clamp diode holds a node at Vf. What is the clamp voltage at 85 °C?\n**(c)** Why does this make a diode a usable temperature sensor?\n**(d)** What does it do to a bandgap reference's output?",
    hint: "ΔV = −2 mV/°C × ΔT.",
    solution:
      "**(a)** 85 °C is +60 °C: 0.70 − 0.120 = **0.58 V**. −40 °C is −65 °C: 0.70 + 0.130 = **0.83 V**.\n\n**(b)** **0.58 V** at 85 °C — 120 mV lower than at room temperature. If your protection relied on the clamp starting to conduct above 0.7 V, it now starts 120 mV earlier, and at cold it may not clamp until 0.83 V.\n\n**(c)** The −2 mV/°C slope is remarkably constant for a given current, and it is the basis of the diode-connected transistor in almost every temperature sensor and bandgap reference. You force a known current, measure Vf, and solve for T.\n\n**(d)** A bandgap adds a PTAT (proportional-to-absolute-temperature) voltage with the opposite slope to cancel it, producing ~1.2 V. The 2 mV/°C you just computed is exactly the term the bandgap is designed to cancel — which is why references are quoted in ppm/°C and why an uncompensated reference drifts by tens of millivolts across the industrial range.",
    refs: ["sedra_diode", "aac_semi"],
  },
  {
    id: "dev-leakage-doubling",
    subject: "devices",
    lesson: "cmos-power-leakage",
    kind: "practice",
    level: "core",
    title: "Leakage that doubles every 10 °C",
    prompt:
      "A part leaks 1 µA at 25 °C, and leakage doubles every 10 °C. The product spends its life at 55 °C in an enclosure, on a 3.7 V battery.\n\n**(a)** What is the leakage at 55 °C? At 85 °C?\n**(b)** How much of a 2,000 mAh battery does 85 °C leakage consume in a month?\n**(c)** Why does a smaller process node make this worse?\n**(d)** What is the cheapest fix?",
    hint: "2^(ΔT/10). Then charge = current × time.",
    solution:
      "**(a)** 55 °C is three doublings: 1 × 2³ = **8 µA**. 85 °C is six: **64 µA**.\n\n**(b)** 64 µA × 720 h = 46 mAh — about **2.3%** of the pack per month, doing nothing. With a dozen such parts on a board the standby life collapses.\n\n**(c)** Threshold voltage scales down with the node while subthreshold swing stays around 60–100 mV/decade, so the off-current rises exponentially for the same gate drive. Thin oxides add gate leakage on top. Leakage stopped being a rounding error around 90 nm and became the dominant static power term.\n\n**(d)** Remove the power. A load switch or a deep-sleep mode that cuts the rail costs one MOSFET and beats every other technique; clock gating and body bias are the next tier, and both are far more work for less.",
    refs: ["aoe_hot", "sedra"],
  },
  {
    id: "dev-dynamic-power",
    subject: "devices",
    lesson: "cmos-power-leakage",
    kind: "worked",
    level: "core",
    title: "Switching power of a 16 MHz core",
    prompt:
      "An MCU runs at 16 MHz, 3.3 V, with about 20 pF of switched capacitance per clock. Leakage is 10 µA.\n\n**(a)** What is the dynamic power?\n**(b)** What is the leakage power?\n**(c)** The clock is halved. What happens to each?\n**(d)** The supply drops to 1.8 V. What happens to dynamic power?",
    hint: "P = C·V²·f for dynamic, P = V·I for leakage.",
    solution:
      "**(a)** P = 20×10⁻¹² × 3.3² × 16×10⁶ = 20×10⁻¹² × 10.89 × 1.6×10⁷ ≈ **3.5 mW**.\n\n**(b)** 3.3 V × 10 µA = **33 µW** — about 1% of the dynamic figure at room temperature. At 85 °C that leakage may be 64 µA → 211 µW, and still secondary here.\n\n**(c)** Dynamic halves to **1.75 mW**; leakage is unchanged. That asymmetry is why \"sleep by slowing the clock\" works only while leakage is small, and why the same trick stops helping at advanced nodes.\n\n**(d)** P scales with V²: (1.8/3.3)² = 0.298, so dynamic drops to about **1.04 mW** — a 3.3× saving for a 45% voltage cut. Nothing else in embedded power management has that leverage, which is why the lowest acceptable core voltage is always the first thing to negotiate.",
    refs: ["aoe_hot", "sedra"],
  },
  {
    id: "dev-thermal-ldo",
    subject: "devices",
    lesson: "thermal",
    kind: "worked",
    level: "core",
    title: "The LDO that cooked itself",
    prompt:
      "A linear regulator drops 12 V to 3.3 V while supplying 300 mA. Its package has θJA = 50 °C/W and a maximum junction temperature of 125 °C. Ambient is 40 °C.\n\n**(a)** How much power does it dissipate?\n**(b)** What is the junction temperature?\n**(c)** What is the maximum ambient it can tolerate?\n**(d)** What do you replace it with?",
    hint: "P = (Vin − Vout)·I. Tj = Ta + P·θJA.",
    solution:
      "**(a)** P = (12 − 3.3) × 0.300 = 8.7 × 0.3 = **2.61 W**. A linear regulator burns the voltage difference as heat, and 8.7 V is a lot of difference.\n\n**(b)** Tj = 40 + 2.61 × 50 = 40 + 130 = **170 °C** — well past the 125 °C limit, so it will thermally shut down (or die if it lacks protection).\n\n**(c)** Ta(max) = 125 − 130 = **−5 °C**. In other words: never, in any environment.\n\n**(d)** A buck converter at 90% efficiency dissipates about 0.11 W instead of 2.61 W, and the junction rise becomes 5 °C. The general rule: any drop larger than a couple of volts at more than a hundred milliamps is a switching job, not a linear one.",
    refs: ["aoe_hot", "ti_opamps"],
  },
  {
    id: "dev-mosfet-losses",
    subject: "devices",
    lesson: "mosfet-physics",
    kind: "practice",
    level: "core",
    title: "Conduction and gate charge in a load switch",
    prompt:
      "A MOSFET with Rds(on) = 50 mΩ switches a 1 A load. Its total gate charge is 10 nC and it is driven at 100 kHz from a 5 V rail.\n\n**(a)** Conduction loss?\n**(b)** Gate drive power?\n**(c)** Which dominates, and when do they swap?\n**(d)** Why does Rds(on) rise with temperature?",
    hint: "P_cond = I²·R. P_gate = Qg·V·f.",
    solution:
      "**(a)** P = 1² × 0.05 = **50 mW**.\n\n**(b)** P = 10 nC × 5 V × 100 kHz = **5 mW**. Small next to conduction.\n\n**(c)** Conduction dominates at 1 A. They swap when I²R = Qg·V·f, i.e. I² = 5 mW/50 mΩ → I ≈ **0.32 A**. Below about a third of an amp, gate drive is the bigger cost and you should switch less often; above it, Rds(on) is what you shop for. This is the calculation behind every \"which MOSFET\" decision in a low-power design.\n\n**(d)** Carrier mobility falls as lattice scattering increases, so Rds(on) roughly doubles between 25 °C and 150 °C. A part specified at 25 °C will run hotter than you calculated, which is why datasheets also quote Rds(on) at 125 °C — always design with that number.",
    refs: ["sedra", "aac_semi"],
  },
  {
    id: "dev-flash-wear",
    subject: "devices",
    lesson: "memory-cells",
    kind: "practice",
    level: "core",
    title: "Endurance, wear levelling and retention",
    prompt:
      "A flash page is rated for 10,000 erase cycles and 20 years of retention at 85 °C.\n\n**(a)** A device writes one page every second. How long until that page is worn out?\n**(b)** With wear levelling across 1,000 pages, how long?\n**(c)** The product runs at 105 °C. What happens to retention?\n**(d)** Why does a power loss during an erase matter?",
    hint: "10,000 cycles at 1 Hz is 10,000 seconds. Retention roughly halves for every 10 °C above the rating.",
    solution:
      "**(a)** 10,000 writes at 1/s = 10,000 s ≈ **2.8 hours**. Without levelling, a flash device that logs every second destroys itself before lunch.\n\n**(b)** 1,000 pages × 10,000 cycles = 10⁷ writes → about **116 days** at 1 Hz. Still short, which is why loggers use larger arrays, circular buffers, and often a small EEPROM or FRAM for the hot counter.\n\n**(c)** Retention falls roughly by half per 10 °C above the rating (an Arrhenius behaviour, similar to leakage): at 105 °C expect roughly **2.5 years**, not 20. Cells also lose charge faster if they were written hot.\n\n**(d)** An interrupted erase leaves the floating gate partially programmed — an indeterminate value, not the old one. The failure mode is a corrupt page plus a controller that may report the block as valid. Every serious firmware keeps a journal or two-copy scheme for the page it is erasing.",
    refs: ["sedra", "ost2"],
  },

  // -------------------------------------------------------------------- timing
  {
    id: "tim-ppm-error",
    subject: "timing",
    lesson: "clocks-oscillators",
    kind: "worked",
    level: "intro",
    title: "What 20 ppm means for a UART and a clock",
    prompt:
      "A crystal is specified at ±20 ppm.\n\n**(a)** What is the worst-case error over one second? Over one day?\n**(b)** A UART at 115,200 baud samples each bit at its centre. Roughly what error can it tolerate over a 10-bit frame?\n**(c)** Is the crystal good enough?\n**(d)** An internal RC oscillator is ±2%. What happens?",
    hint: "1 ppm = 1 µs per second. A UART tolerates roughly half a bit of drift across a frame.",
    solution:
      "**(a)** 20 ppm = 20 × 10⁻⁶ s per second = **20 µs/s**; over a day, 86,400 × 20×10⁻⁶ = **1.73 s**.\n\n**(b)** Half a bit over 10 bits is 5% — but the receiver resynchronises on every start bit, so the budget is per frame, not per message. Most UARTs tolerate about 2–3% total error, split between both ends.\n\n**(c)** Comfortably: 20 ppm is 0.002%, three orders of magnitude inside the budget. This is why a crystal is the default for anything with a serial port.\n\n**(d)** 2% is 20,000 ppm. Two ends at opposite extremes give 4%, which is past the limit — you get intermittent framing errors that appear only at temperature extremes and are blamed on the cable for weeks. Either trim the RC against the crystal, or accept a lower baud rate.",
    refs: ["harris", "aac_digital"],
  },
  {
    id: "tim-setup-slack",
    subject: "timing",
    lesson: "setup-hold-metastability",
    kind: "worked",
    level: "hard",
    title: "Setup slack at 100 MHz",
    prompt:
      "A path between two flops has: tco = 1.5 ns, combinational delay = 6.2 ns, tsu = 1.2 ns, clock skew = 0.4 ns (capture clock arrives later), tclk = 10 ns.\n\n**(a)** What is the setup slack?\n**(b)** What is the maximum clock frequency this path allows?\n**(c)** The combinational delay grows to 8.0 ns at 125 °C. What now?\n**(d)** Why is hold timing independent of the clock period?",
    hint: "slack = Tclk − (tco + tcomb + tsu + skew).",
    solution:
      "**(a)** 10 − (1.5 + 6.2 + 1.2 + 0.4) = 10 − 9.3 = **+0.7 ns**. Positive, so it closes — with 7% margin, which is thin.\n\n**(b)** Tmin = 9.3 ns → **107.5 MHz**. You have almost nothing in hand.\n\n**(c)** Tmin becomes 11.1 ns, so the path fails at 100 MHz: slack = 10 − 11.1 = **−1.1 ns**. The design works on the bench and fails in the oven, which is the classic signature of a path that closed on typical numbers instead of worst case.\n\n**(d)** Hold checks the *same* edge: the data must not arrive too soon after the launching clock edge. That is a race between two paths, and the clock period cancels out of it. So slowing the clock can fix a setup violation and never fixes a hold violation — hold must be fixed in the silicon or by adding delay.",
    refs: ["harris", "ocw6004"],
  },
  {
    id: "tim-i2c-rise",
    subject: "timing",
    lesson: "bus-timing",
    kind: "practice",
    level: "core",
    title: "Pull-ups, rise time and the 400 kHz limit",
    prompt:
      "An I2C bus runs at 400 kHz with 4.7 kΩ pull-ups and 200 pF of bus capacitance. The specification allows a 300 ns rise time in fast mode.\n\n**(a)** Estimate the rise time (t_r ≈ 0.847·R·C for an RC edge to 70%).\n**(b)** Does it pass?\n**(c)** What pull-up would pass with margin?\n**(d)** What does a smaller pull-up cost you?",
    hint: "t_r ≈ 0.85·R·C. Then check the sink current the driver must handle.",
    solution:
      "**(a)** t_r ≈ 0.847 × 4700 × 200×10⁻¹² = **796 ns**.\n\n**(b)** No — 796 ns against a 300 ns limit. The edges are too slow, the receiver may sample the wrong level, and the bus fails intermittently with long cables or many devices.\n\n**(c)** Solve for R: R ≤ 300 ns/(0.847 × 200 pF) = **1.77 kΩ**. Choose **1.5 kΩ** → t_r ≈ 254 ns.\n\n**(d)** Sink current: 3.3 V/1.5 kΩ = 2.2 mA per low period, and every device must sink that. Many parts are rated for 3 mA, so 1.5 kΩ is close to the floor — the specification's 3 mA limit corresponds to about 1.1 kΩ. Below that you are out of spec even though the edges look beautiful. This is why I2C capacitance and pull-up value are a single design decision, not two.",
    refs: ["nxp_i2c", "harris"],
  },
  {
    id: "tim-spi-budget",
    subject: "timing",
    lesson: "bus-timing",
    kind: "practice",
    level: "hard",
    title: "How fast can this SPI bus run",
    prompt:
      "An SPI slave needs 5 ns of data setup before the clock edge and 3 ns of hold after it. The master's clock-to-output delay is 6 ns, and the PCB adds 1 ns of flight time.\n\n**(a)** What is the maximum clock frequency, ignoring hold?\n**(b)** Does hold pass at that frequency?\n**(c)** What limits you in practice?\n**(d)** Where do you look first when it fails at speed?",
    hint: "The period must cover tco + flight + tsu. Hold depends on tco + flight versus th, not on the period.",
    solution:
      "**(a)** T ≥ tco + flight + tsu = 6 + 1 + 5 = 12 ns → **83 MHz** as an upper bound. Halve it for margin: 40 MHz is a sane target.\n\n**(b)** Hold needs the data to stay valid for 3 ns after the edge. Data changes tco + flight = 7 ns after the launching edge, which is more than 3 ns, so **hold passes** — but only by 4 ns, and that is exactly the margin a slow process corner eats.\n\n**(c)** Signal integrity, not the timing table. At 40 MHz the 1 ns flight time is a transmission-line problem: ringing, crosstalk and ground bounce decide whether the receiver sees a clean edge. The datasheet's numbers assume you did the layout correctly.\n\n**(d)** Ground return and probe technique, in that order. A long ground lead adds inductance that makes every edge look terrible, and a 10 cm ground clip on a 40 MHz bus is a measurement artefact. Then check the clock's return path and whether the two devices share a solid ground plane.",
    refs: ["harris", "aoe"],
  },
  {
    id: "tim-reset-rc",
    subject: "timing",
    lesson: "reset-and-boot",
    kind: "practice",
    level: "core",
    title: "An RC reset versus a supervisor",
    prompt:
      "A reset pin is pulled to 3.3 V by 10 kΩ and to ground by 100 nF. The part requires reset to be low for at least 10 µs after the supply is valid, and it releases reset at 0.7·VDD.\n\n**(a)** What is τ?\n**(b)** When does the pin cross 0.7·VDD?\n**(c)** What is wrong with this circuit at a slow power-up?\n**(d)** What does a supervisor IC do differently?",
    hint: "V(t) = VDD(1 − e^(−t/τ)). Solve for 0.7: t = −τ·ln(0.3) ≈ 1.2τ.",
    solution:
      "**(a)** τ = 10 kΩ × 100 nF = **1 ms**.\n\n**(b)** t = −τ·ln(1 − 0.7) = 1.2τ ≈ **1.2 ms**. So the pin is held low for over a millisecond after the rail comes up — far longer than the 10 µs requirement, which is why the naive RC works at all.\n\n**(c)** It assumes the rail rises instantly. On a slow ramp the capacitor charges *with* the rail and the pin may never be low for long enough — the part starts executing before its supply and clock are stable. Worse, if the rail dips and recovers, the RC does not reassert reset: a brownout leaves the CPU in an undefined state. A reset that depends on dV/dt is not a reset.\n\n**(d)** A supervisor watches the rail with a comparator, holds reset asserted until the supply is above a threshold *and* has been stable for a set delay, and re-asserts on any dip. It costs a few cents and removes an entire class of \"works on my bench, random hang in the field\" bugs.",
    refs: ["harris", "aac_digital"],
  },
  {
    id: "tim-metastability-cost",
    subject: "timing",
    lesson: "setup-hold-metastability",
    kind: "practice",
    level: "hard",
    title: "Why two flops, and what they cost",
    prompt:
      "An asynchronous 10 MHz signal enters a 100 MHz clock domain through a single flop.\n\n**(a)** What is the probability that a given edge violates setup/hold, in words?\n**(b)** What happens to the flop's output when it does?\n**(c)** Why does a second flop help, and what does it not fix?\n**(d)** What is the correct way to move a multi-bit value across domains?",
    hint: "The first flop's output may sit at an intermediate level for an unbounded time. A second flop gives it a full clock period to resolve.",
    solution:
      "**(a)** The data edge arrives at an arbitrary phase relative to the clock, so the chance of landing inside the tiny setup/hold window is roughly (t_setup + t_hold)/T_clk — small, but with 10⁷ edges a second, it happens thousands of times a day.\n\n**(b)** The output may go to a valid level, or linger at an intermediate voltage for longer than a clock period. Downstream logic then sees different values at different inputs and latches a **wrong but stable** result — not a crash, a silently corrupt state.\n\n**(c)** The second flop gives the first one a whole clock period to resolve, so the probability of *still* being metastable when it is sampled is the first probability squared (times an exponential in the resolution time constant). It reduces MTBF to centuries. It does **not** make the sampled value correct — a bit may still be sampled as 0 when it was 1. Synchronisers buy reliability, not accuracy.\n\n**(d)** Never sample a multi-bit value with a synchroniser. Use a handshake (request/acknowledge), a dual-clock FIFO, or a Gray-coded counter where only one bit changes per step. The classic bug is a counter crossing domains: each bit is fine, the combination is not, and you read 0x7F instead of 0x80.",
    refs: ["harris", "ocw6004"],
  },
];