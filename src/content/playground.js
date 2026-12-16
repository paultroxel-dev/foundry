// Content for the playground: the bus captures, diagnostic scenarios, boot
// chains, trace rounds, bench challenges and subsystem map. Data only.

export const PLAYGROUND = [
  {
    to: "/sandbox",
    label: "Free-form workbench",
    kicker: "sandbox",
    blurb:
      "A parts tray, one loop and a live readout. Nothing to solve: put parts in, watch the numbers move, save what you build.",
    minutes: 10,
  },
  {
    to: "/decode",
    label: "Capture decoder",
    kicker: "real data",
    blurb:
      "Bus frames pulled off a device, including the bits a generated waveform never shows. Name the address, the register and the value.",
    minutes: 6,
  },
  {
    to: "/diagnose",
    label: "Diagnostic scenarios",
    kicker: "bench reasoning",
    blurb:
      "A dead board, a meter and a clock. Every test costs time, so the shortest path to the cause is the score.",
    minutes: 12,
  },
  {
    to: "/datasheet",
    label: "Datasheet explorer",
    kicker: "timing",
    blurb:
      "Drag setup, hold and the clock period past the limit and watch the flop fail, with the failure mode named.",
    minutes: 6,
  },
  {
    to: "/explain",
    label: "Explain it back",
    kicker: "production",
    blurb:
      "Write a concept in your own words and get back the one gap you missed, instead of a paragraph of praise.",
    minutes: 4,
  },
  {
    to: "/boot-chain",
    label: "Build a boot chain",
    kicker: "ordering",
    blurb:
      "Put the boot stages in order, run it, and watch the cascade fail exactly where you misplaced one.",
    minutes: 6,
  },
  {
    to: "/trace-hunt",
    label: "Trace hunt",
    kicker: "side channel",
    blurb:
      "One leakage point in a power trace, buried in noise. Find the sample that actually carries the key byte.",
    minutes: 7,
  },
  {
    to: "/calculators",
    label: "Calculator bench",
    kicker: "live maths",
    blurb:
      "Dividers, RC, pull-ups and load budgets with the schematic updating as you type. Every lesson number lands here.",
    minutes: 5,
  },
  {
    to: "/map",
    label: "Subsystem map",
    kicker: "diagram",
    blurb:
      "Click a block of the board to jump straight to the lab, game or reference entry that covers it.",
    minutes: 3,
  },
  {
    to: "/bench-challenge",
    label: "Bench challenges",
    kicker: "measurement",
    blurb:
      "Read the instrument, enter the value, and get told which way you misread it. Log the good ones.",
    minutes: 8,
  },
  {
    to: "/playground/teardown",
    label: "Teardown bench",
    kicker: "identify",
    blurb:
      "A bare board with no silkscreen. Click every part to name it, then read what it does and what to probe first.",
    minutes: 8,
  },
  {
    to: "/playground/patch",
    label: "Patch bay",
    kicker: "build a chain",
    blurb:
      "Add a source, an amplifier, a filter and a converter, then move them around and watch the waveform and the noise budget change.",
    minutes: 10,
  },
  {
    to: "/playground/scope",
    label: "The lying instrument",
    kicker: "distrust it",
    blurb:
      "Six scope readings that are wrong because of a setting, not a fault. Name the mistake behind each one.",
    minutes: 7,
  },
  {
    to: "/playground/parts",
    label: "Parts bin",
    kicker: "meet the spec",
    blurb:
      "A real spec, a bin of parts and no partial credit. Pick a regulator, an inductor and a capacitor, and see which number breaks.",
    minutes: 9,
  },
  {
    to: "/playground/measure",
    label: "Measure it for real",
    kicker: "your own bench",
    blurb:
      "Tasks with a predicted number and a tolerance. Make the measurement on real hardware and type what your meter said.",
    minutes: 20,
  },
  {
    to: "/playground/fault",
    label: "Fault injection",
    kicker: "break the boot",
    blurb:
      "Aim a clock or voltage glitch at a secure boot, find the window where the check is skipped, then turn on the countermeasure.",
    minutes: 8,
  },
  {
    to: "/playground/daily",
    label: "Today's bench question",
    kicker: "one a day",
    blurb:
      "One scenario chosen by the date, the same for everyone. Answer it, read the reasoning, keep a streak.",
    minutes: 3,
  },
];

