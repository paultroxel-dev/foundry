// Hardware-security labs, part three: the areas that had only one lab each.
// Every one of them is a full bench session with five steps and five
// exercises, so the category has depth rather than a single demonstration.
export const HARDWARE_C_LABS = [
  {
    id: "i2c-eeprom-dump",
    title: "I2C EEPROM Identification and Dump",
    category: "hardware",
    simulator: "bus",
    difficulty: "Core",
    minutes: 40,
    blurb: "Find the bus, scan the addresses, identify the part and pull a full dump you can verify.",
    brief: `An I2C EEPROM is the friendliest target on any board: two wires, a documented protocol, and a memory map you can read without unlocking anything. It is also where most people learn to use a bus tool properly.

The lab goes from finding the pins to verifying the dump, including the two mistakes that cost the most time: writing to a device that is still being driven by its own CPU, and trusting a dump you have not read back.`,
    objectives: [
      "Identify SDA, SCL and ground on an unknown board",
      "Scan the bus and decode a 24-series address",
      "Take a dump and prove it is correct by reading it back",
    ],
    steps: [
      "With the board unpowered, find ground by continuity and identify the two pull-up resistors that mark SDA and SCL.",
      "Power the board and confirm both lines idle high at the rail voltage with a meter.",
      "Connect the bus tool with ground first, then SDA and SCL, and scan every address from 0x08 to 0x77.",
      "Read the device ID or the first sixteen bytes and match the response against a 24-series datasheet.",
      "Dump the whole device, read it back a second time, and compare the two files byte for byte.",
    ],
    config: {},
  },
  {
    id: "otp-fuses",
    title: "OTP Fuses, Lock Bits and the Map",
    category: "firmware",
    simulator: "bus",
    difficulty: "Advanced",
    minutes: 45,
    blurb: "Read the one-time-programmable fuses before you touch them: they are the device's permanent memory of its own policy.",
    brief: `Every secure microcontroller has a row of fuses that decide what the chip is allowed to do: whether debug is enabled, whether the boot ROM verifies signatures, whether a key is readable, whether the part can be re-flashed at all. They are one-time-programmable, which means reading them is safe and writing them is permanent.

This lab reads a fuse map from a target, decodes the security-relevant bits, and then works through what each bit would change. The point is to build the habit of reading before writing, because the one mistake in this lab cannot be undone.`,
    objectives: [
      "Read a fuse map without modifying the device",
      "Decode the debug-lock and boot-verify bits",
      "Explain what each fuse would change if it were programmed",
    ],
    steps: [
      "Connect the programmer and read the current fuse values, saving them to a file before anything else.",
      "Identify the lock bits and the debug-enable bit from the datasheet's fuse table.",
      "Decode the boot configuration bits and state whether signature verification is on.",
      "List every fuse you would have to change to disable debug, and the order you would change them in.",
      "Write down the recovery path for each change, or state that there is none.",
    ],
    config: {},
  },
  {
    id: "clock-glitch",
    title: "Clock Glitching a Comparison",
    category: "hardware",
    simulator: "glitch",
    difficulty: "Advanced",
    minutes: 50,
    blurb: "Insert one narrow clock pulse and watch a password check pass with the wrong password.",
    brief: `A clock glitch is a timing violation you manufacture. Insert a single short clock pulse and the CPU executes an instruction with an operand that had not arrived, which means a comparison can return the wrong answer for one cycle.

The lab uses a target whose loop compares a byte and branches. You sweep the offset and the width of the glitch and record which combinations produce a pass. The success window is contiguous and narrow, and finding it is a matter of sweeping methodically rather than hoping.`,
    objectives: [
      "Sweep glitch offset and width and record the success window",
      "Explain the pass as a setup violation, not as a bug in the target",
      "Measure how stable the window is across resets",
    ],
    steps: [
      "Run the target normally and record the correct-password and wrong-password responses.",
      "Sweep the glitch offset across one clock period with a fixed width and record where the target resets or hangs.",
      "Narrow to the region where the wrong password is accepted and record the width at which it first works.",
      "Repeat the successful setting ten times across resets and count the passes.",
      "Explain the pass in terms of the branch that was skipped, and state the countermeasure.",
    ],
    config: {},
  },
  {
    id: "secure-boot-verify",
    title: "Verifying a Secure Boot Chain by Hand",
    category: "firmware",
    simulator: "bus",
    difficulty: "Advanced",
    minutes: 45,
    blurb: "Pull the boot image apart, hash it yourself, and find out what the signature actually covers.",
    brief: `A signature is a claim about a byte range. The interesting question is never whether the cryptography is sound, it is which bytes the signature covers and where the key that verifies it comes from.

This lab takes an image from a real device, locates the header, recomputes the hash over the region the header says is signed, and checks the signature against the key in the image. Then it modifies one byte outside the signed region and shows the chain still verifying, which is the finding.`,
    objectives: [
      "Locate a boot image header and read the signed range from it",
      "Recompute the hash and verify the signature independently",
      "Find an unsigned field that affects what gets executed",
    ],
    steps: [
      "Dump the boot partition and identify the header by its magic bytes.",
      "Parse the header fields: image length, hash algorithm, signed range and key identifier.",
      "Recompute the hash over exactly the signed range and compare it with the stored value.",
      "Verify the signature with the public key found in the image or in the fuses.",
      "Change one byte in an unsigned field that the loader acts on and show that verification still passes.",
    ],
    config: {},
  },
  {
    id: "rng-entropy",
    title: "Testing a Device's Randomness",
    category: "sidechannel",
    simulator: "sidechannel",
    difficulty: "Advanced",
    minutes: 40,
    blurb: "Collect bytes from a target's RNG and find the bias that turns a 128-bit key into a 40-bit one.",
    brief: `Randomness fails quietly. A generator with a stuck bit still produces plausible-looking bytes, and a key derived from it is shorter than its length suggests by exactly the entropy that is missing.

The lab collects a few thousand bytes from a target, tests them for bias and correlation, and computes the effective entropy. A single bit that is always zero removes one bit per byte, which turns 128 bits into 112, and two correlated bytes are worse than that.`,
    objectives: [
      "Collect a sample and test it for bias and serial correlation",
      "Compute effective entropy from the observed distribution",
      "Explain why a stuck bit is a key-length reduction, not a cosmetic flaw",
    ],
    steps: [
      "Capture 4096 bytes from the target's random source over serial and save them to a file.",
      "Count the frequency of each byte value and of each bit position, and look for stuck bits.",
      "Test for serial correlation between consecutive bytes and record the coefficient.",
      "Compute the effective entropy per byte from the observed distribution.",
      "State the effective key length for a 128-bit key drawn from that source.",
    ],
    config: {},
  },
];

