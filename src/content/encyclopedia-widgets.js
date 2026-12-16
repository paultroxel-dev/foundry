// Interactive pieces inside encyclopedia articles. Each entry is placed after a
// section index so the thing you can touch arrives right after the paragraph
// that explains it, rather than in a pile at the bottom of the page.
export const ENTRY_WIDGETS = {
  "boot-chain": [
    {
      after: 0,
      w: "order",
      props: {
        prompt: "Put the chain back together, from reset to application.",
        steps: [
          "Reset releases the core and the program counter loads from mask ROM",
          "BootROM finds stage one: strap pin, SPI, eMMC, USB, UART",
          "First-stage bootloader runs from on-chip SRAM and initialises DRAM",
          "Second stage runs: a console, an environment, a decision about what boots",
          "The application runs: a kernel plus a root filesystem, or bare-metal firmware",
        ],
      },
    },
    {
      after: 3,
      w: "match",
      props: {
        prompt: "Match each stage to what it actually is.",
        pairs: [
          ["BootROM", "masked into the die, unpatchable, where the root of trust lives"],
          ["First stage", "small, in SRAM, initialises DRAM, often unsigned"],
          ["Second stage", "a shell and an environment that decide what boots"],
          ["Application", "the payload you are trying to read"],
        ],
      },
    },
  ],
  "jtag-swd": [
    {
      after: 0,
      w: "order",
      props: {
        prompt: "Read an IDCODE out of an unknown chain.",
        steps: [
          "Walk the TAP to Shift-IR",
          "Shift in the IDCODE instruction, 32 ones",
          "Walk the TAP to Shift-DR",
          "Shift out 32 bits",
          "Check bit 0 is set and decode the manufacturer",
        ],
      },
    },
    {
      after: 1,
      w: "match",
      props: {
        prompt: "Match the signal to its job.",
        pairs: [
          ["TCK", "the clock the TAP samples on"],
          ["TMS", "walked on every rising edge, drives the state machine"],
          ["TDI / TDO", "the shift path through the chain"],
          ["SWDIO / SWCLK", "the two-wire replacement on Cortex-M"],
        ],
      },
    },
  ],
  "memory-corruption": [
    {
      after: 0,
      w: "order",
      props: {
        prompt: "Order the frame from the lowest address upward.",
        steps: [
          "Local buffer",
          "Stack canary",
          "Saved frame pointer",
          "Return address",
        ],
      },
    },
    {
      after: 2,
      w: "match",
      props: {
        prompt: "Match the countermeasure to how it fails.",
        pairs: [
          ["Stack canary", "stops a contiguous overflow, not a skipped write"],
          ["Non-executable stack", "needs an MPU region, and the MPU is often left off"],
          ["ASLR and PIE", "rare on bare metal, real on embedded Linux"],
          ["Control-flow integrity", "effective where it exists, usually not compiled in"],
        ],
      },
    },
  ],
  "power-analysis": [
    {
      after: 1,
      w: "order",
      props: {
        prompt: "Run CPA in the order that produces an answer.",
        steps: [
          "Capture N traces, each with a known input",
          "Guess one key byte",
          "Compute the hypothesised intermediate value for every trace",
          "Convert it to a leakage model such as Hamming weight",
          "Correlate that column against every sample point",
          "Sort by peak correlation and look for the outlier",
        ],
      },
    },
    {
      after: 3,
      w: "match",
      props: {
        prompt: "Match the leakage model to when it is the right one.",
        pairs: [
          ["Hamming weight", "the register was zero before the write"],
          ["Hamming distance", "you know both the old and the new value"],
          ["Identity", "one bit or an analogue quantity dominates the draw"],
          ["TVLA t-test", "you want to know whether it leaks at all, with no key"],
        ],
      },
    },
  ],
  "fault-injection": [
    {
      after: 0,
      w: "match",
      props: {
        prompt: "Match the mechanism to the physics.",
        pairs: [
          ["Clock glitch", "an extra, very short clock edge"],
          ["Voltage glitch", "the rail drops, propagation delay rises, the edge arrives early"],
          ["EM glitch", "a pulse coupled into the die, no pin touched"],
          ["Instruction skip", "the fault model you are aiming for"],
        ],
      },
    },
    {
      after: 1,
      w: "order",
      props: {
        prompt: "Characterise a window without fooling yourself.",
        steps: [
          "Trigger on something you control",
          "Sweep the offset at a wide glitch width",
          "Narrow the width at the centre offset",
          "Re-sweep the offset at the best width",
          "Repeat each candidate at least twenty times",
        ],
      },
    },
  ],
  "spi-flash": [
    {
      after: 0,
      w: "order",
      props: {
        prompt: "Read a flash chip so the dump is worth keeping.",
        steps: [
          "Read the JEDEC ID with 0x9F",
          "Read the status register with 0x05",
          "Read the image with 0x03",
          "Read it a second time",
          "Compare the two hashes",
        ],
      },
    },
    {
      after: 2,
      w: "match",
      props: {
        prompt: "Match the symptom to the cause.",
        pairs: [
          ["JEDEC ID of all zeros", "the target is still driving the bus"],
          ["Writes silently fail", "block protection on the bootloader region"],
          ["Entropy flat near 8", "the image is encrypted"],
          ["Reads differ every attempt", "a marginal connection, not a firmware update"],
        ],
      },
    },
  ],
  "uart-console": [
    {
      after: 0,
      w: "order",
      props: {
        prompt: "Find a console on an unknown board.",
        steps: [
          "Find ground with continuity",
          "Look for idle-high pads sitting at the rail voltage",
          "Connect the adapter's RX through a series resistor",
          "Power on and watch for boot text",
          "Set the rate until the text is readable",
        ],
      },
    },
    {
      after: 1,
      w: "ask",
      props: {
        q: "A logic analyser shows a bit time of 8.68 µs. What baud rate is this frame?",
        a: "115200",
        choices: ["9600", "57600", "115200", "921600"],
        hint: "One bit time is 1 / rate. Convert microseconds to seconds first.",
        e: "1 / 8.68 µs = 115,200 bit/s. Measure the shortest pulse, not the whole frame.",
        title: "read the rate off the wire",
      },
    },
  ],
  "firmware-analysis": [
    {
      after: 1,
      w: "order",
      props: {
        prompt: "Run the pipeline in the order that survives contact with a real blob.",
        steps: [
          "Read the chip twice and hash both reads",
          "Run file, then binwalk without extracting",
          "Plot entropy against offset",
          "Extract the filesystems",
          "Read the boot scripts before the binaries",
        ],
      },
    },
    {
      after: 3,
      w: "match",
      props: {
        prompt: "Match the entropy shape to what it means.",
        pairs: [
          ["Flat at 8", "compressed or encrypted"],
          ["A staircase", "partitions"],
          ["A drop", "a header, padding, or a gap"],
          ["A clear region then noise", "an unencrypted bootloader ahead of an encrypted app"],
        ],
      },
    },
  ],
  "secure-boot": [
    {
      after: 1,
      w: "match",
      props: {
        prompt: "Match where the key lives to what that costs you.",
        pairs: [
          ["Mask ROM", "immutable and free, and it can never be rotated"],
          ["OTP fuses", "write once, read only by boot hardware, the standard choice"],
          ["Flash", "convenient and wrong for a root of trust"],
          ["Per-device secret", "revocation per device, at the cost of provisioning"],
        ],
      },
    },
    {
      after: 2,
      w: "match",
      props: {
        prompt: "Match the failure pattern to the attack it enables.",
        pairs: [
          ["Unsigned recovery path", "a permanent bypass of every later check"],
          ["Debug port left open", "read the flash, and the key with it"],
          ["Key shipped inside the image", "strings finds it, and the chain means nothing"],
          ["Check that returns success on error", "one glitch and it boots unsigned"],
        ],
      },
    },
  ],
  "buses-compared": [
    {
      after: 0,
      w: "match",
      props: {
        prompt: "Match the bus to how a frame is delimited.",
        pairs: [
          ["UART", "a start bit and a stop bit, at an agreed rate"],
          ["SPI", "chip select, clocked by the master"],
          ["I2C", "a start condition, a seven-bit address, an ACK"],
          ["SWD", "a request packet with a parity bit"],
        ],
      },
    },
    {
      after: 3,
      w: "ask",
      props: {
        q: "On an I2C bus, SDA is held low while SCL is high. What is that?",
        a: "A start condition",
        choices: ["A start condition", "A stop condition", "An ACK", "Clock stretching"],
        e: "SDA falling while SCL is high is a start. Rising while SCL is high is a stop. Neither is a data bit.",
        title: "read the condition",
      },
    },
  ],
  "bench-toolkit": [
    {
      after: 3,
      w: "match",
      props: {
        prompt: "Match the instrument to the way it lies.",
        pairs: [
          ["Multimeter", "averages a switching rail into a comfortable number"],
          ["Oscilloscope", "a long ground lead turns a fast edge into ringing"],
          ["Logic analyser", "reduces a marginal signal to a clean one"],
          ["Debug probe", "halting the core can hide a timing bug"],
          ["Glitcher", "one success is not a window"],
        ],
      },
    },
  ],
  "pcb-forensics": [
    {
      after: 0,
      w: "order",
      props: {
        prompt: "Recon a board you have no schematic for.",
        steps: [
          "Photograph both sides in even light, with a scale",
          "Write down every chip marking",
          "Find ground, then find the rails",
          "Map the nets from the port to the chip",
          "Look for the ports nobody documented",
        ],
      },
    },
    {
      after: 3,
      w: "match",
      props: {
        prompt: "Match the footprint to what it usually is.",
        pairs: [
          ["Eight-pin part near the SoC", "serial NOR flash, the firmware store"],
          ["Four bare pads near a header", "SWD: SWDIO, SWCLK, ground, reset"],
          ["Two pads at 3.3 V and one at ground", "a UART console"],
          ["A pair of pads with a trace between them", "a strap or a solder jumper"],
        ],
      },
    },
  ],
  "timing-faults": [
    {
      after: 1,
      w: "ask",
      props: {
        q: "A data path takes 5 ns and the capturing flop needs 2 ns of setup. What is the minimum clock period?",
        a: "7",
        choices: ["2", "5", "7", "10"],
        unit: "ns",
        hint: "The data has to arrive early enough to be stable before the edge, not just in time.",
        e: "Path delay plus setup requirement: 5 + 2 = 7 ns. Anything shorter violates setup, and the flop captures whatever the path had not finished computing.",
        title: "setup and the clock period",
      },
    },
  ],
  uboot: [
    {
      after: 1,
      w: "order",
      props: {
        prompt: "Get a root shell from a U-Boot prompt.",
        steps: [
          "Interrupt autoboot during the countdown",
          "Read the environment: bootcmd and bootargs",
          "Add init=/bin/sh to bootargs",
          "Boot and land in a shell",
        ],
      },
    },
  ],
  "heap-exploitation": [
    {
      after: 0,
      w: "order",
      props: {
        prompt: "Order the unlink attack.",
        steps: [
          "Overflow into the next chunk's size and forward pointer",
          "Free the chunk you control",
          "The allocator unlinks the corrupted neighbour",
          "The unlink writes your pointer where you chose",
        ],
      },
    },
  ],
  trustzone: [
    {
      after: 1,
      w: "match",
      props: {
        prompt: "Match the world to what it can reach.",
        pairs: [
          ["Secure world", "keys, secure peripherals, the monitor"],
          ["Non-secure world", "the rich OS and everything it runs"],
          ["The monitor", "the only sanctioned crossing between them"],
          ["A banked peripheral", "visible to both, with different permissions"],
        ],
      },
    },
  ],
  "nfc-security": [
    {
      after: 1,
      w: "match",
      props: {
        prompt: "Match the card to what it is actually protecting.",
        pairs: [
          ["MIFARE Classic", "a broken proprietary cipher, cloned in minutes"],
          ["DESFire", "AES with mutual authentication, still cloneable if the keys leak"],
          ["NTAG21x", "a password, not authentication: readable by anyone who tries"],
          ["Java Card", "applets and keys, and the attacks move to the applet"],
        ],
      },
    },
  ],
  "can-protocol": [
    {
      after: 0,
      w: "match",
      props: {
        prompt: "Match the frame field to its job.",
        pairs: [
          ["Arbitration ID", "priority, and who wins the bus"],
          ["DLC", "how many data bytes follow"],
          ["CRC", "the only integrity check on the frame"],
          ["ACK slot", "any listener can acknowledge, so absence is the alarm"],
        ],
      },
    },
  ],
  "rf-wireless": [
    {
      after: 1,
      w: "match",
      props: {
        prompt: "Match the radio to where you will find it.",
        pairs: [
          ["Sub-GHz OOK", "remotes, sensors, and the easiest captures to replay"],
          ["BLE", "phones, wearables, pairing that is often Just Works"],
          ["Zigbee / 802.15.4", "mesh sensors, keys that sometimes ship in the firmware"],
          ["LoRa", "long range, low rate, and payloads nobody encrypts"],
        ],
      },
    },
  ],
  "model-as-instrument": [
    {
      after: 1,
      w: "ask",
      props: {
        q: "A 40-page datasheet at roughly 500 words a page. About how many tokens is that?",
        a: "About 27,000",
        choices: ["About 2,000", "About 27,000", "About 60,000", "About 120,000"],
        hint: "Twenty thousand words, at 0.75 words per token.",
        e: "40 pages x 500 words is 20,000 words. Dividing by 0.75 gives roughly 26,700 tokens, which fits a large window but is paid for on every call.",
        title: "estimate the window",
      },
    },
    {
      after: 2,
      w: "order",
      props: {
        prompt: "Put the grounded answer pipeline in order.",
        steps: [
          "Classify the material: public, internal, NDA or personal",
          "Retrieve the few passages that actually contain the answer",
          "Put the passages and the question in the prompt, question repeated last",
          "Require a verbatim quote per claim, or an explicit refusal",
          "Check each claim against the document before it goes in the report",
        ],
      },
    },
  ],
  "local-models": [
    {
      after: 0,
      w: "match",
      props: {
        prompt: "Match the material to where it may go.",
        pairs: [
          ["Public datasheet", "any endpoint, hosted or local"],
          ["Your own notes", "hosted after a review, or local"],
          ["Client firmware under NDA", "local only unless there is written permission"],
          ["Keys, tokens, credentials", "never in a prompt of any kind"],
        ],
      },
    },
    {
      after: 1,
      w: "ask",
      props: {
        q: "An 8B parameter model at four bits per weight. Roughly how much RAM for the weights?",
        a: "About 4 GB",
        choices: ["About 1 GB", "About 4 GB", "About 8 GB", "About 32 GB"],
        unit: "GB",
        hint: "Eight billion parameters times half a byte each.",
        e: "8e9 parameters x 0.5 bytes is 4 GB. Add a gigabyte or two for the context and that is the real footprint.",
        title: "size the model to the machine",
      },
    },
  ],
};

/** The widgets that belong after a given section of an entry. */
export function widgetsAfter(entryId, index) {
  return (ENTRY_WIDGETS[entryId] || []).filter((w) => w.after === index);
}

export function entryHasWidgets(entryId) {
  return Boolean(ENTRY_WIDGETS[entryId]?.length);
}