/* ---------------------------------------------------------------- sandbox --- */

export const PART_TYPES = [
  { id: "resistor", label: "resistor", values: [100, 220, 330, 470, 1000, 4700, 10000] },
  { id: "led", label: "LED" },
  { id: "diode", label: "diode" },
  { id: "switch", label: "switch" },
  { id: "capacitor", label: "capacitor", values: [1, 10, 100] },
];

export const SANDBOX_PRESETS = [
  {
    name: "LED and 220 Ω",
    volts: 5,
    parts: [
      { type: "switch", on: true },
      { type: "resistor", value: 220 },
      { type: "led" },
    ],
  },
  {
    name: "Two resistors, one loop",
    volts: 5,
    parts: [
      { type: "resistor", value: 1000 },
      { type: "resistor", value: 4700 },
    ],
  },
  {
    name: "RC charge",
    volts: 3.3,
    parts: [
      { type: "switch", on: true },
      { type: "resistor", value: 10000 },
      { type: "capacitor", value: 10 },
    ],
  },
];

/* ---------------------------------------------------------------- decode --- */

export const CAPTURES = [
  {
    id: "i2c-write",
    protocol: "I²C",
    device: "temperature sensor · 7-bit bus · register write",
    frame: ["S", "0x90", "ACK", "0x01", "ACK", "0x1F", "ACK", "P"],
    fields: [
      {
        label: "7-bit device address",
        answer: "0x48",
        hint: "the address travels in the top seven bits of the first byte",
      },
      { label: "register pointer", answer: "0x01" },
      { label: "value written", answer: "0x1F" },
    ],
    note: "0x90 shifted right by one is 0x48. The low bit is the read/write flag, and it reads 0 here, so the master is writing.",
  },
  {
    id: "i2c-read",
    protocol: "I²C",
    device: "same sensor · repeated start · register read",
    frame: ["S", "0x91", "ACK", "0x0A", "ACK", "Sr", "0x91", "ACK", "0x3C", "NACK", "P"],
    fields: [
      { label: "7-bit device address", answer: "0x48", hint: "0x91 has the flag set, the address is still the top seven bits" },
      { label: "register read", answer: "0x0A" },
      { label: "value returned", answer: "0x3C" },
    ],
    note: "A repeated start keeps the bus without releasing it, so the register pointer set in the write phase still applies. The master answers the last byte with NACK, which is how the slave knows to stop sending.",
  },
  {
    id: "spi-read",
    protocol: "SPI",
    device: "flash · mode 0 · command, address, data",
    frame: ["CS↓", "0x0B", "0x00", "0x00", "0x2A", "CS↑"],
    fields: [
      { label: "command byte", answer: "0x0B", hint: "the first byte out of the master is the command, and it comes before the address" },
      { label: "address", answer: "0x0000" },
      { label: "byte clocked back", answer: "0x2A" },
    ],
    note: "0x0B is fast read: the master sends the command, then three address bytes, then clocks dummy bytes until the device returns data. Everything is full duplex, so the data arrives on MISO while the master is still shifting 0x00 out.",
  },
  {
    id: "uart-frame",
    protocol: "UART",
    device: "8N1 · least significant bit first",
    frame: ["idle", "start 0", "1", "0", "1", "0", "1", "0", "1", "0", "stop 1"],
    fields: [
      { label: "data byte", answer: "0x55", hint: "the bits arrive least significant first, so read them right to left" },
      { label: "idle line level", answer: "high", hint: "a start bit is a falling edge away from idle" },
    ],
    note: "Bits 1,0,1,0,1,0,1,0 sent LSB first assemble to 0b01010101, which is 0x55. The line rests high; a single low bit is the start condition, and the stop bit returns the line to idle.",
  },
];

/* -------------------------------------------------------------- diagnose --- */

