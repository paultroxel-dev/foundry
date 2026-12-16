// Prelab theory and measurement tables for the first half of the Foundations
// bench. Same shape as the hardware labs, minus the hardware.
export const LAB_EXTRAS_FOUNDATIONS = {
  "number-systems": {
    diagram: "cpu",
    prelab: `### Positional notation, once and properly

A base is a count of how many digits you have before you carry. Base 10 has ten digits and each place is worth ten times the one to its right. Base 2 has two digits, base 16 has sixteen, and nothing else changes. The value of a bit pattern is the sum of each digit times its place value.

Hex exists because sixteen is a power of two. One hex digit is exactly four bits, so a byte is always two characters and a 32-bit word is always eight. That correspondence is why every register dump, memory map and protocol capture in this field is in hex: the digits line up with the hardware, and decimal does not.

### Width is the whole type

An eight-bit register holds 256 distinct values, 0 to 255. That is not a limitation of the arithmetic, it is the arithmetic: everything happens modulo 256, so 200 + 100 = 44 and the ninth bit goes into the carry flag. When you see a value wrap in a live system, nothing failed. A width was reached.

### A worked example

Take 0x2A. The high digit is 2, worth 2 × 16 = 32. The low digit is A, worth 10. The value is 42. In binary that is 0010 1010: two nibbles, the left one 2, the right one 10. Convert in nibbles rather than bit by bit and you will never make an arithmetic error on a conversion again.

### Before you start

Write the hex for 0, 15, 16, 255 and 256 from memory. Four of those are one byte or less and one needs a second byte, which is the boundary this lab is about.`,
    measurements: [
      { label: "Decimal value of 0x2A", unit: "dec" },
      { label: "Hex value of 200", unit: "hex" },
      { label: "Largest value in an eight-bit register", unit: "dec" },
      { label: "Result of 0x80 shifted left in a byte", unit: "hex" },
      { label: "Bits in one hex digit", unit: "bits" },
      { label: "Result of 200 + 100 in a byte", unit: "dec" },
    ],
  },

  "twos-complement": {
    diagram: "cpu",
    prelab: `### One relabelling, no special cases

Two's complement is arithmetic modulo 2^n with the top half of the range read as negative. In eight bits the values 0 to 127 mean themselves and 128 to 255 mean -128 to -1. Nothing in the adder changes; only the interpretation does.

That single sentence explains every surprise. Negating -128 returns -128 because +128 does not exist in the range. Comparing 0xFF as signed gives -1 and as unsigned gives 255, from identical bits. And subtraction is addition of a negation, which is why a processor needs only one adder.

### Carry and overflow are different questions

Carry asks whether the addition pushed a bit out of the top of the register. Overflow asks whether the signed result contradicts the signs of the operands: positive plus positive giving negative, or negative plus negative giving positive. A byte addition can set both, either or neither. Confusing them is the classic fixed-point bug.

### A worked example

Add 0x7F and 0x01. The bits give 0x80. As unsigned that is 128, no carry out of the byte. As signed, 127 + 1 should be 128, which does not fit, so the result reads -128 and the overflow flag is set. The same operation is correct unsigned and wrong signed.

### Before you start

Write -1, -2 and -128 in eight bits. Then write the range of a signed 16-bit integer without looking it up.`,
    measurements: [
      { label: "-1 in eight bits", unit: "hex" },
      { label: "Most negative signed byte", unit: "dec" },
      { label: "Overflow flag after 127 + 1", unit: "0/1" },
      { label: "Carry flag after 127 + 1", unit: "0/1" },
      { label: "0xFF as unsigned", unit: "dec" },
      { label: "0xFF as signed", unit: "dec" },
    ],
  },

  "boolean-algebra": {
    diagram: "gates",
    prelab: `### A rewriting system with four moves

Boolean algebra is not a different kind of maths, it is ordinary algebra with the values restricted to 0 and 1 and the addition written as OR. The moves that matter are identity (A + 0 = A, A · 1 = A), absorption (A + AB = A), distribution, and De Morgan, which pushes a negation through a product or a sum and swaps the operator as it goes.

De Morgan is the one people get wrong. NOT(A AND B) is (NOT A) OR (NOT B), not (NOT A) AND (NOT B). Test it at A=1, B=0: the left side is 1, and only the OR form gives 1 on the right.

### Why minimise at all

Every literal in an expression is an input to a gate, and every gate costs area, power and delay. A term you fail to remove is silicon. That is why a K-map is worth drawing and why an engineer who can reduce by inspection is faster than one who cannot.

### A worked example

Reduce A'B + AB' + AB. Group the last two: AB' + AB = A(B' + B) = A. Group A'B + AB: B(A' + A) = B. The expression is A + B, two literals instead of six. Verify on the row A=1, B=1: the original is 0 + 0 + 1 = 1 and the reduced form is 1.

### Before you start

Prove to yourself that NAND is universal: NOT from one NAND, AND from two, OR from three. Three sentences on paper.`,
    measurements: [
      { label: "A AND (NOT B) at A=1, B=0", unit: "0/1" },
      { label: "NOT(A AND B) at A=1, B=0", unit: "0/1" },
      { label: "Literals in A'B + AB' + AB", unit: "count" },
      { label: "Literals after reduction", unit: "count" },
      { label: "Gates needed for NOT using NAND", unit: "count" },
      { label: "Universal gate sets tested", unit: "count" },
    ],
  },

  "ohms-law": {
    diagram: "shunt",
    prelab: `### Three equations and their rewrites

V = IR is the definition of resistance. P = VI is the definition of electrical power. Substitute one into the other and you get P = I²R and P = V²/R, which are the forms you actually use, because a resistor is rated in watts and you usually know two of the other three quantities.

The trap is that all four quantities are linked. Change the supply and the current, the power and the heat all move. A circuit that is electrically correct can still be thermally impossible, and that failure shows up as drift, discolouration, or a part that works on the bench and fails in a box.

### Series and parallel, in one line each

In series the current is shared and the voltage divides in proportion to resistance. In parallel the voltage is shared and the current divides in inverse proportion. Everything else in passive networks follows from those two sentences.

### A worked example

A 10 kΩ and a 4.7 kΩ in series on 3.3 V. The total is 14.7 kΩ, so the current is 3.3 / 14 700 = 224 µA. The drop across the 10 kΩ is 224 µA × 10 kΩ = 2.24 V, and across the 4.7 kΩ it is 1.06 V. The two add to 3.3 V, which is your check.

### Before you start

Compute the power in a 1 kΩ resistor on 5 V. Then compute the voltage that would put the same resistor at a quarter watt.`,
    measurements: [
      { label: "Current with 3.3 V across 1 kΩ", unit: "mA" },
      { label: "Voltage for 0.25 W in 100 Ω", unit: "V" },
      { label: "Drop across 10 kΩ in a 10k/4k7 string on 3.3 V", unit: "V" },
      { label: "Current at the quarter-watt rating of 100 Ω", unit: "mA" },
      { label: "Power in 1 kΩ on 5 V", unit: "mW" },
      { label: "Current in a 10k/4k7 string on 3.3 V", unit: "µA" },
    ],
  },

  "divider-loading": {
    diagram: "wiring",
    prelab: `### The formula and its hidden assumption

Vout = Vin × R2 / (R1 + R2) assumes no current leaves the junction. That assumption is true for a meter with 10 MΩ of input impedance and false for almost everything else. An ADC input, a comparator, a transistor base or a probe all draw current, and the moment they do, the bottom resistor is in parallel with the load.

The useful mental model is Thevenin. Any divider is a source of Vout in series with a resistance equal to R1 in parallel with R2. Load it with anything comparable to that resistance and the output sags by half. That single number tells you whether the divider is a voltage reference or a suggestion.

### Designing from the budget

Real designs start from the current the divider may waste. Pick the total resistance from that budget, then split it by the ratio. A 3.3 V to 1.8 V divider on a 100 µA budget is 33 kΩ total: 15 kΩ on top and 18 kΩ on the bottom. Then check the load against the parallel combination and decide whether a buffer is needed.

### A worked example

A 10k/10k divider on 3.3 V gives 1.65 V open circuit, with a Thevenin resistance of 5 kΩ. Load it with 10 kΩ and the output becomes 1.65 × 10 / 15 = 1.1 V. A third of the voltage disappeared into a load that looked reasonable on paper.

### Before you start

Compute the Thevenin resistance of a 1 MΩ over 1 MΩ divider, then say what a 1 MΩ ADC input would read.`,
    measurements: [
      { label: "10k/10k on 3.3 V, open circuit", unit: "V" },
      { label: "Same divider with a 10 kΩ load", unit: "V" },
      { label: "Bottom resistor for 1.8 V at 100 µA", unit: "kΩ" },
      { label: "Thevenin resistance of 10k/10k", unit: "kΩ" },
      { label: "Error from a 10 MΩ meter on 1M/1M", unit: "%" },
      { label: "Total resistance for a 100 µA budget on 3.3 V", unit: "kΩ" },
    ],
  },

  "rc-transient": {
    diagram: "rc",
    prelab: `### The exponential, and why it looks like that

A capacitor stores charge proportional to voltage. Push a step through a resistor into one and the current starts large because the voltage across the resistor is the whole step, then falls as the capacitor charges and the difference shrinks. That feedback is the exponential: V(t) = Vfinal(1 - e^(-t/RC)).

The product RC has units of seconds and is called tau. At one tau the capacitor is 63.2 percent of the way, at three tau 95 percent, at five tau 99.3 percent. Nothing ever arrives exactly, which is why "settled" is always a tolerance and never a fact.

### The same network seen as a filter

The identical circuit attenuates high frequencies, because a capacitor's impedance falls as frequency rises. The corner is at fc = 1/(2πRC), where the output is -3 dB and the phase is -45 degrees. A slow edge and a low-pass response are the same phenomenon described in the time domain and the frequency domain.

### A worked example

R = 10 kΩ, C = 100 nF. tau = 1 ms, so after 1 ms the capacitor sits at 2.09 V of a 3.3 V step, and it takes 5 ms to be within one percent. The corner frequency is 1 / (2π × 1 ms) = 159 Hz, so this network would round off anything faster than a couple of hundred hertz.

### Before you start

Compute tau for 1 kΩ and 1 µF, and for 1 MΩ and 1 nF. They are both 1 ms, which is the point: tau depends on the product, not the parts.`,
    measurements: [
      { label: "Tau for 10 kΩ and 100 nF", unit: "ms" },
      { label: "Capacitor voltage at one tau after a 3.3 V step", unit: "V" },
      { label: "Time to within 1 percent of final", unit: "ms" },
      { label: "Cutoff frequency of the same network", unit: "Hz" },
      { label: "Tau for 1 kΩ and 1 µF", unit: "ms" },
      { label: "Fraction of final value at three tau", unit: "%" },
    ],
  },
};