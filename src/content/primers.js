// Optional beginner ramps. Each primer is a two-minute, plain-language entry
// point to an idea the surrounding page assumes. A page asks for primers by
// passing its own text; anything already familiar is skipped with one click.

export const PRIMERS = [
  {
    id: "algebra",
    label: "Rearranging equations",
    minutes: 2,
    skipIf: "you can rearrange V = IR for any of the three letters",
    match: [/rearrange/i, /logarithm/i, /decibel|\bdB\b/i, /solve for/i, /exponent/i],
    minHits: 2,
    body: `**What it is.** An equation is a balance. Do the same thing to both sides and the equality survives. The goal is to leave the thing you want alone on one side.

**Example.** \`V = I × R\` asks for voltage. Want current instead? Divide both sides by R and you get \`I = V / R\`. That is the whole method, used a hundred times in this course.

**Logs and decibels.** A log answers "what power of ten is this". 10³ = 1000, so log₁₀(1000) = 3. Decibels are logs with a factor of ten in front: −3 dB means roughly 70% of the original amplitude.`,
  },
  {
    id: "calculus",
    label: "Slopes and areas",
    minutes: 2,
    skipIf: "d/dt and 'area under the curve' already read as plain English to you",
    match: [/derivative/i, /integral/i, /d[A-Za-z]\/dt/i, /area under/i, /slope/i],
    minHits: 2,
    body: `**What it is.** Two ideas that are opposites. A derivative is how fast something changes right now. An integral adds up small pieces to get a total. Neither needs formal limits to be useful.

**How it shows up here.** The current into a capacitor is \`I = C · dV/dt\` — the derivative of the voltage. The charge stored is the area under the current curve. Wherever a lesson writes d/dt, read "the slope of".

**Reading it off a sketch.** Slope is rise over run. Area is counting the squares under the line. If you can do those two things on a drawn curve, you can follow every derivation in the labs.`,
  },
  {
    id: "complex",
    label: "Complex numbers and impedance",
    minutes: 2,
    skipIf: "you have multiplied two complex numbers and know what jωC means",
    match: [/impedance/i, /phasor/i, /jω|j\\*ω/i, /reactance/i, /complex number/i],
    minHits: 1,
    body: `**What it is.** A number with a real part and an imaginary part, where j = √−1. It is not spooky: it is a compact way to carry an amplitude and a phase at the same time.

**Why it appears.** Capacitors and inductors answer a sine wave with a delay, and a delay is easiest to carry as an angle. So resistance becomes impedance: R stays real, a capacitor is \`1/(jωC)\`, an inductor is \`jωL\`.

**The one habit.** Treat j as a variable that turns into −1 when squared. Multiply through, keep real and imaginary parts separate, and the magnitude |Z| is the square root of the sum of the squares.`,
  },
  {
    id: "binary",
    label: "Binary, hex and negatives",
    minutes: 2,
    skipIf: "you convert hex to decimal in your head",
    match: [/0x[0-9a-f]/i, /hexadecimal|\bhex\b/i, /two's complement/i, /binary/i, /nibble/i],
    minHits: 2,
    body: `**What it is.** A byte is eight switches. Binary writes them as 1s and 0s; hex groups them four at a time, so one byte is always two characters: \`0b1111_1010\` is \`0xFA\`.

**Negatives.** Two's complement stores a negative as "flip the bits and add one", which is why \`0xFF\` is −1 in a signed byte. Read a signed byte like this: if the top bit is set, subtract 256.

**Try it once.** \`0xA3\` is 10×16 + 3 = 163 unsigned, and 163 − 256 = −93 signed. If that sentence makes sense, you are past the barrier this material assumes.`,
  },
  {
    id: "memory",
    label: "Pointers, stack and heap",
    minutes: 2,
    skipIf: "you can explain what &x and *p do",
    match: [/pointer/i, /\bheap\b/i, /\bstack\b/i, /\bbuffer\b/i, /malloc/i, /out-of-bounds/i],
    minHits: 2,
    body: `**What it is.** A pointer is a number that means "at this address". The variable holds where the data lives, not the data itself.

**Two places memory comes from.** The stack is the scratch area a function gets, cleaned up when it returns. The heap is memory you ask for and must give back. A buffer is a fixed-size slice of either.

**Why it matters.** Almost every memory lab reduces to one sentence: write past the end of a buffer and you overwrite whatever sits next to it. Drawing the stack as a column of labelled boxes, in order, answers half the questions.`,
  },
  {
    id: "code",
    label: "Reading a program",
    minutes: 2,
    skipIf: "you have read a short C or Python file and followed the flow",
    match: [/\bfor loop\b/i, /pseudo-?code/i, /\bcompiler?\b/i, /function call/i, /\barray\b/i],
    minHits: 2,
    body: `**What it is.** Code is a list of instructions run in order, built from three shapes: a variable (a named box), a loop (the same lines repeated) and a function (a named group you can call).

**How to read an unfamiliar one.** Start at the entry point, find where input arrives, and trace one value through. Ignore everything that does not touch that value on the first pass.

**Pseudo-code is enough.** \`for each byte: out[i] = in[i] ^ key\` reads as: take each byte in turn, XOR it with the key, store the result. You never need the language to follow the idea.`,
  },
  {
    id: "circuits",
    label: "Voltage, current, resistance",
    minutes: 2,
    skipIf: "you can do a voltage divider without looking it up",
    match: [/ohm/i, /voltage/i, /current/i, /resistor/i, /capacitor/i, /voltage divider/i],
    minHits: 3,
    body: `**What it is.** Voltage is pressure, current is flow, resistance is the restriction. \`V = I × R\` ties the three together.

**Series and parallel.** In series, resistances add. In parallel, conductances add: \`1/R = 1/R₁ + 1/R₂\`. Two equal resistors in parallel give half.

**Power.** \`P = V × I\`, so a 3.3 V rail delivering 100 mA is dissipating 0.33 W somewhere. That somewhere is usually a regulator that gets warm.

**The divider.** \`Vout = Vin × R₂/(R₁+R₂)\`. It is the most common circuit in this course, and the most common place to be surprised by something drawing current.`,
  },
  {
    id: "signals",
    label: "Sampling and frequency",
    minutes: 2,
    skipIf: "you know why 1 MS/s cannot show a 2 MHz signal",
    match: [/sampling|sample rate/i, /nyquist/i, /\bFFT\b/i, /aliasing/i, /bandwidth/i],
    minHits: 2,
    body: `**What it is.** A digital scope does not record a curve, it takes snapshots. How often it snapshots is the sample rate, and it decides what you are able to see.

**Nyquist.** To see a frequency you must sample more than twice per cycle. Sample slower and a fast signal appears as a slow one: aliasing, which looks exactly like a real measurement.

**The frequency view.** An FFT redraws the same data as "how much of each frequency". A clean square wave becomes a spike plus odd harmonics. Both views describe one signal.`,
  },
  {
    id: "stats",
    label: "Probability and correlation",
    minutes: 2,
    skipIf: "correlation coefficients and entropy are already familiar tools",
    match: [/correlation/i, /\bentropy\b/i, /probability/i, /distribution/i, /\bvariance\b/i, /guessing right/i],
    minHits: 2,
    body: `**What it is.** Probability is a number between 0 and 1 for how often something happens. Entropy counts how many possibilities there are: a fair coin is 1 bit, a random byte is 8.

**Correlation** asks whether two lists of numbers move together. Near +1 they rise together, near 0 there is no relationship, near −1 they move opposite. Side-channel attacks are correlation, run on purpose.

**Accidents.** With enough wrong guesses, one will look good. That is why the labs ask you to confirm a recovered key against a second trace.`,
  },
  {
    id: "gates",
    label: "Logic gates and truth tables",
    minutes: 2,
    skipIf: "you can write the truth table for a NAND gate from memory",
    match: [/truth table/i, /\bNAND\b|\bXOR\b|\bNOR\b/i, /flip-?flop/i, /state machine/i, /logic gate/i],
    minHits: 2,
    body: `**What it is.** A gate is a rule that turns input bits into an output bit. A truth table lists every input combination and its answer, which is all a gate really is.

**The two you need.** AND outputs 1 only when both inputs are 1. XOR outputs 1 when the inputs differ. NOT inverts. Everything else is built from those.

**Memory vs no memory.** Gates with no memory give a fixed answer, like a decoder. Add a clock and feedback and you get state: a flip-flop, a counter, a state machine. Timing diagrams read left to right as time.`,
  },
  {
    id: "crypto",
    label: "XOR, keys and nonces",
    minutes: 2,
    skipIf: "you know why reusing a nonce breaks a stream cipher",
    match: [/\bXOR\b/i, /\bnonce\b/i, /\bcipher/i, /\bAES\b/i, /\bHMAC\b/i, /\bkey byte\b/i],
    minHits: 2,
    body: `**What it is.** XOR is a bit operation: 1 when the bits differ, 0 when they match. Its useful property is that it undoes itself: \`(a ⊕ k) ⊕ k = a\`. That is why it is everywhere in firmware.

**Keys and nonces.** A key is the secret that decides the output. A nonce is a number used once, so the same key gives a different result every time. Reuse a nonce and two ciphertexts leak the relationship between their plaintexts.

**Do not invent one.** Real ciphers are libraries you call, not designs you write. The labs attack implementations, never the maths.`,
  },
  {
    id: "bytes",
    label: "Byte order and bit fields",
    minutes: 2,
    skipIf: "you can extract a bit field with a shift and a mask",
    match: [/endian/i, /byte order/i, /bit ?field/i, /\bmask\b/i, /byte order/i],
    minHits: 2,
    body: `**What it is.** A 32-bit value is four bytes, and there are two orders for storing them. Little-endian puts the least significant byte first, big-endian the most significant. Neither is wrong; a mismatch between two of them is.

**Bit fields.** Datasheets describe registers as fields: "bits 20–27 hold MODE". Extract with a shift and a mask: \`(value >> 20) & 0xFF\`. Set with: \`value = (value & ~mask) | (new << 20)\`.

**The habit.** Write the value in binary, in groups of four, before you touch a mask. Almost every field bug is a counting error.`,
  },
  {
    id: "assembly",
    label: "Registers and instructions",
    minutes: 2,
    skipIf: "you have read a disassembly listing and recognised a loop",
    match: [/disassembl/i, /\bopcode/i, /\bassembly\b/i, /\bregisters?\b/i, /\bmnemonic\b/i],
    minHits: 2,
    body: `**What it is.** Assembly is the machine's own language, one line per instruction. Registers are the handful of named slots the CPU works in; memory is everything else.

**Reading a line.** \`mov r0, #4\` puts 4 into r0. \`ldr r1, [r0]\` reads the memory at the address in r0. \`add\`, \`sub\`, \`cmp\` and \`b\` (branch) do what they say.

**Why the labs use it.** Firmware reversing is mostly finding the comparison that checks a password and reading backwards from it. You never need to write assembly to follow that.`,
  },
  {
    id: "physics",
    label: "Power, energy and heat",
    minutes: 2,
    skipIf: "P = VI and thermal resistance are things you already use",
    match: [/watt|\bW\b/i, /joule/i, /thermal resistance/i, /dissipat/i, /°C\/W/i],
    minHits: 2,
    body: `**What it is.** Power is energy per second (watts). Energy is power over time (joules). A 1 W load for 3 seconds uses 3 J.

**Where it goes.** Almost all of it becomes heat. A part with a thermal resistance of 50 °C/W dissipating 1 W sits 50 °C above its surroundings, which is how a "3.3 V at 200 mA" mistake cooks a small package.

**Why it matters here.** Side-channel work watches power deliberately. Fault work tries not to exceed it. Both start from \`P = V × I\`.`,
  },
];

export function getPrimer(id) {
  return PRIMERS.find((p) => p.id === id);
}

/**
 * The primers worth offering for a block of text, strongest first.
 * Pages pass their own copy so a ramp only appears where a real idea is used.
 */
export function primersFor(text, { limit = 2 } = {}) {
  if (!text) return [];
  const scored = PRIMERS.map((p) => ({
    primer: p,
    hits: p.match.filter((re) => re.test(text)).length,
  })).sort((a, b) => b.hits - a.hits);

  const confident = scored.filter((r) => r.hits >= (r.primer.minHits ?? 2));
  // Nothing clears its own bar: offer the closest one rather than nothing at all.
  const chosen = confident.length ? confident : scored.filter((r) => r.hits > 0);

  return chosen.slice(0, limit).map((r) => r.primer);
}

export function primersForIds(ids) {
  return (ids || []).map(getPrimer).filter(Boolean);
}

// Every course, subject, bench category and challenge type names the
// fundamentals a first-timer needs, so a ramp appears even when the wording of
// the page never happens to name an idea.
export const COURSE_PRIMERS = {
  signals: ["calculus", "signals"],
  circuits: ["circuits", "complex"],
  cfw: ["memory", "code"],
  logic: ["gates", "binary"],
  surface: ["bytes", "circuits"],
  fwre: ["assembly", "memory"],
  sidechannel: ["stats", "signals"],
  faults: ["physics", "signals"],
  ctfcraft: ["code", "bytes"],
  buses: ["bytes", "signals"],
  debug: ["assembly", "memory"],
  ai: ["code", "stats"],
  crypto: ["crypto", "bytes"],
  software: ["code", "bytes"],
};

export const SUBJECT_PRIMERS = {
  math: ["algebra", "calculus"],
  programming: ["code", "memory"],
  electrical: ["circuits", "complex"],
  signals: ["signals", "calculus"],
  devices: ["gates", "physics"],
  timing: ["signals", "physics"],
  physics: ["physics", "calculus"],
};

export const LAB_PRIMERS = {
  foundations: ["binary", "circuits"],
  logic: ["gates", "binary"],
  circuits: ["circuits", "signals"],
  firmware: ["memory", "code"],
  hardware: ["bytes", "signals"],
  sidechannel: ["stats", "physics"],
  ai: ["code", "stats"],
  crypto: ["crypto", "bytes"],
};

export const CTF_PRIMERS = {
  crypto: ["crypto", "bytes"],
  hardware: ["bytes", "circuits"],
  memory: ["memory", "code"],
  firmware: ["assembly", "memory"],
  fault: ["physics", "signals"],
  ai: ["code", "stats"],
};

export const SOP_PRIMERS = {
  probe: ["signals", "bytes"],
  debug: ["assembly", "bytes"],
  memory: ["memory", "bytes"],
  fault: ["physics", "signals"],
  bench: ["circuits"],
  ai: ["code", "stats"],
};

export const ENCYCLOPEDIA_PRIMERS = {
  Firmware: ["memory", "assembly"],
  Silicon: ["physics", "gates"],
  Buses: ["bytes", "signals"],
  Bench: ["circuits", "physics"],
  Attack: ["memory", "crypto"],
  Defence: ["crypto", "memory"],
  Foundations: ["binary", "algebra"],
  AI: ["code", "stats"],
};

export const DRILL_PRIMERS = {
  binary: ["binary"],
  sliders: ["bytes"],
  grid: ["gates"],
  circuit: ["circuits"],
  layers: ["bytes"],
  signal: ["signals"],
  wave: ["signals"],
  waves: ["signals"],
  gauge: ["algebra"],
  terminal: ["code"],
  workflow: ["code"],
  flame: ["physics"],
  clock: ["signals"],
  dice: ["stats"],
  cpu: ["code"],
};

export const KIT_PRIMERS = {
  capture: ["signals", "bytes"],
  targets: ["gates", "physics"],
  protocol: ["bytes", "signals"],
  faults: ["physics", "signals"],
  power: ["circuits", "physics"],
  bench: ["circuits"],
  parts: ["circuits", "gates"],
};