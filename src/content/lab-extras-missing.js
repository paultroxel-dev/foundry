// Prelab theory for the six bench labs that shipped with a brief but no
// prelab: the instrumentation half of the course.
export const LAB_EXTRAS_MISSING = {
  "sdr-capture": {
    diagram: "scope",
    prelab: `### What a waterfall actually shows

A spectrum analyser draws amplitude against frequency at one instant. A waterfall stacks those instants down the page, so the horizontal axis stays frequency and the vertical axis becomes time, with amplitude shown as brightness. That change of axes is the whole reason a waterfall is useful: a burst becomes a visible rectangle, and the period between rectangles is the connection interval.

Before hunting anything, prove the receiver works on a known signal. A negative result from an instrument you have not verified is not a negative result.

### Bandwidth, period and channel

Three numbers describe a transmitter: where it sits, how wide it is, and how often it speaks. Bandwidth tells you the modulation family at a glance (a BLE advertising packet is about 1 MHz wide, an FM broadcast is 200 kHz). Period tells you the role: an advertiser transmits in bursts on three channels, a connected device hops on a schedule set by the central.

### What to watch

Read the burst as a rectangle first: left edge, right edge, top to bottom. Only then convert to numbers. When the burst moves between captures, you are looking at channel hopping, and the sweep width has to be wide enough to contain every channel or you will misread a hop as a gap.`,
    measurements: [
      { label: "Centre frequency of the reference broadcast", unit: "MHz" },
      { label: "Bandwidth of the reference broadcast", unit: "kHz" },
      { label: "Centre frequency of the burst", unit: "MHz" },
      { label: "Burst period", unit: "ms" },
      { label: "Connection interval implied by the period", unit: "ms" },
      { label: "Number of channels used in thirty seconds", unit: "count" },
    ],
  },

  "emfi-scan": {
    diagram: "glitch",
    prelab: `### Fault injection without a wire

Electromagnetic fault injection couples a pulse into the die through a coil held over the package. No pin is touched, no trace is cut, and the effect depends on the position of the coil to a fraction of a millimetre, the energy in the pulse, and the instant the target was executing when it arrived.

That is three variables and one success condition, which is why the discipline is to change one at a time. Position first at the lowest energy that does anything, energy second, timing last.

### Repeatability is the measurement

A crash is not a fault. A single success is not a result. What you are looking for is a cell in the position-energy grid that produces the same wrong output, at a rate you can quote, because only a repeatable fault can be turned into an exploit or defended against.

### What to watch

Watch the target's own output rather than the instrument. A reset looks like a fault on the scope and is obvious in the log. And keep the coil off the board when you move it: sliding a magnet across a running board produces findings that are not real.`,
    measurements: [
      { label: "Positions that changed the output at low energy", unit: "count" },
      { label: "Energy at first observable effect", unit: "%" },
      { label: "Energy at which the target resets", unit: "%" },
      { label: "Best position on the grid", unit: "x,y" },
      { label: "Success rate over twenty pulses", unit: "%" },
      { label: "Faults that were repeatable", unit: "count" },
    ],
  },

  "swd-halt": {
    diagram: "jtag",
    prelab: `### Two wires and a ground

SWD is a two-wire protocol: SWCLK is driven by the probe, SWDIO is bidirectional and sampled on the clock edge. With those two plus ground you can halt a core, read its registers, read its memory and write its flash. That is why an exposed debug header is a finding.

The header is rarely labelled. Deriving it takes three observations: continuity to ground, a clock that is always present, and a line that idles high and moves only during transfers.

### Attaching without losing the evidence

A target that is mid-boot has a stack pointer in RAM and a program counter in flash, and a halt in the wrong place gives you a crash log instead of a memory map. Connect under reset, halt at the first instruction, then read the vector table: the first word is the initial stack pointer, the second is the reset vector.

### What to watch

Read the first eight words of flash and check them against what a vector table should look like. A stack pointer that lands in the middle of flash means you are reading the wrong thing, and no amount of further dumping will fix a wrong read.`,
    measurements: [
      { label: "SWDIO pin", unit: "pin" },
      { label: "SWCLK pin", unit: "pin" },
      { label: "Ground pin", unit: "pin" },
      { label: "Reset pin", unit: "pin" },
      { label: "Initial stack pointer", unit: "hex" },
      { label: "Reset vector", unit: "hex" },
    ],
  },

  "ppk-profile": {
    diagram: "shunt",
    prelab: `### The whole device, in one trace

A current profiler replaces the supply and records what the target draws. Over one second you see the sleep current, the boot spike, the radio bursts and the connection interval, all in one picture. That is the cheapest reconnaissance available on a target you have never seen.

The baseline matters because every glitch campaign starts from knowing what normal looks like. A reset is a current signature. A successful fault is often a different signature. Without a baseline you cannot tell either from the noise of a moving average.

### Reading the numbers

Average current tells you battery life. Peak current tells you what the supply and the decoupling have to survive. Duty cycle tells you whether the average is dominated by sleep or by bursts, and that ratio is what a power analysis attack has to work with.

### What to watch

Change the supply and watch the average move: a device with a linear regulator will show almost no change, one with a switching regulator will show a step. That observation alone tells you what is between the battery and the die.`,
    measurements: [
      { label: "Average current at 3.3 V, idle", unit: "µA" },
      { label: "Peak current at 3.3 V, idle", unit: "mA" },
      { label: "Burst period with the radio active", unit: "ms" },
      { label: "Connection interval implied by the burst period", unit: "ms" },
      { label: "Average current at 3.6 V", unit: "µA" },
      { label: "Estimated battery life at the idle average", unit: "days" },
    ],
  },

  "flash-dump": {
    diagram: "spi",
    prelab: `### Eight legs, one bus

A SPI NOR flash has four signal lines worth knowing: chip select, clock, data out and data in. Everything you do to it is a command byte followed by address and data, and the command set is small. Read ID, read status, read data, and occasionally write enable.

The order is not negotiable. Read the JEDEC ID first, because the manufacturer and capacity decide which address space exists. Read the status register second, because block protection bits silently turn reads into zeros on some parts. Then read data at a clock the wiring can actually carry.

### Why a clip lead limits the clock

A 40 MHz read over a 20 cm clip lead produces plausible-looking garbage, which is the worst kind: it parses, it has a vector table, and it is wrong. Start at 1 MHz, confirm the first 256 bytes look like a vector table, then raise the clock until the read stops matching.

### What to watch

The first eight bytes of a firmware image are the vector table. A stack pointer that points into RAM and a reset vector that points into flash means you have a real read. Anything else means go back to the clock and the wiring.`,
    measurements: [
      { label: "JEDEC ID", unit: "hex" },
      { label: "Manufacturer", unit: "name" },
      { label: "Capacity", unit: "Mbit" },
      { label: "Status register", unit: "hex" },
      { label: "Array protected", unit: "yes/no" },
      { label: "Highest clock with a clean read", unit: "MHz" },
    ],
  },

  "logic-bringup": {
    diagram: "scope",
    prelab: `### Four decisions, in order

An unusable capture is almost always one of four mistakes. Ground is not on the target's ground. The threshold is set for the wrong rail. The sample rate is below the bus clock. The trigger never fires, so you are looking at a free-running window that contains nothing.

Fix them in that order. Ground first, because every other measurement is relative to it. Then threshold, which for a 1.8 V target is not the 3.3 V default. Then sample rate, which needs to be at least five times the bus clock and ten is better. Then trigger, on the first edge of the frame you want, so the capture starts where the interesting part starts.

### What a bad capture looks like

Wrong threshold: a decoder that reports constant zeros or constant ones, or a waveform that never crosses mid-scale. Too slow a sample rate: edges that land in different places on each capture, and a byte count that is off by one. No trigger: a window full of idle and a frame just outside it.

### What to watch

Capture the same frame twice and compare. A stable capture is identical both times, which means the trigger and the timebase are right. If the second capture differs, nothing downstream can be trusted.`,
    measurements: [
      { label: "Target rail", unit: "V" },
      { label: "Threshold used", unit: "V" },
      { label: "Bus clock", unit: "MHz" },
      { label: "Sample rate", unit: "MS/s" },
      { label: "Trigger edge and source", unit: "source" },
      { label: "Frames captured per window", unit: "count" },
    ],
  },
};