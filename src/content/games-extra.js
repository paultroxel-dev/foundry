// The second half of the arcade: fault injection, and games that drill the
// foundations the later courses assume (maths, physics, devices, programming).
// Same shape as the original eight — each is a small model you can tune.
export const EXTRA_GAMES = [
  {
    id: "glitch-forge",
    title: "Glitch Forge",
    area: "fault",
    areaLabel: "Fault Injection",
    accent: "ember",
    difficulty: "Advanced",
    minutes: 14,
    blurb: "Land a voltage glitch on one security check without tripping the brownout detector.",
    brief:
      "A boot sequence runs 120 cycles and one security check sits at a known cycle. You control the trigger delay, the pulse width and how far the rail droops. Skip the check and you are in; go too deep and the part resets, too shallow and the check completes, too wide and the core dies.",
    rules: [
      "The pulse must overlap the check window, not merely start near it.",
      "The rail has to fall below 1.2 V to fault, and stay above the brownout threshold.",
      "A pulse longer than the core tolerates resets the whole device.",
      "Every failed attempt costs a life.",
    ],
    objectives: [
      "Reason about a fault as a window in time and voltage",
      "Separate a fault from a brownout reset",
      "Understand why pulse width is as dangerous as depth",
    ],
    debrief:
      "A glitch is not a magic pulse. It is a delay, a width and a depth that all have to line up with one instruction, and everything outside that window is a reset.",
  },
  {
    id: "clock-crawl",
    title: "Clock Crawl",
    area: "fault",
    areaLabel: "Fault Injection",
    accent: "ember",
    difficulty: "Core",
    minutes: 12,
    blurb: "Overclock a target enough to collect samples, without breaking setup time or the power budget.",
    brief:
      "A timing capture needs a number of samples inside a fixed measurement window, which means a minimum clock. The same clock eats your setup margin and your power headroom, and raising the core voltage buys speed at the square of the rail.",
    rules: [
      "Samples = window × clock. The clock has a floor.",
      "Setup requires the period to be at least 1.2× the path delay.",
      "Overvolting shortens the path delay and raises the power index.",
      "Exceed the power index and the part throttles mid-capture.",
    ],
    objectives: [
      "Convert a sample requirement into a clock requirement",
      "See voltage as a speed knob with a quadratic cost",
      "Balance timing margin against measurement count",
    ],
    debrief:
      "Overclocking a target is a trade, not a cheat: the rail that buys you samples also buys heat and narrows the margin that keeps the run repeatable.",
  },
  {
    id: "base-bazaar",
    title: "Base Bazaar",
    area: "math",
    areaLabel: "Foundations · Maths",
    accent: "azure",
    difficulty: "Intro",
    minutes: 8,
    blurb: "Convert register values between hex, decimal, octal and binary without a calculator.",
    brief:
      "A register dump gives you a value in one base and a datasheet asks for another. Five conversions, each in the direction the work actually goes: hex to decimal, binary to hex, octal to decimal, and hex to a 16-bit binary field.",
    rules: [
      "Write the answer in the base the round asks for.",
      "Prefixes are optional — 0x and 0b are stripped if you include them.",
      "Spaces and underscores are ignored, so grouping is free.",
      "A wrong answer costs a life.",
    ],
    objectives: [
      "Convert by nibbles and bit groups instead of long division",
      "Recognise octal and hex as groupings of bits",
      "Read a 16-bit field without counting on your fingers",
    ],
    debrief:
      "Bases are not arithmetic, they are grouping. A register is a pattern of bits; hex and octal are just ways of writing that pattern down.",
  },
  {
    id: "modulo-mine",
    title: "Modulo Mine",
    area: "math",
    areaLabel: "Foundations · Maths",
    accent: "azure",
    difficulty: "Core",
    minutes: 10,
    blurb: "Climb a square-and-multiply ladder by hand and keep every residue small.",
    brief:
      "Modular exponentiation is the whole of public-key arithmetic, and it is only tractable if you reduce after every step. Five rounds: four powers and one modular inverse, all small enough to do on paper if you keep the numbers down.",
    rules: [
      "The answer is the least non-negative residue.",
      "Square, reduce, multiply, reduce — in that order.",
      "The ladder is available from a button, but using it costs nothing and teaches the shape.",
      "A wrong residue costs a life.",
    ],
    objectives: [
      "Apply square-and-multiply to an exponent",
      "Reduce intermediates instead of the final product",
      "Find a modular inverse by search or by the extended relation",
    ],
    debrief:
      "Every public-key operation on the bench is this ladder. Reduce early, keep residues small, and the whole thing fits in a register.",
  },
  {
    id: "decibel-dock",
    title: "Decibel Dock",
    area: "signals",
    areaLabel: "Signals & Sampling",
    accent: "violet",
    difficulty: "Core",
    minutes: 10,
    blurb: "Stack gain stages so a weak signal lands inside the ADC window, and watch noise accumulate.",
    brief:
      "Four gain stages, each switchable in 10 dB steps. The input is weak, the ADC window is narrow, and every active stage adds its own noise. Later rounds cap how much gain a single stage may deliver, so the total has to be spread.",
    rules: [
      "Gains add in dB; the output is the input plus the sum.",
      "The output must land inside the ADC window — under it the noise dominates, over it the input saturates.",
      "Each active stage adds its own noise figure, so SNR is reported alongside the level.",
      "A stage above the round's limit is not allowed.",
    ],
    objectives: [
      "Add decibels instead of multiplying ratios",
      "Spread gain across stages under a per-stage limit",
      "Read a level budget as a chain, not a single number",
    ],
    debrief:
      "A decibel is a ratio in a coat. Once you add gains instead of multiplying them, a receiver chain becomes a budget you can do in your head.",
  },
  {
    id: "quantizer-quandary",
    title: "Quantizer Quandary",
    area: "signals",
    areaLabel: "Signals & Sampling",
    accent: "violet",
    difficulty: "Core",
    minutes: 10,
    blurb: "Reach an SNR target by choosing between resolution and oversampling.",
    brief:
      "Signal-to-noise for an ideal converter is 6.02·N + 1.76 dB, plus 3 dB for every doubling of the oversampling ratio. Bits and rate are different currencies, and each round takes one of them away.",
    rules: [
      "The sample rate must be at least twice the signal bandwidth.",
      "The part has a maximum rate and a maximum resolution.",
      "Oversampling adds 10·log₁₀(OSR) dB to the SNR.",
      "Missing the target, the part limit or Nyquist costs a life.",
    ],
    objectives: [
      "Compute ideal converter SNR from bit depth",
      "Trade resolution against oversampling",
      "Recognise when the part, not the maths, is the limit",
    ],
    debrief:
      "Resolution and speed are two different currencies. Oversampling buys signal-to-noise at 3 dB per doubling, which is often cheaper than another bit.",
  },
  {
    id: "fourier-fray",
    title: "Fourier Fray",
    area: "signals",
    areaLabel: "Signals & Sampling",
    accent: "violet",
    difficulty: "Core",
    minutes: 12,
    blurb: "Place a filter cutoff between the harmonics you need and the ones you don't, then name the waveform.",
    brief:
      "Half the rounds are cutoff choices: a fundamental, harmonics that must survive, and harmonics that must be rejected. The other half show you a measured harmonic series and ask which waveform produced it.",
    rules: [
      "A harmonic passes if its frequency is below the cutoff.",
      "Every harmonic marked as part of the signal must pass; every one from the reject point up must not.",
      "Waveform rounds are decided by which harmonics exist and how fast they fall.",
      "A wrong cutoff or name costs a life.",
    ],
    objectives: [
      "Relate a cutoff frequency to a harmonic number",
      "Read 1/n, 1/n² and odd-only series as waveform identities",
      "See filtering as choosing which part of a shape survives",
    ],
    debrief:
      "A waveform is its harmonic series. Read the series and you know the shape; pick the cutoff and you decide which part of that shape survives.",
  },
  {
    id: "ohms-ordeal",
    title: "Ohm's Ordeal",
    area: "circuits",
    areaLabel: "Analog & Circuits",
    accent: "azure",
    difficulty: "Intro",
    minutes: 8,
    blurb: "Pick a series resistor for an LED: right current, and a resistor that does not cook.",
    brief:
      "The diode fixes the voltage it drops, the resistor drops the rest, and the resistor is the part that gets hot. Choose an E12 value that lands the current within ten percent of target without exceeding the resistor's rating.",
    rules: [
      "I = (Vs − Vf) / R, and the tolerance on the target is ±10%.",
      "Dissipated power is (Vs − Vf)² / R — the resistor's problem, not the diode's.",
      "Values come from the E12 series, so the exact answer often does not exist.",
      "A wrong value costs a life.",
    ],
    objectives: [
      "Apply Ohm's law to a non-linear load",
      "Check power as well as current",
      "Choose the nearest standard value and know the error it introduces",
    ],
    debrief:
      "Ohm's law does not care about the diode's colour. The diode fixes the voltage it drops, the resistor drops the rest, and the resistor pays for it in heat.",
  },
  {
    id: "rc-race",
    title: "RC Race",
    area: "circuits",
    areaLabel: "Analog & Circuits",
    accent: "azure",
    difficulty: "Core",
    minutes: 10,
    blurb: "Size a reset network so the threshold is crossed inside the window the datasheet allows.",
    brief:
      "A power-on reset is an exponential and a threshold: t = −RC·ln(1 − k). The capacitor is fixed by the round, the threshold is fixed by the part, and the only free variable is the resistor.",
    rules: [
      "τ = R·C, and the delay is τ × −ln(1 − k).",
      "The threshold k is a fraction of the supply.",
      "The delay has to sit inside the datasheet window — early resets release before the rail settles, late ones hold the part down.",
      "A wrong value costs a life.",
    ],
    objectives: [
      "Compute an RC delay to a threshold, not just to 1τ",
      "See how capacitance and resistance trade linearly",
      "Read a datasheet window as a constraint on a component value",
    ],
    debrief:
      "A power-on reset is an exponential and a threshold. Change the capacitor and the delay scales linearly — and so does its tolerance.",
  },
  {
    id: "thermal-throttle",
    title: "Thermal Throttle",
    area: "physics",
    areaLabel: "Foundations · Physics",
    accent: "amber",
    difficulty: "Core",
    minutes: 10,
    blurb: "Hit a throughput floor without letting the junction past its limit.",
    brief:
      "Junction temperature is ambient plus dissipated power times thermal resistance. The clock sets the power, the rail sets it again with the square of the voltage, and the heatsink decides how much of that heat you can afford to make.",
    rules: [
      "Tj = Ta + P·Rθ, with P modelled as f·V²/100.",
      "The clock has a floor: below it you miss the throughput requirement.",
      "The junction has a hard ceiling, and crossing it means throttling.",
      "A failed round costs a life.",
    ],
    objectives: [
      "Compute junction temperature from a power budget",
      "Read thermal resistance as the cost of the cooling solution",
      "See why voltage hurts more than frequency",
    ],
    debrief:
      "Thermal design is not about the chip, it is about the path out of it. The same silicon is a different product depending on what it is bolted to.",
  },
  {
    id: "pointer-pursuit",
    title: "Pointer Pursuit",
    area: "programming",
    areaLabel: "Foundations · Programming",
    accent: "violet",
    difficulty: "Core",
    minutes: 10,
    blurb: "Find a field's address by hand: base, index, stride and offset, plus one dump to read.",
    brief:
      "Every out-of-bounds write is a multiplication you did not do. Four rounds of C pointer arithmetic: array indexing with padding, a struct field offset, a little-endian read out of a dump, and a pointer increment on a typed pointer.",
    rules: [
      "Answers are hexadecimal; the 0x prefix is optional.",
      "The struct size is what sizeof() returns, including padding.",
      "Pointer arithmetic counts elements, not bytes.",
      "The arithmetic is available from a button, and a wrong address costs a life.",
    ],
    objectives: [
      "Multiply index by stride without skipping the offset",
      "Account for struct padding",
      "Read a typed pointer increment as a scaled add",
    ],
    debrief:
      "Every out-of-bounds write is a wrong multiplication. The compiler does the same arithmetic with a stride you never looked up.",
  },
  {
    id: "endian-enigma",
    title: "Endian Enigma",
    area: "programming",
    areaLabel: "Foundations · Programming",
    accent: "violet",
    difficulty: "Core",
    minutes: 9,
    blurb: "Read the same four bytes as an integer, a big-endian word, and an IEEE-754 float.",
    brief:
      "A dump is just bytes. The type decides what they mean: two rounds are unsigned integers in each byte order, two are single-precision floats you have to recognise from their exponent and mantissa.",
    rules: [
      "Integer answers are hexadecimal, 0x optional.",
      "Float answers are decimal; 1.0 and 1 are the same answer.",
      "Little-endian puts the least significant byte at the lowest address.",
      "A wrong reading costs a life.",
    ],
    objectives: [
      "Assemble a word from bytes in a given order",
      "Recognise the canonical float bit patterns",
      "Understand that type, not data, defines meaning",
    ],
    debrief:
      "Endianness is a convention, not a property of the bytes. The same dump is a valid integer, a valid float and a valid pointer, and the type decides which.",
  },
  {
    id: "interrupt-island",
    title: "Interrupt Island",
    area: "programming",
    areaLabel: "Foundations · Programming",
    accent: "violet",
    difficulty: "Advanced",
    minutes: 14,
    blurb: "Order three interrupt handlers so every deadline is met — or prove that none can be.",
    brief:
      "Fixed-priority preemptive scheduling, response-time analysis, and three tasks per round. You set the priority order and the bench computes each task's worst-case response time. Some rounds have no working order at all, and saying so is the answer.",
    rules: [
      "R = C + Σ ⌈R/T_h⌉·C_h over higher-priority tasks, iterated to a fixed point.",
      "Every task must respond within its own period.",
      "Declaring a set unschedulable is only correct if no permutation works — the bench checks all of them.",
      "A wrong order or a wrong declaration costs a life.",
    ],
    objectives: [
      "Run response-time analysis on a small task set",
      "See why shortest-period-first is usually, not always, right",
      "Separate utilisation from schedulability",
    ],
    debrief:
      "Priority assignment is a schedule, not a preference. A task set can sit under 100% utilisation and still have no fixed-priority order that meets every deadline.",
  },
  {
    id: "clamp-canyon",
    title: "Clamp Canyon",
    area: "devices",
    areaLabel: "Foundations · Devices",
    accent: "amber",
    difficulty: "Core",
    minutes: 10,
    blurb: "Protect an ADC pin from a 24 V input with a clamp diode and one resistor.",
    brief:
      "An overvoltage clamp only works if it clamps below the pin's absolute maximum, and the series resistor has to limit the current the diode swallows. Choose the diode chemistry first, then size the resistor against the clamp-current window.",
    rules: [
      "The pin sees Vref plus the clamp diode's forward drop.",
      "That must stay within 0.3 V of the rail, which rules out a plain silicon diode.",
      "Clamp current has to be between 1 mA and 20 mA: enough to conduct, not enough to destroy.",
      "A failed design costs a life.",
    ],
    objectives: [
      "Read an absolute-maximum rating as a design constraint",
      "Size a series resistor from a clamp-current window",
      "Choose diode chemistry for the clamp voltage, not the part number",
    ],
    debrief:
      "A clamp does not remove energy, it redirects it. The diode takes the overvoltage, the resistor limits the current, and the pin survives because the clamp sits below its absolute maximum.",
  },
  {
    id: "transistor-toll",
    title: "Transistor Toll",
    area: "devices",
    areaLabel: "Foundations · Devices",
    accent: "amber",
    difficulty: "Advanced",
    minutes: 12,
    blurb: "Pick a MOSFET and a switching frequency that keep conduction and switching loss inside budget.",
    brief:
      "Conduction loss is I²·Rds(on) and falls with a bigger die; switching loss is ½·V·I·t·f and rises with every kilohertz. The regulator needs a minimum frequency for ripple, the driver has a maximum, and the thermal budget decides what is left.",
    rules: [
      "Conduction loss = I²·Rds(on), switching loss = ½·V·I·t·f with t = 50 ns.",
      "The frequency must sit inside the regulator's band.",
      "Total loss must stay under the round's budget.",
      "A failed operating point costs a life.",
    ],
    objectives: [
      "Compute conduction and switching loss separately",
      "See why low-Rds parts are not always the answer",
      "Find the frequency that satisfies two opposing costs",
    ],
    debrief:
      "Every switching converter is this trade: conduction loss falls with Rds(on) and rises with current squared, switching loss rises with frequency. The optimum is a part choice, not a formula.",
  },
  {
    id: "i2c-inferno",
    title: "I2C Inferno",
    area: "hardware",
    areaLabel: "Buses & Protocols",
    accent: "mint",
    difficulty: "Core",
    minutes: 10,
    blurb: "Size an I2C pull-up against bus capacitance, rise time and the driver's sink limit.",
    brief:
      "A pull-up is squeezed from both ends: small enough to meet the rise time for the mode, large enough that the driver can still pull the line to a valid low. One round's capacitance cannot satisfy fast mode at all, and the right answer is to slow the bus down.",
    rules: [
      "Rise time is 0.847·R·C, and the allowance depends on the mode.",
      "The pull-up must stay above (Vdd − 0.4) / 3 mA or VOL is not specified.",
      "Both limits have to hold at once.",
      "A failed bus costs a life.",
    ],
    objectives: [
      "Compute an RC rise time against a mode's allowance",
      "Read a sink-current limit as a minimum resistance",
      "Recognise when the fix is a slower bus, not a different resistor",
    ],
    debrief:
      "A pull-up is sized by two limits at once: small enough to meet the rise time, large enough that the driver can still pull the line low. Everything between those is legal.",
  },
];