export const HARDWARE_C_LAB_STEPS = {
  "i2c-eeprom-dump": [
    {
      kind: "choice",
      q: "Both SDA and SCL idle high at 3.3 V. What does that tell you?",
      options: [
        "The pull-ups are present and the bus is not being held low by a device",
        "The bus is shorted",
        "The device is asleep",
        "Nothing: idle level is meaningless",
      ],
      answer: 0,
      why: "I2C is open-drain with pull-ups, so idle high is the expected state. A line stuck low means a device is holding it or the pull-up is missing.",
    },
    {
      kind: "choice",
      q: "A scan finds a device at 0x50. What part is it most likely to be?",
      options: ["A 24-series EEPROM", "A temperature sensor", "An OLED display", "A real-time clock"],
      answer: 0,
      why: "0x50 to 0x57 is the 24Cxx EEPROM range. Address decoding is the fastest identification you will ever do.",
    },
    {
      kind: "choice",
      q: "The dump reads all 0xFF. What is the most likely cause?",
      options: [
        "The device is not responding, or the write protect is set, or you are reading the wrong address",
        "The memory is empty",
        "The tool is broken",
        "The bus speed is too low",
      ],
      answer: 0,
      why: "0xFF is what a floating bus returns. Check the address, the acknowledge bit, and whether the target's CPU is still driving the bus.",
    },
    {
      kind: "dial",
      q: "A 24C256 holds 32 kilobytes. Set the number of bytes you expect in the dump.",
      target: 32768,
      tol: 100,
      unit: "bytes",
      min: 0,
      max: 65536,
      step: 256,
      why: "256 kbit is 32 kB. Sizes are quoted in bits in every datasheet, which is a permanent source of off-by-eight errors.",
    },
    {
      kind: "note",
      q: "Why do you read the device twice and compare?",
      answer: "Because a single read can be corrupted by a marginal connection, and a comparison is the only proof that the dump matches the part.",
      why: "A dump you have not verified is a rumour. Two identical reads, or a checksum against the datasheet, is proof.",
    },
  ],
  "otp-fuses": [
    {
      kind: "choice",
      q: "Why is reading the fuses safe but writing them dangerous?",
      options: [
        "They are one-time-programmable: a written bit cannot be cleared",
        "Reading uses a different voltage",
        "Writing requires a password",
        "They are stored in RAM",
      ],
      answer: 0,
      why: "An OTP bit is a blown fuse. Programming it is permanent, and a wrong lock bit can brick the part for your purposes.",
    },
    {
      kind: "choice",
      q: "The debug-lock bit reads 0. What does that mean?",
      options: [
        "Debug is not locked, so the port is likely usable",
        "Debug is locked",
        "The fuse is unreadable",
        "The part is in reset",
      ],
      answer: 0,
      why: "Conventions vary by vendor, so always read the datasheet's polarity. On most parts a 0 means unprogrammed, which means open.",
    },
    {
      kind: "choice",
      q: "You program the debug-lock fuse on a part you still need to develop on. What happens?",
      options: [
        "The debug port stops working and, on many parts, the flash is erased and unreadable",
        "Nothing until the next reset",
        "The part runs slower",
        "Only the read-back is blocked",
      ],
      answer: 0,
      why: "Locking is designed to be irreversible. Some parts erase on lock, so the act of locking destroys the firmware you were debugging.",
    },
    {
      kind: "dial",
      q: "A fuse row is 32 bits and the lock region is the top 4 bits. Set the mask for those bits in hex.",
      target: 240,
      tol: 0,
      unit: "0xF0",
      min: 0,
      max: 255,
      step: 1,
      why: "Four bits at the top of a byte is 0xF0. Masks are how you change one field without disturbing its neighbours.",
    },
    {
      kind: "note",
      q: "What is the first thing you do before writing any fuse?",
      answer: "Read and save the current fuse values to a file, so you can see exactly what the device was before you changed it.",
      why: "You cannot undo a fuse, but you can document it. The saved map is the only record of the original state.",
    },
  ],
  "clock-glitch": [
    {
      kind: "choice",
      q: "What does a clock glitch actually do to the target?",
      options: [
        "Shortens one clock period, so an instruction samples data that has not arrived",
        "Raises the supply voltage",
        "Erases the flash",
        "Resets the core",
      ],
      answer: 0,
      why: "It is a manufactured setup violation. The core executes, but with the wrong operand, and a comparison can return the wrong answer.",
    },
    {
      kind: "dial",
      q: "The target runs at 10 MHz. Set one clock period in nanoseconds.",
      target: 100,
      tol: 2,
      unit: "ns",
      min: 1,
      max: 500,
      step: 1,
      why: "1/10 MHz is 100 ns. The glitch offset is swept inside that window, which is why the resolution matters.",
    },
    {
      kind: "choice",
      q: "The success window is contiguous, about 8 ns wide. What does that imply?",
      options: [
        "You can find it by sweeping, and it will drift with temperature and voltage",
        "It will work at any offset",
        "It is random each run",
        "The target is broken",
      ],
      answer: 0,
      why: "A contiguous window means systematic behaviour. Drift is why a working glitch needs a calibration step at the start of every run.",
    },
    {
      kind: "choice",
      q: "Which countermeasure directly addresses this attack?",
      options: [
        "A clock monitor that resets the core on an out-of-spec period",
        "Encrypting the firmware",
        "A longer password",
        "Disabling the UART",
      ],
      answer: 0,
      why: "Fault injection is defeated by detecting the fault, not by hiding the data. Redundancy and monitors, not secrecy.",
    },
    {
      kind: "note",
      q: "Why do you record a pass rate rather than a single success?",
      answer: "Because a single pass can be luck; the rate tells you how stable the window is and whether the attack is repeatable.",
      why: "Ten passes out of ten is an attack. One out of ten is a coincidence you have not explained.",
    },
  ],
  "secure-boot-verify": [
    {
      kind: "choice",
      q: "The signature verifies. What have you actually proven?",
      options: [
        "That the signed range is unmodified and came from the holder of the key",
        "That the whole image is safe",
        "That the device is genuine",
        "That the firmware has no bugs",
      ],
      answer: 0,
      why: "Only the signed range is covered. Everything outside it, including fields the loader reads, is unprotected.",
    },
    {
      kind: "choice",
      q: "You change a byte in an unsigned length field and verification still passes. Why?",
      options: [
        "The signature covers a defined range, and that field is outside it",
        "The hash is broken",
        "The key is wrong",
        "The change was too small",
      ],
      answer: 0,
      why: "This is the classic secure-boot finding: a signed payload with an unsigned pointer to it. The loader acts on the pointer.",
    },
    {
      kind: "choice",
      q: "Where must the verification key live for the chain to mean anything?",
      options: [
        "Somewhere the attacker cannot rewrite: ROM, fuses, or a locked region",
        "In the image header",
        "In the flash filesystem",
        "On the SD card",
      ],
      answer: 0,
      why: "A key stored beside the image is a key the attacker can replace along with the image. The anchor is the whole design.",
    },
    {
      kind: "dial",
      q: "Set the SHA-256 digest size in bytes.",
      target: 32,
      tol: 0,
      unit: "bytes",
      min: 8,
      max: 64,
      step: 1,
      why: "256 bits is 32 bytes, usually printed as 64 hex characters. Digest sizes are quoted in bits and stored in bytes.",
    },
    {
      kind: "note",
      q: "Write the four questions you ask of every link in a boot chain.",
      answer: "What is verified, with what key, from where is the key read, and what happens on failure.",
      why: "Anything that does not fail closed is a vulnerability. The four questions find that in a minute.",
    },
  ],
  "rng-entropy": [
    {
      kind: "choice",
      q: "Bit 7 of every byte you collect is always 0. What is the effective entropy per byte?",
      options: ["7 bits", "8 bits", "0 bits", "It cannot be measured"],
      answer: 0,
      why: "One stuck bit removes exactly one bit of entropy. A 128-bit key from that source is a 112-bit key.",
    },
    {
      kind: "dial",
      q: "Set the effective key length in bits for a 16-byte key drawn from that source.",
      target: 112,
      tol: 1,
      unit: "bits",
      min: 0,
      max: 128,
      step: 1,
      why: "16 bytes × 7 bits = 112. Brute force cost halves for every bit removed, which is why a stuck bit is a finding.",
    },
    {
      kind: "choice",
      q: "The byte histogram looks uniform but consecutive bytes are correlated. Is the generator healthy?",
      options: [
        "No: correlation means the next byte is predictable from the last",
        "Yes: uniform is all that matters",
        "Only if the mean is right",
        "Cannot say",
      ],
      answer: 0,
      why: "Uniform marginals with correlated serial dependence is a Markov chain, not randomness. The joint distribution is what matters.",
    },
    {
      kind: "choice",
      q: "Which of these is a real-world failure mode of an embedded RNG?",
      options: [
        "Seeding from a fixed value at boot so the sequence repeats after power-up",
        "Generating too many bytes",
        "Using a hardware peripheral",
        "Running too slowly",
      ],
      answer: 0,
      why: "The generator is usually fine and the seed is the problem. Two devices with the same seed produce the same keys, which has broken real products.",
    },
    {
      kind: "note",
      q: "Why is 4096 bytes enough to find a stuck bit but not enough to certify a generator?",
      answer: "A stuck bit shows up immediately, but statistical quality needs far more data and a proper test suite before you can claim it is sound.",
      why: "Absence of an obvious flaw is not evidence of quality. Say what you tested and what it would have caught.",
    },
  ],
};

