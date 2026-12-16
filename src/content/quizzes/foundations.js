// Quiz sets for the existing Foundations subjects. Each set is a mix of
// multiple choice and written answers, every question with a worked solution
// and a short refresher for when it goes wrong.

export const FOUNDATION_QUIZZES = [
  {
    id: "quiz-math",
    title: "Mathematics for hardware",
    kind: "quiz",
    track: "Foundations",
    subject: "math",
    accent: "violet",
    minutes: 10,
    blurb:
      "Logs, two's complement, modular arithmetic and Bayes — the four operations that show up in every attack writeup.",
    deeper: { label: "Practice problems for mathematics", href: "/foundations/math" },
    questions: [
      {
        id: "math1",
        kind: "written",
        prompt: "What is log₂(1024)?",
        accepted: ["10"],
        hint: "Count how many times 2 multiplies into 1024.",
        solution: "2¹⁰ = 1024, so log₂(1024) = 10.",
        remedial:
          "A base-2 log answers how many bits you need to count that high. Memorise 2¹⁰ = 1024, 2¹⁶ = 65 536, 2³² ≈ 4.3 billion — they cover most of the numbers you will meet.",
      },
      {
        id: "math2",
        kind: "mc",
        prompt: "What does 0xFF represent as a signed 8-bit integer in two's complement?",
        choices: [
          { id: "a", text: "255" },
          { id: "b", text: "−1" },
          { id: "c", text: "−127" },
          { id: "d", text: "−128" },
        ],
        answer: "b",
        solution:
          "All bits set is −1 in two's complement: the value is −2⁷ + 127 = −1. As unsigned it is 255.",
        remedial:
          "In two's complement the top bit carries a negative weight. 0xFF is −128 + 127 = −1; 0x80 is −128. The same bytes mean different numbers depending on signedness — which is a real source of exploits.",
      },
      {
        id: "math3",
        kind: "written",
        prompt: "Add 0x1F and 0x21. Give the result in decimal.",
        accepted: ["64", "0x40"],
        solution: "0x1F = 31, 0x21 = 33, and 31 + 33 = 64 = 0x40.",
        remedial:
          "Hex is base 16: each digit is worth 16 times the one to its right. Convert to decimal, add, and convert back — the carry into the next digit behaves exactly as it does in decimal.",
      },
      {
        id: "math4",
        kind: "mc",
        prompt: "What is the derivative of sin x with respect to x?",
        choices: [
          { id: "a", text: "cos x" },
          { id: "b", text: "−cos x" },
          { id: "c", text: "−sin x" },
          { id: "d", text: "tan x" },
        ],
        answer: "a",
        solution: "d/dx sin x = cos x; differentiating again gives −sin x.",
        remedial:
          "The sine and cosine derivatives cycle: sin → cos → −sin → −cos. That cycle is why a sinusoid's derivative is still a sinusoid, which is the whole reason phasors work.",
      },
      {
        id: "math5",
        kind: "written",
        prompt:
          "A test fires on 90% of faulty chips and 10% of good ones. One chip in a hundred is faulty. If the test fires, what is the probability the chip is actually faulty?",
        accepted: ["0.083", "0.0833", "1/12", "8.3%"],
        tolerance: 0.02,
        hint: "Bayes: P(faulty | fires) = P(fires | faulty)·P(faulty) / P(fires).",
        solution:
          "P(fires) = 0.9×0.01 + 0.1×0.99 = 0.009 + 0.099 = 0.108. Then P(faulty | fires) = 0.009 / 0.108 ≈ 0.083, about 8.3%. The joint probability alone (0.009) is not the answer: the question asks for the posterior.",
        remedial:
          "Bayes is a bookkeeping rule: count the true positives and divide by all the positives. When the condition is rare, the false positives outnumber the true ones even with a good test.",
      },
      {
        id: "math6",
        kind: "written",
        prompt:
          "Why is a correlation coefficient of only 0.3 still useful in side-channel analysis? Answer in a sentence.",
        accepted: ["with many traces a small correlation is still significant"],
        solution:
          "The key guess produces a correlation that stays consistently above the noise floor. With enough traces the correct guess separates from the wrong ones even though the coefficient itself is small.",
        remedial:
          "A small correlation is not a weak result if it is repeatable: the confidence grows with the square root of the trace count. Look for the guess that stands out, not the one that is large.",
      },
    ],
  },
  {
    id: "quiz-programming",
    title: "Programming for the metal",
    kind: "quiz",
    track: "Foundations",
    subject: "programming",
    accent: "azure",
    minutes: 9,
    blurb:
      "Endianness, integer sizes, undefined behaviour and what volatile actually promises.",
    deeper: { label: "Practice problems for programming", href: "/foundations/programming" },
    questions: [
      {
        id: "prog1",
        kind: "mc",
        prompt: "A little-endian machine stores 0x12345678 at address 0x1000. What is the byte at 0x1000?",
        choices: [
          { id: "a", text: "0x12" },
          { id: "b", text: "0x34" },
          { id: "c", text: "0x78" },
          { id: "d", text: "0x87" },
        ],
        answer: "c",
        solution: "Little-endian stores the least significant byte first: 0x78 at the lowest address.",
        remedial:
          "Little-endian means the little end goes first. When reading a hex dump of a struct, reverse the byte order before believing the number — this is the most common misreading in firmware work.",
      },
      {
        id: "prog2",
        kind: "written",
        prompt: "How many bytes does a uint32_t[8] array occupy?",
        accepted: ["32"],
        units: ["bytes", "byte", "b"],
        solution: "8 elements × 4 bytes = 32 bytes.",
        remedial:
          "Array size is element size times count. Fixed-width types (uint32_t) are the ones whose size you can rely on; int is not one of them.",
      },
      {
        id: "prog3",
        kind: "mc",
        prompt: "What happens if memcpy is called with overlapping source and destination regions?",
        choices: [
          { id: "a", text: "It copies correctly, just slowly" },
          { id: "b", text: "The behaviour is undefined" },
          { id: "c", text: "It returns NULL and copies nothing" },
          { id: "d", text: "It throws an exception" },
        ],
        answer: "b",
        solution:
          "memcpy requires non-overlapping regions; memmove is the version that handles overlap.",
        remedial:
          "Overlapping copies are undefined because the implementation may copy forwards in blocks. memmove exists precisely because the naive loop corrupts data when the regions overlap.",
      },
      {
        id: "prog4",
        kind: "written",
        prompt: "How many bits are needed to address every byte in a 64 KiB region?",
        accepted: ["16"],
        units: ["bits", "bit"],
        hint: "64 KiB is 65 536 bytes.",
        solution: "64 KiB = 65 536 bytes = 2¹⁶, so 16 address bits.",
        remedial:
          "Address width is log₂ of the number of addressable units. 4 KiB needs 12 bits, 64 KiB needs 16, 1 MiB needs 20 — worth knowing cold when reading memory maps.",
      },
      {
        id: "prog5",
        kind: "mc",
        prompt: "What does the volatile qualifier actually guarantee?",
        choices: [
          { id: "a", text: "Atomic access to the variable" },
          { id: "b", text: "That the compiler will not cache it in a register or remove the access" },
          { id: "c", text: "That the variable is thread-safe" },
          { id: "d", text: "That the variable lives in flash" },
        ],
        answer: "b",
        solution:
          "volatile forces the compiler to perform each read and write. It provides no atomicity and no ordering between threads.",
        remedial:
          "volatile is about the optimiser, not the hardware: it stops the compiler assuming a value cannot change. For concurrency you need atomics or a lock, not volatile.",
      },
      {
        id: "prog6",
        kind: "written",
        prompt: "What is a stack canary for? Answer in a sentence.",
        accepted: ["detects an overwrite of the return address"],
        solution:
          "A known value is placed between local buffers and the saved return address; before returning, the function checks it. A changed canary means a buffer overflow wrote past its bounds.",
        remedial:
          "The canary is a tripwire, not a fix: it detects the overwrite after it happened. It also fails closed on many embedded targets, which is why a canary hit looks like a reset.",
      },
    ],
  },
  {
    id: "quiz-electrical",
    title: "Circuits on the bench",
    kind: "quiz",
    track: "Foundations",
    subject: "electrical",
    accent: "amber",
    minutes: 10,
    blurb:
      "Dividers, RC time constants, loading and return currents — the arithmetic you do with a probe in your hand.",
    deeper: { label: "Practice problems for electrical engineering", href: "/foundations/electrical" },
    questions: [
      {
        id: "el1",
        kind: "written",
        prompt:
          "A divider has 10 kΩ from 12 V to the output and 2 kΩ from the output to ground. What is the output voltage?",
        accepted: ["2"],
        units: ["v", "volt", "volts"],
        solution: "Vout = 12 × 2 / (10 + 2) = 2 V.",
        remedial:
          "A divider gives the fraction R_bottom / (R_top + R_bottom) of the input. Check the extremes: equal resistors give half, a shorted bottom gives zero.",
      },
      {
        id: "el2",
        kind: "mc",
        prompt: "As frequency rises, the impedance of a capacitor:",
        choices: [
          { id: "a", text: "Decreases" },
          { id: "b", text: "Increases" },
          { id: "c", text: "Stays the same" },
          { id: "d", text: "Becomes purely resistive" },
        ],
        answer: "a",
        solution: "Z = 1/(2πfC), so impedance falls as frequency rises.",
        remedial:
          "Capacitors are high-frequency shorts and DC opens. That single sentence explains decoupling, AC coupling and why a probe's tip capacitance matters only at high frequency.",
      },
      {
        id: "el3",
        kind: "written",
        prompt: "What is the time constant of a 1 kΩ resistor with a 100 nF capacitor, in microseconds?",
        accepted: ["100"],
        units: ["us", "µs", "μs", "microseconds"],
        solution: "τ = RC = 1000 × 100×10⁻⁹ = 1×10⁻⁴ s = 100 µs.",
        remedial:
          "τ = RC, and kΩ × µF = ms makes it mental arithmetic: 1 kΩ × 0.1 µF = 0.1 ms = 100 µs. After one τ the capacitor is 63% charged; after five it is within 1%.",
      },
      {
        id: "el4",
        kind: "mc",
        prompt: "A 10 MΩ scope probe with 10 pF of tip capacitance is used on a 1 kΩ node at 20 MHz. What happens?",
        choices: [
          { id: "a", text: "Nothing — 10 MΩ is far above 1 kΩ" },
          { id: "b", text: "The capacitance loads the node and attenuates the signal" },
          { id: "c", text: "The probe shorts the node to ground" },
          { id: "d", text: "The bandwidth increases because the load is lighter" },
        ],
        answer: "b",
        solution:
          "The tip capacitance forms a pole near 16 MHz with a 1 kΩ source, so at 20 MHz the probe is already attenuating and shifting phase.",
        remedial:
          "Probe resistance matters at DC; probe capacitance matters at frequency. A 10 MΩ probe is not a light load at 20 MHz, because 10 pF at that frequency is only a few hundred ohms.",
      },
      {
        id: "el5",
        kind: "written",
        prompt: "How much power is dissipated in a 50 Ω load carrying 1 V RMS, in milliwatts?",
        accepted: ["20"],
        units: ["mw", "milliwatt", "milliwatts"],
        hint: "P = V²/R with RMS volts.",
        solution: "P = V²/R = 1²/50 = 0.02 W = 20 mW.",
        remedial:
          "With RMS values, P = V²/R works directly. 1 V RMS into 50 Ω is 20 mW, which is 13 dBm — the reference point for most RF measurement.",
      },
      {
        id: "el6",
        kind: "written",
        prompt: "Why is a star ground used in a mixed-signal design? Answer in a sentence.",
        accepted: ["return currents do not share a conductor"],
        solution:
          "Each section's return current goes back to a single point on its own conductor, so a large digital current cannot develop a voltage in the conductor an analog section uses as its reference.",
        remedial:
          "Ground is a circuit, not a sink. Shared return paths turn current into voltage, and that voltage appears in series with every signal referenced to that point.",
      },
    ],
  },
  {
    id: "quiz-signals",
    title: "Sampling, filters and traces",
    kind: "quiz",
    track: "Foundations",
    subject: "signals",
    accent: "mint",
    minutes: 10,
    blurb:
      "Nyquist, aliasing, averaging and bandwidth — what has to be true before a capture is worth analysing.",
    deeper: { label: "Practice problems for signals", href: "/foundations/signals" },
    questions: [
      {
        id: "sig1",
        kind: "written",
        prompt: "What is the minimum sample rate for a 1 MHz signal, in MS/s?",
        accepted: ["2"],
        units: ["ms/s", "msps", "mhz", "samples/s"],
        solution: "Nyquist requires more than twice the highest frequency: 2 MS/s is the floor.",
        remedial:
          "Sample at more than twice the highest frequency present, not the frequency you care about. In practice you also want margin and an anti-alias filter, because a signal just above the limit folds down into your band.",
      },
      {
        id: "sig2",
        kind: "mc",
        prompt: "What does aliasing do to a signal above the Nyquist frequency?",
        choices: [
          { id: "a", text: "It disappears" },
          { id: "b", text: "It appears at a lower frequency that was not in the original signal" },
          { id: "c", text: "It doubles in amplitude" },
          { id: "d", text: "It is filtered out by the ADC" },
        ],
        answer: "b",
        solution:
          "Sampling folds content above fs/2 back into the band, so a high frequency masquerades as a low one.",
        remedial:
          "Aliasing is folding, not losing. A 9 MHz component sampled at 10 MS/s appears at 1 MHz — and no amount of averaging afterwards can tell the difference. Filter before the converter.",
      },
      {
        id: "sig3",
        kind: "written",
        prompt: "Averaging 100 traces improves the signal-to-noise ratio by what factor?",
        accepted: ["10"],
        solution: "SNR improves as √N, so √100 = 10.",
        remedial:
          "Averaging is a square-root law: 4 traces double the SNR, 100 traces multiply it by 10. It only works when the signal repeats exactly and the noise does not.",
      },
      {
        id: "sig4",
        kind: "mc",
        prompt: "An N-point FFT at sample rate fs has bins how wide?",
        choices: [
          { id: "a", text: "fs / N" },
          { id: "b", text: "N / fs" },
          { id: "c", text: "fs × N" },
          { id: "d", text: "fs / 2" },
        ],
        answer: "a",
        solution: "Bin width is fs/N; the record length in time sets the resolution.",
        remedial:
          "Frequency resolution comes from how long you record, not from how many points you take: bin width is 1/T. More samples at the same rate just fill the same span more finely.",
      },
      {
        id: "sig5",
        kind: "written",
        prompt:
          "A scope edge rises in 1 ns. Roughly what bandwidth is needed to see it, in MHz? (Bandwidth ≈ 0.35 / rise time.)",
        accepted: ["350"],
        units: ["mhz"],
        solution: "BW ≈ 0.35 / 1 ns = 350 MHz.",
        remedial:
          "The 0.35/tr rule ties the time domain to the frequency domain. Pick scope bandwidth from the fastest edge you must see, not from the clock frequency.",
      },
      {
        id: "sig6",
        kind: "written",
        prompt: "Why must traces be aligned before they are averaged? Answer in a sentence.",
        accepted: ["timing jitter smears the signal"],
        solution:
          "If the event lands at a different sample in each capture, averaging adds the signal at different offsets and it cancels instead of stacking, leaving only a blurred average.",
        remedial:
          "Averaging assumes the signal is identical across captures. Jitter breaks that assumption, so align on a reference feature — usually the clock edge — before summing.",
      },
    ],
  },
  {
    id: "quiz-devices-timing",
    title: "Devices, IO and timing",
    kind: "quiz",
    track: "Foundations",
    subject: "devices",
    accent: "ember",
    minutes: 10,
    blurb:
      "Protection diodes, level shifting, clock periods and metastability — where a datasheet meets a scope.",
    deeper: { label: "Read the devices and timing lessons", href: "/foundations/devices" },
    questions: [
      {
        id: "dt1",
        kind: "mc",
        prompt: "What is the typical forward drop of a silicon ESD protection diode?",
        choices: [
          { id: "a", text: "About 0.2 V" },
          { id: "b", text: "About 0.7 V" },
          { id: "c", text: "About 1.8 V" },
          { id: "d", text: "About 5 V" },
        ],
        answer: "b",
        solution: "A silicon PN junction conducts meaningfully at about 0.7 V forward.",
        remedial:
          "The 0.7 V figure is the built-in potential plus the exponential turn-on. It is also why a pin driven above the rail forward-biases its protection diode into the supply.",
      },
      {
        id: "dt2",
        kind: "written",
        prompt:
          "A 5 V signal is divided with 10 kΩ on top and 20 kΩ to ground. What voltage reaches the ADC, in volts?",
        accepted: ["3.33", "3.333", "3.3"],
        units: ["v", "volt", "volts"],
        tolerance: 0.01,
        solution: "Vout = 5 × 20/(10 + 20) = 3.33 V.",
        remedial:
          "The divider gives the bottom resistor's share of the total. Keep the Thevenin resistance in mind too: 10k∥20k ≈ 6.7 kΩ, which is what the ADC sees as source impedance.",
      },
      {
        id: "dt3",
        kind: "written",
        prompt: "What is the period of an 8 MHz clock, in nanoseconds?",
        accepted: ["125"],
        units: ["ns", "nanoseconds"],
        solution: "T = 1/f = 1/8×10⁶ = 125 ns.",
        remedial:
          "Period is the reciprocal of frequency: 1 MHz is 1 µs, 8 MHz is 125 ns, 100 MHz is 10 ns. These are the numbers you count clock cycles with.",
      },
      {
        id: "dt4",
        kind: "mc",
        prompt: "Metastability happens when:",
        choices: [
          { id: "a", text: "A clock is too fast for the logic" },
          { id: "b", text: "A signal changes inside the setup/hold window of a flip-flop" },
          { id: "c", text: "A supply rail sags below spec" },
          { id: "d", text: "Two drivers fight on the same net" },
        ],
        answer: "b",
        solution:
          "If the input changes during the aperture, the flip-flop can settle to an indeterminate level for an unbounded time.",
        remedial:
          "Metastability is a probability, not a state: the output eventually resolves, but not necessarily to the right value or in time. A synchroniser gives it a full clock to settle.",
      },
      {
        id: "dt5",
        kind: "written",
        prompt:
          "A UART runs at 115200 baud, 8 data bits, no parity, one stop bit. How long does one byte take on the wire, in microseconds?",
        accepted: ["86.8", "86.81", "87"],
        units: ["us", "µs", "μs"],
        tolerance: 0.01,
        hint: "Count start bit, data bits and stop bit.",
        solution: "10 bits per byte at 115200 baud: 10 / 115200 = 86.8 µs.",
        remedial:
          "8N1 is ten bit-times per byte: one start, eight data, one stop. At 115200 that is about 11.5 kB/s — the number that explains why debug prints change timing.",
      },
      {
        id: "dt6",
        kind: "written",
        prompt: "What does a synchroniser prevent? Answer in a sentence.",
        accepted: ["metastability propagating"],
        solution:
          "It gives a potentially metastable input a full clock period to resolve before the value is used, so metastability does not propagate into the rest of the logic.",
        remedial:
          "A synchroniser does not eliminate metastability; it bounds it. Two flip-flops in series make the probability of an unresolved value reaching the logic vanishingly small.",
      },
    ],
  },
];