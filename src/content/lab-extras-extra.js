export const EXTRAS_EXTRA = {
  "uart-race": {
    diagram: "uart",
    prelab: `### The frame is the timing

A UART has no clock line, so the receiver samples at the middle of each bit and trusts that the transmitter's bit width matches its own. At 115200 baud one bit is \`1 / 115200 = 8.68 us\`. The whole frame, start bit through stop bit, is ten bit times: 86.8 us.

The receiver synchronises on the falling edge of the start bit and then samples at 1.5, 2.5, 3.5 bit times and so on. That half-bit offset is deliberate: it puts every sample in the centre of the bit, where a small rate error has the least effect.

### Why the last bit fails first

If the receiver's bit width is 5 percent too long, each sample drifts a little further from centre. By the eighth data bit the accumulated error is close to half a bit, and the sample lands on the edge. That is why a marginal baud rate produces correct high nibbles and corrupted low bits: the low bits are transmitted first and sampled early, when the drift is smallest.

Rule of thumb: a rate error under 2 percent is safe, 5 percent is marginal, and over 5 percent is a coin toss on the last two bits.

### LSB first, always

The data bits arrive bit 0 first. When you read a frame by eye, the first data bit after the start bit is the least significant bit of the byte, which is the opposite of how you read a binary number on paper. Write the bits right to left and the byte assembles itself.

### Before you start

Convert \`0x46\` and \`0x62\` to binary on paper, LSB first. Then read a frame on the bench and see which one you would have guessed if you forgot the bit order.`,
    measurements: [
      { label: "Bit width at 115200", unit: "us" },
      { label: "Full frame time at 115200", unit: "us" },
      { label: "Slowest speed you can still decode", unit: "frames/s" },
      { label: "Fastest speed you can still decode", unit: "frames/s" },
      { label: "Frames decoded correctly in a row", unit: "count" },
      { label: "Bit you misread most often", unit: "bit" },
    ],
  },

  "jtag-discovery": {
    diagram: "jtag",
    prelab: `### Five wires, one state machine

JTAG is a shift register behind a sixteen-state machine, and the machine is driven by two signals: TCK clocks it and TMS chooses the next state. Data goes in on TDI and comes out on TDO, both sampled relative to TCK.

That is all the protocol is. Every debug action, from reading an IDCODE to halting a core, is a sequence of TMS values that walks the machine to the right state and shifts bits through the register that state selected.

### Identifying the pins without a datasheet

**Ground** is the only pin that is continuous with the board's ground plane, and it is the first thing you find because every other measurement is relative to it. **VCC** reads a steady rail and has continuity to the supply. Neither of those is a signal.

**TCK** is a clock: a scope on it shows a regular square wave, and its frequency is often a suspiciously round number such as 1 MHz because it is divided from the system clock. **TMS** changes on the rising edge of TCK and is mostly high, because the machine idles in Run-Test/Idle with TMS held high. **TDI** changes only when data is being shifted. **TDO** is an output that is high impedance until a shift starts, which is why it often reads floating on a multimeter.

### The trap

Two pins can look identical on a meter. TDI and TMS both idle high on many parts, and TDO can look like a weak high. The discriminator is the scope: TMS toggles in a regular pattern with the clock, TDI only during a transfer, TDO only during the last half of the clock.

### Before you start

Write down, in order, the observations that would let you distinguish TMS from TDI. If you cannot, you will guess on the bench.`,
    measurements: [
      { label: "Pin identified as ground", unit: "pin" },
      { label: "Rail voltage measured", unit: "V" },
      { label: "Clock frequency observed", unit: "MHz" },
      { label: "Pin identified as TCK", unit: "pin" },
      { label: "Pin identified as TMS", unit: "pin" },
      { label: "IDCODE read back", unit: "hex" },
    ],
  },

  "heap-spray": {
    diagram: "heap",
    prelab: `### A chunk is a header plus your data

When you call \`malloc(16)\` the allocator does not hand you sixteen bytes. It carves a chunk out of a larger region, writes a header describing the chunk, and returns a pointer past that header. The header holds at least a size field, and the low bits of the size double as flags: the lowest bit means "the previous chunk is in use".

Free the chunk and the allocator reuses the first sixteen bytes of your data for two pointers: forward and backward links into the free list. Your data is gone, replaced by metadata the allocator trusts.

### What an overflow actually corrupts

Write past the end of an allocation and the first thing you reach is the next chunk's size field. Change it and the allocator's idea of where the next chunk begins is now wrong, so the following free or allocation walks into memory it did not allocate.

That is the whole mechanism. The overflow does not need to be large. One byte into the size field's low flags is often enough to make a chunk look free when it is not, which leads to the same chunk being handed out twice.

### Why tcache made it worse

The tcache is a small per-thread cache of recently freed chunks, and in its original form it validated almost nothing. A freed chunk's forward pointer is written into the chunk itself, so if you can write into a freed chunk you can set the pointer to any address you like. The next two allocations then return your address, and you have an arbitrary write with no unlink checks at all.

Safe-linking, where the pointer is stored XORed with its own location, is the mitigation. It is present on modern glibc and frequently absent on bare-metal allocators.

### Before you start

Predict what happens to the chunk table if you free the middle chunk of three. Draw the list before you click.`,
    measurements: [
      { label: "Header size for a 16-byte request", unit: "bytes" },
      { label: "Size field after a 24-byte overflow", unit: "hex" },
      { label: "Pointer stored in a freed chunk", unit: "hex" },
      { label: "Address returned after poisoning", unit: "hex" },
      { label: "Allocations before the corruption is detected", unit: "count" },
      { label: "Mitigation present in this allocator", unit: "name" },
    ],
  },

  "wiring-canvas": {
    diagram: "wiring",
    prelab: `### The three wires that matter

A console needs ground, and it needs a path in each direction. Ground first, always, because without a common reference every other measurement is meaningless and a missing ground through a signal pin finds its return path through the protection diodes.

Then the adapter's receive to the target's transmit, because you are listening before you are talking. That single wire is enough to read a boot log. Only add the transmit path when you actually need to type something.

### Why TX to TX does not work

Both ends are outputs. Each drives the line to its own idle state, and the two drivers fight. At best you read nothing; at worst the sustained contention heats one of the drivers and you lose a pin permanently. Cross them: TX to RX, RX to TX.

The same logic applies to a series resistor. A 1 k resistor on the transmit line limits the current if you get the direction wrong, which turns a dead pin into a bad capture.

### The voltage trap

An adapter's I/O is fixed at its own logic level. Drive a 5 V adapter into a 1.8 V target and the target's input protection conducts. Drive a 3.3 V adapter into a 5 V target and the target may not see a valid high, so the capture is empty and you spend an hour changing baud rates.

Measure the target's rail first. Then check the adapter's. Then decide whether you need a level shifter, which is a five-dollar board that saves a fifty-dollar mistake.

### Before you start

Sketch the two-device connection on paper with the adapter on the left. Mark which lead is an output at each end.`,
    measurements: [
      { label: "Target rail voltage", unit: "V" },
      { label: "Adapter logic level", unit: "V" },
      { label: "Wires needed for a read-only capture", unit: "count" },
      { label: "Baud rate that produced readable text", unit: "baud" },
      { label: "Voltage on a 1.8 V pad driven by 5 V", unit: "V" },
      { label: "Series resistor used on TX", unit: "ohm" },
    ],
  },

  "scope-playground": {
    diagram: "scope",
    prelab: `### Four controls, four ways to lie

**Timebase** decides how much time fits on screen. Too slow and the signal is a blur; too fast and you see one edge. The useful setting puts two to five cycles on the screen.

**Vertical gain** decides how many volts per division. Too high and the signal clips against the top rail of the display, which looks like a real flat top and is not. Too low and the signal is a line.

**Trigger** decides when the sweep starts. A free-running sweep shows a moving waveform; an edge trigger on a stable periodic signal shows a still one. Trigger on the wrong edge and the trace looks inverted or jitters.

**Coupling** decides whether DC is blocked. AC coupling removes the average, which is what you want when measuring a small ripple on a 12 V rail, and exactly what you do not want when measuring a duty cycle, because it moves the average to zero and the duty cycle reading becomes meaningless.

### Aliasing is not noise

If the sample rate is below twice the highest frequency in the signal, the displayed waveform is a lower-frequency lie. A 10 MHz clock sampled at 12 MSa/s appears as a 2 MHz sine wave, perfectly stable and completely wrong. The tell is that changing the timebase changes the apparent frequency.

Real scopes hide this by limiting bandwidth in hardware. Cheap logic analysers do not, and neither does this bench.

### Probe loading

A probe is a 10 M resistor in parallel with a few picofarads. On a slow signal that is invisible. On a fast edge, or on a high-impedance node, the capacitance is enough to round the edge and to change the circuit you are measuring. If the circuit behaves differently with the probe attached, you are measuring your probe.

### Before you start

Decide, for a 1 kHz square wave with a 2 V offset, what you expect on screen at 1 V/div with DC coupling, and then with AC coupling. Two sentences.`,
    measurements: [
      { label: "Minimum sample rate for a clean shape", unit: "MSa/s" },
      { label: "Signal frequency measured", unit: "kHz" },
      { label: "Peak-to-peak with DC coupling", unit: "V" },
      { label: "Peak-to-peak with AC coupling", unit: "V" },
      { label: "Sample rate at which aliasing begins", unit: "MSa/s" },
      { label: "Trigger level used for a stable trace", unit: "V" },
    ],
  },
};