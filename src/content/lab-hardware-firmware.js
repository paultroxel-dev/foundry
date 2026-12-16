export const LAB_HARDWARE_FIRMWARE = [
  {
    labId: "buffer-offsets",
    kit: ["swd-probe", "usb-uart", "breadboard-kit", "bench-psu", "multimeter"],
    optional: ["oscilloscope"],
    intro: `The offset is the whole problem. A buffer overflow gives you a write primitive; converting that into control of the program counter requires knowing exactly how many bytes sit between the start of the buffer and the saved return address, on this binary, with this compiler, at this optimisation level.

This lab is the measurement lab for that number. You will build the same overflow three times with different compiler flags and count the offset each time. The number moves: alignment padding, a frame pointer, a different register allocation, and the gap changes by four or eight bytes. A payload built for one build lands mid-instruction on another and faults instead of returning.

The debugger is what makes this fast. A frame dump and a breakpoint on the return give you the layout in seconds. Doing it without a debugger means bisecting payload lengths until the crash changes character, which works, is slow, and you should do it once to appreciate the debugger.

Record the offsets in the measurement table. When you get to the heap lab the same discipline applies to a different structure, and the habit of writing the number down is what carries over.`,
    wiring: {
      title: "Same target, SWD only",
      subtitle: "This lab is measured in the debugger; the UART only carries the payload.",
      left: {
        label: "STM32 dev board",
        pins: ["3V3", "GND", "SWDIO", "SWCLK", "PA9 — TX", "PA10 — RX"],
      },
      right: {
        label: "ST-Link + USB-UART",
        pins: ["VREF", "GND", "SWDIO", "SWCLK", "RXD", "TXD"],
      },
      connections: [
        { from: "3V3", to: "VREF", color: "ember", label: "ref" },
        { from: "GND", to: "GND", color: "azure", label: "0 V" },
        { from: "SWDIO", to: "SWDIO", color: "mint", label: "data" },
        { from: "SWCLK", to: "SWCLK", color: "violet", label: "clock" },
        { from: "PA9 — TX", to: "RXD", color: "mint", label: "payload in" },
        { from: "PA10 — RX", to: "TXD", color: "violet", label: "echo out" },
      ],
      notes: [
        "No NRST in this lab: you want the target to fault so you can inspect the fault frame.",
        "Enable a fault handler that prints the stacked PC. That single line is the fastest offset probe there is.",
      ],
    },
    setup: [
      {
        title: "Flash the instrumented build",
        body: "Build the overflow program with a hard fault handler that prints the stacked PC, link register and stack pointer over UART. Flash it with the probe, reset, and confirm the banner.",
        check: "The console prints the banner and the buffer address.",
      },
      {
        title: "Find the frame layout at zero optimisation",
        body: "Break after the copy with a four-byte payload, dump thirty-two words from the stack pointer, and locate the buffer and the saved link register. Write down the byte distance between them.",
        check: "You have an offset for the unoptimised build, and it is a multiple of four.",
      },
      {
        title: "Confirm the offset with a payload",
        body: "Send exactly offset bytes of padding followed by four bytes of a known value such as DE AD BE EF. Continue. The fault handler should print that value as the PC. If it prints your padding byte instead, your offset is short by four.",
        check: "The fault handler reports the value you planted.",
      },
      {
        title: "Rebuild optimised and measure again",
        body: "Same source, optimisation level two. The compiler may reorder the frame or remove the buffer entirely. Flash it and repeat the measurement. Record the new offset.",
        check: "You have a second offset and it differs from the first.",
      },
      {
        title: "Add a frame pointer and measure a third time",
        body: "Build with the frame pointer forced on and repeat. The saved frame pointer now sits between the buffer and the return address, so the offset grows by a word.",
        check: "The third offset is larger than the second, by four or eight bytes.",
      },
      {
        title: "Compare against the blind method",
        body: "Without the debugger, send payloads of increasing length and watch when the fault changes from a data abort to a jump into your padding. Note how many attempts it took versus the single dump.",
        check: "You reached the same offset by bisection and can compare the effort.",
      },
    ],
    safety:
      "A target that faults repeatedly can leave the debug port disabled. Hold reset while attaching to recover it; do not reflash a board that is browning out.",
  },
  {
    labId: "heap-spray",
    kit: ["swd-probe", "usb-uart", "breadboard-kit", "bench-psu"],
    optional: ["oscilloscope"],
    intro: `The heap does not have a return address sitting above a buffer, so the stack trick does not transfer. What transfers is the idea of shaping memory before you corrupt it: allocate and free in a pattern that leaves the allocator's metadata exactly where you want it, then overwrite that metadata with a write you already have.

This lab works on a small custom allocator so you can see the metadata. You will allocate four blocks, free the middle two, and dump the free list with the debugger. Then you will write past the end of the first block and watch the next free block's pointer change. That is the primitive.

The spray is the second half. Instead of one careful overwrite, allocate many blocks containing a chosen address pattern, free them, and then trigger the vulnerable write. When the allocator later serves a block from that region, it follows your pointer. The advantage is that a spray tolerates a wrong guess about exact offsets: one of the blocks will be in the right place.

Record the addresses in the measurement table as you go. A heap lab without recorded addresses is a lab you cannot repeat tomorrow, because the layout depends on everything the program did before it.`,
    wiring: {
      title: "Target with SWD and UART",
      subtitle: "Heap work is all in the debugger; keep the console for the program's own dump.",
      left: {
        label: "STM32 dev board",
        pins: ["3V3", "GND", "SWDIO", "SWCLK", "PA9 — TX", "PA10 — RX"],
      },
      right: {
        label: "ST-Link + USB-UART",
        pins: ["VREF", "GND", "SWDIO", "SWCLK", "RXD", "TXD"],
      },
      connections: [
        { from: "3V3", to: "VREF", color: "ember", label: "ref" },
        { from: "GND", to: "GND", color: "azure", label: "0 V" },
        { from: "SWDIO", to: "SWDIO", color: "mint", label: "data" },
        { from: "SWCLK", to: "SWCLK", color: "violet", label: "clock" },
        { from: "PA9 — TX", to: "RXD", color: "mint", label: "dump out" },
        { from: "PA10 — RX", to: "TXD", color: "violet", label: "commands" },
      ],
      notes: [
        "Your allocator should print each block's address and size as it allocates. That log is the lab's primary data.",
        "Set a watchpoint on the free-list head in GDB. It fires the moment your overflow corrupts metadata.",
      ],
    },
    setup: [
      {
        title: "Flash the allocator harness",
        body: "Build the program with the custom allocator and a command loop: one key allocates 32 bytes and prints the address, one frees the last block, one triggers the overflow, one dumps the free list.",
        check: "Each command produces a line of output on the console.",
      },
      {
        title: "Map the heap",
        body: "Allocate four blocks and note their addresses. They should be ascending and separated by the block size plus the header. Write the four addresses down.",
        check: "Four addresses with a constant stride between them.",
      },
      {
        title: "Free the middle and inspect the free list",
        body: "Free blocks two and three, halt in GDB, and dump the free-list head. The freed blocks should be linked, with the second free block's address stored in the first free block's header.",
        check: "The free list shows the two freed blocks in order.",
      },
      {
        title: "Overflow into the metadata",
        body: "Trigger the overflow on block one with a payload that writes past its end. Dump the free list again. The next pointer should now hold your bytes.",
        check: "The free-list pointer changed to the value you wrote.",
      },
      {
        title: "Spray, then trigger",
        body: "Allocate 64 blocks filled with a repeated target address, free them all, then trigger the overflow. Follow the free list after the next allocation: the allocator should return an address from your spray.",
        check: "The allocator hands back an address you planted.",
      },
      {
        title: "Watch it from the debugger",
        body: "Set a watchpoint on the free-list head and run the spray. The watchpoint should fire exactly when the corruption lands, with the call stack pointing at your vulnerable function.",
        check: "The watchpoint fires inside the vulnerable write.",
      },
    ],
    safety:
      "Heap corruption can hang the target in a way that blocks SWD. Keep the reset button within reach and prefer a full erase and flash over repeated soft resets.",
  },
  {
    labId: "spi-decode",
    kit: ["saleae-logic", "soic-clips", "flash-reader", "bench-psu", "multimeter", "tigard"],
    optional: ["oscilloscope", "bus-pirate", "hot-air"],
    intro: `An SPI bus is four wires and a clock, and the entire difficulty is knowing which of the four modes the chip expects. Mode is clock polarity and clock phase: whether the clock idles low or high, and whether data is sampled on the first edge or the second. Get it wrong and every byte you read is shifted by one bit, which looks exactly like a broken chip.

This lab starts with the analyser, not the decoder. You will clip a W25Q32 flash chip in circuit, hold the target's processor in reset so nothing else drives the bus, and capture the read that the board performs at boot. Then you will decode it by hand from the edges: chip select falls, the clock runs eight cycles, the data line carries the command, and the pattern is 0x03, read data, followed by a 24-bit address.

Only after the hand decode do you turn on the decoder and check yourself. That order matters: a decoder configured wrong produces confident nonsense, and the only defence is having read the bytes yourself once.

The second half is being the master. With the Tigard you will issue the same 0x03 read and pull the chip's JEDEC ID. Getting the same bytes two ways, from the target's own transaction and from yours, is what proves you understand the mode rather than copied a setting.`,
    wiring: {
      title: "W25Q32 flash sniffed by Logic 8",
      subtitle: "Clip in circuit with the target's CPU held in reset.",
      left: {
        label: "W25Q32 SOIC-8 (clip)",
        pins: ["1 — /CS", "2 — DO (MISO)", "3 — /WP", "4 — GND", "5 — DI (MOSI)", "6 — CLK", "7 — /HOLD", "8 — VCC"],
      },
      right: {
        label: "Logic 8 + 3.3 V supply",
        pins: ["CH0", "CH1", "CH2", "CH3", "GND", "3.3 V rail"],
      },
      connections: [
        { from: "1 — /CS", to: "CH0", color: "amber", label: "CS" },
        { from: "6 — CLK", to: "CH1", color: "mint", label: "CLK" },
        { from: "5 — DI (MOSI)", to: "CH2", color: "violet", label: "MOSI" },
        { from: "2 — DO (MISO)", to: "CH3", color: "azure", label: "MISO" },
        { from: "4 — GND", to: "GND", color: "azure", label: "0 V" },
        { from: "8 — VCC", to: "3.3 V rail", color: "ember", label: "3.3 V" },
        { from: "3 — /WP", to: "3.3 V rail", color: "amber", label: "tie high" },
        { from: "7 — /HOLD", to: "3.3 V rail", color: "amber", label: "tie high" },
      ],
      notes: [
        "Pin 1 is the dot or the bevel. Reversing the clip puts 3.3 V on ground and kills the chip.",
        "Tie /WP and /HOLD high, or the chip may refuse writes and, on some parts, reads.",
        "The analyser ground must connect to the board ground, not to the supply's negative terminal alone.",
      ],
    },
    setup: [
      {
        title: "Identify the part and its voltage",
        body: "Read the marking on the flash chip and confirm it is a 3.3 V 25-series part. Measure the board's flash VCC pin with the multimeter while the board is powered. It must be 3.3 V, not 5 V.",
        check: "The marking says 25-series and VCC measures 3.2 to 3.4 V.",
      },
      {
        title: "Clip it on and check every pin",
        body: "Power off, clean the legs, seat the SOIC-8 clip with pin 1 aligned, and tape it down. With the meter in continuity, check each breakout pin against its chip leg. One bad contact ruins the whole capture.",
        check: "Eight out of eight pins show continuity.",
      },
      {
        title: "Hold the CPU in reset",
        body: "Find the target's reset line and hold it low, or hold the processor's chip select to the flash high. Nothing else may drive the bus while you are the only master.",
        check: "The board's activity LED stops and the flash chip select idles high.",
      },
      {
        title: "Capture the boot read",
        body: "Arm the analyser on a falling edge on CH0, the chip select, at 10 MS/s, then release the CPU from reset. Capture and zoom to the first transaction. You should see chip select fall, then at least 32 clock cycles.",
        check: "A capture with chip select falling and at least 32 clocks.",
      },
      {
        title: "Decode it by hand",
        body: "Read the first eight bits on MOSI clock by clock, MSB first, and write the hex. It should be 0x03. Read the next 24 bits as the address. Write both down before enabling the decoder.",
        check: "Your hand decode reads 0x03 followed by a plausible flash address.",
      },
      {
        title: "Turn on the decoder and compare",
        body: "Add the SPI analyser with clock on CH1, MOSI on CH2, MISO on CH3, enable on CH0, and set the mode from what you observed. Compare the decoded bytes to your hand decode.",
        check: "Decoder output matches your hand decode byte for byte.",
      },
      {
        title: "Become the master",
        body: "Power the board down, keep the clip on, power the flash from the bench supply at 3.3 V with a 50 mA limit, and connect the Tigard as SPI master at 1 MHz. Issue 0x9F and read three bytes: that is the JEDEC ID.",
        check: "The JEDEC ID matches the manufacturer and capacity in the datasheet.",
      },
    ],
    safety:
      "Two masters on one SPI bus fight. Always hold the target's CPU in reset before you drive the bus yourself.",
  },
  {
    labId: "uart-timing",
    kit: ["saleae-logic", "usb-uart", "multimeter", "bench-psu"],
    optional: ["oscilloscope"],
    intro: `UART has no clock line, so the receiver has to derive timing from the start bit. That is the entire protocol: the line idles high, a falling edge starts a frame, and the receiver samples at the middle of each bit interval for ten bit times. Everything that goes wrong with a UART is a disagreement about how long a bit is.

This lab measures that. You will capture a frame at 115200 and at 9600, compute the bit period from the capture, and confirm it against one over the baud rate. At 115200 one bit is 8.68 microseconds; at 9600 it is 104 microseconds. On the analyser both look like a square wave, and only the timebase tells you which is which.

Then you will break it on purpose. Set the receiver to the wrong baud and watch the corruption pattern: the first bytes are often readable and the later ones are garbage, because the sampling error accumulates across the frame. That is the signature of a baud mismatch, and it is distinguishable from a wiring error, which produces nothing at all.

The last measurement is the one people never take: the idle level. A UART line that idles low is either inverted, misconfigured, or held by another driver. Measure it before you touch a baud setting.`,
    wiring: {
      title: "Target UART TX tapped by Logic 8",
      subtitle: "Analyser in parallel with the receiver; TX crosses to RX.",
      left: {
        label: "Target UART header",
        pins: ["TX", "RX", "GND", "3V3"],
      },
      right: {
        label: "Logic 8 + USB-UART",
        pins: ["CH0 (TX tap)", "GND", "RXD", "TXD"],
      },
      connections: [
        { from: "TX", to: "CH0 (TX tap)", color: "mint", label: "tap" },
        { from: "GND", to: "GND", color: "azure", label: "0 V" },
        { from: "TX", to: "RXD", color: "mint", label: "data" },
        { from: "RX", to: "TXD", color: "violet", label: "return" },
      ],
      notes: [
        "The analyser taps the line in parallel; it does not sit in series. Never break the UART to insert it.",
        "Set the analyser threshold to 3.3 V, or a 1.8 V target will read as permanently low.",
        "Common ground first, always. A UART with no shared ground prints garbage at every baud.",
      ],
    },
    setup: [
      {
        title: "Measure the idle level",
        body: "With the target powered and idle, measure the TX pin with the multimeter. A UART that is working idles at the I/O rail, 3.3 V here. Anything near 0 V means inverted logic, a stuck driver, or no power.",
        check: "TX idles at 3.2 to 3.4 V.",
      },
      {
        title: "Connect the analyser and the adapter",
        body: "Clip the analyser ground to the board ground and CH0 to TX. Wire adapter RXD to target TX and adapter TXD to target RX, with the adapter set to 3.3 V.",
        check: "The adapter's VCC jumper reads 3.3 V and the console opens without errors.",
      },
      {
        title: "Capture at 115200",
        body: "Open the terminal at 115200, arm the analyser on a falling edge on CH0 at 4 MS/s, then reset the board. Capture the first frame and zoom in until individual bits are visible.",
        check: "A frame with a clear start bit and eight data bits.",
      },
      {
        title: "Compute the bit period",
        body: "Place cursors on two consecutive bit edges and read the interval. At 115200 it should be 8.68 microseconds. Compare with one over the baud rate and note the error as a percentage.",
        check: "Measured bit period is within 2 percent of 8.68 microseconds.",
      },
      {
        title: "Repeat at 9600",
        body: "Reconfigure both ends to 9600, capture again, and measure the bit period. It should be 104 microseconds, twelve times longer. The waveform shape is identical; only the timebase changed.",
        check: "Measured bit period is within 2 percent of 104 microseconds.",
      },
      {
        title: "Break the baud on purpose",
        body: "Set the terminal to 57600 while the target stays at 115200. Capture the output and read it. Note which bytes survive and which do not, and where the corruption starts in the frame.",
        check: "You can see the error accumulate toward the end of each byte.",
      },
      {
        title: "Distinguish the two failure modes",
        body: "Now disconnect the RX line entirely and capture again. Nothing arrives at all. Compare that with the garbage of the baud mismatch: silence is wiring, corruption is timing.",
        check: "You have both captures side by side and can name each cause.",
      },
    ],
    safety:
      "Do not connect the adapter's VCC to a powered target. If the target is 1.8 V, set the adapter to match before connecting anything.",
  },
  {
    labId: "uart-race",
    kit: ["oscilloscope", "usb-uart", "multimeter"],
    optional: ["saleae-logic", "function-gen"],
    intro: `A bootloader prints for about a second and then the console goes quiet forever. If you miss it, you get nothing, and the tool that catches it is a scope in single-shot mode with the trigger armed before the reset.

This lab is about capture discipline rather than decoding. You will arm the scope on a falling edge on the TX line, reset the target, and catch the first frame. Then you will do the same at an awkward timebase where a 115200 frame is only two divisions wide and the start bit is a single pixel.

Reading a frame from a scope is a skill with a fixed procedure: find the start bit, measure one bit interval with the cursors, then sample at 1.5, 2.5, 3.5 bit intervals and so on for eight bits. The digits are the bits, LSB first. It is slower than an analyser and it works when the analyser is not there.

The race part is the repetition. Ten resets, ten captures, and you should be able to read the revision byte out of each one without a decoder. That is the pace a real boot log runs at.`,
    wiring: {
      title: "Scope on the target's TX line",
      subtitle: "One probe, one ground clip, single-shot trigger.",
      left: {
        label: "Target UART header",
        pins: ["TX", "GND", "3V3"],
      },
      right: {
        label: "Scope CH1",
        pins: ["Probe tip", "Ground clip"],
      },
      connections: [
        { from: "TX", to: "Probe tip", color: "mint", label: "TX" },
        { from: "GND", to: "Ground clip", color: "azure", label: "0 V" },
      ],
      notes: [
        "Set the probe attenuation in the scope menu to 10x before you trust any reading.",
        "Trigger on falling edge, 1.5 V level, single shot, horizontal position at 20 percent so you see what preceded the frame.",
        "Keep the ground clip short. A long clip on a fast digital line shows ringing that is not in the circuit.",
      ],
    },
    setup: [
      {
        title: "Compensate the probe",
        body: "Clip the probe to the scope's calibration square wave and adjust the trimmer until the corner is square. Do this once per session; an uncompensated probe rounds every edge you are trying to measure.",
        check: "The calibration square has square corners.",
      },
      {
        title: "Set the vertical and horizontal scale",
        body: "CH1 to 1 V per division, DC coupling, 10x. Timebase to 50 microseconds per division. A 115200 frame of ten bits is about 87 microseconds, so it will occupy under two divisions: enough to read, small enough to fit.",
        check: "A flat line at 3.3 V, one division above centre.",
      },
      {
        title: "Arm the trigger and catch the boot",
        body: "Set the trigger to falling edge, single shot, then reset the target. The scope should stop with the frame on screen and the trigger marker at the start bit.",
        check: "A captured frame with a clean falling edge at the trigger point.",
      },
      {
        title: "Measure one bit",
        body: "Put cursors on the start bit's falling edge and the first data bit's transition, or measure across eight bits and divide. At 115200 the interval is 8.68 microseconds; at 9600 it is 104 microseconds.",
        check: "Your bit interval matches one over the baud rate within a few percent.",
      },
      {
        title: "Sample the middle of each bit",
        body: "Move the cursor to 1.5 bit intervals after the start edge and read the level: that is bit 0. Then 2.5 for bit 1, and so on to 8.5 for bit 7. Write the eight bits down LSB first and convert to hex.",
        check: "Your decoded byte matches what the console shows for the same line.",
      },
      {
        title: "Do it ten times",
        body: "Reset and capture ten times. Read the byte each time without the analyser. Time yourself. The point is not speed, it is that the procedure becomes automatic under pressure.",
        check: "Ten consecutive correct decodes.",
      },
    ],
    safety:
      "Scope grounds are earthed. Clip the ground only to the target's ground, never to a rail, and never probe a mains-referenced circuit.",
  },
];