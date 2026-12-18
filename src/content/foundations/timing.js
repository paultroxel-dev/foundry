// Digital timing: clocks, metastability, buses, reset and power sequencing.
// The failures here are the ones that look like software bugs.

export const TIMING = {
  id: "timing",
  title: "Digital timing",
  short: "Timing",
  accent: "azure",
  dek: "Clocks, setup and hold, bus timing, reset and power sequencing. Where digital design meets physics.",
  why: "A glitch attack is a timing attack on a power rail. A marginal bus is a timing bug. Understanding why a flip-flop can go metastable is understanding why a device behaves differently at 3.0 V than at 3.3 V.",
  modules: [
    {
      id: "clocks",
      title: "Clocks and edges",
      dek: "Where the clock comes from and why it is never perfect.",
      lessons: [
        {
          id: "clocks-oscillators",
          title: "Clocks, oscillators and PLLs",
          minutes: 13,
          summary:
            "Crystals, RC oscillators, PLLs and jitter: the timing reference everything else depends on.",
          body: `## Where a clock comes from

- **Crystal**: quartz resonates mechanically at a precise frequency. Accurate to tens of ppm, needs a driver circuit, starts in milliseconds.
- **Ceramic resonator**: cheaper, less accurate, faster start.
- **RC oscillator**: on-chip, instant, inaccurate (percent-level) and temperature-dependent.
- **PLL**: multiplies a reference to a higher frequency, and is where most jitter comes from.

## Jitter

Real edges are not at exactly the same instant each cycle. Jitter is that variation, measured in picoseconds or as a fraction of a period. It matters because:

- It adds noise to any sampling measurement (see the sampling lesson).
- It is a side-channel consideration: an attacker who can measure timing variation learns about internal state.
- It is a reliability issue: a link with too much jitter has bit errors.

## Clock distribution and skew

Two flip-flops on opposite corners of a die see the clock at slightly different times — skew. If skew plus delay exceeds the period, the design fails. This is why clock trees are carefully balanced and why "it works at 1 MHz but not at 24 MHz" is a timing question, not a firmware one.

## Why a capture rig clocks the target

If the target generates its own clock and you sample asynchronously, every trace starts at a random phase. If you supply the clock, every trace starts at the same phase and leakage lines up. This is the single biggest reason capture hardware has a clock output.

## Where this bites

A crystal that starts in 2 ms while the MCU releases reset after 1 ms. The first few hundred microseconds run on the internal RC oscillator at a different frequency, and anything time-sensitive in that window is unreliable — a real bug on real products.`,
          essential: [
            "Crystal is precise, RC is instant and inaccurate, PLL multiplies and adds jitter.",
            "Jitter adds measurement noise and can leak internal state.",
            "Skew and delay set the maximum reliable clock.",
            "Supplying the clock from the capture device is what makes traces align.",
          ],
          skip: "PLL loop filter design, phase noise analysis and clock domain crossing formal methods.",
          applies: ["power-trace-cpa", "glitch-window"],
        },
        {
          id: "setup-hold-metastability",
          title: "Setup, hold and metastability",
          minutes: 14,
          summary:
            "Why a flip-flop needs data stable around the clock edge, and what happens when it is not.",
          body: `## The two numbers

- **Setup time**: data must be stable this long *before* the clock edge.
- **Hold time**: data must stay stable this long *after* it.

Violate either and the flip-flop may sample an ambiguous value. The output does not become 0 or 1 immediately — it can hover at an intermediate voltage for an unbounded time before resolving. That is metastability.

## Why it is physical

Inside the flip-flop, two inverters are cross-coupled. If the input arrives at the wrong moment, the internal node is pushed to the balance point and the positive feedback takes time to decide. The resolution time is exponential in the time available, which means the failure rate is probabilistic, not deterministic — and that is why metastability bugs appear once a week and never on your desk.

## The fix: synchronisers

Never feed an asynchronous signal straight into logic. Pass it through two flip-flops in series (a two-flop synchroniser) clocked by the destination clock. The first may go metastable; the second has a full clock period to resolve. Add a third for very fast clocks or high reliability.

## Confusion you should expect in yourself

Two documented traps, from learner studies of exactly this material:

**Latch versus flip-flop.** Students asked to describe clocked-latch timing overwhelmingly describe a positive-edge-triggered flip-flop instead — in one study, no student asked to identify a displayed positively clocked D latch got it right, and on a latch waveform question, 40% answered correctly while 30% picked the edge-triggered answer. A latch is transparent while its enable is active: output follows input continuously. A flip-flop samples only at the edge. If you find yourself assuming everything samples on the edge, you have swapped the latch for the flop — the documented failure mode.

**Stored state versus circuit output.** The state stored inside an edge-triggered circuit changes only at clock edges, but the circuit's output can also move whenever its inputs move. Treating "what the waveform shows" as "what the state is" conflates the two — a second documented confusion. Watch the clock edge for the state; watch everything for the behaviour.

\`\`\`verilog
always @(posedge clk) begin
  sync1 <= async_in;   // may be metastable
  sync2 <= sync1;      // resolves
end
\`\`\`

This does not eliminate metastability; it reduces its probability to something you can tolerate. MTBF calculations exist and are in every FPGA handbook.

## Why this matters for attacks

Fault injection works by making timing margins fail. A voltage dip lengthens gate delays, so a path that met setup at 3.3 V fails at 2.9 V. Metastability and setup violations are what a successful glitch produces at the gate level: the CPU executes a wrong branch because a comparison resolved wrongly.

## Where this bites

A synchroniser that is present but bypassed for "speed" on one signal. One unsynchronised input is enough.`,
          essential: [
            "Setup = stable before the edge; hold = stable after it.",
            "Metastability is an unresolved output with unbounded resolution time.",
            "Fix with two or three flops in series on every asynchronous input.",
            "A glitch works by eating timing margin — setup violations are the mechanism.",
          ],
          skip: "MTBF formulas, clock-domain-crossing FIFO design and formal verification.",
          applies: ["glitch-window"],
        },
        {
          id: "bus-timing",
          title: "Bus timing and wait states",
          minutes: 13,
          summary:
            "How a bus transfer is timed, why wait states exist, and what a marginal bus looks like on a scope.",
          body: `## A synchronous transfer

Master asserts chip select and address, waits for the slave's timing, then samples data on a clock edge. The datasheet gives setup and hold for each signal relative to the clock, plus a maximum frequency.

## Wait states

A slow peripheral cannot respond in one clock, so the master inserts wait states — extra clocks before sampling. Flash at 100 MHz typically needs several. The MCU's flash latency setting is a wait-state count, and getting it wrong is a classic "works at low speed, corrupts at high speed" bug.

## What a marginal bus looks like

- Data that decodes correctly at room temperature and fails when warm (delays increase).
- Errors that appear only at the maximum clock.
- A chip select that arrives late relative to the clock, visible as an extra clock of latency on a scope.
- Occasional bit errors with no pattern — the signature of a setup violation on one bit.

## Probing a bus honestly

A logic analyser needs sample rate well above the bus clock, and its ground must be short. If you see a clean decode but the device fails, suspect the analyser is not seeing what the silicon sees: probe capacitance may be fixing the very marginality that causes the failure.

## Where this bites

Chip-select timing on SPI. Many devices require CS to be asserted before the first clock and to remain low for the whole transfer; firmware that toggles CS per byte works on a tolerant part and fails on a strict one. That difference is also a fingerprint when identifying an unknown chip.`,
          essential: [
            "Every transfer has setup/hold relative to a clock; the datasheet gives the maximum.",
            "Wait states exist because peripherals are slower than the core; flash latency is one.",
            "Marginal buses fail warm or at max clock, with scattered bit errors.",
            "Probe capacitance can hide the fault you are chasing.",
          ],
          skip: "Bus protocol arbitration, DDR training and signal integrity simulation.",
          applies: ["spi-decode", "uart-timing"],
        },
        {
          id: "reset-and-boot",
          title: "Reset, boot pins and the boot chain",
          minutes: 14,
          summary:
            "How a chip decides what to run, and the milliseconds where debug is still open.",
          body: `## Reset is not instant

A reset supervisor holds the chip in reset until the supply is stable for a defined time. Too short and the core starts at a brown-out voltage, which is undefined behaviour — and a fault-injection opportunity.

On the way out of reset, the core reads a vector table (Cortex-M) or a reset vector (x86) and jumps. Before that, a boot ROM may check straps, decide between boot sources, and optionally expose a bootloader interface.

## Boot pins are physical policy

Straps read at reset decide: boot from flash or from a serial loader, debug enabled or locked, secure boot enforced or skipped. Because they are sampled once, a glitch during that sampling window can flip the decision — which is exactly how several published attacks bypass secure boot.

## The bootloader window

Many production devices ship with a serial bootloader (UART, USB, DFU) enabled for a few hundred milliseconds at power-up, or enabled when a pin is grounded. Finding it is a standard assessment step:

1. Hold reset, capture the first 200 ms of every UART pin.
2. Try the vendor's documented bootloader entry sequence.
3. Check whether the debug port is locked before or after the bootloader runs.

## Reading a boot chain

\`\`\`
reset → boot ROM → strap read → optional loader → bootloader → verify signature → jump to app
\`\`\`

Each arrow is a place a check can be absent, skipped, or bypassed by a fault. Write the chain down for the device in front of you before attacking any of it.

## Where this bites

A device that "cannot be read out" but exposes a bootloader that can write and then execute. Readout protection often protects reads, not writes.`,
          essential: [
            "Reset supervisors hold the core until the rail is stable; too short is undefined behaviour.",
            "Boot straps are sampled once at reset — a glitch in that window changes the boot decision.",
            "Production devices often leave a bootloader window open briefly at power-up.",
            "Write down the boot chain; each step is a place a check can be missing.",
          ],
          skip: "Secure boot attestation protocols, measured boot and TPM integration.",
          applies: ["jtag-discovery", "glitch-window"],
        },
        {
          id: "power-sequencing",
          title: "Power sequencing and brown-out",
          minutes: 12,
          summary:
            "Rail order, brown-out detectors, and why undervolting a chip is both a fault and a feature.",
          body: `## Sequencing

A board with several rails must bring them up in a defined order. I/O before core can latch a pin; core before I/O can drive into an unpowered bank. Get it wrong and the chip draws current through protection diodes and may latch up.

Power management ICs implement sequencing, and the sequence is often configurable — which means it is often configured wrong on the bench.

## Brown-out

A brown-out detector resets the chip when the rail falls below a threshold. Without one, a chip at 2.4 V runs with corrupted RAM and unpredictable logic.

The threshold has hysteresis, and the response takes time. That window — rail dropping, detector not yet tripped — is where a voltage glitch does its work.

## Undervolting as a technique

Lowering the supply slows every gate. At some point the critical path no longer meets timing and the CPU executes a wrong result. That is precisely a fault: a skipped comparison, a wrong branch, a signature check that returns true.

The two practical knobs are **width** (how long the dip lasts) and **offset** (when it happens relative to boot). A sweep over those two parameters is the standard glitch campaign, and the reason a scope and a precise delay generator are on the bench.

## Where this bites

A supply with slow ramp-up. If a rail takes 50 ms to rise, the core may start executing while the rail is still marginal, and behaviour becomes non-deterministic in a way that looks like a firmware bug and is not.`,
          essential: [
            "Rails come up in a defined order; wrong order can latch up a chip.",
            "Brown-out detectors reset below a threshold, but there is a window before they trip.",
            "Undervolting slows gates until timing fails — that failure is the fault you want.",
            "Glitch campaigns sweep width and offset; slow rail ramp is a real reliability bug.",
          ],
          skip: "PMIC register programming, load-transient analysis and latch-up physics.",
          applies: ["glitch-window"],
        },
      ],
    },
  ],
};