export const DIAGNOSES = [
  {
    id: "dead-board",
    title: "The board that draws nothing",
    symptom:
      "A fresh dev board, straight out of the bag. The power LED is dark, the host enumerates nothing, and the regulator is cold to the touch. You have a meter, a scope and a clock.",
    minutes: 20,
    tests: [
      { id: "vin", label: "Probe VIN at the barrel jack", cost: 1, result: "11.8 V, steady. The supply is fine." },
      { id: "reg-out", label: "Probe the 3V3 regulator output", cost: 2, result: "0.02 V. The rail never comes up." },
      { id: "reg-in", label: "Probe the regulator input", cost: 1, result: "11.8 V at the input pin. The part has power." },
      { id: "en", label: "Probe the regulator enable pin", cost: 1, result: "0.0 V, and it stays there. Something holds it low." },
      { id: "fuse", label: "Check the polyfuse continuity", cost: 2, result: "0.4 Ω. Intact." },
      { id: "short", label: "Measure 3V3 to ground", cost: 2, result: "1.9 kΩ. No hard short on the rail." },
      { id: "led", label: "Check the power LED polarity", cost: 2, result: "Cathode to ground, anode to 3V3 through 1 kΩ. Correct, and dark only because 3V3 is dead." },
    ],
    causes: [
      { id: "en", label: "Enable pin never asserted", correct: true, note: "The rail is healthy at the input and dead at the output, with the enable held at 0 V. Nothing else in the chain can explain both." },
      { id: "reg", label: "Regulator failed open", correct: false, note: "Possible, but you never tested whether the part was told to turn on. A dead enable and a dead regulator look identical at the output." },
      { id: "short", label: "Short on the 3V3 rail", correct: false, note: "You measured 1.9 kΩ to ground. A short that kills a rail reads in the tens of ohms." },
      { id: "supply", label: "Supply too weak", correct: false, note: "11.8 V at the jack, and no sag when probed. The supply is not the problem." },
    ],
  },
  {
    id: "flaky-boot",
    title: "Boots cold, dies warm",
    symptom:
      "The board boots every time from cold and fails about one time in three once it has been running for a minute. The failure is always the same: the bootloader reports an image hash mismatch, then retries and succeeds.",
    minutes: 18,
    tests: [
      { id: "hash", label: "Compare the stored hash against a known-good image", cost: 3, result: "Identical. The image in flash is the image you signed." },
      { id: "flash-read", label: "Re-read the same flash block ten times", cost: 2, result: "Two of the ten reads differ, always in the same 16-byte window." },
      { id: "rail", label: "Scope the 3V3 rail during a read burst", cost: 2, result: "A 180 mV dip that tracks the read burst exactly." },
      { id: "clock", label: "Scope the SPI clock at 60 °C", cost: 2, result: "The clock is clean, but the read data setup time collapses as the part warms." },
      { id: "pullup", label: "Measure the flash CS pull-up at temperature", cost: 1, result: "10 kΩ at 22 °C, 41 kΩ at 60 °C. It is drifting with heat." },
    ],
    causes: [
      { id: "pullup", label: "Pull-up drifting with temperature", correct: true, note: "A pull-up that rises with temperature slows the edge, which eats the setup time into the flash part and corrupts the same window every burst. The image was never wrong." },
      { id: "image", label: "The signed image is corrupt", correct: false, note: "You compared it against a known-good image and it matched. The hash mismatch is a symptom of a bad read, not a bad write." },
      { id: "regulator", label: "Regulator sagging under load", correct: false, note: "The 180 mV dip is real, but it tracks the burst and the part still reads correctly most of the time. The timing collapse is the tighter explanation." },
      { id: "flash", label: "Flash worn out", correct: false, note: "Wear shows up as write failures and bit rot in stable reads, not as a burst-synchronous window that only appears when warm." },
    ],
  },
];

/* ------------------------------------------------------------- boot chain --- */

