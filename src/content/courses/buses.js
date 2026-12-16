export default {
  id: "buses",
  track: "physical",
  title: "Board-Level Buses",
  short: "Buses",
  blurb:
    "SPI, I2C and UART from the wire up: how each one is framed, how to sniff a bus with no schematic, and how a bus becomes an attack surface.",
  level: "Core",
  icon: "signal",
  accent: "mint",
  prereq: "Logic design, basic electronics, a scope or logic analyser",
  lessons: [
    {
      id: "bus-01",
      sources: ["jedec-sfdp", "practical-iot"],
      title: "SPI: four wires, four modes",
      minutes: 14,
      summary: "Clock polarity and phase decide whether your decode is right, and the answer is in the datasheet you did not read.",
      body: `SPI is the bus you will meet most often on a hardware bench, because it is what external flash speaks. Four signals: \`SCLK\`, \`MOSI\`, \`MISO\`, and one \`CS\` per device. It is full duplex, it has no addressing, and it has no acknowledgement. That last point matters: a SPI transfer that nobody received looks exactly like one that worked.

## Mode is two bits

\`CPOL\` says what the clock idles at. \`CPHA\` says which edge samples the data.

\`\`\`
mode  CPOL  CPHA  idle clock  data sampled on
 0     0     0      low         rising edge
 1     0     1      low         falling edge
 2     1     0      high        falling edge
 3     1     1      high        rising edge
\`\`\`

Get the mode wrong and every byte shifts by one bit: \`0x03\` reads back as \`0x06\`, and \`0x9F\` as \`0x3F\`. The result is still plausible-looking hex, which is why the mistake survives a decode. Check it by asking for the JEDEC ID: it always starts with a manufacturer byte that is not \`0x00\` or \`0xFF\`. [[1]]

## Framing is by convention, not by standard

There is no official SPI specification. Every device invents its own opcodes. A flash part reads \`0x03\` then a 24-bit address then clocks data out; a sensor reads a register address with the top bit set for read and clear for write. What is universal is the shape: assert \`CS\` low, clock bytes, deassert. Everything between the edges is device-specific, which means the datasheet is the specification. [[2]]

## Chip select is the whole security model

With no addressing and no arbitration, the only thing separating devices is which \`CS\` is low. Two consequences follow, and both are attack surface:

- **A floating \`CS\`** can let a device answer when it was not selected, which produces two drivers on \`MISO\` and corrupted reads. A pull-up resistor is a correctness requirement, not politeness.
- **A shared \`CS\`** that is asserted to several parts at once means anything you clock out is broadcast. On a board with a flash chip and a secure element on the same bus, check whether the secure element ever shares a select.

## Measuring it

Probe \`SCLK\` and \`MOSI\` first; the mode is visible in one screen. Then add \`CS\` as the trigger, because the interesting events are transactions, not bits. At 10 MHz and above the probe ground lead becomes part of the circuit: use the spring clip, not the six-inch crocodile lead, or you will decode ringing as data.

## Exercise

Take any SPI flash you can reach and read its JEDEC ID at two different clock rates. If the ID changes, you are sampling on the wrong edge or the probe is loading the bus. Write down which one it was.
`,
    },
    {
      id: "bus-02",
      sources: ["nxp-i2c", "art-of-electronics"],
      title: "I2C: two wires, many masters",
      minutes: 14,
      summary: "Addressing, acknowledge, clock stretching and arbitration, plus the pull-up arithmetic that decides whether it works at all.",
      body: `I2C is two open-drain wires with pull-ups: \`SCL\` and \`SDA\`. Open drain means every device can only pull a line low, never drive it high, so the bus is a wired-AND and any device can win an argument about who is talking. That single electrical fact explains arbitration, clock stretching, and the fact that a stuck device takes the whole bus down.

## The frame

\`\`\`
START  address(7) + R/W  ACK  data(8)  ACK  ...  STOP
\`\`\`

- \`START\` is \`SDA\` falling while \`SCL\` is high.
- The address byte is the seven-bit address in the top bits plus the read/write flag in bit 0, so \`0x48\` on a datasheet is \`0x90\` on the wire for a write. [[1]]
- \`ACK\` is the receiver pulling \`SDA\` low on the ninth clock. No \`ACK\` means nothing was listening: wrong address, unpopulated part, or a bus with no pull-ups.
- A repeated \`START\` without an intervening \`STOP\` is how a read becomes a write of the register pointer, and it is the single most mis-decoded part of the protocol.

## Clock stretching and arbitration

A slow slave may hold \`SCL\` low after the master releases it, which is legal and mandatory to support. A master that does not sample the line back will clock data out while the slave is not ready, and the transfer silently corrupts.

Arbitration is the multi-master case: two masters start together, one drives \`SDA\` low while the other releases it, the loser detects the mismatch and backs off without corrupting the winner's frame. It works because open drain lets the bus value differ from what a master intended to send.

## The pull-up arithmetic

Rise time is set by \`R\` and the bus capacitance: \`t_r ≈ 0.8473 · R · C\`. At 100 kHz the specification allows 1 µs; at 400 kHz, 300 ns. A 10 kΩ pull-up with 200 pF of bus capacitance gives about 1.7 µs, which fails at 400 kHz and works at 100 kHz, which is exactly the kind of bug that appears only on the longer cable. [[1]]

Lower is not automatically better: at 3.3 V a 1 kΩ pull-up sinks 3.3 mA per line while low, which some battery-powered parts cannot afford.

## Where it breaks

- **A stuck slave** holding \`SDA\` low blocks every other device. The recovery is to clock \`SCL\` nine times by hand and issue a manual \`STOP\`.
- **Address collisions** from a part with a strapping pin you left floating.
- **Reserved addresses** (\`0x00\`–\`0x07\` and \`0x78\`–\`0x7F\`) that mean something other than "device at this address".

## Exercise

Scan a live bus and list every address that acknowledges. Then read the datasheet for each and confirm the 7-bit value matches the 8-bit byte you saw, shifted once.
`,
    },
    {
      id: "bus-03",
      sources: ["practical-iot", "iso7816"],
      title: "UART: framing, baud, and errors that name the fault",
      minutes: 12,
      summary: "Start and stop bits, oversampling, and reading framing and overrun errors as diagnostics rather than noise.",
      body: `UART is the oldest bus on the board and still the most valuable, because consoles live on it. Asynchronous means there is no clock wire: both ends agree on a rate and resynchronise on every start bit.

## One frame

\`\`\`
idle high | START(0) | d0 d1 d2 d3 d4 d5 d6 d7 | [parity] | STOP(1) | idle high
\`\`\`

Data is least significant bit first. That is why a decode that reads \`0x62\` instead of \`0x46\` is almost always a bit-order error rather than a wiring error: both are printable, and only one is right.

## Baud error budget

A receiver samples each bit at its centre, and it resynchronises on the start edge. Over ten bit times, an accumulated error of about 5 % puts the tenth sample on the wrong bit, so the practical budget is roughly 2–3 % per end. A 115200 baud link against a 112500 baud sender works; against 9600 it produces a stream of framing errors.

Derive the divisor rather than trusting the config: \`divisor = f_clock / (16 · baud)\` for the common 16× oversampling, and check the fractional part. A clock that is 2 % off (an RC oscillator instead of a crystal) turns a 3 % budget into a 1 % one.

## The errors are the diagnostic

- **Framing error**: the stop bit was not high where it should be. Wrong baud, inverted level, or two devices driving the line.
- **Overrun**: a byte arrived before the previous one was read. Your code is too slow, not the wire.
- **Parity error**: one bit flipped. If it happens at a constant rate, suspect the ground return, not the transceiver.
- **Nothing at all**: TX and RX swapped, or you are probing the pin that is an input.

## Levels

3.3 V TTL is not RS-232, and RS-232 is not 5 V. Connecting a 5 V adapter to a 1.8 V console is a good way to end the engagement early. Measure the idle-high level before attaching anything, and attach a receiver first: you can read a console without ever driving the line. [[1]]

## Exercise

Capture a boot log at three candidate baud rates and rank them by framing-error count. The correct one is the one with zero errors over a thousand frames, not the one that looks most readable.
`,
    },
    {
      id: "bus-04",
      sources: ["johnson-hsd", "hhh"],
      title: "Sniffing a bus you have no schematic for",
      minutes: 13,
      summary: "Finding the pins, triggering on the interesting event, and keeping the probe out of the measurement.",
      body: `Half the work on an unknown board is deciding which pads are a bus and which are power. The other half is getting a capture that means something.

## Finding the pins

Start with continuity, not with the analyser. Ground is a large plane or the shield. Power is a pin with a decoupling capacitor within a few millimetres. What remains, on a header of four to six pads, is usually a bus:

- A pin that idles high and bursts at reset: \`TX\`.
- Two pins that toggle only when a transaction happens: \`SCLK\` and \`MOSI\`, or \`SCL\` and \`SDA\`.
- A pin that is low for a whole transaction and high between them: \`CS\`.

A multimeter finds power and ground. A scope finds the rest, and a cheap 8-channel analyser confirms it.

## Trigger on the transaction

A capture of 10 million clock edges is not evidence. Set the trigger on \`CS\` falling (SPI), on \`START\` (I2C), or on the first falling edge after reset (UART), and capture one transaction at a time. Decoders then work on data you can actually read.

## Keep the probe out of the circuit

At 10 MHz a six-inch ground lead is roughly 150 nH, which resonates with a few picofarads of probe capacitance and rings on every edge. The spring ground clip is not a luxury: without it you will decode overshoot as data and spend an afternoon on a protocol bug that is a probing bug. [[1]]

Also check loading: a 10× probe adds about 10 pF. On a bus with marginal pull-ups, that is enough to break the very thing you are measuring. If the device stops working when you attach the probe, that is a finding about the bus, not about your probe.

## When there is no decoder

Two channels and a spreadsheet is a legitimate approach. Export the capture as a CSV of time and level, find the edge timings, and reconstruct the bits by hand once. Do it by hand before you trust a decoder: the first transaction you decode manually tells you the mode, the bit order and the endianness, and every later capture is then trivial. [[2]]

## Exercise

On a bus you have already sniffed, capture one transaction with the spring ground and one with a long lead. Compare the decoded bytes. Write down which one was right and why.
`,
    },
    {
      id: "bus-05",
      sources: ["practical-iot", "jedec-sfdp"],
      title: "Attacking the bus",
      minutes: 13,
      summary: "Chip-select tricks, unauthenticated flash commands, and why a shared bus is a shared trust boundary.",
      body: `A bus is a trust boundary that nobody drew on the architecture diagram. Every device on it can see every transaction, and usually can drive it.

## Reading the flash in circuit

External SPI flash is the cheapest extraction in existence. Clip onto the eight pins, hold the SoC in reset so it does not fight you, and read the whole device with \`flashrom\`. Two details decide whether it works:

- **Hold reset, not power.** With the SoC running, its own accesses interleave with yours and the read is garbage.
- **Confirm the part first.** \`JEDEC ID\` gives manufacturer and device in three bytes, and \`SFDP\` describes the geometry, so you are not guessing at page size and address width. [[2]]

## Unauthenticated commands

Many flash parts and sensors accept configuration writes with no authentication at all, because the designer assumed the bus was internal. That gives you:

- **Write-protect bits** that can be cleared, turning a read-only region into a writable one.
- **One-time-programmable regions** on some parts, which is where the interesting secrets sometimes live.
- **Configuration registers** on sensors that change what the firmware believes about the world.

## Chip-select and contention

If two devices share a select, you can often address one while the other is listening. If a select line is glitchable, a short low pulse during someone else's transaction can inject a byte. Neither attack requires a soldering iron, only a jumper wire and timing.

## I2C as a weaker boundary

I2C has no authentication and no encryption. An attacker with two wires can enumerate every device, read every register, and write every configuration register that is not locked. A secure element on I2C is only as good as the fact that its keys never leave the die: the bus in front of it is completely open. [[1]]

## The countermeasures that work

- **Encrypted external memory**, with the key held inside the SoC. Ciphertext on the bus is useless.
- **Bus isolation** during secure operations, so the debug or external connector is electrically disconnected.
- **Integrity over the bus** for anything the firmware trusts, which is the expensive one and therefore rare.

## Exercise

For a board you own, list every device on the SPI and I2C buses, and for each one write down whether its registers are protected. That list is the attack surface nobody documented.
`,
    },
  ],
};