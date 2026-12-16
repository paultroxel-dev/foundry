// Two interactive pieces per lesson, keyed by lesson id. Foundations: maths,
// programming and electrical. `model` picks a ModelLab simulation, `ask` a
// quick check, `match` a pairing game, `order` a sequencing game.

export const FOUNDATIONS_A_WIDGETS = {
  // ---------------------------------------------------------------- mathematics
  numbers: {
    model: "bits",
    match: [
      ["Integer", "exact, no fraction, no exponent"],
      ["Float", "sign, exponent and mantissa"],
      ["Fixed point", "a scale factor, no exponent"],
      ["Sign bit", "carries a negative weight in two's complement"],
    ],
  },

  "bases-and-twos-complement": {
    model: "bits",
    ask: {
      q: "0x9C read as a signed 8-bit integer is:",
      a: -100,
      e: "The top bit is set, so the value is 156 − 256 = −100. The same byte is 156 unsigned.",
      hint: "If the top bit is set, subtract 256 from the unsigned value.",
    },
  },

  "algebra-logarithms": {
    model: "log",
    ask: {
      q: "An amplitude ratio of 0.05 is how many decibels?",
      a: -26,
      unit: "dB",
      e: "20·log10(0.05) = 20 × (−1.301) = −26.0 dB. A factor of 20 is 26 dB, not 20.",
      hint: "0.05 = 5 × 10⁻². Take the two logs separately.",
    },
  },

  "boolean-sets-logic": {
    model: "bits",
    match: [
      ["AND", "1 only when both inputs are 1"],
      ["OR", "1 when either input is 1"],
      ["XOR", "1 when exactly one input is 1"],
      ["NAND", "the inverse of AND"],
    ],
  },

  "trig-complex": {
    model: "sine",
    ask: {
      q: "What is |3 + 4j|?",
      a: 5,
      e: "√(3² + 4²) = √25 = 5. The phase is arctan(4/3) = 53.1°.",
      hint: "Magnitude is the hypotenuse of the real and imaginary parts.",
    },
  },

  "calculus-differential": {
    model: "quad",
    ask: {
      q: "What is the derivative of x³ at x = 2?",
      a: 12,
      e: "d/dx x³ = 3x², and 3 × 4 = 12. That is the slope of the curve at that point.",
      hint: "Bring the exponent down and reduce it by one.",
    },
  },

  "calculus-integral": {
    model: "exp",
    ask: {
      q: "What is ∫₀¹ 2x dx?",
      a: 1,
      e: "The antiderivative is x², evaluated 1 − 0 = 1. Geometrically, the area under the line y = 2x from 0 to 1.",
      hint: "Antiderivative of 2x is x².",
    },
  },

  "linear-algebra": {
    model: "quad",
    match: [
      ["Eigenvector", "a direction the matrix only scales"],
      ["Determinant", "the area scale factor"],
      ["Trace", "the sum of the eigenvalues"],
      ["Inverse", "exists only when the determinant is not zero"],
    ],
  },

  probability: {
    model: "bayes",
    ask: {
      q: "A fair die shows an even number. What is the probability it is greater than 2? Give a decimal.",
      a: 0.667,
      e: "Even outcomes are 2, 4, 6; greater than 2 leaves 4 and 6. So 2/3 = 0.667.",
      hint: "Condition on the reduced sample space first.",
    },
  },

  "statistics-inference": {
    model: "avg",
    ask: {
      q: "σ = 10 and n = 100. The standard error of the mean is:",
      a: 1,
      e: "σ/√n = 10/10 = 1. Averaging a hundred readings buys a factor of ten, not a hundred.",
      hint: "Standard error is the standard deviation divided by √n.",
    },
  },

  "modular-arithmetic": {
    model: "exp",
    ask: {
      q: "What is 7¹²⁸ mod 13?",
      a: 3,
      e: "Fermat gives 7¹² ≡ 1, so reduce the exponent: 128 mod 12 = 8. Then 7⁸ ≡ 3 mod 13.",
      hint: "Reduce the exponent modulo 12 before squaring anything.",
    },
  },

  "information-entropy": {
    model: "entropy",
    ask: {
      q: "What is the Shannon entropy of a fair coin, in bits?",
      a: 1,
      e: "−0.5·log₂0.5 − 0.5·log₂0.5 = 1 bit. A biased coin is worth less, and its min-entropy is worth less still.",
      hint: "One fair yes/no answer is exactly one bit.",
    },
  },

  // ---------------------------------------------------------------- programming
  "source-to-binary": {
    model: "bits",
    order: [
      "Preprocess: expand includes and macros",
      "Compile to assembly",
      "Assemble to an object file",
      "Link against libraries into an image",
      "Load the image and jump to the entry point",
    ],
    prompt: "Put the toolchain back in order",
  },

  "types-and-overflow": {
    model: "bits",
    ask: {
      q: "int8_t x = 127; x++; What is x?",
      a: -128,
      e: "127 is the largest 8-bit signed value, so incrementing wraps to −128. In C that overflow is undefined behaviour; in practice it wraps.",
      hint: "The next value after the largest positive is the most negative.",
    },
  },

  "pointers-and-arrays": {
    match: [
      ["p + 1", "advances by sizeof(*p)"],
      ["(char *)p + 1", "advances exactly one byte"],
      ["&a[0]", "the same address as a"],
      ["sizeof(array) in a parameter", "the pointer size, not the array"],
    ],
    ask: {
      q: "uint32_t *p — how many bytes does p + 1 advance?",
      a: 4,
      e: "Pointer arithmetic is scaled by the size of the pointee, so p + 1 moves 4 bytes. A cast to uint8_t * moves 1.",
    },
  },

  "memory-layout": {
    match: [
      ["Stack", "locals, saved registers and return addresses"],
      ["Heap", "allocated upward from the data segment"],
      [".bss", "zeroed at startup, costs no flash"],
      [".rodata", "constants, read-only"],
    ],
    ask: {
      q: "On most targets, which grows toward higher addresses: the stack or the heap?",
      choices: ["the stack", "the heap"],
      a: "the heap",
      e: "The heap grows up and the stack grows down, which is why a deep recursion and a large allocation meet in the middle — the classic stack/heap collision.",
    },
  },

  "structs-endianness": {
    model: "bits",
    ask: {
      q: "sizeof(struct { uint8_t a; uint32_t b; uint16_t c; }) on a 4-byte-aligned target?",
      a: 12,
      e: "a at 0, three bytes of padding, b at 4, c at 8, then two bytes of tail padding to keep the struct's alignment. 12 bytes, not 7.",
      hint: "Each member starts at a multiple of its own alignment.",
    },
  },

  "bit-manipulation": {
    model: "bits",
    ask: {
      q: "How many bits are set in 0xB6?",
      a: 5,
      e: "0xB6 = 1011 0110, which has five ones. This is the Hamming weight — the number a power trace correlates against.",
      hint: "Write the byte out in binary first.",
    },
  },

  "embedded-c": {
    model: "power",
    ask: {
      q: "Why must a flag shared with an ISR be declared volatile?",
      choices: [
        "It makes writes atomic",
        "It forces the compiler to reload it every time",
        "It places it in flash",
        "It disables interrupts",
      ],
      a: "It forces the compiler to reload it every time",
      e: "Without volatile the compiler may cache the flag in a register, and the loop never sees the ISR's write. Volatile fixes visibility, not atomicity.",
    },
  },

  "reading-assembly": {
    match: [
      ["mov", "copy a value between registers or memory"],
      ["cmp", "subtract and set the flags, keeping the operands"],
      ["bne", "branch if the last result was not zero"],
      ["ldr", "load a word from memory"],
    ],
    ask: {
      q: "A loop adds 10 + 9 + … + 1. What is the final sum?",
      a: 55,
      e: "n(n+1)/2 = 55. The loop is a countdown, and the closed form is three instructions instead of thirty.",
    },
  },

  debuggers: {
    order: [
      "Set a breakpoint on the check you do not trust",
      "Read the registers and the arguments at the breakpoint",
      "Step over the call and watch the return value",
      "Inspect the memory around the pointer",
      "Fix it and re-run the same path",
    ],
    prompt: "How a debugger session actually goes",
    ask: {
      q: "A hardware breakpoint compares what?",
      choices: ["an address", "a data value", "a register", "a clock edge"],
      a: "an address",
      e: "Instruction breakpoints compare the fetch address. A watchpoint compares a data address, and those comparators are scarcer.",
    },
  },

  "python-analysis": {
    model: "avg",
    ask: {
      q: "In Python, what does b'\\x00\\xff' create?",
      choices: ["a str", "a bytes object", "an int", "a list"],
      a: "a bytes object",
      e: "Bytes literals give you a bytes object — immutable, indexable to ints, and the right type for firmware. A str would be text.",
    },
  },

  "shell-toolchain": {
    match: [
      ["objdump -d", "disassemble the code section"],
      ["readelf -S", "list the sections and their addresses"],
      ["strings", "print printable runs from a binary"],
      ["dd", "copy a byte range out of an image"],
    ],
    ask: {
      q: "Which tool prints the printable runs inside a firmware blob?",
      choices: ["nm", "strings", "ldd", "make"],
      a: "strings",
      e: "strings finds the human-readable residue: paths, format strings, version banners. It is usually the first thing to run on an unknown image.",
    },
  },

  // ---------------------------------------------------------------- electrical
  "charge-voltage-current": {
    model: "rc",
    ask: {
      q: "A 100 µF capacitor charged to 10 V holds how many millicoulombs?",
      a: 1,
      unit: "mC",
      e: "Q = CV = 100 µF × 10 V = 1000 µC = 1 mC. One milliamp for one second moves exactly that much charge.",
      hint: "Q = C × V, then convert µC to mC.",
    },
  },

  "resistance-power": {
    model: "thermal",
    ask: {
      q: "A 100 Ω resistor carries 50 mA. How much power does it dissipate, in mW?",
      a: 250,
      unit: "mW",
      e: "P = I²R = (0.05)² × 100 = 0.25 W = 250 mW. A 250 mW part is a 1/4 W resistor running at its limit.",
      hint: "Use I²R, not V²/R — you do not know the voltage yet.",
    },
  },

  "networks-kirchhoff": {
    model: "divider",
    ask: {
      q: "12 V across 10 kΩ in series with 10 kΩ. What is the voltage across the lower resistor?",
      a: 6,
      unit: "V",
      e: "The divider is even, so the voltage splits evenly: 6 V each. Kirchhoff's voltage law says the two drops must add to 12 V.",
    },
  },

  "thevenin-loading": {
    model: "divider",
    ask: {
      q: "A 3.3 V rail divided by 10 kΩ over 20 kΩ: what is the open-circuit output, in volts?",
      a: 2.2,
      unit: "V",
      e: "3.3 × 20/(10 + 20) = 2.2 V, and the source impedance is 10k || 20k = 6.67 kΩ, which is what limits the current you can draw.",
    },
  },

  capacitance: {
    model: "rc",
    ask: {
      q: "R = 10 kΩ and C = 100 nF. What is τ, in milliseconds?",
      a: 1,
      unit: "ms",
      e: "τ = RC = 10⁴ × 10⁻⁷ = 10⁻³ s = 1 ms. The capacitor reaches 63% in one τ and 95% in three.",
      hint: "Multiply the two values in base units.",
    },
  },

  inductance: {
    model: "resonance",
    ask: {
      q: "A 50 mH coil carrying 100 mA is switched off in 1 µs. What peak voltage appears, in volts?",
      a: 5000,
      unit: "V",
      e: "V = L·di/dt = 0.05 × 0.1 / 1e-6 = 5000 V. That is why every coil needs a freewheel diode.",
      hint: "di/dt is the current divided by the time it takes to stop.",
    },
  },

  "ac-impedance": {
    model: "resonance",
    ask: {
      q: "A 1 µF capacitor at 1 kHz has an impedance of about how many ohms?",
      a: 159,
      unit: "Ω",
      e: "|Xc| = 1/(2πfC) = 1/(2π × 1000 × 1e-6) = 159 Ω. At ten times the frequency it is a tenth of that.",
      hint: "1/(2πfC).",
    },
  },

  "diodes-esd": {
    model: "diode",
    ask: {
      q: "Roughly how much does a silicon diode's forward drop rise for each decade of current, in volts?",
      a: 0.06,
      unit: "V",
      e: "About 60 mV per decade at room temperature — the same slope that makes a diode a logarithmic detector.",
    },
  },

  transistors: {
    model: "thermal",
    ask: {
      q: "A MOSFET with 50 mΩ on-resistance carries 2 A. What is its conduction loss, in mW?",
      a: 200,
      unit: "mW",
      e: "I²R = 4 × 0.05 = 0.2 W = 200 mW. At 100 °C that resistance is typically 50% higher, so the real loss is closer to 300 mW.",
      hint: "Conduction loss is I²Rds(on).",
    },
  },

  opamps: {
    model: "filter",
    ask: {
      q: "A non-inverting amplifier has Rf = 100 kΩ and Rg = 10 kΩ. What is its gain?",
      a: 11,
      e: "1 + Rf/Rg = 11. With a 1 MHz gain-bandwidth part the closed-loop bandwidth is only 90 kHz.",
      hint: "Non-inverting gain is 1 + Rf/Rg.",
    },
  },

  "measurement-probing": {
    model: "divider",
    ask: {
      q: "A 10 MΩ probe touches a 1 MΩ node. What fraction of the true voltage does it read? Give a decimal.",
      a: 0.909,
      e: "1 MΩ || 10 MΩ = 0.909 MΩ, so you read 91% of the node — a 9% error from the act of measuring. The capacitance makes it worse at frequency.",
    },
  },

  "pcb-emc": {
    model: "resonance",
    ask: {
      q: "A 10 cm ground lead is about 100 nH. With 15 pF of tip capacitance it resonates near what frequency, in MHz?",
      a: 4.1,
      unit: "MHz",
      e: "f = 1/(2π√(LC)) = 1/(2π × 38.7 ns) ≈ 4.1 MHz. The ringing you see on a fast edge is often the probe, not the board.",
      hint: "f = 1/(2π√(LC)), with L in henries and C in farads.",
    },
  },
};