export const BOOT_CASES = [
  {
    id: "mcu",
    title: "Cold boot on an MCU",
    blurb: "Six stages between power-on and main(). Order them and run it.",
    stages: [
      { id: "reset", label: "fetch the reset vector" },
      { id: "clock", label: "start the clock tree" },
      { id: "sram", label: "initialise the SRAM sections" },
      { id: "loader", label: "run the bootloader" },
      { id: "verify", label: "verify the application image" },
      { id: "jump", label: "jump into the application" },
    ],
    failure: {
      reset: "no vector fetch, so the core sits at address zero with an undefined stack pointer.",
      clock: "the core runs from an uncalibrated internal oscillator, and every timing-dependent init after this is wrong.",
      sram: "the .data and .bss sections are never copied, so every global starts at whatever was in SRAM.",
      loader: "the bootloader runs before the machine it needs exists, and it faults on its first stack push.",
      verify: "the image is verified after it has already been trusted, which is the same as not verifying it.",
      jump: "control jumps into an application that has not been verified, so the chain of trust ends here.",
    },
  },
  {
    id: "secure",
    title: "A secure boot chain",
    blurb: "The same ordering problem, with a key and a rollback counter in it.",
    stages: [
      { id: "rom", label: "execute the immutable ROM" },
      { id: "otp", label: "read the root key from OTP" },
      { id: "hash", label: "hash the first-stage image" },
      { id: "sig", label: "verify the signature over that hash" },
      { id: "rollback", label: "check the rollback counter" },
      { id: "handoff", label: "hand control to the verified stage" },
    ],
    failure: {
      rom: "the chain has no root, so every later check is trusting whatever ran before it.",
      otp: "the key is read before the ROM has established that it is the ROM, which is exactly the assumption an attacker breaks.",
      hash: "the image is hashed before the key that authenticates the hash exists.",
      sig: "the signature is checked without a hash of the current image, so it authenticates nothing.",
      rollback: "an old but validly signed image is accepted, which is a downgrade attack with extra steps.",
      handoff: "control is handed over before the checks that justify handing it over.",
    },
  },
];

/* ------------------------------------------------------------ trace hunt --- */

export const TRACE_ROUNDS = [
  {
    id: "sbox",
    label: "round 1 · S-box lookup",
    leak: 9,
    hint: "the leak tracks the bus write, not the arithmetic",
    explain:
      "The single tall sample is the S-box table write. Every other sample carries the arithmetic, which is constant-time here and leaks nothing about the key.",
    samples: [4, 5, 4, 6, 5, 4, 5, 6, 5, 34, 5, 4, 6, 5, 4, 5],
  },
  {
    id: "hamming",
    label: "round 2 · Hamming weight",
    leak: 5,
    hint: "count the bits set in the value, then look for the sample that scales with it",
    explain:
      "The sample at index 5 rises and falls with the number of set bits in the intermediate value. That is the Hamming weight model doing its job, and it is why a masked implementation needs a different model.",
    samples: [6, 7, 6, 8, 7, 29, 7, 6, 8, 7, 6, 7, 8, 6, 7, 6],
  },
  {
    id: "glitch",
    label: "round 3 · glitch response",
    leak: 12,
    hint: "the failure is the spike, not the plateau",
    explain:
      "The spike at index 12 is the moment the glitch lands and the check is skipped. Everything before it is the normal instruction stream, and everything after it is the effect.",
    samples: [5, 5, 6, 5, 5, 6, 5, 5, 6, 5, 5, 6, 31, 6, 5, 5],
  },
];

/* -------------------------------------------------------- bench challenge --- */

export const BENCH_CHALLENGES = [
  {
    id: "attenuation",
    title: "Probe attenuation",
    instrument: "scope",
    reading: "3.30 V",
    setup: "A 10× probe is clipped to a rail and plugged into a 1× scope input.",
    question: "What is the voltage at the probe tip?",
    unit: "V",
    expected: 33,
    tolerance: 0.6,
    misread: { value: 3.3, why: "that is the scope's reading, not the tip. A 10× probe divides by ten, so multiply by ten." },
    hint: "the probe divides, the scope does not know it is there",
  },
  {
    id: "shunt",
    title: "Shunt current",
    instrument: "dmm",
    reading: "41.2 mV",
    setup: "A 10 mΩ shunt sits in the ground return of a 5 V rail, measured across the shunt.",
    question: "What current is flowing?",
    unit: "A",
    expected: 4.12,
    tolerance: 0.1,
    misread: { value: 0.412, why: "that is milliamps read as amps. 41.2 mV across 10 mΩ is 4.12 A, not 0.41 A." },
    hint: "I = V / R, and 10 mΩ is 0.01 Ω",
  },
  {
    id: "timebase",
    title: "Reading a timebase",
    instrument: "scope",
    reading: "2.4 divisions",
    setup: "The horizontal scale is 500 µs per division and the cursor spans 2.4 divisions.",
    question: "What time does the cursor span?",
    unit: "ms",
    expected: 1.2,
    tolerance: 0.05,
    misread: { value: 1200, why: "that is microseconds. 2.4 divisions at 500 µs is 1200 µs, which is 1.2 ms." },
    hint: "divisions × seconds per division, then convert",
  },
  {
    id: "baud",
    title: "Baud from a bit width",
    instrument: "scope",
    reading: "8.68 µs",
    setup: "One UART bit measures 8.68 µs on the scope.",
    question: "What baud rate is the link running?",
    unit: "baud",
    expected: 115200,
    tolerance: 2000,
    misread: { value: 1152, why: "off by a factor of a hundred: 1 / 8.68 µs is about 115 200 bit/s." },
    hint: "baud is one over the bit period",
  },
];

