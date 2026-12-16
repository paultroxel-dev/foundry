// Bench labs for the Foundations track: no equipment, only the browser.
// Each one turns a lesson concept into something you measure and get wrong
// before you get it right.
export const LABS_FOUNDATIONS = [
  {
    id: "number-systems",
    title: "Bits, Bytes and Bases",
    category: "foundations",
    subject: "math",
    simulator: "cpu",
    difficulty: "Intro",
    minutes: 14,
    blurb: "Convert between binary, hex and decimal until the base stops being the hard part.",
    brief: `Every value on the bench is a bit pattern plus a convention for reading it. Decimal, hex and binary are three readings of the same register contents, and the engineer who has to convert in their head is the engineer who loses a byte at the boundary.

This bench puts a four-register machine in front of you and asks you to write values into it. Load a byte, shift it, watch the register fill. The arithmetic is trivial; the point is that a byte is eight bits wide and nothing more, so the ninth bit of an addition disappears.

Work the five steps in order. By the fourth you should be predicting the hex before you look.`,
    objectives: [
      "Convert between decimal, hex and binary without a calculator",
      "State the largest value a register of a given width can hold",
      "Explain what a left shift does to a value and why it is a multiply",
    ],
    steps: [
      "Load a byte into a register and write its value in decimal, binary and hex without converting twice.",
      "Set the register to 0x2A and predict the decimal value before you check it.",
      "Add two values that overflow a byte and note which bits you lost.",
      "Shift a value left by one and state the multiplication you just performed.",
      "Note which base the bench shows and explain why an engineer reads hex rather than binary.",
    ],
    config: {},
  },
  {
    id: "twos-complement",
    title: "Signed Numbers and Overflow",
    category: "foundations",
    subject: "math",
    simulator: "cpu",
    difficulty: "Intro",
    minutes: 15,
    blurb: "Negative numbers, sign extension and the carry flag that means two different things.",
    brief: `Two's complement is not a trick, it is arithmetic modulo 2^n with the top half of the range relabelled as negative. That single sentence explains every surprise: why negating the most negative number returns itself, why signed and unsigned comparison disagree on the same byte, and why overflow is a flag rather than an exception.

The bench runs a small machine with a flags register. Do the arithmetic, then read the flags. Carry and overflow are different bits because they answer different questions: did the addition carry out of the top, and did the sign of the result stop matching the signs of the operands.

Get those two confused once and every fixed-point routine you write afterwards is suspect. Get them straight here and they stay straight.`,
    objectives: [
      "Write a negative number in two's complement and read it back",
      "Distinguish carry from signed overflow",
      "Explain why sign extension preserves value and zero extension does not",
    ],
    steps: [
      "Write -1 in eight bits and confirm the bench agrees with you.",
      "Add 127 and 1 in a signed byte and read both flags.",
      "Negate the most negative byte and explain why the result is itself.",
      "Compare 0xFF as signed and as unsigned and note which comparison flips.",
      "Widen a negative byte to sixteen bits without changing its value.",
    ],
    config: {},
  },
  {
    id: "boolean-algebra",
    title: "Boolean Algebra on the Bench",
    category: "foundations",
    subject: "programming",
    simulator: "logic",
    difficulty: "Intro",
    minutes: 13,
    blurb: "Reduce an expression by hand, then let a gate prove you were right.",
    brief: `Boolean algebra is a rewriting system with a small number of legal moves. De Morgan, distribution, absorption and the identities. Every reduction you do on paper can be checked by driving a gate, which is exactly what makes it learnable: you get to be wrong cheaply.

The bench gives you one gate at a time and a truth table. Build an expression out of gates, drive the inputs, and compare against the table you wrote by hand.

The discipline that matters later is this: you minimise because gates cost money, area and delay, not because the exam asks. A term you fail to remove is a gate on a die.`,
    objectives: [
      "Apply De Morgan to move a negation through a product or sum",
      "Reduce a four-literal expression to its minimal sum of products",
      "Prove that NAND alone is universal by construction",
    ],
    steps: [
      "Write the truth table for A AND (NOT B) before you touch the bench.",
      "Test De Morgan at A=1, B=0 in both forms and confirm they agree.",
      "Reduce A'B + AB' + AB to two terms and check each row.",
      "Build NOT from a single NAND and confirm the table.",
      "Reduce a four-literal expression to two literals and verify every row.",
    ],
    config: { gate: "and" },
  },
  {
    id: "ohms-law",
    title: "Ohm's Law, Power and Heat",
    category: "foundations",
    subject: "electrical",
    simulator: "wiring",
    difficulty: "Intro",
    minutes: 14,
    blurb: "Set a voltage, read a current, and find the point where a resistor becomes a fuse.",
    brief: `Three equations describe almost every passive circuit you will probe: V = IR, P = VI, and the two rewrites that follow. The reason they are worth a whole lab is that a resistor has a power rating and a real circuit has a supply that cannot deliver infinite current, so the algebra always ends in a physical question: does this part survive.

The bench is a supply, a resistor and a meter. Change the supply, read the current, compute the power. Then push a quarter-watt part until it reaches its rating and note the voltage that did it.

One habit to build here: whenever you compute a current, compute the power in the same breath. The failures that are hard to debug are the ones where the circuit is electrically correct and thermally impossible.`,
    objectives: [
      "Use V = IR to find an unknown from two knowns",
      "Compute dissipation and compare against a part's rating",
      "Explain why a series string divides voltage in proportion to resistance",
    ],
    steps: [
      "Set 3.3 V across 1 kΩ and read the current on the meter.",
      "Compute the voltage that dissipates 0.25 W in a 100 Ω resistor.",
      "Find the drop across a 10 kΩ and 4.7 kΩ pair in series on 3.3 V.",
      "Find the current at which a quarter-watt resistor reaches its rating.",
      "Explain why a 0603 resistor has a power rating at all.",
    ],
    config: {},
  },
  {
    id: "divider-loading",
    title: "Voltage Dividers and Loading",
    category: "foundations",
    subject: "electrical",
    simulator: "wiring",
    difficulty: "Core",
    minutes: 16,
    blurb: "A divider is a formula until something draws current from it, then it is a different circuit.",
    brief: `A resistor divider sets a voltage only while nothing loads it. The moment an ADC input, a comparator or a probe draws current, the bottom resistor becomes part of a network you did not design, and the output sags. This is the single most common analogue mistake in embedded work.

The bench lets you set both resistors and a load, then read the open-circuit and loaded output side by side. The gap between those two numbers is the lesson.

Then do the reverse design problem, which is the one that actually appears at work: given a source, a target voltage and a current budget, choose the pair. You will find that the current budget decides the resistor values, and the ratio only decides the voltage.`,
    objectives: [
      "Compute a divider's open-circuit output from its ratio",
      "Predict the sag caused by a known load",
      "Choose resistor values from a current budget rather than from habit",
    ],
    steps: [
      "Set a 10 k / 10 k divider on 3.3 V and read the open-circuit output.",
      "Load the output with 10 kΩ and read the sag.",
      "Design a divider for 1.8 V from 3.3 V that bleeds no more than 100 µA.",
      "Predict the reading error a 10 MΩ meter introduces, then check it.",
      "Explain why a 1 MΩ divider is a bad source for an ADC with a 1 MΩ input.",
    ],
    config: {},
  },
  {
    id: "rc-transient",
    title: "RC Transients and the Time Constant",
    category: "foundations",
    subject: "signals",
    simulator: "filter",
    difficulty: "Core",
    minutes: 16,
    blurb: "A step into an RC network never arrives. Measure how close it gets and how fast.",
    brief: `A capacitor integrates current and a resistor converts voltage into current, so a series pair turns a step into an exponential that never quite reaches its target. The whole behaviour collapses into one number: tau = RC, the time to reach 63.2 percent.

This bench is a generator, a resistor and a capacitor, with a probe on the capacitor. Change R, change C, watch the trace and the cursor. The five-step version is worth memorising: one tau is 63 percent, three is 95 percent, five is 99.3 percent. Every reset circuit, every debounce, every sample-and-hold you will ever look at is one of those numbers.

Then look at the same network as a filter. A slow edge is a low-pass response, and a low-pass response is why a 1 MHz square wave looks like a sine after a long cable.`,
    objectives: [
      "Compute tau from R and C and read it off a trace",
      "State the fraction of the final value at 1, 3 and 5 tau",
      "Relate a slow edge to the network's bandwidth",
    ],
    steps: [
      "Set R = 10 kΩ and C = 100 nF and compute tau before reading the cursor.",
      "Find the capacitor voltage one tau after a 0 to 3.3 V step.",
      "Find the time to within 1 percent of the final value.",
      "Halve R and state what happens to tau and to the cutoff frequency.",
      "Explain why a slow edge is a bandwidth problem rather than a voltage problem.",
    ],
    config: { r: 10000, c: 1e-7 },
  },
];