// One interactive exercise per lab step, so a step can be run with no hardware.
// kind: "choice" (pick the answer), "dial" (set a value within tolerance),
// "note" (record the observation, then compare against the bench answer).
import { LAB_STEPS_FOUNDATIONS } from "./lab-steps-foundations";
import { LAB_STEPS_FOUNDATIONS_B } from "./lab-steps-foundations-b";
import { PHYSICS_LAB_STEPS } from "./labs-physics-pack";
import { FOUNDATIONS_C_LAB_STEPS } from "./labs-foundations-c";
import { HARDWARE_C_LAB_STEPS } from "./labs-hardware-c";
import { AI_LAB_STEPS } from "./lab-steps-ai";
import { LAB_STEPS_CRYPTO } from "./lab-steps-crypto";
import { LABS } from "./labs";
import { autoSteps } from "./lab-steps-auto";

export const LAB_STEPS = {
  ...LAB_STEPS_FOUNDATIONS,
  ...LAB_STEPS_FOUNDATIONS_B,
  ...PHYSICS_LAB_STEPS,
  ...FOUNDATIONS_C_LAB_STEPS,
  ...HARDWARE_C_LAB_STEPS,
  ...AI_LAB_STEPS,
  ...LAB_STEPS_CRYPTO,
  "gate-bench": [
    {
      kind: "choice",
      q: "Select XOR and drive the inputs. How many of the four input combinations give an output of 1?",
      options: ["1", "2", "3", "4"],
      answer: 1,
      why: "XOR is 1 when the inputs differ: 01 and 10. Two of four. That is parity, not inequality.",
    },
    {
      kind: "choice",
      q: "Switch to OR. Which input combination is the one where XOR and OR disagree?",
      options: ["A=0, B=0", "A=1, B=1", "A=1, B=0", "They never disagree"],
      answer: 1,
      why: "With both inputs high, OR is 1 and XOR is 0. That single cell is the difference between the two gates.",
    },
    {
      kind: "choice",
      q: "NAND is universal. What does that actually claim?",
      options: [
        "NOT, AND and OR can each be built from NAND alone",
        "NAND needs one NOT gate to work",
        "NAND can replace only AND and OR",
        "NAND is faster than every other gate",
      ],
      answer: 0,
      why: "Tie both inputs of a NAND and you have NOT. NOT plus NAND gives AND. De Morgan gives OR. Every function follows.",
    },
  ],
  "kmap-minimizer": [
    {
      kind: "choice",
      q: "Enable minterms 0, 1, 2, 5, 6, 7 on a three-variable map. How many prime implicants does it have?",
      options: ["2", "3", "4", "6"],
      answer: 3,
      why: "Six: A'B' (0,1), A'C' (0,2), B'C (1,5), BC' (2,6), AC (5,7) and AB (6,7). None is essential — every 1 is covered by two primes, so two minimal covers exist: A'B' + BC' + AC and A'C' + B'C + AB.",
    },
    {
      kind: "choice",
      q: "Add minterm 3. Which new pair becomes available?",
      options: ["A'B", "AB", "A'C", "B'C"],
      answer: 0,
      why: "Minterms 2 and 3 sit in the same row with C changing, so A and B stay fixed at 0 and 1: A'B.",
    },
    {
      kind: "choice",
      q: "Set a single full row of the map. How many variables drop out of the resulting term?",
      options: ["0", "1", "2", "3"],
      answer: 2,
      why: "A row in a 3-variable map spans four cells, so two variables drop out and only the one that defines the row remains (A' for the A=0 row). A two-cell pair drops one variable.",
    },
  ],
  "register-machine": [
    {
      kind: "choice",
      q: "The sum preset adds two registers over several clocks. Where does the partial sum live between clocks?",
      options: [
        "In the accumulator register",
        "In program memory",
        "In the input latch",
        "Nowhere, it is recomputed each time",
      ],
      answer: 0,
      why: "State lives in registers. Each clock reads the accumulator, adds, and writes it back, which is why the result survives between steps.",
    },
    {
      kind: "choice",
      q: "The XOR cipher preset encrypts with XOR. What does that imply about decryption?",
      options: [
        "Encryption and decryption are the same operation",
        "The key must be prime",
        "Two different keys are required",
        "It cannot be a cipher",
      ],
      answer: 0,
      why: "XOR with the same value twice returns the original, so applying the same key a second time undoes the first pass.",
    },
    {
      kind: "note",
      q: "Write an instruction sequence that computes 3 × 7 with no multiply instruction.",
      placeholder: "acc = 0; repeat 3 times: acc = acc + 7",
      sample:
        "Clear the accumulator, load 7 into a data register, then add it into the accumulator three times. Three adds and a counter is the whole program.",
    },
  ],
  "rc-filter": [
    {
      kind: "dial",
      q: "R = 10 kΩ, C = 100 nF. Set the generator until the output is 3 dB down.",
      label: "Frequency",
      min: 20,
      max: 2000,
      step: 1,
      unit: "Hz",
      target: 159,
      tol: 4,
      why: "fc = 1 / (2πRC) = 1 / (2π × 10k × 100n) ≈ 159 Hz.",
    },
    {
      kind: "choice",
      q: "Halve R. What happens to the cutoff frequency and the rise time?",
      options: [
        "Cutoff doubles, rise time halves",
        "Cutoff halves, rise time doubles",
        "Both stay the same",
        "Cutoff doubles, rise time doubles",
      ],
      answer: 0,
      why: "fc ∝ 1/R and τ = RC, so halving R doubles the cutoff and halves the time constant. Faster in frequency, faster in time.",
    },
    {
      kind: "dial",
      q: "Keep R at 10 kΩ and choose C so the cutoff lands at 1 kHz.",
      label: "Capacitance",
      min: 1,
      max: 100,
      step: 0.1,
      unit: "nF",
      target: 15.9,
      tol: 0.6,
      why: "C = 1 / (2πRfc) = 1 / (2π × 10k × 1k) ≈ 15.9 nF.",
    },
  ],
  "stack-smash": [
    {
      kind: "choice",
      q: "Type 8 characters into a 16-byte buffer. What changes outside the buffer?",
      options: ["Nothing", "The canary", "The return address", "The saved frame pointer"],
      answer: 0,
      why: "Eight bytes fill half the buffer. The canary, saved frame pointer and return address are all still intact.",
    },
    {
      kind: "dial",
      q: "A 16-byte buffer followed by an 8-byte canary. How many bytes of padding before the canary first changes?",
      label: "Padding",
      min: 0,
      max: 64,
      step: 1,
      unit: "bytes",
      target: 16,
      tol: 0,
      why: "The canary begins at offset 16. Byte 17 is the first one that writes into it.",
    },
    {
      kind: "note",
      q: "Set the padding to reach the return address: 16-byte buffer, 4-byte canary, 4-byte saved frame pointer.",
      placeholder: "24 bytes",
      sample:
        "24 bytes: 16 for the buffer, 4 over the canary, 4 over the saved frame pointer. The next four bytes are the return address.",
    },
  ],
  "buffer-offsets": [
    {
      kind: "dial",
      q: "Offset to the return address: 32-byte buffer, 4-byte canary, 8-byte saved frame pointer.",
      label: "Offset",
      min: 0,
      max: 80,
      step: 1,
      unit: "bytes",
      target: 44,
      tol: 0,
      why: "32 + 4 + 8 = 44. That is the first byte of the return address.",
    },
    {
      kind: "choice",
      q: "With padding set to 44 on that frame, what has been overwritten?",
      options: ["The return address only", "The canary", "Nothing", "The whole frame"],
      answer: 0,
      why: "Exactly the buffer, the canary and the saved frame pointer are filled; the return address is where the next byte lands.",
    },
    {
      kind: "note",
      q: "Overflow the canary deliberately. What does a real device do next?",
      placeholder: "It aborts before returning…",
      sample:
        "The epilogue compares the canary with its stored copy, finds a mismatch, and calls __stack_chk_fail. The process aborts before the overwritten return address is ever used.",
    },
  ],
  "spi-decode": [
    {
      kind: "choice",
      q: "SPI mode 0. On which edge is data sampled?",
      options: ["The first (rising) edge", "The second (falling) edge", "Both edges", "Neither, it is level sensitive"],
      answer: 0,
      why: "Mode 0 is CPOL = 0, CPHA = 0: idle low, sample on the rising edge, shift on the falling one.",
    },
    {
      kind: "choice",
      q: "Switch to CPHA = 1. Which edge now carries valid data?",
      options: ["The second edge", "The first edge", "The chip-select edge", "Both edges"],
      answer: 0,
      why: "CPHA shifts the sampling point by half a clock, so data is valid on the trailing edge instead of the leading one.",
    },
    {
      kind: "note",
      q: "Payload 00 FF. Why does one frame look flat on the analyser?",
      placeholder: "Because the line only moves once…",
      sample:
        "0x00 is eight low bits and 0xFF is eight high bits, so MOSI stays low for a byte, then high for a byte. The only transition is at the byte boundary.",
    },
  ],
  "uart-timing": [
    {
      kind: "dial",
      q: "Set the line rate to 115200 baud and read the bit width.",
      label: "Bit width",
      min: 1,
      max: 20,
      step: 0.01,
      unit: "µs",
      target: 8.68,
      tol: 0.06,
      why: "One bit is 1 / 115200 s = 8.68 µs.",
    },
    {
      kind: "choice",
      q: "Frame 0x41, LSB first. What is the order on the wire?",
      options: ["1 0 0 0 0 0 1 0", "0 1 0 0 0 0 0 1", "1 0 0 0 0 1 0 0", "0 0 0 0 0 1 0 1"],
      answer: 0,
      why: "0x41 is 0100 0001 in MSB order. Sent LSB first, the first bit on the wire is the 1 from the least significant end.",
    },
    {
      kind: "dial",
      q: "Change the rate to 9600 and read the bit width.",
      label: "Bit width",
      min: 20,
      max: 300,
      step: 0.1,
      unit: "µs",
      target: 104.17,
      tol: 0.6,
      why: "1 / 9600 s = 104.17 µs. Twelve times longer than at 115200, which is why the frame fills the screen.",
    },
  ],
  "glitch-window": [
    {
      kind: "choice",
      q: "Sweep the offsets at a fixed width. What does a successful glitch look like?",
      options: [
        "A contiguous range of offsets that succeed",
        "Exactly one offset that succeeds",
        "Every offset after reset",
        "Any offset, independent of width",
      ],
      answer: 0,
      why: "The effect is a window: too early and the instruction has not started, too late and it has already completed.",
    },
    {
      kind: "choice",
      q: "Narrow the pulse width. What happens to the window?",
      options: ["It shrinks from both sides", "It moves later", "It widens", "Nothing changes"],
      answer: 0,
      why: "Less energy means fewer offsets deliver enough to disturb the core, so the successful strip contracts from both edges.",
    },
    {
      kind: "note",
      q: "Record the offset that succeeded most reliably, and how many attempts it took.",
      placeholder: "offset 1420, 9 of 10 attempts",
      sample:
        "The centre of the window is the most reliable point, not its leading edge. Record the centre, the width and the success rate together.",
    },
  ],
  "power-trace-cpa": [
    {
      kind: "choice",
      q: "With 8 traces, what does the correlation histogram look like?",
      options: ["Flat", "One clear peak", "Inverted", "Random but peaked"],
      answer: 0,
      why: "Eight traces cannot separate one key guess from 255 others. Every guess correlates about equally, which is noise.",
    },
    {
      kind: "choice",
      q: "What does the correct key guess do as the trace count rises?",
      options: [
        "Produces one peak above the noise floor",
        "Flattens the histogram",
        "Moves the peak to the left",
        "Changes the sample rate",
      ],
      answer: 0,
      why: "The right guess correlates with the real leakage, so it grows with the square root of the trace count while the wrong ones stay noise.",
    },
    {
      kind: "note",
      q: "Hide the answer, predict the key byte, then reveal it. What did you predict?",
      placeholder: "0x2B",
      sample:
        "Read the peak height and the margin over the second-best guess. A wide margin means the trace count is sufficient; a narrow one means collect more.",
    },
  ],
  "uart-race": [
    {
      kind: "choice",
      q: "Which level marks the start of a UART frame?",
      options: ["Low", "High", "The clock edge", "The stop bit"],
      answer: 0,
      why: "The line idles high, so a falling edge to low is unambiguous: that is the start bit.",
    },
    {
      kind: "choice",
      q: "At the wrong baud rate, which part of the frame corrupts first?",
      options: ["The last data bits", "The start bit", "None of it", "Only the stop bit"],
      answer: 0,
      why: "The sampling point drifts a little per bit, so the error accumulates. Early bits are close enough; the last ones sample the wrong bit entirely.",
    },
    {
      kind: "note",
      q: "Decode this frame by hand: start 1 0 1 1 0 0 0 1 stop.",
      placeholder: "0x8D",
      sample: "Bits LSB first: 1, 0, 1, 1, 0, 0, 0, 1 → 1 + 4 + 8 + 128 = 141 = 0x8D.",
    },
  ],
  "jtag-discovery": [
    {
      kind: "choice",
      q: "Which pin do you assign first?",
      options: ["Ground", "TCK", "TMS", "TDO"],
      answer: 0,
      why: "Every other measurement is relative to ground. Continuity to ground is also the easiest observation to make with certainty.",
    },
    {
      kind: "choice",
      q: "TCK on a scope shows what?",
      options: ["A steady clock", "A DC level", "Continuity to ground", "A slow ramp"],
      answer: 0,
      why: "TCK free-runs while the probe is attached, so it is the one pin that looks like a clock even when nothing is being shifted.",
    },
    {
      kind: "choice",
      q: "TMS and TDI both idle high. What distinguishes them?",
      options: [
        "TMS changes on the clock edge even when idle",
        "TDI is always low",
        "TMS is ground",
        "Nothing distinguishes them",
      ],
      answer: 0,
      why: "The TAP state machine advances on TMS every clock, so it moves without a data shift. TDI only moves during an actual scan.",
    },
  ],
  "heap-spray": [
    {
      kind: "choice",
      q: "Allocate three chunks and free the middle one. What do its first bytes hold now?",
      options: ["A forward pointer", "Zeros", "The canary", "The return address"],
      answer: 0,
      why: "A freed chunk is reused as free-list metadata. The first word becomes the forward pointer, which is exactly why a write past a neighbour is interesting.",
    },
    {
      kind: "choice",
      q: "Write 24 bytes into chunk A after B is freed. What changed?",
      options: ["B's size field", "The stack canary", "The return address", "Nothing"],
      answer: 0,
      why: "B's header sits immediately after A's payload. Overflowing A reaches the size field before it reaches anything else.",
    },
    {
      kind: "note",
      q: "Write a chosen address into the freed chunk's forward pointer, then allocate. Where does the next chunk land?",
      placeholder: "At the address I wrote…",
      sample:
        "At the address you wrote. The allocator pops the free list and trusts the forward pointer, so controlling it controls the next allocation.",
    },
  ],
  "wiring-canvas": [
    {
      kind: "choice",
      q: "The adapter's RX must connect to the target's…",
      options: ["TX", "RX", "GND", "VCC"],
      answer: 0,
      why: "RX listens. It has to be attached to the pin that talks: the target's TX.",
    },
    {
      kind: "choice",
      q: "The link receives but never transmits. What does that mean?",
      options: ["Only one direction is wired", "The baud rate is wrong", "Ground is missing", "The target is dead"],
      answer: 0,
      why: "One working direction proves the rate, the ground and the target are all fine. The missing path is the other data line.",
    },
    {
      kind: "choice",
      q: "You connect TX to TX. What happens?",
      options: ["No data in either direction", "Garbled data", "A working link", "A dead short"],
      answer: 0,
      why: "Both ends drive the line at the same time, so each one sees the other's idle high and nothing decodes.",
    },
  ],
  "scope-playground": [
    {
      kind: "choice",
      q: "The default capture looks like a slower signal than it is. What is wrong?",
      options: [
        "The sample rate is below Nyquist",
        "There is too much memory",
        "AC coupling is on",
        "The trigger level is too low",
      ],
      answer: 0,
      why: "Undersampling aliases a fast signal down to a slow one. The shape is plausible and completely wrong, which is the dangerous part.",
    },
    {
      kind: "choice",
      q: "You raise the sample rate until the shape stops changing. What have you found?",
      options: [
        "The minimum rate that resolves the signal",
        "The maximum rate of the scope",
        "The trigger level",
        "The probe bandwidth",
      ],
      answer: 0,
      why: "Once the shape is stable, more samples add detail but not new structure. Anything above that is a margin, not a requirement.",
    },
    {
      kind: "choice",
      q: "Switching to AC coupling removes what?",
      options: [
        "The DC offset, and with it the absolute voltage reading",
        "The signal itself",
        "The trigger",
        "Only the noise",
      ],
      answer: 0,
      why: "AC coupling puts a capacitor in series, so the average is removed. You can see ripple clearly and can no longer say what rail it sits on.",
    },
  ],
  "sdr-capture": [
    {
      kind: "choice",
      q: "Before hunting a device, how do you confirm the receiver works?",
      options: [
        "Decode a known broadcast",
        "Transmit and listen for an echo",
        "Short the antenna input",
        "Set the gain to maximum",
      ],
      answer: 0,
      why: "A known signal with a known frequency and bandwidth separates a broken receiver from an absent device.",
    },
    {
      kind: "dial",
      q: "Retune to the first BLE advertising channel.",
      label: "Centre frequency",
      min: 2300,
      max: 2500,
      step: 1,
      unit: "MHz",
      target: 2402,
      tol: 1,
      why: "BLE advertising channel 37 sits at 2402 MHz. Channels 38 and 39 are at 2426 and 2480 MHz.",
    },
    {
      kind: "note",
      q: "You see a burst every 100 ms. What does that suggest about the device?",
      placeholder: "It is advertising on a 100 ms interval…",
      sample:
        "A regular burst at a fixed interval is an advertiser. Capture longer and watch the channel: a device that hops is advertising, one that stays put is likely in a connection.",
    },
  ],
  "emfi-scan": [
    {
      kind: "choice",
      q: "Which variable do you sweep first?",
      options: ["Coil position", "Pulse voltage", "Target clock", "Supply current"],
      answer: 0,
      why: "The effect is spatially localised. Sweeping energy across a position that does nothing wastes the campaign.",
    },
    {
      kind: "choice",
      q: "A hit at one position and nothing 0.2 mm away means…",
      options: [
        "The effect is spatially localised",
        "The coil is broken",
        "The target is dead",
        "The pulse was too wide",
      ],
      answer: 0,
      why: "That is normal. It is why EMFI needs a positioning stage rather than a steady hand.",
    },
    {
      kind: "note",
      q: "Record the position and voltage of your first repeatable fault.",
      placeholder: "X 12.4 mm, Y 8.1 mm, 180 V, 4/20",
      sample:
        "Record position, energy and success rate together. A fault that happens once is a crash; a fault that happens four times in twenty is a finding.",
    },
  ],
  "swd-halt": [
    {
      kind: "choice",
      q: "How many signal lines does SWD need, plus ground?",
      options: ["2: SWDIO and SWCLK", "4", "1", "5"],
      answer: 0,
      why: "Two wires and a ground. That is the whole interface, which is why an exposed SWD header is such a common finding.",
    },
    {
      kind: "choice",
      q: "A core that will not halt usually needs…",
      options: ["Connect under reset", "A faster clock", "A different voltage", "More ground"],
      answer: 0,
      why: "A sleeping or wedged core ignores the debug request. Asserting reset and attaching during the release catches it before the firmware disables the port.",
    },
    {
      kind: "choice",
      q: "After halting, the first two words of flash are…",
      options: [
        "The initial stack pointer and the reset vector",
        "The encryption key",
        "The flash size",
        "Nothing useful",
      ],
      answer: 0,
      why: "Word 0 is the stack pointer, word 1 is the reset handler address. Those two tell you the memory map without reading a single byte of code.",
    },
  ],
  "ppk-profile": [
    {
      kind: "dial",
      q: "Set the supply for a 3.3 V Cortex-M target.",
      label: "Supply",
      min: 0.8,
      max: 5,
      step: 0.05,
      unit: "V",
      target: 3.3,
      tol: 0.06,
      why: "3.3 V nominal. Stay within the datasheet's absolute maximum, and watch the average current as you change it.",
    },
    {
      kind: "choice",
      q: "A 7.5 ms burst every 100 ms is most likely…",
      options: ["A connection interval", "A boot loop", "A brownout", "A clock glitch"],
      answer: 0,
      why: "A periodic burst with a fixed period is a radio connection. 100 ms is one of the standard BLE connection intervals.",
    },
    {
      kind: "note",
      q: "Record the average and peak current at idle, then with the radio running.",
      placeholder: "idle 2.1 mA avg / 8 mA peak; radio 3.4 mA / 42 mA",
      sample:
        "The average tells you battery life; the peak tells you what the supply and the decoupling have to survive. Record both, and the period.",
    },
  ],
  "flash-dump": [
    {
      kind: "choice",
      q: "Before reading the array, what do you read first?",
      options: ["The JEDEC ID", "The encryption key", "The bootloader", "The canary"],
      answer: 0,
      why: "The JEDEC ID tells you the manufacturer, the capacity and the command set. Everything else follows from knowing the part.",
    },
    {
      kind: "choice",
      q: "The whole read returns 0xFF. What does that mean?",
      options: [
        "The chip is erased, or it is not being clocked",
        "The data is encrypted",
        "The chip is full",
        "The read is correct",
      ],
      answer: 0,
      why: "0xFF is the erased state. Either the part really is blank, or the bus is not working: check the clock, chip-select and ground before believing it.",
    },
    {
      kind: "dial",
      q: "Choose a conservative first-read clock.",
      label: "SPI clock",
      min: 0.1,
      max: 20,
      step: 0.1,
      unit: "MHz",
      target: 1,
      tol: 0.05,
      why: "1 MHz survives clip leads and long wires. Raise it only after a correct read at the slow rate.",
    },
  ],
  "logic-bringup": [
    {
      kind: "choice",
      q: "What do you verify before trusting any capture?",
      options: [
        "The ground connection and the input threshold",
        "The protocol decoder",
        "The sample rate",
        "The trigger",
      ],
      answer: 0,
      why: "A floating ground or a threshold set for the wrong rail produces a confident, wrong capture. Check the boring things first.",
    },
    {
      kind: "choice",
      q: "A decoder reports framing errors on a bus you know works. Most likely cause?",
      options: [
        "Wrong baud rate or wrong SPI mode",
        "Too much capture memory",
        "The probe is broken",
        "The target is too fast",
      ],
      answer: 0,
      why: "Framing errors are almost always a decode setting: the wrong bit rate, or CPHA where the bus uses the other phase.",
    },
    {
      kind: "choice",
      q: "When does deep memory actually matter?",
      options: [
        "When the event is rare and you cannot retrigger",
        "When the signal is slow",
        "When the protocol is simple",
        "When you need more channels",
      ],
      answer: 0,
      why: "Deep memory buys time, not bandwidth. It matters when the capture has to run long enough for a rare event to happen once.",
    },
  ],
};

// No lab is left without a per-step exercise: anything not hand-written above
// gets generated from its own steps, so every lab page has the same shape —
// a visual and something to do, on every single step.
for (const lab of LABS) {
  if (!LAB_STEPS[lab.id] || !LAB_STEPS[lab.id].length) LAB_STEPS[lab.id] = autoSteps(lab);
}