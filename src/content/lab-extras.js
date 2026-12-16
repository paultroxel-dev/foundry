import { EXTRAS_EXTRA } from "./lab-extras-extra";
import { LAB_EXTRAS_FOUNDATIONS } from "./lab-extras-foundations";
import { LAB_EXTRAS_FOUNDATIONS_B } from "./lab-extras-foundations-b";
import { LAB_EXTRAS_MISSING } from "./lab-extras-missing";
import { PHYSICS_LAB_EXTRAS } from "./labs-physics-pack";
import { FOUNDATIONS_C_LAB_EXTRAS } from "./labs-foundations-c";
import { HARDWARE_C_LAB_EXTRAS } from "./labs-hardware-c";
import { LAB_EXTRAS_AI } from "./lab-extras-ai";
import { LAB_EXTRAS_CRYPTO } from "./lab-extras-crypto";

export const LAB_EXTRAS = {
  ...LAB_EXTRAS_MISSING,
  ...LAB_EXTRAS_FOUNDATIONS,
  ...LAB_EXTRAS_FOUNDATIONS_B,
  ...PHYSICS_LAB_EXTRAS,
  ...FOUNDATIONS_C_LAB_EXTRAS,
  ...HARDWARE_C_LAB_EXTRAS,
  ...LAB_EXTRAS_AI,
  ...LAB_EXTRAS_CRYPTO,
  "gate-bench": {
    diagram: "gates",
    prelab: `### The model behind the bench

A gate is a function from a fixed number of binary inputs to one binary output, and the only complete description of it is its truth table. The shapes matter less than the table, which is why a NAND drawn as a bubble on an AND is exactly as valid as a NAND drawn as its own symbol.

Two facts you should be able to produce without looking them up. NAND and NOR are **universal**: any other gate can be built from copies of either, because inversion is available and AND is a double NAND. And XOR is **parity**, not "one or the other": it is 1 when the number of set inputs is odd, which is why it scales to three and four inputs in a way OR does not.

### Before you start

Predict the output of every gate for \`A=1, B=0\` on paper. Six values, thirty seconds. Then open the bench and check yourself. The point is not the answer, it is that the answer should already exist before you click.

### What to watch

The highlighted row moves with your inputs. When you select a gate, the whole table changes at once: the table is the gate, and the diagram is just a drawing of it.`,
    measurements: [
      { label: "AND with A=1, B=0 (output)", unit: "0/1" },
      { label: "OR with A=1, B=0 (output)", unit: "0/1" },
      { label: "XOR with A=1, B=0 (output)", unit: "0/1" },
      { label: "NAND with A=1, B=1 (output)", unit: "0/1" },
      { label: "Number of input combinations that make XOR true", unit: "count" },
      { label: "Combination where XOR and OR disagree", unit: "A,B" },
    ],
  },

  "kmap-minimizer": {
    diagram: "kmap",
    prelab: `### Why Gray order

A Karnaugh map is a truth table rearranged so that any two adjacent cells differ in exactly one variable. That single property is the whole trick: if two adjacent cells both contain 1, the variable that changes between them is irrelevant to the output, and you can drop it.

Groups must be powers of two (1, 2, 4, 8), must be rectangular, and must wrap around the edges. A group of four eliminates two variables. A group of eight eliminates three, which is the most a four-variable map can do.

### Don't-cares

A don't-care is an input combination that cannot occur, so the output does not matter and you may include it in a group to make the group larger. This is legal only when the input is genuinely impossible. If it is merely unlikely, using it produces a circuit that is wrong for a real case.

### Before you start

Write the minterm list \`0, 1, 2, 5, 6, 7\` as a sum of products by hand, then minimise it. You should reach three terms. If you reach four, you missed a wrap-around group.

### What to watch

When you add a minterm, watch which term changes. A term that grows shorter is a term that just absorbed a variable.`,
    measurements: [
      { label: "Terms in the minimal expression for 0,1,2,5,6,7", unit: "count" },
      { label: "Terms after adding minterm 3", unit: "count" },
      { label: "Variables eliminated by a group of four", unit: "count" },
      { label: "Variables eliminated by a group of eight", unit: "count" },
      { label: "Largest group available with a single row set", unit: "cells" },
    ],
  },

  "register-machine": {
    diagram: "cpu",
    prelab: `### What a processor actually is

A processor is a state machine with three parts: a register file, an arithmetic unit, and a program counter. Every instruction is a small transformation of those three. There is no magic and there are no exceptions to this model at the scale you are working at.

The program counter is the interesting one. Most instructions add a fixed amount to it. A branch is an instruction that writes a computed value into it instead. Once you see a branch as a conditional write to the PC, loops stop being mysterious and become arithmetic.

### Flags

The ALU produces a result and a set of flags describing it: zero, carry, negative, overflow. A conditional branch reads a flag, not the result. That is why a comparison is usually a subtraction whose result is discarded and whose flags are kept.

### Before you start

Write down what \`3 * 7\` looks like as repeated addition, and how many times the loop body executes. Then write it in the assembler this bench accepts and predict the final register values before you step.

### What to watch

Step, do not run. Read the flags after each ALU operation. When you can predict the next state before pressing step, the datapath is yours.`,
    measurements: [
      { label: "Final accumulator for the sum preset", unit: "decimal" },
      { label: "Program counter after the loop terminates", unit: "address" },
      { label: "Loop iterations for 3 x 7 by addition", unit: "count" },
      { label: "Zero flag after subtracting equal values", unit: "0/1" },
      { label: "Carry flag after 0xFF + 0x01", unit: "0/1" },
    ],
  },

  "rc-filter": {
    diagram: "rc",
    prelab: `### The transfer function

A resistor and a capacitor in series, with the output across the capacitor, give \`H(s) = 1 / (1 + sRC)\`. The pole is at \`s = -1/RC\`, so the cutoff frequency in hertz is \`1 / (2 pi R C)\`.

At that frequency the magnitude is \`1/sqrt(2)\`, which is -3 dB, and the phase is -45 degrees. Those two numbers arrive together and always will, because they come from the same pole.

The time constant \`tau = RC\` controls the step response: 63 percent at one tau, 95 percent at three, 99 percent at five. A single-pole system also obeys \`BW = 0.35 / t_rise\`, which is the same fact restated.

### Why this matters for hardware work

Every probe lead, every long trace, and every input protection network is an RC filter. When a signal looks rounded on a scope, you are looking at this equation with the board's parasitic capacitance. When a logic analyser reports a clean edge that the scope shows as a slow ramp, the analyser is lying by simplifying.

### Before you start

Compute the cutoff for R = 10k and C = 100n on paper. It is 159 Hz. Then compute what C gives 1 kHz with the same resistor. Check both on the bench.`,
    measurements: [
      { label: "Cutoff with R=10k, C=100n", unit: "Hz" },
      { label: "Cutoff with R=5k, C=100n", unit: "Hz" },
      { label: "Capacitance for 1 kHz at R=10k", unit: "nF" },
      { label: "Phase at the cutoff frequency", unit: "degrees" },
      { label: "Time constant tau for R=10k, C=100n", unit: "ms" },
      { label: "Rise time for that tau (2.2 tau)", unit: "ms" },
    ],
  },

  "stack-smash": {
    diagram: "stack",
    prelab: `### The frame, precisely

On entry a function subtracts from the stack pointer to make room for locals, then saves the return address (and often the frame pointer) above them. On Cortex-M the saved link register sits above the locals, then the canary if the toolchain inserted one, then the saved frame pointer, then the return address.

Writing past the end of a local array therefore walks upward through the canary, then the frame pointer, then the return address. The offset from the buffer start to the return address is a subtraction between two addresses you can read from a debugger. It is never a guess.

### What each layer does

The canary is a random word checked before return. Corrupting it aborts the program. The frame pointer is a saved address used to unwind the stack; corrupting it usually crashes before return. The return address is the one that matters: it is where execution goes next.

### Before you start

Compute the offset for a 16-byte buffer at \`0x20000100\` with the return address at \`0x20000124\`. Write the number down before you touch the slider.

### What to watch

The verdict banner changes as you pass each boundary. Note which boundary produces which message; that mapping is exactly what you read off a serial console on a real device.`,
    measurements: [
      { label: "Offset from buffer start to canary", unit: "bytes" },
      { label: "Offset from buffer start to saved frame pointer", unit: "bytes" },
      { label: "Offset from buffer start to return address", unit: "bytes" },
      { label: "Payload length that first corrupts the canary", unit: "bytes" },
      { label: "Payload length that first controls the return address", unit: "bytes" },
      { label: "Verdict at the canary boundary", unit: "text" },
    ],
  },

  "buffer-offsets": {
    diagram: "stack",
    prelab: `### Alignment changes everything

Compilers insert padding so that each object starts at an address that matches its alignment. A \`char[24]\` followed by a \`uint32_t\` canary does not put the canary at offset 24: it rounds up to the next multiple of four, so the canary starts at 24 only if 24 is already aligned, and otherwise at the next boundary.

This is why offsets from a tutorial rarely transfer to your target. The frame layout is a property of the compiler, the optimisation level, and the declarations, not of the language.

### How to derive it

Read the disassembly of the prologue. The first instruction subtracts a constant from SP, which is the frame size. Then look at where the store to the canary slot lands relative to the buffer base. That is your offset, from the compiler's own output.

### Before you start

From the annotated map on this page, write down the offset to the return address. Then work out how many bytes of padding the alignment inserted. Verify both by setting the slider.

### What to watch

The gap between the buffer and the canary is not part of the buffer. Filling it changes nothing, which is exactly why an exploit needs the padding before the payload.`,
    measurements: [
      { label: "Frame size reported by the prologue", unit: "bytes" },
      { label: "Padding inserted between buffer and canary", unit: "bytes" },
      { label: "Offset to the canary with this layout", unit: "bytes" },
      { label: "Offset to the return address with this layout", unit: "bytes" },
      { label: "Minimum payload that skips the canary intact", unit: "bytes" },
    ],
  },

  "spi-decode": {
    diagram: "spi",
    prelab: `### Four wires and a shift register

SPI is a shift register on each end, connected by a clock, two data lines, and a chip select. The master toggles the clock eight times and both ends shift one bit per cycle. Chip select defines where a frame begins and ends; without it the bit stream has no boundaries.

CPOL sets the idle clock level and CPHA sets which edge samples. Mode 0 is idle low, sample on the rising edge, and it is the most common. Mode 3 is idle high, sample on the rising edge. Getting this wrong produces a decode that is consistently off by one bit, which looks like a data problem and is a configuration problem.

Data is usually MSB first. A payload of \`A5\` sends \`1 0 1 0 0 1 0 1\` in that order.

### Why there is no ACK

SPI has no acknowledgement and no error detection. A device that is not listening returns \`0xFF\` or \`0x00\` and the master cannot tell. This is why every SPI flash routine starts by reading the JEDEC ID: it is the only proof the part is there.

### Before you start

Write out the eight bits of \`0xA5\` in transmission order. Then write \`0x00\` and \`0xFF\` and predict what each looks like on the data line.`,
    measurements: [
      { label: "Bits transmitted for payload 0xA5", unit: "bits" },
      { label: "Clock edges per byte", unit: "edges" },
      { label: "Clock frequency measured on screen", unit: "kHz" },
      { label: "Idle clock level in mode 0", unit: "V" },
      { label: "Sampling edge in mode 0", unit: "rising/falling" },
      { label: "Data line pattern for 0x00", unit: "text" },
    ],
  },

  "uart-timing": {
    diagram: "uart",
    prelab: `### No clock, only agreement

UART has no clock line. The receiver knows the rate because both ends were configured with it, and everything depends on that agreement holding for ten bit times. Ten bit times is 8N1: one start bit, eight data bits, one stop bit.

Bit width in microseconds is \`1e6 / baud\`. At 115200 that is 8.68 us. At 9600 it is 104 us. Measuring the shortest pulse on a scope and dividing is how you identify an unknown console.

The tolerance is about two percent, and it accumulates across the frame. A three percent error means the sampling point drifts by a third of a bit by the stop bit, which corrupts the last data bits first. That is why a slightly wrong rate gives you mostly readable text with the last characters mangled.

### Line states

Idle is high. A start bit is a transition to low. Data is LSB first. The stop bit returns the line high. The start bit exists purely so the receiver can synchronise its sampling clock, which is why a long idle period is harmless.

### Before you start

Convert 115200, 9600 and 230400 to microseconds per bit. Then decode \`0x41\` by hand into the eight data bits in transmission order.`,
    measurements: [
      { label: "Bit width at 115200", unit: "us" },
      { label: "Bit width at 9600", unit: "us" },
      { label: "Bit width at 230400", unit: "us" },
      { label: "Total frame time at 115200 (10 bits)", unit: "us" },
      { label: "Data bits for 0x41, LSB first", unit: "bits" },
      { label: "Idle line level", unit: "V" },
    ],
  },

  "glitch-window": {
    diagram: "glitch",
    prelab: `### Violate setup time on purpose

A flip-flop needs its input stable for a setup time before the clock edge and a hold time after. Violate either and it may capture a stale value, an undefined value, or the previous result. A glitch is a deliberate violation aimed at one specific cycle.

Two delivery mechanisms. A **clock glitch** inserts an extra short edge, so the combinational logic has not settled. A **voltage glitch** drops the core rail for a few hundred nanoseconds, which raises propagation delay so the same edge arrives too early.

The useful fault models are instruction skip (one instruction does not execute), instruction corruption (it executes with a wrong operand), and data corruption. Aiming at the conditional branch that guards a check is the most reliable of the three.

### Characterising, not guessing

A success window is a contiguous region of offsets at a fixed width, not a random scatter. You find it by sweeping one parameter with the others fixed, then narrowing. Repeat every candidate at least twenty times: a window that works once in ten is not a window.

### Before you start

Predict what happens to the window's width when you narrow the glitch width. Then predict what a wider glitch does to reliability, and why "wider" is not "better".`,
    measurements: [
      { label: "First offset in the success run", unit: "offset" },
      { label: "Last offset in the success run", unit: "offset" },
      { label: "Centre offset of the window", unit: "offset" },
      { label: "Window width in offsets", unit: "count" },
      { label: "Success rate at the centre (of 20)", unit: "x/20" },
      { label: "Effect of halving the glitch width", unit: "text" },
    ],
  },

  "power-trace-cpa": {
    diagram: "cpa",
    prelab: `### Why current follows data

CMOS logic draws current when it switches. A register writing a value with many 0-to-1 transitions draws more than one writing a value with few, because each transition charges a gate capacitance. Total current during a cycle is therefore loosely proportional to the Hamming distance between the old and the new value.

That is the premise of power analysis: a value derived from the secret key influences a measurable quantity. Your hypothesis does not need to be accurate, only to rank values in the same order as the physics, because correlation is invariant to scale and offset.

### CPA in one paragraph

Capture N traces with known inputs. For each of 256 key guesses, compute the hypothesised S-box output, convert it to Hamming weight, and correlate that column against every sample point. The correct guess correlates at the sample where the S-box output is written; wrong guesses produce noise around \`1/sqrt(N)\`. Take the maximum absolute correlation per guess and sort.

### Alignment is the real work

If the capture is not triggered at the same instruction every time, correlation degrades and no amount of extra traces fixes it. Overlay traces and check that the burst lines up before you trust any statistics.

### Before you start

Predict the shape of the histogram at 8 traces, at 40, and at 160. Then predict what happens to the noise floor as N grows.`,
    measurements: [
      { label: "Noise floor at 40 traces (1/sqrt N)", unit: "corr" },
      { label: "Noise floor at 120 traces", unit: "corr" },
      { label: "Correlation of the top guess at 120 traces", unit: "corr" },
      { label: "Trace count where the correct guess first leads", unit: "count" },
      { label: "Recovered key byte", unit: "hex" },
      { label: "Correlation of the second-best guess", unit: "corr" },
    ],
  },
  ...EXTRAS_EXTRA,
};

export function labExtras(id) {
  return LAB_EXTRAS[id] || null;
}