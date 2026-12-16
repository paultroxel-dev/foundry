export const LABS_EXTRA = [
  {
    id: "uart-race",
    title: "UART Decode Race",
    category: "hardware",
    simulator: "uartrace",
    difficulty: "Intro",
    minutes: 12,
    blurb: "A byte arrives one bit at a time and the clock is running. Read the frame before it resets.",
    brief: `Reading a UART frame by eye is a party trick until the day a console is printing a boot log and you need to know which byte is the revision. Then it is the difference between ten minutes and an hour.

This bench drops a frame on you one bit at a time, at a rate you choose, and asks for the byte. There is no decoder. You read the start bit, you read the eight data bits LSB first, and you type the hex.

The race exists because that is the real condition: a bootloader prints for a second and then the console goes quiet.`,
    objectives: [
      "Read a UART frame from the waveform without a decoder",
      "Convert a bit pattern to hex in your head, LSB first",
      "Explain why a wrong baud rate corrupts the last bit before the first",
    ],
    steps: [
      "Start at the slowest speed and read five frames correctly in a row.",
      "Move to the fastest speed and note which part of the frame you keep misreading.",
      "Cover the bit labels, decode a frame, then check yourself against the answer.",
    ],
    config: { baud: 115200 },
  },
  {
    id: "jtag-discovery",
    title: "JTAG Pin Discovery",
    category: "hardware",
    simulator: "jtag",
    difficulty: "Core",
    minutes: 16,
    blurb: "Ten unlabeled pads. Probe each one and work out which is clock, which is data, and which is ground.",
    brief: `An unlabeled debug header is the most common starting point on real hardware. You have a multimeter, a scope, and a pinout you have to derive rather than look up.

This bench gives you a 2x5 header with the roles hidden. Probe a pin and you get one physical observation: continuity to ground, a steady rail, a clock, a line that idles high and moves. From those observations you assign the roles.

Get all six assignments right and the TAP opens.`,
    objectives: [
      "Derive a pinout from electrical observations alone",
      "Distinguish a driven clock from a data line",
      "Recognise why ground must be found first",
    ],
    steps: [
      "Probe every pin before assigning anything. Write the observations down.",
      "Assign ground and the rail first; everything else is relative to them.",
      "Submit, then read the explanation for whichever pin you got wrong.",
    ],
    config: {},
  },
  {
    id: "heap-spray",
    title: "Heap Chunks and Tcache",
    category: "firmware",
    simulator: "heap",
    difficulty: "Advanced",
    minutes: 18,
    blurb: "Allocate, overflow, free. Watch a size field and a forward pointer become an arbitrary write.",
    brief: `The heap is a data structure you can corrupt on purpose. Every allocation has a header next to it, and every free chunk is linked into a list by pointers stored inside the chunk itself.

This bench lets you allocate a few chunks, write past the end of one, and free them. The chunk table updates as the header changes, and the status line tells you what the allocator did with the corrupted metadata.

Work through the three outcomes: a clean free, a corrupted size that the next allocation inherits, and a poisoned tcache entry that hands you a pointer you chose.`,
    objectives: [
      "Read a chunk header and identify size and in-use flag",
      "Explain what unlink writes and why controlling both pointers is powerful",
      "Describe why a tcache entry is a stronger primitive than a size corruption",
    ],
    steps: [
      "Allocate three chunks and free the middle one. Note that the free chunk's first bytes now hold a pointer.",
      "Write 24 bytes into chunk A and free B. Read the status line: the size field changed.",
      "Write a chosen address into the freed chunk's forward pointer and allocate again. Note where the next allocation lands.",
    ],
    config: {},
  },
  {
    id: "wiring-canvas",
    title: "Wiring Canvas",
    category: "hardware",
    simulator: "wiring",
    difficulty: "Intro",
    minutes: 12,
    blurb: "Connect an adapter to a target pad by pad, then power it on and find out what you got wrong.",
    brief: `Most dead boards on a bench died from a wiring mistake, not from a firmware bug. Ground on the wrong pad, TX into TX, 5 V into a 3.3 V rail.

This canvas gives you an adapter and a target. Click a pin on the adapter, then a pad on the target, and a wire appears. Power on when you think it is right, and the bench tells you which connection is wrong and what it would have done to the hardware.

Do it until you can wire a console without thinking about it.`,
    objectives: [
      "Wire ground and a single signal lead before anything else",
      "Explain why TX goes to RX and not to TX",
      "Recognise the damage a 5 V adapter does to a 1.8 V target",
    ],
    steps: [
      "Wire only ground and the adapter's RX to the target's TX, then power on.",
      "Add the reverse path and confirm the link is bidirectional.",
      "Deliberately connect TX to TX and read what the bench says happens.",
    ],
    config: {},
  },
  {
    id: "scope-playground",
    title: "Scope Playground",
    category: "circuits",
    simulator: "scope",
    difficulty: "Core",
    minutes: 15,
    blurb: "Trigger, timebase, coupling and probe loading, on a signal that punishes every wrong setting.",
    brief: `An oscilloscope is four decisions: where to trigger, how fast to sweep, how much to amplify, and whether to block DC. Every bad measurement on a bench is one of those four set wrong.

This playground draws the signal you would actually see given your settings. Set the sample rate too low and the waveform aliases into a lie. Set the vertical gain too high and the signal clips off the screen. Trigger on the wrong edge and it slides.

Find the settings that produce a stable, unclipped, correctly represented waveform, and note the number of settings that had to change.`,
    objectives: [
      "Predict the effect of each scope control before changing it",
      "Recognise aliasing as an artefact of sample rate, not of the circuit",
      "Explain why AC coupling hides a DC offset and misleads a duty cycle measurement",
    ],
    steps: [
      "Start from the default settings and capture the waveform. Note what is wrong with it.",
      "Raise the sample rate until the shape stops changing. That is your minimum.",
      "Switch to AC coupling and note what disappears from the display and what the measurement now reports.",
    ],
    config: {},
  },
];