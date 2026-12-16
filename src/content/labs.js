import { LABS_EXTRA } from "./labs-extra";
import { LABS_MORE } from "./labs-more";
import { LABS_FOUNDATIONS } from "./labs-foundations";
import { LABS_FOUNDATIONS_B } from "./labs-foundations-b";
import { PHYSICS_LABS } from "./labs-physics-pack";
import { FOUNDATIONS_C_LABS } from "./labs-foundations-c";
import { HARDWARE_C_LABS } from "./labs-hardware-c";
import { AI_LABS } from "./labs-ai";
import { CRYPTO_LABS } from "./labs-crypto";

export const LAB_CATEGORIES = [
  {
    id: "foundations",
    label: "Foundations",
    hint: "Numbers, dividers, transients, sampling, entropy",
  },
  { id: "logic", label: "Logic & Digital", hint: "Gates, K-maps, state machines" },
  { id: "circuits", label: "Analog & Signals", hint: "Filters, transients, impedance" },
  { id: "firmware", label: "Firmware & Memory", hint: "Stack, heap, overflows" },
  { id: "hardware", label: "Physical Access", hint: "Buses, debug ports, glitching" },
  { id: "sidechannel", label: "Side-Channel", hint: "Power traces, correlation, leakage" },
  { id: "ai", label: "AI & Automation", hint: "Tokens, retrieval, verification" },
  { id: "crypto", label: "Cryptography", hint: "Modes, keys, constant time" },
];