/* ---------------------------------------------------------- subsystem map --- */

export const SUBSYSTEMS = [
  {
    id: "power",
    label: "Power",
    x: 10,
    y: 12,
    w: 132,
    h: 54,
    blurb:
      "Regulators, rails, sequencing and the polyfuse. Where a board that draws nothing usually starts, and where a droop turns into a data error two blocks away.",
    links: [
      { to: "/games/$gameId", params: { gameId: "ohms-ordeal" }, label: "Game · Ohm's Ordeal" },
      { to: "/calculators", label: "Calculator · divider and load budget" },
      { to: "/compendium", label: "Reference · power and grounding" },
    ],
  },
  {
    id: "clock",
    label: "Clock & reset",
    x: 158,
    y: 12,
    w: 132,
    h: 54,
    blurb:
      "Oscillators, PLLs, the reset supervisor and every timing margin that follows from them. Glitching lives here.",
    links: [
      { to: "/games/$gameId", params: { gameId: "clock-crawl" }, label: "Game · Clock Crawl" },
      { to: "/labs/$labId", params: { labId: "glitch-window" }, label: "Lab · glitch window" },
      { to: "/datasheet", label: "Explorer · setup and hold" },
    ],
  },
  {
    id: "debug",
    label: "Debug port",
    x: 306,
    y: 12,
    w: 132,
    h: 54,
    blurb:
      "SWD, JTAG and the UART you were not supposed to find. Usually the fastest way in, and always the first thing to disable in production.",
    links: [
      { to: "/labs/$labId", params: { labId: "spi-decode" }, label: "Lab · SPI decode" },
      { to: "/games/$gameId", params: { gameId: "bus-whisperer" }, label: "Game · Bus Whisperer" },
      { to: "/sops", label: "Procedures · SWD and clips" },
    ],
  },
  {
    id: "boot",
    label: "Boot storage",
    x: 10,
    y: 84,
    w: 132,
    h: 54,
    blurb:
      "Flash, eMMC, the image that gets verified and the stage that verifies it. Extraction, replay and rollback all meet here.",
    links: [
      { to: "/boot-chain", label: "Playground · build a boot chain" },
      { to: "/labs/$labId", params: { labId: "stack-smash" }, label: "Lab · stack smash" },
      { to: "/games/$gameId", params: { gameId: "heap-siege" }, label: "Game · Heap Siege" },
    ],
  },
  {
    id: "bus",
    label: "Bus fabric",
    x: 158,
    y: 84,
    w: 132,
    h: 54,
    blurb:
      "I²C, SPI and the internal interconnect. Every capture is a story about who is allowed to talk and when.",
    links: [
      { to: "/decode", label: "Playground · decode a capture" },
      { to: "/games/$gameId", params: { gameId: "i2c-inferno" }, label: "Game · I²C Inferno" },
      { to: "/compendium", label: "Reference · bus protocols" },
    ],
  },
  {
    id: "secret",
    label: "Key storage",
    x: 306,
    y: 84,
    w: 132,
    h: 54,
    blurb:
      "OTP, secure elements and the side channel that reads them anyway. Power and EM are the probe; the model is the attack.",
    links: [
      { to: "/trace-hunt", label: "Playground · trace hunt" },
      { to: "/labs/$labId", params: { labId: "power-trace-cpa" }, label: "Lab · power trace CPA" },
      { to: "/games/$gameId", params: { gameId: "trace-hunter" }, label: "Game · Trace Hunter" },
    ],
  },
];