export const HARDWARE_C_LAB_EXTRAS = {
  "i2c-eeprom-dump": {
    diagram: "spi",
    prelab: `### The protocol in one paragraph

I2C is two open-drain wires with pull-ups. The master pulls SDA low while SCL is high to signal a start, sends a seven-bit address plus a read/write bit, and the addressed device pulls SDA low on the ninth clock to acknowledge. Then data bytes follow, each acknowledged, until a stop condition. Every device on the bus sees every byte; only the addressed one responds.

That open-drain arrangement is why the lines idle high and why two devices talking at once corrupts the bus rather than damaging anything. It is also why a stuck-low line means a device is holding it, which is usually a target that is still running.

### Reading an EEPROM safely

The device's own CPU may be using the bus. Writing to an EEPROM while the target is running can corrupt the target's data or your dump. Two options: hold the target in reset while you read, or read only, never write, and accept that the target may interleave its own transactions. The first is correct; the second is what people do at 2 a.m.

### Verification is the lab

A dump is a claim. Read it twice and compare, or compute a checksum and compare it with a second read. A single read with a marginal clip gives you a plausible file with a few corrupted bytes, and you will build an analysis on top of it.

### Before you start

Find ground, then find the pull-ups. Do not connect anything until you can point at the two signal lines and say which is which.`,
    measurements: [
      { label: "SDA idle voltage", unit: "V" },
      { label: "SCL idle voltage", unit: "V" },
      { label: "Device address found", unit: "hex" },
      { label: "Device size", unit: "bytes" },
      { label: "First 16 bytes", unit: "hex" },
      { label: "Dump checksum", unit: "hex" },
      { label: "Second read matches", unit: "yes/no" },
    ],
  },
  "otp-fuses": {
    diagram: "spi",
    prelab: `### What a fuse is

An OTP bit is a physical structure that can be blown once: a polysilicon link, an antifuse, or a charge stored in a floating gate with no erase path. Reading it is harmless. Writing it is permanent, and on some parts writing the wrong bit disables the debug port and erases the flash in the same operation.

Fuses usually encode several unrelated policies in one word: boot source, debug lock, watchdog enable, brown-out level, signature enforcement, and sometimes a customer key hash. The datasheet's fuse table is the only authority on which bit is which, and its polarity convention differs between vendors.

### Why read before write

Because the map you are about to change is the only record of the device's original policy. Read it, save it, decode it, and write down what each bit means. If you then decide to change something, you know exactly what you are trading away.

### What a lock actually costs

On most secure parts, locking debug does not just close the port: it invalidates the flash read path, so the firmware you were working on becomes unreadable by you as well. Some parts erase on lock. Either way, a locked development board is a brick for development purposes, and the recovery path is a new board.

### Before you start

Open the datasheet's fuse table before you connect the programmer, and write the polarity convention at the top of your notes.`,
    measurements: [
      { label: "Fuse word 0", unit: "hex" },
      { label: "Fuse word 1", unit: "hex" },
      { label: "Fuse word 2", unit: "hex" },
      { label: "Debug lock bit state", unit: "0/1" },
      { label: "Boot verify bit state", unit: "0/1" },
      { label: "Saved fuse file name", unit: "text" },
    ],
  },
  "clock-glitch": {
    diagram: "glitch",
    prelab: `### The mechanism, exactly

A clock glitch inserts an extra edge early in a cycle. The logic that was supposed to have a full period now has a fraction of one, so a value that was still propagating gets sampled. If that value feeds a comparison, the comparison answers about a number that is not the one in the register.

Two parameters define the glitch: the offset from the trigger, which decides which instruction is affected, and the width, which decides how short the period becomes. Both are swept, and the result is a two-dimensional map of behaviour: normal, hang, reset, or pass.

### Why the window is contiguous

The affected instruction is at a fixed offset from the trigger, and the amount of timing violation grows smoothly as the width increases. So there is a range of widths that produce exactly the wrong comparison without producing a crash. That contiguity is what makes the attack tractable, and it is also why a countermeasure that randomises timing helps: it smears the window.

### Stability is the real work

A glitch that works once is an anecdote. The engineering is in making it work 99 times out of 100 across temperature and voltage, which needs calibration at the start of every run, a stable trigger, and a target whose loop is deterministic.

### Before you start

Predict the order in which the target will fail as you widen the glitch: wrong answer first, then hang, then reset. Then check.`,
    measurements: [
      { label: "Target clock frequency", unit: "MHz" },
      { label: "Clock period", unit: "ns" },
      { label: "Offset at first pass", unit: "ns" },
      { label: "Width at first pass", unit: "ns" },
      { label: "Pass rate over 10 resets", unit: "count" },
      { label: "Offset at first hang", unit: "ns" },
    ],
  },
  "secure-boot-verify": {
    diagram: "spi",
    prelab: `### The claim a signature makes

A signature says: these bytes, and only these bytes, were produced by someone holding the private key. Everything else is a design question. What range is signed, what the loader does with fields outside it, where the verifying key comes from, and what happens when verification fails.

Most real findings live in the gap between those answers. A header whose length field is unsigned. A key stored in the same flash as the image. A recovery path that skips verification because the recovery flag is in an unsigned byte.

### Doing the verification by hand

Parse the header, take the byte range it declares, hash it with the declared algorithm, and compare against the stored digest. Then verify the signature over that digest with the public key. Doing it by hand once teaches you more than a hundred vendor diagrams, because you see exactly which bytes are covered.

### Where the key lives

If the public key is in the image, the chain verifies the image against itself and means nothing. If it is in fuses or ROM, the attacker must break the anchor. If it is in a locked flash region that the ROM reads before any application runs, the security is the lock, not the key.

### Before you start

Write down the four questions for each link before you dump anything. Then answer them from the image.`,
    measurements: [
      { label: "Header magic", unit: "hex" },
      { label: "Signed range start", unit: "offset" },
      { label: "Signed range length", unit: "bytes" },
      { label: "Declared digest", unit: "hex" },
      { label: "Recomputed digest", unit: "hex" },
      { label: "Signature verifies", unit: "yes/no" },
      { label: "Unsigned field that changes execution", unit: "text" },
    ],
  },
  "rng-entropy": {
    diagram: "cpa",
    prelab: `### Entropy is a property of the source

A byte can have 256 possible values and no entropy at all if the generator always produces the same one. Entropy is about the distribution, not the width: 8 bits per byte only if every value is equally likely and independent of the last.

The measurement is simple and the conclusion is blunt. Count the values, count the bits, test the serial dependence, and compute how many bits of uncertainty each byte actually carries. A stuck bit costs one bit per byte; a strong correlation costs more.

### Why this matters for keys

A 128-bit key drawn from a 7-bit-per-byte source is a 112-bit key. That is not a rounding error, it is a factor of 65,536 in search cost. Drawn from a generator seeded with a fixed constant at boot, it is not a key at all: every device in the shipment has the same one.

### What a good test does and does not prove

4096 bytes finds a stuck bit and gross bias immediately. It does not certify a generator: for that you need a proper statistical suite, far more data, and knowledge of how the device seeds and reseeds. State what your sample would have caught.

### Before you start

Predict what a stuck bit does to the histogram, then predict the entropy figure. Then collect.`,
    measurements: [
      { label: "Bytes collected", unit: "count" },
      { label: "Distinct byte values seen", unit: "count" },
      { label: "Stuck bits found", unit: "count" },
      { label: "Serial correlation", unit: "coefficient" },
      { label: "Entropy per byte", unit: "bits" },
      { label: "Effective key length for 128 bits", unit: "bits" },
    ],
  },
};