export const LABS = [
  {
    id: "gate-bench",
    title: "Logic Gate Bench",
    category: "logic",
    simulator: "logic",
    difficulty: "Intro",
    minutes: 10,
    blurb: "Wire a single gate, toggle its inputs, and watch the truth table light up.",
    brief: `A gate is a truth table with a shape. This bench lets you pick the gate, drive the inputs, and see both the output and the complete table with the active row highlighted.

Use it to rebuild the intuition you had in your first logic course: the difference between XOR and OR, why NAND is universal, and what an inverted output actually looks like on a meter.`,
    objectives: [
      "Read a truth table and predict the output before you click",
      "Identify which gates are universal",
      "See that XOR is parity, not inequality",
    ],
    steps: [
      "Select XOR and toggle inputs until the output is 1. Count how many input combinations do that.",
      "Switch to OR and find the combination where XOR and OR disagree.",
      "Select NAND, then explain why every other gate can be built from it.",
    ],
    config: { gate: "xor" },
  },
  {
    id: "kmap-minimizer",
    title: "Karnaugh Map Minimiser",
    category: "logic",
    simulator: "kmap",
    difficulty: "Core",
    minutes: 14,
    blurb: "Click minterms, watch the map fill, and see the prime implicants collapse into minimal logic.",
    brief: `A Karnaugh map is a truth table in Gray order, which means adjacent cells differ in exactly one variable. This bench builds the map for you, finds every prime implicant, and writes the minimal sum of products.

The point is not to avoid doing it by hand. The point is to check your hand work, and to see the moment where two terms collapse into one.`,
    objectives: [
      "Convert a minterm list into a K-map without errors",
      "Spot wrap-around adjacency at the edges",
      "Verify a hand minimisation against the computed one",
    ],
    steps: [
      "Enable minterms 0, 1, 2, 5, 6, 7 and read the minimal expression.",
      "Add minterm 3 and note which term grows. Explain why.",
      "Clear the map, then set a single row and confirm the expression loses two variables.",
    ],
    config: {},
  },
  {
    id: "register-machine",
    title: "Four-Register Machine",
    category: "logic",
    simulator: "cpu",
    difficulty: "Core",
    minutes: 16,
    blurb: "Step a tiny CPU one instruction at a time and watch the datapath do arithmetic.",
    brief: `Every processor is a state machine with a register file, an ALU and a program counter. This one has four registers, eight instructions and a working assembler.

Step it. Read the flags. Watch a loop terminate. When you can predict the next state before you press step, you understand the datapath.`,
    objectives: [
      "Trace a program counter through a loop",
      "Read the zero and carry flags after an ALU operation",
      "See how a branch is just a conditional load into the PC",
    ],
    steps: [
      "Run the sum preset and predict the final value before stepping.",
      "Step through the XOR cipher preset and note the register that holds the key.",
      "Write a program of your own that computes 3 * 7 without a multiply instruction.",
    ],
    config: { preset: "sum" },
  },
  {
    id: "rc-filter",
    title: "RC Filter Bench",
    category: "circuits",
    simulator: "filter",
    difficulty: "Core",
    minutes: 15,
    blurb: "Move R and C, watch the cutoff, the bode plot and the step response move with them.",
    brief: `A resistor and a capacitor make a low-pass filter with a cutoff at \`1 / (2 pi R C)\`. This bench plots the magnitude and phase response from the actual transfer function, and shows the step response with its time constant.

Everything else in circuit analysis is this plot with more poles.`,
    objectives: [
      "Predict the cutoff frequency from R and C before you read it",
      "Relate the -3 dB point to the 63% point on the step response",
      "See the phase reach -45 degrees exactly at cutoff",
    ],
    steps: [
      "Set R = 10k and C = 100n. Confirm the cutoff is about 159 Hz.",
      "Halve R and note what happens to the cutoff and the rise time together.",
      "Set C so the cutoff lands at 1 kHz, then check the phase at 1 kHz.",
    ],
    config: { r: 10000, c: 1e-7 },
  },
  {
    id: "stack-smash",
    title: "Stack Smash Lab",
    category: "firmware",
    simulator: "stack",
    difficulty: "Core",
    minutes: 18,
    blurb: "Type into a fixed buffer and watch bytes walk into the canary, the frame pointer, and the return address.",
    brief: `This is the visual version of the oldest memory bug. A function declares \`char buf[16]\` on the stack. Below it sit the stack canary, the saved frame pointer, and the return address.

Every byte you write past the buffer lands on something important. Drag the padding and set a target address, and the memory map shows exactly which byte overwrote what.`,
    objectives: [
      "Compute the offset from the buffer start to the return address",
      "Recognise the moment the canary is corrupted",
      "Understand why the return address is the target and not the canary",
    ],
    steps: [
      "Type 8 characters. Confirm nothing outside the buffer changed.",
      "Drag the padding to exactly the offset of the canary and note the colour change.",
      "Set the padding to reach the return address, enter a new address, and read the verdict banner.",
    ],
    config: { capacity: 16 },
  },
  {
    id: "buffer-offsets",
    title: "Offset Arithmetic",
    category: "firmware",
    simulator: "stack",
    difficulty: "Advanced",
    minutes: 14,
    blurb: "The same bench, with a different frame layout. Work out the offset from the diagram alone.",
    brief: `Offsets are not memorised, they are derived from the frame layout. This variant puts the canary after an alignment gap, so the distance from the buffer to the return address is not the sum you expect.

Work it out from the annotated map, then prove it by setting the padding.`,
    objectives: [
      "Derive an offset from a frame diagram rather than from a writeup",
      "Account for alignment padding in the layout",
      "Verify an offset empirically",
    ],
    steps: [
      "Read the frame map and write down the offset to the return address.",
      "Set the padding to that value and confirm the address is overwritten but the canary is not.",
      "Now overflow the canary deliberately and explain what a real device would do next.",
    ],
    config: { capacity: 24, canaryAfterGap: true },
  },
  {
    id: "spi-decode",
    title: "SPI Frame Decoder",
    category: "hardware",
    simulator: "bus",
    difficulty: "Core",
    minutes: 15,
    blurb: "Read clock and data off the wire, then check your decode against the bus.",
    brief: `SPI is four wires and a shift register. Chip select goes low, the clock toggles eight times, and the data line is sampled on one edge of each pulse.

This bench draws the actual waveform for a byte sequence you choose. Hide the decode and read it yourself.`,
    objectives: [
      "Identify which clock edge samples data",
      "Decode a byte MSB-first by eye",
      "See how chip select defines a frame boundary",
    ],
    steps: [
      "Enter the payload A5 and hide the decode. Read the bits off the waveform.",
      "Change to CPHA = 1 and note which edge now carries valid data.",
      "Set the payload to 00 FF and explain why one frame looks flat.",
    ],
    config: { protocol: "spi", payload: "A5" },
  },
  {
    id: "uart-timing",
    title: "UART Timing",
    category: "hardware",
    simulator: "bus",
    difficulty: "Intro",
    minutes: 12,
    blurb: "Find the baud rate from the bit width, then decode the frame LSB-first.",
    brief: `UART has no clock. The receiver knows the rate because somebody agreed on it, and everything depends on that agreement holding for ten bit times.

This bench draws a frame at a rate you choose, with the bit width measured in microseconds. That measurement is how you find an unknown console's baud rate in the field.`,
    objectives: [
      "Convert a bit width in microseconds to a baud rate",
      "Decode a frame with a start bit, eight data bits and a stop bit",
      "Explain why a 5% rate error corrupts the last bit",
    ],
    steps: [
      "Set the rate to 115200 and read the bit width. Confirm it is 8.68 us.",
      "Enter 0x41 and decode the frame by hand, remembering it is LSB first.",
      "Change the rate to 9600 and compare the frame length on screen.",
    ],
    config: { protocol: "uart", payload: "41", baud: 115200 },
  },
  {
    id: "glitch-window",
    title: "Glitch Window",
    category: "hardware",
    simulator: "glitch",
    difficulty: "Advanced",
    minutes: 18,
    blurb: "Sweep a clock glitch until the signature check fails open. Then find the window's edges.",
    brief: `A glitch is a timing violation aimed at one specific cycle. This bench models a firmware signature check: if the glitch lands inside a narrow window, the comparison latches a stale success flag and the unsigned image boots.

Sweep the offset, then narrow it. The strip at the bottom is the characterisation you would produce on a real bench.`,
    objectives: [
      "Recognise that the success window is deterministic, not random",
      "Characterise a window by sweeping offset and width",
      "Explain why a wider glitch is not a better glitch",
    ],
    steps: [
      "Sweep the full range at the default width and locate the success strip.",
      "Narrow the width and confirm the window shrinks from both sides.",
      "Find the single offset that succeeds most reliably and record it.",
    ],
    config: {},
  },
  {
    id: "power-trace-cpa",
    title: "Power Trace CPA",
    category: "sidechannel",
    simulator: "sidechannel",
    difficulty: "Advanced",
    minutes: 20,
    blurb: "Correlate 256 key guesses against captured traces and watch the right one separate from the noise.",
    brief: `This is correlation power analysis with the statistics visible. A device computes \`sbox[plaintext ^ key]\` and its power draw follows the Hamming weight of that value, buried in noise.

For every guess, the bench correlates the hypothesised leakage against the measured samples. With few traces the histogram is flat. With enough, one guess stands alone.`,
    objectives: [
      "Explain why the correct guess is an outlier rather than a maximum in every trace",
      "Relate the number of traces to the noise floor",
      "Read a 256-guess correlation histogram",
    ],
    steps: [
      "Start at 8 traces and note how flat the histogram is.",
      "Raise the trace count until a single guess separates clearly. Record the count.",
      "Hide the answer, predict the key byte from the histogram, then reveal it.",
    ],
    config: {},
  },
  ...LABS_EXTRA,
  ...LABS_MORE,
  ...LABS_FOUNDATIONS,
  ...LABS_FOUNDATIONS_B,
  ...PHYSICS_LABS,
  ...FOUNDATIONS_C_LABS,
  ...HARDWARE_C_LABS,
  ...AI_LABS,
  ...CRYPTO_LABS,
];

export function getLab(id) {
  return LABS.find((l) => l.id === id);
}

export function labsIn(category) {
  return category ? LABS.filter((l) => l.category === category) : LABS;
}