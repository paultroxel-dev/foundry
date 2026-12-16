export const CTF_CATEGORIES = ["crypto", "hardware", "memory", "firmware", "fault", "ai"];

import { CTF_EXTRA } from "./ctf-extra";
import { CTF_AI } from "./ctf-ai";

export const CTF = [
  {
    id: "xor-layer",
    title: "Single Byte Layer",
    category: "crypto",
    difficulty: "Easy",
    points: 100,
    brief: `A firmware update blob came off a vendor portal. It is not compressed, it is not encrypted, but it will not parse.

The first 32 bytes are shown below. Every byte has been XORed with the same key byte. Recover the plaintext.`,
    puzzle: { type: "xor", key: 0x5a, plain: "foundry{single_byte_xor_falls_fast}" },
    hints: [
      "One key byte means only 256 possibilities. Brute force is free.",
      "Printable ASCII lives between 0x20 and 0x7e. Score each candidate by how many bytes land in that range.",
      "The plaintext starts with the flag prefix. XOR the first two ciphertext bytes with the known prefix to get the key immediately.",
    ],
    accept: ["foundry{single_byte_xor_falls_fast}"],
    solution: `Take the known-plaintext shortcut: the plaintext begins with \`f\` (0x66). XOR the first ciphertext byte with 0x66 and you have the key, 0x5A. XOR the whole blob with 0x5A and the plaintext appears.

Brute force works just as well. For each of the 256 keys, count how many output bytes are printable; the correct key gives a score of 32 out of 32 and every wrong key gives a handful.`,
  },
  {
    id: "bitfield-extract",
    title: "Register Field",
    category: "hardware",
    difficulty: "Easy",
    points: 100,
    brief: `A debug probe returned one register from a peripheral block:

\`\`\`
CTRL = 0x4A3C0F21
\`\`\`

The datasheet says the \`MODE\` field occupies bits 20 through 27 inclusive. Extract it and give the value in hex.`,
    puzzle: { type: "register", value: 0x4a3c0f21, field: [20, 27] },
    hints: [
      "Shift first, then mask. The order matters.",
      "Shifting right by 20 brings bit 20 down to bit 0.",
      "The field is 8 bits wide, so mask with 0xFF after the shift.",
    ],
    accept: ["0xa3", "a3", "163", "foundry{0xa3}", "foundry{163}"],
    solution: `\`(0x4A3C0F21 >> 20) & 0xFF\` gives 0x4A3 & 0xFF = 0xA3, which is 163.

The two-step pattern is worth memorising: shift to align the field's lowest bit with bit 0, then mask to the field width. Doing it in the other order loses the upper bits.`,
  },
  {
    id: "stack-offset",
    title: "Offset Twenty-Four",
    category: "memory",
    difficulty: "Medium",
    points: 200,
    brief: `A debugger stopped at the start of a vulnerable function. The annotated stack looks like this.

Give the number of bytes you must write past the start of the buffer before the first byte of the saved return address is overwritten.`,
    puzzle: { type: "memory", buffer: "0x20000100", canary: "0x20000110", ret: "0x20000124", capacity: 16 },
    hints: [
      "The offset is a subtraction, not a guess.",
      "Buffer start to return address, in bytes, in hex first.",
      "0x20000124 - 0x20000100 = 0x24. Convert that to decimal.",
    ],
    accept: ["36", "0x24", "foundry{36}", "foundry{0x24}"],
    solution: `The return address begins at 0x20000124 and the buffer at 0x20000100, so the distance is 0x24 = 36 bytes.

Note what sits in between: 16 bytes of buffer, then the canary at offset 16, then padding, then the return address. Writing 36 bytes fills the buffer and everything above it, and byte 36 is the first byte of the return address.`,
  },
  {
    id: "uart-baud",
    title: "Console At Speed",
    category: "hardware",
    difficulty: "Easy",
    points: 100,
    brief: `You clip a probe onto an unlabelled pad and see a clean UART frame. One bit occupies 8.68 microseconds.

Give the baud rate as an integer.`,
    puzzle: { type: "uart", bitUs: 8.68, payload: "0x41" },
    hints: [
      "Baud is bits per second, so it is one divided by the bit duration in seconds.",
      "8.68 us is 8.68e-6 seconds.",
      "1 / 8.68e-6 is very close to a standard rate.",
    ],
    accept: ["115200", "foundry{115200}"],
    solution: `1 / 8.68e-6 = 115,207, which is 115200 within measurement error. 115200 is the most common embedded console rate, which is why it is the first one to try.

For reference, 9600 baud gives 104 us per bit, and 9600 is the rate you try when 115200 produces garbage.`,
  },
  {
    id: "glitch-window",
    title: "The Window",
    category: "fault",
    difficulty: "Hard",
    points: 300,
    brief: `A sweep of 500 glitch offsets against a signature check produced the strip below. One contiguous run of offsets makes the check fail open.

Give the centre offset of that run as an integer.`,
    puzzle: { type: "sweep", from: 308, to: 316, total: 500 },
    hints: [
      "The run is contiguous. Find its first and last offset.",
      "The centre is the mean of the two edges.",
      "308 and 316 average to 312.",
    ],
    accept: ["312", "foundry{312}"],
    solution: `The window runs from 308 to 316 inclusive. Its centre is (308 + 316) / 2 = 312.

The width, nine offsets, is the slack in the timing margin. On real silicon you would narrow the sweep around this region, then sweep the glitch width as well, and finally repeat each candidate twenty times because a window that works once in ten is not a window.`,
  },
  {
    id: "endian-swap",
    title: "First Four Bytes",
    category: "firmware",
    difficulty: "Easy",
    points: 100,
    brief: `A Cortex-M image begins with these bytes:

\`\`\`
21 0F 3C 4A
\`\`\`

The target is little-endian. Give the 32-bit value those four bytes represent, in hex.`,
    puzzle: { type: "hexdump", bytes: "21 0F 3C 4A", note: "bytes 0x00 to 0x03 of the image" },
    hints: [
      "Little-endian means the least significant byte comes first in memory.",
      "The last byte in the dump is the most significant byte of the value.",
      "Reverse the byte order and read it left to right.",
    ],
    accept: ["0x4a3c0f21", "4a3c0f21", "foundry{0x4a3c0f21}", "foundry{4a3c0f21}"],
    solution: `Little-endian stores the least significant byte at the lowest address, so the value is built from the dump read right to left: 0x4A3C0F21.

For a Cortex-M image this first word is the initial stack pointer. A plausible value lands in the 0x20000000 range, which is why a first word starting with \`xx xx 00 20\` is a strong hint that you are looking at an ARM image.`,
  },
  {
    id: "ascii-smuggle",
    title: "High Bit",
    category: "crypto",
    difficulty: "Medium",
    points: 200,
    brief: `A legacy terminal protocol reserved the eighth bit for parity and never used it. Somebody hid a message in a payload by setting it on every byte.

The payload is below. Recover the message.`,
    puzzle: {
      type: "hexdump",
      bytes: "E6 EF F5 EE E4 F2 F9 FB E8 E9 E7 E8 DF E2 E9 F4 FD",
      note: "18 bytes, high bit set on every one",
    },
    hints: [
      "Seven-bit ASCII ignores the top bit.",
      "AND each byte with 0x7F.",
      "0xE6 & 0x7F is 0x66, which is lowercase f.",
    ],
    accept: ["foundry{high_bit}"],
    solution: `Masking every byte with 0x7F clears the top bit and leaves plain ASCII: \`foundry{high_bit}\`.

This is a real technique. Some transports strip the high bit of every byte, so data is smuggled in it, and the same trick appears in covert channels where a protocol has a reserved or unused bit.`,
  },
  {
    id: "header-length",
    title: "Trust The Length",
    category: "firmware",
    difficulty: "Medium",
    points: 200,
    brief: `A packet header from a device's update protocol:

\`\`\`
F0 00 00 1C 04 00 00 00 A5 5A 01 00
\`\`\`

Byte 0 is the magic. Bytes 2 and 3 are the payload length, big-endian, in bytes. Give the payload length as an integer.`,
    puzzle: {
      type: "hexdump",
      bytes: "F0 00 00 1C 04 00 00 00 A5 5A 01 00",
      note: "12-byte header, length field at offset 2",
    },
    hints: [
      "Big-endian means the most significant byte comes first.",
      "Offset 2 is the third byte: 0x00. Offset 3 is 0x1C.",
      "0x001C in decimal.",
    ],
    accept: ["28", "0x1c", "foundry{28}"],
    solution: `Bytes 2 and 3 are 0x00 and 0x1C, and big-endian means the value is 0x001C = 28 bytes.

Why this challenge exists: a length field is the single most exploited value in embedded parsing. If the receiver allocates a fixed 16-byte buffer and then copies 28 bytes into it, you have an overflow with no other bug required. When you audit firmware, find the length field first and check what validates it.`,
  },
  {
    id: "twos-complement",
    title: "Minus Forty-Two",
    category: "memory",
    difficulty: "Easy",
    points: 100,
    brief: `A sensor returns a signed 32-bit temperature in little-endian. The debugger shows four bytes:

\`\`\`
D6 FF FF FF
\`\`\`

Give the value as a signed decimal integer.`,
    puzzle: { type: "hexdump", bytes: "D6 FF FF FF", note: "signed 32-bit, little-endian" },
    hints: [
      "Little-endian: the last byte is the most significant.",
      "All the high bytes are 0xFF, which means the number is negative.",
      "0xFFFFFFD6 is the two's complement of 0x2A, which is 42.",
    ],
    accept: ["-42", "foundry{-42}"],
    solution: `Reading the bytes right to left gives 0xFFFFFFD6. Because the top bit is set, this is negative in two's complement.

Invert and add one: \`~0xFFFFFFD6 + 1 = 0x2A = 42\`, so the value is -42.

This is the single most common source of "the sensor reads 4 billion" bugs. A signed value read as unsigned, or a sign extension missed during a narrow-to-wide conversion, produces exactly this.`,
  },
  {
    id: "popcount",
    title: "Count The Ones",
    category: "firmware",
    difficulty: "Easy",
    points: 100,
    brief: `A leakage model needs the Hamming weight of a byte. The byte on the wire is:

\`\`\`
A5
\`\`\`

Give the Hamming weight as an integer.`,
    puzzle: { type: "hexdump", bytes: "A5", note: "one byte, count the set bits" },
    hints: [
      "Convert to binary first: one hex digit is four bits.",
      "0xA5 is 1010 0101.",
      "Count the 1s. There are four.",
    ],
    accept: ["4", "foundry{4}"],
    solution: `0xA5 in binary is 1010 0101, which has four set bits, so its Hamming weight is 4.

Hamming weight stands in for switching current in a leakage model, and \`popcount\` computes it in one instruction on most CPUs. The complement, Hamming distance, is the weight of the XOR of two values: it counts the bits that change between them, which is the better model when you know both the old and new register contents.`,
  },
  {
    id: "i2c-address",
    title: "Address On The Wire",
    category: "hardware",
    difficulty: "Easy",
    points: 100,
    brief: `An EEPROM answers at the 7-bit I2C address \`0x48\`. The datasheet lists addresses as seven bits, but the wire carries eight.

Give the byte the master sends to **write** to this device, in hex.`,
    puzzle: { type: "hexdump", bytes: "48", note: "7-bit address, add the read/write bit" },
    hints: [
      "The address goes out in the top seven bits of the byte.",
      "The lowest bit is the read/write flag: 0 for write, 1 for read.",
      "Shift left by one, then OR in zero.",
    ],
    accept: ["0x90", "90", "144", "foundry{0x90}", "foundry{144}"],
    solution: `\`0x48 << 1 = 0x90\` for a write, and \`0x91\` for a read.

This off-by-one-bit is the most common I2C mistake. A datasheet says 0x48, your analyser decodes 0x90, and both are correct: one is the address, the other is the byte on the wire.

The practical test is the acknowledge bit. If the target does not pull SDA low after the address byte, either the address is wrong or nothing is listening.`,
  },
  {
    id: "spi-mode",
    title: "Which Mode",
    category: "hardware",
    difficulty: "Easy",
    points: 100,
    brief: `A SPI control register comes back from a debug probe:

\`\`\`
SPICR = 0x00000003
\`\`\`

Bit 0 is CPOL and bit 1 is CPHA, and the highlighted field below covers exactly those two bits.

Give the SPI mode number as an integer.`,
    puzzle: { type: "register", value: 3, field: [0, 1] },
    hints: [
      "The mode number packs the two flags.",
      "Mode = CPOL * 2 + CPHA.",
      "1 * 2 + 1.",
    ],
    accept: ["3", "foundry{3}"],
    solution: `Mode = CPOL * 2 + CPHA = 3.

Mode 3 means the clock idles high and data is sampled on the rising edge. Mode 0 is the mirror image: idle low, sample on rising.

Getting this wrong shifts every bit by one position, which produces a decode that looks like plausible but wrong data. When a SPI capture decodes to nonsense, the mode is the first thing to check, not the wiring.`,
  },
  {
    id: "canary-offset",
    title: "Past The Canary",
    category: "memory",
    difficulty: "Medium",
    points: 200,
    brief: `A function's frame is laid out below. The buffer starts at the lowest address.

Give the number of bytes you must write past the start of the buffer before the first byte of the **saved return address** is overwritten.`,
    puzzle: { type: "memory", buffer: "0x20000400", canary: "0x2000041C", ret: "0x20000428", capacity: 24 },
    hints: [
      "Subtract the buffer address from the return address.",
      "0x20000428 - 0x20000400 = 0x28.",
      "0x28 is 40 in decimal.",
    ],
    accept: ["40", "0x28", "foundry{40}", "foundry{0x28}"],
    solution: `The distance is \`0x20000428 - 0x20000400 = 0x28 = 40\` bytes.

Note the shape: a 24-byte buffer, then padding to the canary at offset 28, then the canary, then the return address at 40. The gap between the buffer end and the canary is alignment padding, and filling it changes nothing.

That is why an exploit payload is padding first, then the value you want in the return address. The padding is not decoration; it is the offset.`,
  },
  {
    id: "xor-key",
    title: "Known Plaintext",
    category: "crypto",
    difficulty: "Medium",
    points: 200,
    brief: `An update blob is XORed with a single key byte. The first seven bytes are:

\`\`\`
39 3B 33 39 3B 36 3F
\`\`\`

You know the plaintext begins with \`foundry\`.

Give the key byte in hex.`,
    puzzle: { type: "hexdump", bytes: "39 3B 33 39 3B 36 3F", note: "XOR with one key byte, plaintext starts 'foundry'" },
    hints: [
      "XOR is its own inverse: cipher XOR plain = key.",
      "Take the first byte only. 'f' is 0x66.",
      "0x39 XOR 0x66.",
    ],
    accept: ["0x5f", "5f", "95", "foundry{0x5f}"],
    solution: `\`0x39 ^ 0x66 = 0x5F\`, so the key is 0x5F.

XOR the whole blob with 0x5F and the plaintext appears. Verify with the second byte as a check: \`0x3B ^ 0x5F = 0x64\`, which is 'd'.

Known plaintext is the fastest attack on any single-byte cipher and the reason format strings and magic numbers are useful to an attacker. If you can guess one byte of the plaintext, you have the key.`,
  },
  {
    id: "uart-byte-time",
    title: "One Byte, In Milliseconds",
    category: "hardware",
    difficulty: "Medium",
    points: 200,
    brief: `A console runs at 9600 baud, 8N1, so each byte occupies ten bit times.

Give the time to transmit one byte in milliseconds, to two decimal places.`,
    puzzle: { type: "uart", bitUs: 104.17, payload: "0x41" },
    hints: [
      "Bit time is 1e6 / 9600 microseconds.",
      "Ten bits per byte.",
      "104.17 us times 10, then convert to milliseconds.",
    ],
    accept: ["1.04", "1.0417", "1.041", "foundry{1.04}"],
    solution: `One bit is \`1e6 / 9600 = 104.17\` microseconds. Ten bits is 1041.7 microseconds, or about 1.04 milliseconds per byte.

At 115200 the same byte takes 86.8 microseconds, which is twelve times faster. That ratio is why a 9600 console feels like watching paint dry, and why a 300-byte boot log takes a third of a second at 9600 and 26 milliseconds at 115200.`,
  },
  {
    id: "jtag-idcode",
    title: "Read The TAP",
    category: "firmware",
    difficulty: "Medium",
    points: 200,
    brief: `A JTAG scan shifted out these four bytes from the IDCODE register, least significant byte first:

\`\`\`
77 04 A0 4B
\`\`\`

Give the 32-bit IDCODE value in hex.`,
    puzzle: { type: "hexdump", bytes: "77 04 A0 4B", note: "IDCODE, LSB first" },
    hints: [
      "Shift registers emit the least significant bit first, and the byte order follows.",
      "Reverse the four bytes.",
      "4B A0 04 77.",
    ],
    accept: ["0x4ba00477", "4ba00477", "foundry{0x4ba00477}"],
    solution: `Reversing the byte order gives 0x4BA00477, the ARM Cortex-M debug IDCODE.

The structure of an IDCODE is worth remembering: bit 0 is always 1, the next eleven bits are the manufacturer, the next sixteen are the part number, and the top four are a version. 0x4BA00477 decodes to ARM as the manufacturer, which tells you the board has at least one ARM core on the scan chain.

A chain of all zeros or all ones means wiring, not protection. That distinction saves hours.`,
  },
  {
    id: "glitch-centre",
    title: "Second Window",
    category: "fault",
    difficulty: "Hard",
    points: 300,
    brief: `A voltage glitch sweep of 500 offsets produced a second, wider success run from offset 120 through 132 inclusive.

Give the centre offset of that run as an integer.`,
    puzzle: { type: "sweep", from: 120, to: 132, total: 500 },
    hints: [
      "The run is contiguous and inclusive.",
      "The centre is the mean of the two edges.",
      "120 and 132 average to 126.",
    ],
    accept: ["126", "foundry{126}"],
    solution: `The centre is \`(120 + 132) / 2 = 126\`.

Thirteen offsets is a wide window, which usually means the glitch is disturbing a whole pipeline stage rather than a single comparison. That is easier to hit but harder to aim, and it is more likely to trip a brown-out detector on a part with a supply monitor.

The next step is not to celebrate. It is to repeat offset 126 twenty times and see how many of the twenty succeed. A wide window that works half the time is a timing problem, not a window.`,
  },
  ...CTF_EXTRA,
  ...CTF_AI,
];

export function getChallenge(id) {
  return CTF.find((c) => c.id === id);
}

export function normalizeFlag(s) {
  return String(s || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "");
}