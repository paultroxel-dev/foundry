export const CTF_EXTRA = [
  {
    id: "board-uart",
    series: "board",
    title: "Stage 1: The Console",
    category: "hardware",
    difficulty: "Easy",
    points: 100,
    brief: `You clip onto a three-pin header on the mystery board. Power cycling it produces readable text at 115200 baud, and one line ends with a single byte captured as a frame:

The frame below is one byte, eight data bits, LSB first, one stop bit, at 8.68 us per bit. Decode it.

Give the byte in hex.`,
    puzzle: { type: "uart", bitUs: 8.68, payload: "0x46" },
    hints: [
      "The start bit is the first low bit. The eight data bits follow it.",
      "LSB first means the first data bit is bit 0, not bit 7.",
      "Count the high bits: 0b01000110 is 0x46.",
    ],
    accept: ["46", "0x46", "foundry{46}"],
    solution: `Reading the frame left to right after the start bit gives the data bits 0,1,1,0,0,0,1,0.

LSB first means that sequence is bit 0 through bit 7, so the value is 0b01000110, which is 0x46, an uppercase F. That matches the banner: the console is printing the board revision, and "F" is a rev F board.

The lesson is that a UART frame is readable by eye once you know the bit order. Most people get it wrong the first time by reading MSB first and getting 0x62.`,
  },
  {
    id: "board-spi",
    series: "board",
    title: "Stage 2: The Flash Dump",
    category: "firmware",
    difficulty: "Medium",
    points: 150,
    brief: `Stage 2 is the SPI flash. You clip the SOIC-8, read the first 16 bytes, and find that the vendor left a marker at the start of the image.

Read the hexdump. The ASCII column is not a hint, it is the answer.

Submit the marker exactly as it appears, wrapped in \`foundry{\` and \`}\`.`,
    puzzle: {
      type: "hexdump",
      bytes:
        "66 6f 75 6e 64 72 79 7b 73 70 69 5f 64 75 6d 70 7d",
      note: "first 16 bytes of the SPI image, offset 0x0000",
    },
    hints: [
      "Every pair of hex digits is one ASCII character.",
      "0x66 is lowercase f, 0x6f is o. Read the ASCII column.",
      "The marker is already inside braces in the dump. You only need to transcribe it.",
    ],
    accept: ["foundry{spi_dump}", "foundry{spi dump}"],
    solution: `The ASCII column spells \`foundry{spi_dump}\` across the sixteen bytes.

Two things worth noticing. First, the vendor put a plaintext marker at offset zero, which means the image header is not compressed and not encrypted. Second, the flash was readable with a clip and no desoldering, which means the board does not detect or prevent external reads.

Either finding alone is a supply chain problem. Together they mean anyone with a $20 clip can copy the firmware.`,
  },
  {
    id: "board-jtag",
    series: "board",
    title: "Stage 3: The Locked Port",
    category: "hardware",
    difficulty: "Medium",
    points: 150,
    brief: `The board has a JTAG header, but the port answers with nothing. A debug probe reads one register before the core stalls:

\`\`\`
DBG_CTRL = 0x00000010
\`\`\`

Bit 4 is the debug disable. Bit 0 is the debug enable. The field shown below is bit 4 only.

Give the 32-bit value that clears the disable and sets the enable. Answer in hex.`,
    puzzle: { type: "register", value: 0x10, field: [4, 4] },
    hints: [
      "Clearing a bit means ANDing with its inverse; setting one means ORing with it.",
      "0x10 is bit 4. Clear it and you have 0x00.",
      "Then set bit 0, which adds 1. The answer is a single hex digit.",
    ],
    accept: ["1", "0x1", "0x01", "0x00000001", "foundry{1}"],
    solution: `Clear bit 4: \`0x10 & ~0x10 = 0x00\`. Set bit 0: \`0x00 | 0x01 = 0x01\`.

So the write is \`0x00000001\`.

The interesting part is not the arithmetic, it is that the register was readable at all. A port that refuses to halt the core but still answers register reads has a debug authentication stage that runs after the register interface comes up. That ordering is the bug, and it is common.`,
  },
  {
    id: "board-config",
    series: "board",
    title: "Stage 4: The Config Blob",
    category: "firmware",
    difficulty: "Medium",
    points: 150,
    brief: `A configuration blob came off the flash. It is not compressed. Every byte has been XORed with the same key byte, and the key is not the same one you saw in the first challenge.

The plaintext is a marker of the form \`foundry{...}\`. Recover it.

The first 32 bytes are shown below.`,
    puzzle: { type: "xor", key: 0x37, plain: "foundry{config_blob_is_not_encrypted}" },
    hints: [
      "You know the first plaintext byte: f, which is 0x66.",
      "XOR the first ciphertext byte with 0x66 and you have the key.",
      "The key is 0x37. XOR the whole blob with it.",
    ],
    accept: ["foundry{config_blob_is_not_encrypted}"],
    solution: `Known plaintext beats brute force every time. The plaintext starts with \`f\` = 0x66, so the key is the first ciphertext byte XOR 0x66, which is 0x37.

XOR the blob with 0x37 and the marker appears: \`foundry{config_blob_is_not_encrypted}\`.

The finding for the report is that a single-byte XOR is obfuscation, not encryption. It defeats \`strings\` and nothing else. If the vendor's threat model was "stop casual copying", it worked. If it was "protect the configuration", it did not.`,
  },
  {
    id: "board-glitch",
    series: "board",
    title: "Stage 5: The Window",
    category: "fault",
    difficulty: "Hard",
    points: 200,
    brief: `The board verifies the image signature, and it does it before the console comes up. You have a crowbar on the core rail and a sweep script.

The sweep below shows every offset you tested, in nanoseconds. The red run is where the signature check failed open and the unsigned image booted.

Give the centre of the window in nanoseconds, as an integer.`,
    puzzle: { type: "sweep", from: 60, to: 76, total: 200 },
    hints: [
      "The window is the red run. Read its first and last offsets.",
      "The run starts at 60 and ends at 76, inclusive.",
      "The centre is the mean of the two edges, not the start plus half the run length rounded up.",
    ],
    accept: ["68", "foundry{68}"],
    solution: `The red run covers offsets 60 through 76 inclusive, so the centre is \`(60 + 76) / 2 = 68\` nanoseconds.

Seventeen offsets is a wide window. That usually means the glitch is disturbing a whole pipeline stage rather than one comparison, which is easier to hit but harder to place precisely, and it makes the attack more likely to trip a brown-out detector on a part that has one.

The next step is repetition, not refinement: run offset 68 twenty times and count successes. A wide window that works half the time is a timing problem. A wide window that works every time is a bypass.`,
  },
  {
    id: "board-key",
    series: "board",
    title: "Stage 6: The Key",
    category: "crypto",
    difficulty: "Hard",
    points: 250,
    brief: `Last stage. With the unsigned image booted you can run your own code on the board, and you point it at the secure element's bus.

You capture one 32-byte block of a known structure. It has been XORed with the session key byte that the firmware derives at boot. You know the plaintext begins with \`foundry{\`.

Recover the plaintext.`,
    puzzle: { type: "xor", key: 0x6d, plain: "foundry{em_leak_beats_the_element}" },
    hints: [
      "The key is one byte, and you know the first plaintext byte.",
      "XOR the first ciphertext byte with 0x66.",
      "The key is 0x6d. Decrypt and read the marker.",
    ],
    accept: ["foundry{em_leak_beats_the_element}"],
    solution: `Key is 0x6d: first ciphertext byte XOR 0x66. The plaintext is \`foundry{em_leak_beats_the_element}\`.

The full chain, in order: an open console gave you the boot log, an external flash read gave you the image, a debug register read gave you the core, a single-byte XOR gave you the config, a voltage glitch bypassed the signature check, and running your own code gave you the bus.

The secure element never leaked its key. It did not have to. The firmware decided what to ask it, and once you controlled the firmware you controlled the questions.

That is the lesson of the whole series: a secure element protects a key, not a decision.`,
  },
];