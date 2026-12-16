/**
 * The second half of the C track: register maps, memory bounds, and byte order.
 */
export const C_MORE = [
  {
    id: "c-registers",
    title: "Bit masks and a register map",
    summary: "Set, clear, toggle and extract with masks, the way a datasheet expects you to.",
    widget: "bits",
    use: "A datasheet gives you a control register, a bit number and a note that says reserved. Every driver you ever read is this module with different numbers.",
    teach: {
      lead:
        "Hardware is bits at addresses. C has no bit type worth using for this, so a register is an `unsigned` and a field is a mask: shift the bit into place, OR it to set, AND its inverse to clear, AND it to read.",
      points: [
        "`1u << n` builds the mask for bit n; the `u` keeps the shift unsigned.",
        "`reg |= mask` sets, `reg &= ~mask` clears, `reg ^= mask` toggles.",
        "Test with `(reg & mask) != 0`, because `&` yields a mask, not a boolean.",
        "A field is `(reg >> shift) & (width_mask)`.",
      ],
      example: {
        caption: "Enable a bit, disable another, then read the one you set",
        stdin: "",
        expected: "0x08\nbit3 set\n",
        code:
          '#include <stdio.h>\n\nint main(void) {\n    unsigned char ctrl = 0x00;\n    ctrl |= (1u << 3);\n    ctrl |= (1u << 0);\n    ctrl &= ~(1u << 0);\n    printf("0x%02x\\n", ctrl);\n    printf("%s\\n", (ctrl & (1u << 3)) ? "bit3 set" : "bit3 clear");\n    return 0;\n}\n',
      },
      gotcha:
        "`~` promotes the small type to `int` and flips every high bit. Mask back down, or write the inverse as a constant you can read.",
      check: {
        q: "What does `reg |= (1u << 5)` do?",
        options: ["sets bit 5", "clears bit 5", "toggles bit 5", "reads bit 5"],
        answer: 0,
        why: "OR with a single-bit mask forces that bit to 1 and leaves the rest alone.",
      },
    },
    exercises: [
      {
        id: "c-registers-1",
        title: "Set one bit, clear another",
        difficulty: "easy",
        prompt:
          "Read a hexadecimal byte on stdin. Set bit 4, clear bit 0, and print the result as `0x` followed by two lowercase hex digits.",
        io: "in: `0x01` · out: `0x10`",
        starter:
          '#include <stdio.h>\n\nint main(void) {\n    unsigned value;\n    scanf("%x", &value);\n    /* set bit 4, clear bit 0 */\n    printf("0x%02x\\n", value);\n    return 0;\n}\n',
        tests: [
          { stdin: "0x01\n", expected: "0x10\n" },
          { stdin: "0xff\n", expected: "0xfe\n" },
        ],
        hints: ["`value |= (1u << 4);`", "`value &= ~(1u << 0);`"],
        solution:
          '#include <stdio.h>\n\nint main(void) {\n    unsigned value;\n    scanf("%x", &value);\n    value |= (1u << 4);\n    value &= ~(1u << 0);\n    printf("0x%02x\\n", value);\n    return 0;\n}\n',
      },
      {
        id: "c-registers-2",
        title: "Count the set bits",
        difficulty: "easy",
        prompt: "Read a hexadecimal byte on stdin and print how many of its bits are 1, in decimal.",
        io: "in: `0x0f` · out: `4`",
        starter:
          '#include <stdio.h>\n\nint main(void) {\n    unsigned value;\n    scanf("%x", &value);\n    int count = 0;\n    /* count the ones */\n    printf("%d\\n", count);\n    return 0;\n}\n',
        tests: [
          { stdin: "0xff\n", expected: "8\n" },
          { stdin: "0x0f\n", expected: "4\n" },
          { stdin: "0x00\n", expected: "0\n" },
        ],
        hints: ["Loop over the bits with a shift.", "`count += value & 1;` then `value >>= 1;`."],
        solution:
          '#include <stdio.h>\n\nint main(void) {\n    unsigned value;\n    scanf("%x", &value);\n    int count = 0;\n    for (int bit = 0; bit < 8; bit++) {\n        count += value & 1u;\n        value >>= 1;\n    }\n    printf("%d\\n", count);\n    return 0;\n}\n',
      },
      {
        id: "c-registers-3",
        title: "Extract a three-bit field",
        difficulty: "medium",
        prompt:
          "Read a hexadecimal byte on stdin. Bits 4 to 6 are a three-bit field. Print that field as a decimal number.",
        io: "in: `0x3f` · out: `3`",
        starter:
          '#include <stdio.h>\n\nint main(void) {\n    unsigned value;\n    scanf("%x", &value);\n    /* shift the field down, then mask three bits */\n    printf("%u\\n", value);\n    return 0;\n}\n',
        tests: [
          { stdin: "0xff\n", expected: "7\n" },
          { stdin: "0x3f\n", expected: "3\n" },
          { stdin: "0x0f\n", expected: "0\n" },
        ],
        hints: ["Shift right by 4 to bring the field down.", "Mask with `0x7` to keep three bits."],
        solution:
          '#include <stdio.h>\n\nint main(void) {\n    unsigned value;\n    scanf("%x", &value);\n    printf("%u\\n", (value >> 4) & 0x7u);\n    return 0;\n}\n',
      },
    ],
  },
  {
    id: "c-memory",
    title: "Bounds, over-reads and the length you forgot",
    summary: "Arrays in C do not carry their size, so every read of one is a promise the programmer makes.",
    widget: "pointers",
    use: "The buffer over-read is the single most reported firmware CVE class. It is never a clever bug: it is a length field that came off the wire and was trusted.",
    teach: {
      lead:
        "`memcpy(dst, src, n)` will happily copy `n` bytes into a destination that holds fewer. Nothing in the language stops it, nothing in the runtime notices, and the failure shows up later as corrupted state or a crash in a different function.",
      points: [
        "`sizeof` is the array's size only where the array is declared; inside a function it is the size of a pointer.",
        "`snprintf` takes the destination size and always terminates; `strcpy` does neither.",
        "Clamp a length from the wire before use: `if (n > sizeof buf) n = sizeof buf;`",
        "`size_t` is unsigned, so `n - 1` on an empty buffer wraps to a huge number.",
      ],
      example: {
        caption: "Clamp, copy, terminate: the three lines that end the bug class",
        stdin: "",
        expected: "ABCDEFG\n8\n",
        code:
          '#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char buf[8];\n    const char *msg = "ABCDEFGHIJ";\n    size_t n = strlen(msg);\n    if (n >= sizeof buf) n = sizeof buf - 1;\n    memcpy(buf, msg, n);\n    buf[n] = \'\\0\';\n    printf("%s\\n", buf);\n    printf("%zu\\n", sizeof buf);\n    return 0;\n}\n',
      },
      gotcha:
        "`if (n <= sizeof buf)` looks safe and is off by one: a buffer of 8 needs room for the terminator, so the copy limit is 7.",
      check: {
        q: "What is `sizeof` of an array parameter inside a function?",
        options: ["the size of a pointer", "the size of the array", "zero", "undefined"],
        answer: 0,
        why: "The parameter decays to a pointer, so the size information is gone by the time the function runs.",
      },
    },
    exercises: [
      {
        id: "c-memory-1",
        title: "Truncate to four",
        difficulty: "easy",
        prompt:
          "Read one line on stdin. Print at most its first four characters, and nothing else, even when the line is longer.",
        io: "in: `ABCDEFG` · out: `ABCD`",
        starter:
          '#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char line[64];\n    if (!fgets(line, sizeof line, stdin)) return 0;\n    line[strcspn(line, "\\n")] = \'\\0\';\n    /* cut it to four characters */\n    puts(line);\n    return 0;\n}\n',
        tests: [
          { stdin: "ABCDEFG\n", expected: "ABCD\n" },
          { stdin: "ab\n", expected: "ab\n" },
        ],
        hints: ["Write a terminator at index 4.", "A shorter line already ends before index 4, so writing there is harmless."],
        solution:
          '#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char line[64];\n    if (!fgets(line, sizeof line, stdin)) return 0;\n    line[strcspn(line, "\\n")] = \'\\0\';\n    line[4] = \'\\0\';\n    puts(line);\n    return 0;\n}\n',
      },
      {
        id: "c-memory-2",
        title: "Length, then a verdict",
        difficulty: "easy",
        prompt:
          "Read one line on stdin. Print its length in decimal, then `fits` if the length is 15 or less, or `too long` if it is more.",
        io: "in: `abc` · out: `3` then `fits`",
        starter:
          '#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char line[128];\n    if (!fgets(line, sizeof line, stdin)) return 0;\n    line[strcspn(line, "\\n")] = \'\\0\';\n    size_t n = strlen(line);\n    /* print the length, then the verdict */\n    return 0;\n}\n',
        tests: [
          { stdin: "abc\n", expected: "3\nfits\n" },
          { stdin: "abcdefghijklmnopqrst\n", expected: "20\ntoo long\n" },
        ],
        hints: ["`printf(\"%zu\\n\", n);` prints a `size_t`.", "The limit is 15, and 15 itself still fits."],
        solution:
          '#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char line[128];\n    if (!fgets(line, sizeof line, stdin)) return 0;\n    line[strcspn(line, "\\n")] = \'\\0\';\n    size_t n = strlen(line);\n    printf("%zu\\n", n);\n    printf("%s\\n", n <= 15 ? "fits" : "too long");\n    return 0;\n}\n',
      },
      {
        id: "c-memory-3",
        title: "Reverse in place",
        difficulty: "medium",
        prompt: "Read one line on stdin and print it reversed, without allocating a second buffer.",
        io: "in: `abcd` · out: `dcba`",
        starter:
          '#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char line[128];\n    if (!fgets(line, sizeof line, stdin)) return 0;\n    line[strcspn(line, "\\n")] = \'\\0\';\n    size_t n = strlen(line);\n    /* swap the ends and walk inwards */\n    puts(line);\n    return 0;\n}\n',
        tests: [
          { stdin: "abcd\n", expected: "dcba\n" },
          { stdin: "abc\n", expected: "cba\n" },
        ],
        hints: ["`for (size_t i = 0; i < n / 2; i++)`", "Swap `line[i]` with `line[n - 1 - i]`."],
        solution:
          '#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char line[128];\n    if (!fgets(line, sizeof line, stdin)) return 0;\n    line[strcspn(line, "\\n")] = \'\\0\';\n    size_t n = strlen(line);\n    for (size_t i = 0; i < n / 2; i++) {\n        char tmp = line[i];\n        line[i] = line[n - 1 - i];\n        line[n - 1 - i] = tmp;\n    }\n    puts(line);\n    return 0;\n}\n',
      },
    ],
  },
  {
    id: "c-endian",
    title: "Byte order, on the wire and in the register",
    summary: "x86 stores the low byte first; most protocols send the high byte first, and nothing warns you.",
    use: "A firmware header written by a big-endian boot ROM read on a little-endian laptop is the most common silently wrong number in the field.",
    teach: {
      lead:
        "A 32-bit value is four bytes, and the two plausible orders are both in use. x86-64 is little endian, so `0x12345678` sits in memory as `78 56 34 12`. A network or boot-ROM header is usually big endian. Assembling by hand with shifts is portable; casting a `char*` is not.",
      points: [
        "`(unsigned)bytes[0] << 24 | ...` reads big endian regardless of the machine.",
        "Cast to `unsigned` before shifting, or a signed `char` sign-extends.",
        "`%x` in `scanf` accepts an optional `0x`; `%2x` reads exactly two hex digits.",
        "A byte swap of 16 bits is `(v >> 8) | ((v & 0xff) << 8)`.",
      ],
      example: {
        caption: "Four wire bytes to one number, then the low byte of a register",
        stdin: "",
        expected: "256\n78 12\n",
        code:
          '#include <stdio.h>\n\nint main(void) {\n    unsigned char wire[4] = {0x00, 0x00, 0x01, 0x00};\n    unsigned value = ((unsigned)wire[0] << 24) | ((unsigned)wire[1] << 16) |\n                     ((unsigned)wire[2] << 8) | (unsigned)wire[3];\n    printf("%u\\n", value);\n    unsigned x = 0x12345678u;\n    printf("%02x %02x\\n", x & 0xff, (x >> 24) & 0xff);\n    return 0;\n}\n',
      },
      gotcha:
        "`char` is signed on x86-64 Linux. `bytes[0] << 24` with `bytes[0] == 0x80` gives a negative number; the cast is not decoration.",
      check: {
        q: "On x86-64, where does 0x12345678's low byte sit in memory?",
        options: ["first", "last", "in the middle", "it depends on the compiler"],
        answer: 0,
        why: "Little endian means the least significant byte has the lowest address.",
      },
    },
    exercises: [
      {
        id: "c-endian-1",
        title: "Assemble a big-endian word",
        difficulty: "medium",
        prompt:
          "Read eight hexadecimal characters on stdin and print the big-endian unsigned value they encode, in decimal.",
        io: "in: `00000100` · out: `256`",
        starter:
          '#include <stdio.h>\n\nint main(void) {\n    unsigned b0, b1, b2, b3;\n    if (scanf("%2x%2x%2x%2x", &b0, &b1, &b2, &b3) != 4) return 0;\n    /* combine the four bytes, high byte first */\n    printf("%u\\n", 0u);\n    return 0;\n}\n',
        tests: [
          { stdin: "00000100\n", expected: "256\n" },
          { stdin: "12345678\n", expected: "305419896\n" },
        ],
        hints: ["The first byte is the most significant: shift it 24.", "OR the four shifted bytes together."],
        solution:
          '#include <stdio.h>\n\nint main(void) {\n    unsigned b0, b1, b2, b3;\n    if (scanf("%2x%2x%2x%2x", &b0, &b1, &b2, &b3) != 4) return 0;\n    unsigned value = (b0 << 24) | (b1 << 16) | (b2 << 8) | b3;\n    printf("%u\\n", value);\n    return 0;\n}\n',
      },
      {
        id: "c-endian-2",
        title: "Swap a 16-bit value",
        difficulty: "easy",
        prompt:
          "Read four hexadecimal characters on stdin and print them byte-swapped, as four lowercase hex digits.",
        io: "in: `1234` · out: `3412`",
        starter:
          '#include <stdio.h>\n\nint main(void) {\n    unsigned hi, lo;\n    if (scanf("%2x%2x", &hi, &lo) != 2) return 0;\n    /* build the swapped value */\n    printf("%04x\\n", 0u);\n    return 0;\n}\n',
        tests: [
          { stdin: "1234\n", expected: "3412\n" },
          { stdin: "00ff\n", expected: "ff00\n" },
        ],
        hints: ["The result is `lo` in the high byte and `hi` in the low byte.", "`(lo << 8) | hi`."],
        solution:
          '#include <stdio.h>\n\nint main(void) {\n    unsigned hi, lo;\n    if (scanf("%2x%2x", &hi, &lo) != 2) return 0;\n    printf("%04x\\n", (lo << 8) | hi);\n    return 0;\n}\n',
      },
      {
        id: "c-endian-3",
        title: "Read a little-endian word",
        difficulty: "medium",
        prompt:
          "Read eight hexadecimal characters on stdin, the order they appear in memory. Print the little-endian unsigned value they encode, in decimal.",
        io: "in: `00000100` · out: `65536`",
        starter:
          '#include <stdio.h>\n\nint main(void) {\n    unsigned b0, b1, b2, b3;\n    if (scanf("%2x%2x%2x%2x", &b0, &b1, &b2, &b3) != 4) return 0;\n    /* the first byte is the low byte here */\n    printf("%u\\n", 0u);\n    return 0;\n}\n',
        tests: [
          { stdin: "00000100\n", expected: "65536\n" },
          { stdin: "78563412\n", expected: "305419896\n" },
        ],
        hints: ["`b0` is the least significant byte.", "`b0 | (b1 << 8) | (b2 << 16) | (b3 << 24)`."],
        solution:
          '#include <stdio.h>\n\nint main(void) {\n    unsigned b0, b1, b2, b3;\n    if (scanf("%2x%2x%2x%2x", &b0, &b1, &b2, &b3) != 4) return 0;\n    printf("%u\\n", b0 | (b1 << 8) | (b2 << 16) | (b3 << 24));\n    return 0;\n}\n',
      },
    ],
  },
];