export const HARDWARE_C_LAB_HARDWARE = [
  {
    labId: "i2c-eeprom-dump",
    kit: ["bus-pirate", "soic-clips", "multimeter"],
    optional: ["glasgow", "greatfet", "saleae-logic"],
    deskOnly: false,
    intro: `A bus tool, three jumper leads and a clip. The Bus Pirate in I2C mode is the cheapest path; a Glasgow or GreatFET gives you speed and a better scripting interface, which matters for a 32 kB part.

The clip matters more than the tool. A SOIC-8 clip that does not quite seat gives you a dump that is 99% right, and 99% right is worse than nothing.`,
    wiring: {
      title: "Bus tool to the EEPROM",
      subtitle: "Ground first, then SDA and SCL. Never the target's VCC unless the board is unpowered.",
      left: { label: "Bus Pirate", pins: ["GND", "MOSI (SDA)", "CLK (SCL)", "VCC (leave off)"] },
      right: { label: "Target EEPROM", pins: ["Pin 1-4 (GND/A0..)", "Pin 5 SDA", "Pin 6 SCL", "Pin 8 VCC"] },
      connections: [
        { from: "GND", to: "Pin 1-4 (GND/A0..)", color: "azure", label: "0 V" },
        { from: "MOSI (SDA)", to: "Pin 5 SDA", color: "mint", label: "SDA" },
        { from: "CLK (SCL)", to: "Pin 6 SCL", color: "violet", label: "SCL" },
      ],
      notes: [
        "If the target is powered by its own supply, leave the tool's VCC disconnected.",
        "Hold the target in reset while reading if you can; it stops the CPU from using the bus.",
      ],
    },
    setup: [
      {
        title: "Find ground before anything else",
        body: "Continuity from the shield or the negative terminal to pin 4 of the EEPROM. Confirm it beeps.",
        check: "One pin confirmed continuous with ground.",
      },
      {
        title: "Identify the signal lines",
        body: "With the board powered, both SDA and SCL idle at the rail. Find the two pull-up resistors and trace them to the pins.",
        check: "Two pins read the rail voltage while idle.",
      },
      {
        title: "Connect the tool with ground first",
        body: "Ground, then SDA, then SCL. Keep the leads short and do not connect VCC if the board is powered.",
        check: "The tool's terminal shows an I2C prompt.",
      },
      {
        title: "Scan the bus",
        body: "Run the address scan from 0x08 to 0x77 and note every response. A single response is a single device.",
        check: "At least one address answers.",
      },
      {
        title: "Dump twice and compare",
        body: "Read the whole device, save it, read it again, and compare the two files byte for byte.",
        check: "The two files are identical.",
      },
    ],
    safety:
      "Never drive VCC into a board that is already powered. Two supplies fighting across a rail is how parts die, and it is silent until it is not.",
  },
  {
    labId: "otp-fuses",
    kit: ["swd-probe", "tagconnect"],
    optional: ["jlink", "stlink", "black-magic"],
    deskOnly: false,
    intro: `A programmer, a target you can afford to lose, and the datasheet's fuse table open on the second monitor. Read-only is the whole exercise: this lab never writes a fuse.

Use a development board, not a production device. The point is to learn the map on something replaceable.`,
    wiring: {
      title: "Programmer to the target's debug header",
      subtitle: "SWDIO, SWCLK, ground, and reset. VCC only if the target is unpowered.",
      left: { label: "Debug probe", pins: ["SWDIO", "SWCLK", "GND", "RESET", "VTREF"] },
      right: { label: "Target header", pins: ["Pin 2 SWDIO", "Pin 4 SWCLK", "Pin 3 GND", "Pin 10 RESET", "Pin 1 VTREF"] },
      connections: [
        { from: "SWDIO", to: "Pin 2 SWDIO", color: "mint", label: "data" },
        { from: "SWCLK", to: "Pin 4 SWCLK", color: "violet", label: "clock" },
        { from: "GND", to: "Pin 3 GND", color: "azure", label: "0 V" },
        { from: "RESET", to: "Pin 10 RESET", color: "amber", label: "nRST" },
      ],
      notes: [
        "VTREF tells the probe what logic level to use; connect it to the target's rail.",
        "If the probe cannot see the target, hold reset while connecting, then release.",
      ],
    },
    setup: [
      {
        title: "Confirm the probe sees the target",
        body: "Run the probe's identify command. You should get a core ID and a flash size before you touch anything.",
        check: "A core ID is reported.",
      },
      {
        title: "Read and save the fuse map",
        body: "Dump the fuse words to a file and note the command you used in your log. This is your record of the original state.",
        check: "A file exists with the fuse values.",
      },
      {
        title: "Decode the security bits",
        body: "Using the datasheet's table, label the debug lock, boot verify and watchdog bits, including their polarity.",
        check: "Each security bit has a name and a state.",
      },
      {
        title: "Write the change plan",
        body: "List the fuses you would change to disable debug, in the order you would change them, with the recovery path for each.",
        check: "Every change has a stated recovery, even if the answer is 'none'.",
      },
    ],
    safety:
      "Fuses are permanent. Do not run a write command in this lab, and keep a second identical board available before you ever do.",
  },
  {
    labId: "clock-glitch",
    kit: ["chipwhisperer-husky", "cw308-target"],
    optional: ["chipshouter", "faultycat", "picoemp"],
    deskOnly: false,
    intro: `A ChipWhisperer and a target board, or a FaultyCat for a simpler clock-only setup. The Husky gives you offset and width control with sub-nanosecond resolution, which is what makes a sweep possible.

The target must be one you own and can reset. This lab is a fault injection exercise on hardware you control, and it stays that way.`,
    wiring: {
      title: "Husky clocking the target",
      subtitle: "The Husky is the target's clock. There is no other clock source on the board.",
      left: { label: "ChipWhisperer-Husky", pins: ["HS2 / CLKOUT", "GND", "TRIGGER IN", "3.3 V"] },
      right: { label: "CW308 target", pins: ["CLK", "GND", "TRIG", "VCC"] },
      connections: [
        { from: "HS2 / CLKOUT", to: "CLK", color: "mint", label: "clk" },
        { from: "GND", to: "GND", color: "azure", label: "0 V" },
        { from: "TRIGGER IN", to: "TRIG", color: "amber", label: "trig" },
      ],
      notes: [
        "Remove or disable any crystal on the target; two clock sources will fight.",
        "Start with the glitch output disabled and confirm the target runs normally first.",
      ],
    },
    setup: [
      {
        title: "Run the target with a clean clock",
        body: "Enable the Husky's clock output with no glitch and confirm the target boots and answers over serial.",
        check: "The target responds normally.",
      },
      {
        title: "Record the baseline responses",
        body: "Send the correct and the wrong password and save both responses. You need the difference to recognise a pass.",
        check: "Two distinct responses recorded.",
      },
      {
        title: "Sweep the offset with a fixed width",
        body: "Step the offset across one period in small increments and log the outcome at each: normal, hang, reset, or pass.",
        check: "A table of outcomes across the period.",
      },
      {
        title: "Narrow the width at the best offset",
        body: "Hold the offset and sweep the width until the wrong password is accepted, then record the smallest working width.",
        check: "A pass at a recorded offset and width.",
      },
      {
        title: "Repeat across resets",
        body: "Run the working setting ten times with a reset between each and count the passes.",
        check: "A pass rate, not a single success.",
      },
    ],
    safety:
      "Fault injection can leave a target in an undefined state. Power cycle between runs, and never run it on equipment you do not own.",
  },
  {
    labId: "secure-boot-verify",
    kit: ["flash-reader", "soic-clips"],
    optional: ["glasgow", "bus-pirate"],
    deskOnly: false,
    intro: `A flash dump and a laptop. You do not need the device running for most of this lab: the header, the signed range and the key are all in the image.

A second tool to read the flash independently is worth having. Two dumps from two tools is the cheapest verification there is.`,
    wiring: {
      title: "Reading the boot flash",
      subtitle: "Clip on with the board unpowered, or use the header if the board provides one.",
      left: { label: "Flash reader", pins: ["CS", "CLK", "MOSI", "MISO", "GND", "3.3 V"] },
      right: { label: "SPI flash (SOIC-8)", pins: ["Pin 1 CS", "Pin 6 CLK", "Pin 5 MOSI", "Pin 2 MISO", "Pin 4 GND", "Pin 8 VCC"] },
      connections: [
        { from: "CS", to: "Pin 1 CS", color: "mint", label: "CS" },
        { from: "CLK", to: "Pin 6 CLK", color: "violet", label: "CLK" },
        { from: "MOSI", to: "Pin 5 MOSI", color: "amber", label: "MOSI" },
        { from: "MISO", to: "Pin 2 MISO", color: "azure", label: "MISO" },
      ],
      notes: [
        "If the SoC shares the SPI bus, hold it in reset or the two will drive the bus at once.",
        "Read the part number with the reader's ID command before dumping.",
      ],
    },
    setup: [
      {
        title: "Identify the flash part",
        body: "Read the JEDEC ID and look it up. Capacity and sector size decide how long the dump takes and how you parse it.",
        check: "A part number and capacity recorded.",
      },
      {
        title: "Dump the whole device",
        body: "Read the full address range and save the file. Do not stop at the first empty sector: images are not always contiguous.",
        check: "A file the size of the device.",
      },
      {
        title: "Find the header",
        body: "Search for the magic bytes the vendor's header uses. If you do not know them, look for a plausible length field and a digest.",
        check: "A header offset recorded.",
      },
      {
        title: "Recompute the hash",
        body: "Hash exactly the declared range with the declared algorithm and compare with the stored digest.",
        check: "Two digests that match, or a documented mismatch.",
      },
      {
        title: "Find an unsigned field that matters",
        body: "Look for a length, a load address or a flag outside the signed range that the loader acts on.",
        check: "One field named, with the effect of changing it.",
      },
    ],
  },
  {
    labId: "rng-entropy",
    kit: ["usb-uart", "multimeter"],
    optional: ["ppk2", "saleae-logic"],
    deskOnly: false,
    intro: `A serial connection to a target that will print random bytes on request. Many development boards have an RNG peripheral you can exercise with a two-line firmware change.

If the device will not print raw bytes, capture the output with a logic analyser on the UART line and decode it. The measurement is the same; only the transport changes.`,
    wiring: {
      title: "Serial capture from the target",
      subtitle: "Target TX to adapter RX. Ground is shared; the adapter does not power the target.",
      left: { label: "Target UART", pins: ["TX", "GND", "3.3 V"] },
      right: { label: "USB-UART adapter", pins: ["RX", "GND", "3.3 V (leave off)"] },
      connections: [
        { from: "TX", to: "RX", color: "mint", label: "data" },
        { from: "GND", to: "GND", color: "azure", label: "0 V" },
      ],
      notes: [
        "TX to RX, never TX to TX. The most common wiring error in the field.",
        "Use the target's own supply; do not connect the adapter's 3.3 V.",
      ],
    },
    setup: [
      {
        title: "Get a clean serial stream",
        body: "Open the port at the target's baud rate and confirm you see the expected text before you collect bytes.",
        check: "Readable output at a known baud rate.",
      },
      {
        title: "Collect 4096 bytes",
        body: "Log the raw output to a file without any terminal post-processing. A terminal that interprets control characters corrupts the sample.",
        check: "A file of exactly 4096 bytes.",
      },
      {
        title: "Count bit frequencies",
        body: "For each of the eight bit positions, count how often it is 1. A healthy source sits near 50%.",
        check: "Eight frequencies, none at 0 or 100%.",
      },
      {
        title: "Test serial correlation",
        body: "Correlate each byte with the next one. Near zero is healthy; a strong coefficient means the stream is predictable.",
        check: "A correlation coefficient recorded.",
      },
      {
        title: "Compute the effective entropy",
        body: "From the observed distribution, compute bits per byte and multiply by the key length.",
        check: "A figure for effective key length.",
      },
    ],
  },
];