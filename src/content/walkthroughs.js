import { WALKTHROUGHS_EXTRA } from "./walkthroughs-extra";

const WALKTHROUGHS_BASE = [
  {
    id: "xor-layer",
    challengeId: "xor-layer",
    order: 1,
    title: "Single byte XOR, end to end",
    tag: "crypto · easy · 100 pts",
    goal:
      "Recover a 32-byte plaintext from a blob XORed with one repeated key byte, first with known plaintext and then by brute force, so you can see that both give the same answer.",
    steps: [
      {
        title: "Understand the shape of the problem",
        body: `One key byte applied to every position is a Caesar cipher on bytes. There are exactly 256 possible keys, so the search space is trivial. The only reason this is a challenge is that you have to notice the structure, not that you have to compute anything hard.`,
      },
      {
        title: "Take the known-plaintext shortcut",
        body: `The brief tells you the plaintext begins with \`foundry{\`. That is four known bytes, and you only need one. XOR is its own inverse, so ciphertext XOR plaintext returns the key.`,
        cmd: `c0 = 0x3C              # first ciphertext byte, from the panel
key = c0 ^ ord("f")    # "f" is 0x66
print(hex(key))        # -> 0x5a`,
        out: `0x5a`,
      },
      {
        title: "Decrypt the whole blob",
        body: `Paste the hex from the panel, drop any \`0x\` prefixes, and XOR every byte with the key. The result should be readable text, which is your own proof that the key is right.`,
        cmd: `blob = bytes.fromhex("paste the panel hex here")
print(bytes(b ^ 0x5A for b in blob).decode())`,
        out: `foundry{single_byte_xor_falls_fast}`,
      },
      {
        title: "Confirm it without trusting the key",
        body: `A good habit: derive the key a second way. Score every candidate by how many bytes land in printable ASCII. The correct key scores 32 out of 32 and every wrong key scores a handful.`,
        cmd: `best = max(range(256),
           key=lambda k: sum(0x20 <= (b ^ k) <= 0x7E for b in blob))
print(hex(best))   # agrees with the known-plaintext answer`,
        out: `0x5a`,
      },
      {
        title: "Write the finding, not the answer",
        body: `The report line is not "the key is 0x5A". It is "the image is obfuscated with a single-byte XOR, which defeats \`strings\` and nothing else". That is the sentence a vendor has to respond to, because it names the weakness rather than one instance of it.`,
      },
    ],
    takeaway:
      "A one-byte key is not encryption. If you can guess one byte of any plaintext, the key falls out immediately, which is why magic numbers and format strings are so useful to an attacker.",
    next: { label: "Lesson: carving, entropy and filesystems", to: "/lessons/fw-02" },
  },
  {
    id: "bitfield-extract",
    challengeId: "bitfield-extract",
    order: 2,
    title: "Shift, then mask",
    tag: "hardware · easy · 100 pts",
    goal:
      "Pull an eight-bit field out of a 32-bit register read and explain why the order of the two operations matters.",
    steps: [
      {
        title: "Read the field description literally",
        body: `\`CTRL = 0x4A3C0F21\` and \`MODE\` occupies bits 20 through 27 inclusive. Inclusive means the field is \`27 - 20 + 1 = 8\` bits wide. Getting the width wrong by one is the most common mistake in this challenge.`,
      },
      {
        title: "Shift first",
        body: `Shifting right by 20 moves bit 20 down to bit 0, which puts the field in the low byte. Everything above it moves down too, which is why the shift alone is not the answer.`,
        cmd: `v = 0x4A3C0F21
print(hex(v >> 20))   # -> 0x4a3`,
        out: `0x4a3`,
      },
      {
        title: "Then mask to the field width",
        body: `The mask keeps the low eight bits and discards the rest of the shifted value. \`0x4A3 & 0xFF\` keeps \`0xA3\`.`,
        cmd: `mode = (v >> 20) & 0xFF
print(hex(mode), mode)   # -> 0xa3 163`,
        out: `0xa3  163`,
      },
      {
        title: "Check the answer against the width",
        body: `An eight-bit field cannot hold more than 255. If your result is 0x4A3 (1187), you forgot the mask. If it is 0x21, you masked before shifting and threw away the upper half of the field. Both wrong answers are diagnostic, which is why you should always sanity check the width.`,
      },
      {
        title: "Write it as code you would ship",
        body: `In C the same thing is a macro, and the mask is derived from the width so it cannot drift out of sync with the comment.`,
        cmd: `#define FIELD(v, hi, lo) (((v) >> (lo)) & ((1u << ((hi) - (lo) + 1)) - 1))
FIELD(CTRL, 27, 20)   /* 0xA3 */`,
      },
    ],
    takeaway:
      "Shift to align, mask to width. Doing it in the other order silently discards the high bits of the field, and the result still looks plausible.",
    next: { label: "Lesson: the combinational blocks inside every peripheral", to: "/lessons/log-02" },
  },
  {
    id: "uart-baud",
    challengeId: "uart-baud",
    order: 3,
    title: "From bit time to baud rate",
    tag: "hardware · easy · 100 pts",
    goal:
      "Turn a measured bit duration into a line rate, and know which standard rate you are looking at.",
    steps: [
      {
        title: "Start from the definition",
        body: `Baud is bits per second. A bit that lasts 8.68 microseconds repeats \`1 / 8.68e-6\` times per second. There is no protocol knowledge needed for this step, only the definition.`,
        cmd: `bit_us = 8.68
print(1e6 / bit_us)   # -> 115207.37`,
        out: `115207.37`,
      },
      {
        title: "Round to the standard ladder",
        body: `Serial rates are a short list: 9600, 19200, 38400, 57600, 115200, 230400, 460800, 921600. 115207 is within 0.01 % of 115200, so the console is running at 115200.`,
      },
      {
        title: "Cross-check with a whole byte",
        body: `8N1 means one start bit, eight data bits and one stop bit, so a byte occupies ten bit times. At 115200 that is 86.8 microseconds per byte, which is the number you use to estimate how long a boot log will take.`,
        cmd: `print(10 * 1e6 / 115200)   # -> 86.8 us per byte`,
        out: `86.8`,
      },
      {
        title: "Know the tolerance",
        body: `A UART samples mid-bit, so it tolerates roughly half a bit of accumulated error across ten bits, which is about 5 %. Above 2 to 3 % you start seeing framing errors on the last data bit first, because that is where the accumulated error is largest. That is why a wrong rate corrupts the end of the byte before the start.`,
      },
    ],
    takeaway:
      "Measure one bit, invert it, snap to the ladder. If the decode is garbage rather than absent, the rate is probably right and the mode or the wiring is wrong.",
    next: { label: "Lab: UART decode race", to: "/labs/uart-race" },
  },
  {
    id: "stack-offset",
    challengeId: "stack-offset",
    order: 4,
    title: "The offset is a subtraction",
    tag: "memory · medium · 200 pts",
    goal:
      "Compute the exact byte offset from a buffer to the saved return address, and map what sits in between.",
    steps: [
      {
        title: "Read the frame as addresses",
        body: `The annotated stack gives three anchors: the buffer at \`0x20000100\`, the canary at \`0x20000110\`, and the return address at \`0x20000124\`. Everything else you need is arithmetic.`,
      },
      {
        title: "Subtract the buffer from the return address",
        body: `The distance is the offset you need, because writing that many bytes from the start of the buffer lands you on the first byte of the return address.`,
        cmd: `ret, buf = 0x20000124, 0x20000100
print(hex(ret - buf), ret - buf)   # -> 0x24 36`,
        out: `0x24  36`,
      },
      {
        title: "Draw the layout, byte by byte",
        body: `Sixteen bytes of buffer at offsets 0 to 15. The canary at offset 16, four bytes, so offsets 16 to 19. Then sixteen bytes of alignment padding, offsets 20 to 35. The return address starts at 36. That padding is not decoration: it is the part of the payload that changes nothing.`,
      },
      {
        title: "Understand what the canary changes",
        body: `The canary sits between you and the return address, so a straight overflow trips the check. That is why real exploits either leak the canary first or overwrite something below it. For this challenge the canary is information, not an obstacle, because the question only asks for the offset.`,
      },
      {
        title: "Verify with the arithmetic, not with a guess",
        body: `Round numbers are a warning sign. If your answer is 32 or 64 on a frame laid out like this one, you probably subtracted the canary address instead of the return address. The subtraction is the proof.`,
      },
    ],
    takeaway:
      "An exploit payload is padding first, then the value you want in the return address. The padding is not filler, it is the offset, and the offset is always a subtraction.",
    next: { label: "Lesson: parsers, copies and integers", to: "/lessons/fw-04" },
  },
  {
    id: "glitch-window",
    challengeId: "glitch-window",
    order: 5,
    title: "Reading a sweep, and why the centre is not the answer",
    tag: "fault · hard · 300 pts",
    goal:
      "Find the centre of a success window in a 500-offset sweep, then decide what to do next, which is never 'celebrate'.",
    steps: [
      {
        title: "Read the strip as data",
        body: `Each column in the sweep is one offset. The red run is the set of offsets where the check failed open. Read its first and last index, not its width. Here the run is 308 through 316 inclusive.`,
      },
      {
        title: "Average the edges",
        body: `The centre of an inclusive run is the mean of its two edges. Watch the off-by-one: 316 is included, so the width is \`316 - 308 + 1 = 9\`, not 8.`,
        cmd: `first, last = 308, 316
print((first + last) // 2, last - first + 1)   # -> 312 9`,
        out: `312  9`,
      },
      {
        title: "Interpret the width",
        body: `Nine offsets out of 500 is a 1.8 % window. That is the timing margin: it is how much jitter the target tolerates before the fault stops happening. A window of one or two offsets means you are fighting noise. A window of twenty usually means you are disturbing a whole pipeline stage rather than a single comparison.`,
      },
      {
        title: "Do the thing the challenge does not ask for",
        body: `Repeat the centre offset twenty times and count successes. A window that works once is a coincidence; a window that works twenty times out of twenty is a bypass. Only the second one goes in a report, and only the second one survives a vendor's reproduction attempt.`,
        cmd: `successes = sum(1 for _ in range(20) if glitch(offset=312, width=W) == "unsigned boot")
print(f"{successes}/20")`,
      },
      {
        title: "Then narrow and widen, in that order",
        body: `Hold the offset, sweep the pulse width. Then hold both and sweep the supply voltage. Each parameter changes the window's position, which is why a single number is never the full result: the deliverable is a window in a three-dimensional space.`,
      },
    ],
    takeaway:
      "A glitch window is a distribution, not a number. The centre tells you where to aim; the width tells you how stable the target is; the repetition count tells you whether either number is real.",
    next: { label: "Lesson: setup, hold and metastability", to: "/lessons/log-03" },
  },
  {
    id: "board-jtag",
    challengeId: "board-jtag",
    order: 6,
    title: "A locked port that still answers",
    tag: "hardware · medium · 150 pts",
    goal:
      "Clear a debug-disable bit and set a debug-enable bit, and notice why the read was possible at all.",
    steps: [
      {
        title: "Decode the register you were given",
        body: `\`DBG_CTRL = 0x00000010\`. Bit 4 set is the only bit set, and bit 4 is documented as the debug disable. So the port is off, which matches the behaviour: the probe reads one register and then the core stalls.`,
      },
      {
        title: "Clear the disable",
        body: `Clearing a bit means ANDing with its inverse. \`0x10 & ~0x10\` is zero. If you find yourself writing \`0x10 ^ 0x10\` you will get the same answer here, but XOR clears only when the bit is known to be set, which is a bad habit to build.`,
        cmd: `v = 0x10
v &= ~0x10     # 0x00
v |= 0x01      # 0x01
print(hex(v))  # -> 0x1`,
        out: `0x1`,
      },
      {
        title: "Set the enable",
        body: `Bit 0 is the debug enable, so OR in \`0x01\`. The answer is \`0x00000001\`, which the panel accepts as \`1\` or \`0x1\`.`,
      },
      {
        title: "Read the finding, not the arithmetic",
        body: `The arithmetic is a two-line exercise. The finding is that a port which refuses to halt the core still answered a register read. That means the register interface comes up before the authentication stage that is supposed to lock it, and anything readable before authentication is fair game. Ordering bugs like this are common and they are much more valuable than the bit twiddling.`,
      },
      {
        title: "Where this goes next",
        body: `With the enable set, re-run a boundary scan and look for a non-zero IDCODE. An all-zero or all-one chain is a wiring or power problem, not a protection feature, and telling those two apart saves hours on a real board.`,
      },
    ],
    takeaway:
      "A debug port that answers reads before it authenticates is a finding regardless of what it returns. Read the ordering, not just the value.",
    next: { label: "Lab: JTAG pin discovery", to: "/labs/jtag-discovery" },
  },
];

export const WALKTHROUGHS = [...WALKTHROUGHS_BASE, ...WALKTHROUGHS_EXTRA];

export function getWalkthrough(challengeId) {
  return WALKTHROUGHS.find((w) => w.challengeId === challengeId) || null;
}