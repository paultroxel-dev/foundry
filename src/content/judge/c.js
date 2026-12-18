const C_HEADER = "#include <stdio.h>\n#include <stdint.h>\n\nint main(void) {\n";

export const C_TRACK = {
  id: "c",
  language: "c",
  title: "C on the metal",
  blurb:
    "The language firmware is actually written in. Fixed-width types, pointers, masks and a real binary parser, with the buffer over-read that ends up in every CVE list.",
  level: "after python",
  modules: [
    {
      id: "c-toolchain",
      title: "First contact: the toolchain",
      use: "Before any hardware security work: prove you can read input, transform it, and print output exactly as specified. Graders are unforgiving in exactly the way flashes and testers are.",
      intro: {
        text: "Warmups for the freshly-poured C course (c-01..c-04). Each is small on purpose: one skill, one submission, one green check.",
        fields: [
          {
            q: "Why does `printf` return a value we ignore?",
            options: ["Convenience for scripts: characters printed", "Legacy; always zero", "It signals compilation success"],
            answer: 0,
            why: "Return values are for the caller to check. Most C library functions return a status, and most programmers ignore it — a theme with security consequences.",
          },
        ],
      },
      exercises: [
        {
          id: "c-toolchain-1",
          title: "Exit code zero",
          difficulty: "warmup",
          prompt: "Print the line `ready\n` and exit with status zero. Nothing else — no trailing spaces, no extra newline.",
          io: "in: (none) \u00b7 out: `ready\n`",
          starter: C_HEADER + '    /* print ready on its own line, then return success */\n    return 0;\n}\n',
          tests: [
            { stdin: "", expected: "ready\n" },
          ],
          hints: ["One line: `printf(\"ready\\n\");` \u2014 the `\\n` is part of the output."],
          solution:
            '#include <stdio.h>\n#include <stdint.h>\n\nint main(void) {\n    printf("ready\\n");\n    return 0;\n}\n',
        },
        {
          id: "c-control-1",
          title: "High nibble, low nibble",
          difficulty: "warmup",
          prompt: "Read one byte in hex and print its two nibbles separated by a space, high first.",
          io: "in: `ab` \u00b7 out: `a b\n`",
          starter: C_HEADER + '    uint32_t value = 0;\n    if (scanf("%x", &value) != 1) return 1;\n    /* split into nibbles and print: high, space, low */\n    return 0;\n}\n',
          tests: [
            { stdin: "ab\n", expected: "a b\n" },
            { stdin: "3c\n", expected: "3 c\n" },
          ],
          hints: ["High nibble: `(value >> 4) & 0xF`. Low nibble: `value & 0xF`.", "One printf can print both: `printf(\"%x %x\\n\", hi, lo)`."],
          solution:
            '#include <stdio.h>\n#include <stdint.h>\n\nint main(void) {\n    uint32_t value = 0;\n    if (scanf("%x", &value) != 1) return 1;\n    printf("%x %x\\n", (value >> 4) & 0xF, value & 0xF);\n    return 0;\n}\n',
        },
        {
          id: "c-functions-1",
          title: "Pack three flags into one byte",
          difficulty: "warmup",
          prompt: "Write a function `uint8_t pack_flags(uint8_t enable, uint8_t mode, uint8_t trigger)` that returns a byte with: enable in bit 0, mode in bits 1-2, trigger in bit 3, everything else zero. Then read three hex values (enable 0/1, mode 0-3, trigger 0/1) and print the packed byte as two hex digits.",
          io: "in: `1 2 1` \u00b7 out: `0d\n`",
          starter:
            '#include <stdio.h>\n#include <stdint.h>\n\nuint8_t pack_flags(uint8_t enable, uint8_t mode, uint8_t trigger) {\n    /* shift each field into place and OR them together */\n    return 0;\n}\n\nint main(void) {\n    uint32_t enable = 0, mode = 0, trigger = 0;\n    if (scanf("%x %x %x", &enable, &mode, &trigger) != 3) return 1;\n    printf("%02x\\n", pack_flags(enable, mode, trigger));\n    return 0;\n}\n',
          tests: [
            { stdin: "1 2 1\n", expected: "0d\n" },
            { stdin: "0 3 0\n", expected: "06\n" },
            { stdin: "1 0 1\n", expected: "09\n" },
          ],
          hints: ["Bit 0 alone is `enable & 1`.", "Mode shifted left by one: `(mode & 3) << 1`. Trigger: `(trigger & 1) << 3`.", "OR the three pieces together."],
          solution:
            '#include <stdio.h>\n#include <stdint.h>\n\nuint8_t pack_flags(uint8_t enable, uint8_t mode, uint8_t trigger) {\n    return (uint8_t)((enable & 1) | ((mode & 3) << 1) | ((trigger & 1) << 3));\n}\n\nint main(void) {\n    uint32_t enable = 0, mode = 0, trigger = 0;\n    if (scanf("%x %x %x", &enable, &mode, &trigger) != 3) return 1;\n    printf("%02x\\n", pack_flags(enable, mode, trigger));\n    return 0;\n}\n',
        },
      ],
    },
    {
      id: "c-pointers-intro",
      title: "Pointers: hold an address, write through it",
      summary: "A pointer is a variable whose value is an address. Ampersand asks where, star follows back.",
      teach: {
        lead: "A pointer stores an address. & yields the address of a variable; * follows a pointer back to the value it points at. Together they let a function write the CALLER'S variable — the out-parameter pattern every driver uses.",
        points: [
          "`uint32_t *addr = &sensor;` — addr now holds the address of sensor.",
          "`*addr` reads (or writes) the value AT that address.",
          "`uint32_t *a, b;` makes a a pointer and b a plain number — one declaration per line.",
          "Dereference NULL and you crash politely; dereference garbage and you corrupt silently.",
        ],
        example: {
          caption: "Swap two variables through their addresses",
          stdin: "",
          expected: "a = 0x42, b = 0xff\n",
          code:
            '#include <stdio.h>\n#include <stdint.h>\n\nvoid swap(uint32_t *a, uint32_t *b) {\n    uint32_t t = *a;\n    *a = *b;\n    *b = t;\n}\n\nint main(void) {\n    uint32_t a = 0xFF, b = 0x42;\n    swap(&a, &b);\n    printf("a = 0x%x, b = 0x%x\\n", a, b);\n    return 0;\n}\n',
        },
        gotcha: "A swap through pointers swaps the contents of the two houses, not the addresses — after the call the caller sees new values, but the addresses never moved.",
        check: {
          q: "What does `*p = 5;` do when p holds the address of the caller's variable x?",
          options: ["Writes 5 into x itself", "Changes p to 5", "Creates a new variable", "Nothing without a return"],
          answer: 0,
          why: "Dereference-then-assign writes through the address to the pointed-at storage.",
        },
      },
      exercises: [
        {
          id: "c-pointers-warmup",
          title: "Swap two values through pointers",
          difficulty: "warmup",
          prompt: "Read two hex values. Write a function `void swap(uint32_t *a, uint32_t *b)` and use it to swap the two values. Print them as two lowercase hex digits each, lowest first, separated by a space.",
          io: "in: `ff 42` · out: `42 ff`",
          starter:
            '#include <stdio.h>\n#include <stdint.h>\n\nvoid swap(uint32_t *a, uint32_t *b) {\n    /* swap the two values through the pointers */\n}\n\nint main(void) {\n    uint32_t a = 0, b = 0;\n    if (scanf("%x %x", &a, &b) != 2) return 1;\n    swap(&a, &b);\n    printf("%02x %02x\\n", a, b);\n    return 0;\n}\n',
          tests: [
            { stdin: "ff 42\n", expected: "42 ff\n" },
            { stdin: "01 fe\n", expected: "fe 01\n" },
          ],
          hints: ["Three dereferences and a temporary: `uint32_t t = *a; *a = *b; *b = t;`", "Call it with the ADDRESSES: `swap(&a, &b);` — the ampersand is the whole point."],
          solution:
            '#include <stdio.h>\n#include <stdint.h>\n\nvoid swap(uint32_t *a, uint32_t *b) {\n    uint32_t t = *a;\n    *a = *b;\n    *b = t;\n}\n\nint main(void) {\n    uint32_t a = 0, b = 0;\n    if (scanf("%x %x", &a, &b) != 2) return 1;\n    swap(&a, &b);\n    printf("%02x %02x\\n", a, b);\n    return 0;\n}\n',
        },
      ],
    },
    {
      id: "c-arith",
      title: "Pointer arithmetic: stride, walk, fence",
      summary: "p + 1 skips a whole element. The stride is the pointed-at type's width, and the fence rule bounds every walk.",
      teach: {
        lead: "Pointer arithmetic is stride-aware: p + 1 advances by sizeof(*p) bytes. That single fact makes indexing, walking, and offset-finding all the same operation, and makes the one-past-the-end fence the boundary every buffer loop lives by.",
        points: [
          "`uint16_t *` strides 2 bytes per +1; `uint32_t *` strides 4; `uint8_t *` strides 1.",
          "`a[i]` is exactly `*(a + i)` — indexing is arithmetic plus dereference.",
          "Sentinel walk: a moving pointer vs a fixed end pointer, `while (p < end)`.",
          "One past the end: legal to compute, illegal to dereference. Past that, illegal even to compute.",
        ],
        example: {
          caption: "Stride in action: the same +1, three widths",
          stdin: "",
          expected: "b: 1\nh: 2\nw: 4\n",
          code:
            '#include <stdio.h>\n#include <stdint.h>\n\nint main(void) {\n    uint8_t bytes[4]  = {1, 2, 3, 4};\n    uint16_t halves[4] = {10, 20, 30, 40};\n    uint32_t words[4]  = {100, 200, 300, 400};\n    printf("b: %u\\n", *(bytes + 1));\n    printf("h: %u\\n", *(halves + 1));\n    printf("w: %u\\n", *(words + 1));\n    return 0;\n}\n',
        },
        gotcha: "Subtracting two pointers into the SAME array yields the distance in ELEMENTS, not bytes — the offset falls out of the pointer pair without a loop counter.",
        check: {
          q: "`p` is a `uint32_t *` at address 0x1000. What address is `p + 1`?",
          options: ["0x1004", "0x1001", "0x1008", "Undefined — pointer addition is illegal"],
          answer: 0,
          why: "The stride is sizeof(uint32_t) = 4 bytes; the address advances by one element.",
        },
      },
      exercises: [
        {
          id: "c-arith-1",
          title: "Reverse hex bytes with two pointers",
          difficulty: "warmup",
          prompt: "Read a count n, then n hex bytes. Reverse the array in place using two pointers (front and back, swapping inward), then print the bytes space-separated, no trailing space.",
          io: "in: `4` then `de ad be ef` · out: `ef be ad de`",
          starter:
            '#include <stdio.h>\n#include <stdint.h>\n\nint main(void) {\n    uint32_t n = 0;\n    if (scanf("%u", &n) != 1 || n == 0 || n > 64) return 1;\n    uint8_t buf[64];\n    for (uint32_t i = 0; i < n; i++) {\n        if (scanf("%hhx", &buf[i]) != 1) return 1;\n    }\n    /* reverse in place with two pointers */\n    for (uint32_t i = 0; i < n; i++) printf(i ? " %02x" : "%02x", buf[i]);\n    printf("\\n");\n    return 0;\n}\n',
          tests: [
            { stdin: "4\nde ad be ef\n", expected: "ef be ad de\n" },
            { stdin: "1\n7f\n", expected: "7f\n" },
            { stdin: "5\n01 02 03 04 05\n", expected: "05 04 03 02 01\n" },
          ],
          hints: ["Front and back pointers: `uint8_t *l = buf, *r = buf + n - 1; while (l < r) { ... }`", "Swap through them like c-06: temporary, dereference-assign, dereference-assign."],
          solution:
            '#include <stdio.h>\n#include <stdint.h>\n\nint main(void) {\n    uint32_t n = 0;\n    if (scanf("%u", &n) != 1 || n == 0 || n > 64) return 1;\n    uint8_t buf[64];\n    for (uint32_t i = 0; i < n; i++) {\n        if (scanf("%hhx", &buf[i]) != 1) return 1;\n    }\n    uint8_t *l = buf, *r = buf + n - 1;\n    while (l < r) {\n        uint8_t t = *l;\n        *l = *r;\n        *r = t;\n        l++;\n        r--;\n    }\n    for (uint32_t i = 0; i < n; i++) printf(i ? " %02x" : "%02x", buf[i]);\n    printf("\\n");\n    return 0;\n}\n',
        },
      ],
    },
    {
      id: "c-arrays",
      title: "Arrays: fill, walk, and sum",
      summary: "Contiguous bytes, indexing as arithmetic, and the loop that walks them.",
      teach: {
        lead: "An array is a row of values touching in memory. Indexing is base-plus-offset-times-width, so buf[3] means 'the byte three steps from the start' — and walking off the end just keeps stepping into neighbors.",
        points: [
          "`uint8_t buf[8]` asks for eight bytes, side by side.",
          "`buf[i]` is *(buf + i): index arithmetic, not a name lookup.",
          "`sizeof(buf)/sizeof(buf[0])` counts elements only where the array itself lives.",
          "Passed to a function, the array decays to a pointer and loses its size.",
        ],
        example: {
          caption: "Fill an array from hex input and sum its bytes",
          stdin: "",
          expected: "sum = 485\n",
          code:
            '#include <stdio.h>\n#include <stdint.h>\n\nint main(void) {\n    uint8_t buf[4] = {0xDE, 0xAD, 0xBE, 0xEF};\n    uint32_t sum = 0;\n    for (uint32_t i = 0; i < 4; i++) sum += buf[i];\n    printf("sum = %u\\n", sum);\n    return 0;\n}\n',
        },
        gotcha: "Inside a function that received `b[8]`, `sizeof(b)` is the pointer's size — the length must travel with the pointer as a separate argument.",
        check: {
          q: "What is `buf[2]` equivalent to?",
          options: ["*(buf + 2)", "*buf + 2", "&buf[0] + 4", "buf(2)"],
          answer: 0,
          why: "Indexing is defined as pointer arithmetic followed by a dereference.",
        },
      },
      exercises: [
        {
          id: "c-arrays-1",
          title: "Sum the high nibbles",
          difficulty: "warmup",
          prompt: "Read 8 hex bytes into an array, then print the sum of each byte's HIGH nibble as a decimal number. High nibble of 0xDE is 0xD (13).",
          io: "in: `de ad be ef 11 22 33 44` · out: `58`",
          starter:
            '#include <stdio.h>\n#include <stdint.h>\n\nint main(void) {\n    uint8_t buf[8];\n    for (int i = 0; i < 8; i++) {\n        if (scanf("%hhx", &buf[i]) != 1) return 1;\n    }\n    /* walk the array, mask the high nibble of each byte, sum them */\n    return 0;\n}\n',
          tests: [
            { stdin: "de ad be ef 11 22 33 44\n", expected: "58\n" },
            { stdin: "ff ff ff ff ff ff ff ff\n", expected: "120\n" },
          ],
          hints: ["High nibble of `buf[i]` is `(buf[i] >> 4) & 0xF`.", "Accumulate into a `uint32_t`, then one printf with `%u`."],
          solution:
            '#include <stdio.h>\n#include <stdint.h>\n\nint main(void) {\n    uint8_t buf[8];\n    for (int i = 0; i < 8; i++) {\n        if (scanf("%hhx", &buf[i]) != 1) return 1;\n    }\n    uint32_t sum = 0;\n    for (int i = 0; i < 8; i++) sum += (uint32_t)((buf[i] >> 4) & 0xFu);\n    printf("%u\\n", sum);\n    return 0;\n}\n',
        },
      ],
    },
    {
      id: "c-types",
      title: "Types, width and printf",
      summary: "Why the width is part of the type, and why the format specifier is not decoration.",
      teach: {
        lead:
          "In C the width is part of the type, and a wrong format specifier prints the wrong bytes. Firmware code includes `stdint.h` so the width is never a guess, whatever the compiler decides an `int` is.",
        points: [
          "`uint8_t`, `uint16_t`, `uint32_t` state the width; `unsigned` does not.",
          "`%02x` prints two lowercase hex digits; `%u` prints unsigned; `%zu` is for `size_t`.",
          "`scanf(\"%x\", &v)` reads hex into a `uint32_t`.",
          "Arithmetic promotes `uint8_t` to `int`, so mask after shifting if the width matters.",
        ],
        example: {
          caption: "One word, three ways to read its low byte",
          stdin: "",
          expected: "low byte = 0xad\nunsigned = 173\nsigned   = -83\n",
          code:
            '#include <stdio.h>\n#include <stdint.h>\n\nint main(void) {\n    uint16_t raw = 0xDEAD;\n    uint8_t low = raw & 0xFF;\n    printf("low byte = 0x%02x\\n", low);\n    printf("unsigned = %u\\n", low);\n    printf("signed   = %d\\n", (int8_t)low);\n    return 0;\n}\n',
        },
        gotcha:
          "`printf(\"%d\", some_uint8)` works only because of integer promotion. The same mistake with `%s` on a buffer that is not terminated is the classic crash.",
        check: {
          q: "Which type is exactly 16 bits wide on every platform?",
          options: ["uint16_t", "unsigned", "int", "short"],
          answer: 0,
          why: "The fixed-width types from stdint.h exist precisely because int and short are not guaranteed widths.",
        },
      },
      exercises: [
        {
          id: "c-types-1",
          title: "Low byte in hex",
          difficulty: "warmup",
          prompt: "Read one hexadecimal value (up to 32 bits) and print its low byte as two lowercase hex digits.",
          io: "in: `dead` · out: `ad`",
          starter: C_HEADER + '    uint32_t value = 0;\n    if (scanf("%x", &value) != 1) return 1;\n    /* print the low byte */\n    return 0;\n}\n',
          tests: [
            { stdin: "dead\n", expected: "ad\n" },
            { stdin: "1234\n", expected: "34\n" },
          ],
          hints: ["`value & 0xFFu` keeps the low byte.", '`printf("%02x\\n", ...)`'],
          solution:
            '#include <stdio.h>\n#include <stdint.h>\n\nint main(void) {\n    uint32_t value = 0;\n    if (scanf("%x", &value) != 1) return 1;\n    printf("%02x\\n", value & 0xFFu);\n    return 0;\n}\n',
        },
        {
          id: "c-types-2",
          title: "Sign-extend a byte",
          difficulty: "warmup",
          prompt: "Read a two-digit hex byte and print its value as a signed decimal integer.",
          io: "in: `ff` · out: `-1`",
          starter: C_HEADER + '    uint32_t value = 0;\n    if (scanf("%x", &value) != 1) return 1;\n    /* reinterpret the low byte as signed */\n    return 0;\n}\n',
          tests: [
            { stdin: "ff\n", expected: "-1\n" },
            { stdin: "7f\n", expected: "127\n" },
            { stdin: "80\n", expected: "-128\n" },
          ],
          hints: ["Cast to `int8_t` after masking: `(int8_t)(value & 0xFF)`."],
          solution:
            '#include <stdio.h>\n#include <stdint.h>\n\nint main(void) {\n    uint32_t value = 0;\n    if (scanf("%x", &value) != 1) return 1;\n    int8_t signed_byte = (int8_t)(value & 0xFF);\n    printf("%d\\n", signed_byte);\n    return 0;\n}\n',
        },
        {
          id: "c-types-3",
          title: "Clear the mask bits",
          difficulty: "core",
          prompt:
            "Read two hex values on one line, `value` and `mask`. Print the value with every bit in the mask cleared, as lowercase hex with no `0x` prefix.",
          io: "in: `ff 0f` · out: `f0`",
          starter: C_HEADER + '    uint32_t value = 0, mask = 0;\n    if (scanf("%x %x", &value, &mask) != 2) return 1;\n    /* clear every bit of mask in value */\n    return 0;\n}\n',
          tests: [
            { stdin: "ff 0f\n", expected: "f0\n" },
            { stdin: "dead beef\n", expected: "4000\n" },
          ],
          hints: ["`value & ~mask`", '`printf("%x\\n", ...)` prints without the prefix.'],
          solution:
            '#include <stdio.h>\n#include <stdint.h>\n\nint main(void) {\n    uint32_t value = 0, mask = 0;\n    if (scanf("%x %x", &value, &mask) != 2) return 1;\n    printf("%x\\n", value & ~mask);\n    return 0;\n}\n',
        },
      ],
    },
    {
      id: "c-pointers",
      title: "Pointers, arrays and the stack",
      summary: "An array name is an address. Everything else follows from that.",
      teach: {
        lead:
          "An array name is the address of its first element. Once that clicks, `p[i]`, `*(p + i)` and `&a[i]` are the same statement in three spellings, and walking a buffer stops being mysterious.",
        points: [
          "`int *p = a;` then `*p++` reads and advances in one expression.",
          "`sizeof(a) / sizeof(a[0])` is the element count of a real array, never of a pointer.",
          "Two pointers from both ends reverse a buffer with no extra storage.",
          "Reading past the end is undefined behaviour, not 'some garbage you can ignore'.",
        ],
        example: {
          caption: "A pointer walk, the element count and one indexed read",
          stdin: "",
          expected: "sum = 14\ncount = 5\nthird = 4\n",
          code:
            '#include <stdio.h>\n\nint main(void) {\n    int a[5] = {3, 1, 4, 1, 5};\n    int *p = a;\n    int sum = 0;\n    while (p < a + 5) sum += *p++;\n    printf("sum = %d\\n", sum);\n    printf("count = %zu\\n", sizeof(a) / sizeof(a[0]));\n    printf("third = %d\\n", *(a + 2));\n    return 0;\n}\n',
        },
        gotcha: "`sizeof(p)` on a pointer is 8, not the array length. Pass the length next to the pointer, every time.",
        check: {
          q: "`a[3]` is the same as which expression?",
          options: ["*(a + 3)", "*a + 3", "&a + 3", "a + 3"],
          answer: 0,
          why: "Indexing is defined as adding the offset to the base address and dereferencing it.",
        },
      },
      exercises: [
        {
          id: "c-pointers-1",
          title: "Sum with a pointer walk",
          difficulty: "warmup",
          prompt: "Read n, then n integers. Print their sum. Walk the array with a pointer rather than indexing it.",
          io: "in: `5` then `3 1 4 1 5` · out: `14`",
          starter:
            '#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int n = 0;\n    if (scanf("%d", &n) != 1 || n <= 0) return 1;\n    int *a = malloc((size_t)n * sizeof *a);\n    for (int i = 0; i < n; i++) scanf("%d", &a[i]);\n    /* walk with a pointer and print the sum */\n    free(a);\n    return 0;\n}\n',
          tests: [
            { stdin: "5\n3 1 4 1 5\n", expected: "14\n" },
            { stdin: "3\n-2 7 0\n", expected: "5\n" },
          ],
          hints: ["`int *p = a; int sum = 0; while (p < a + n) sum += *p++;`"],
          solution:
            '#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int n = 0;\n    if (scanf("%d", &n) != 1 || n <= 0) return 1;\n    int *a = malloc((size_t)n * sizeof *a);\n    for (int i = 0; i < n; i++) scanf("%d", &a[i]);\n    int *p = a;\n    int sum = 0;\n    while (p < a + n) sum += *p++;\n    printf("%d\\n", sum);\n    free(a);\n    return 0;\n}\n',
        },
        {
          id: "c-pointers-2",
          title: "Reverse in place",
          difficulty: "core",
          prompt:
            "Read n then n integers. Reverse the array in place using two pointers, then print it space separated with no trailing space.",
          io: "in: `4` then `1 2 3 4` · out: `4 3 2 1`",
          starter:
            '#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int n = 0;\n    if (scanf("%d", &n) != 1 || n <= 0) return 1;\n    int *a = malloc((size_t)n * sizeof *a);\n    for (int i = 0; i < n; i++) scanf("%d", &a[i]);\n    /* reverse with two pointers */\n    for (int i = 0; i < n; i++) printf(i ? " %d" : "%d", a[i]);\n    printf("\\n");\n    free(a);\n    return 0;\n}\n',
          tests: [
            { stdin: "4\n1 2 3 4\n", expected: "4 3 2 1\n" },
            { stdin: "1\n9\n", expected: "9\n" },
          ],
          hints: ["`for (int *l = a, *r = a + n - 1; l < r; l++, r--) { int t = *l; *l = *r; *r = t; }`"],
          solution:
            '#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int n = 0;\n    if (scanf("%d", &n) != 1 || n <= 0) return 1;\n    int *a = malloc((size_t)n * sizeof *a);\n    for (int i = 0; i < n; i++) scanf("%d", &a[i]);\n    for (int *l = a, *r = a + n - 1; l < r; l++, r--) {\n        int t = *l;\n        *l = *r;\n        *r = t;\n    }\n    for (int i = 0; i < n; i++) printf(i ? " %d" : "%d", a[i]);\n    printf("\\n");\n    free(a);\n    return 0;\n}\n',
        },
        {
          id: "c-pointers-3",
          title: "Byte-swap a 16-bit value",
          difficulty: "core",
          prompt:
            "Read a 16-bit hex value and print it with its two bytes swapped, as four lowercase hex digits. This is the fix for a sensor that sends big-endian into a little-endian driver.",
          io: "in: `1234` · out: `3412`",
          starter: C_HEADER + '    uint32_t value = 0;\n    if (scanf("%x", &value) != 1) return 1;\n    /* print the two bytes in the other order */\n    return 0;\n}\n',
          tests: [
            { stdin: "1234\n", expected: "3412\n" },
            { stdin: "00ff\n", expected: "ff00\n" },
          ],
          hints: ['`printf("%02x%02x\\n", value & 0xFF, (value >> 8) & 0xFF)`'],
          solution:
            '#include <stdio.h>\n#include <stdint.h>\n\nint main(void) {\n    uint32_t value = 0;\n    if (scanf("%x", &value) != 1) return 1;\n    printf("%02x%02x\\n", value & 0xFF, (value >> 8) & 0xFF);\n    return 0;\n}\n',
        },
      ],
    },
    {
      id: "c-structs",
      title: "Structs, flags and packed headers",
      summary: "One register, named fields, and the shift that reads each of them.",
      teach: {
        lead:
          "A register is a set of named fields in one word. There are two ways to model it: shifts and masks, which are explicit and portable, or a struct of bitfields, which reads nicely but whose layout is up to the compiler. Production code masks at the wire and uses structs inside.",
        points: [
          "`(v >> 3) & 0x7` reads the 3-bit field starting at bit 3.",
          "`v |= 1u << 5` sets a bit; `v &= ~(1u << 5)` clears it.",
          "Bitfield order inside a byte is implementation-defined: never parse a wire format with one.",
          "`memcpy` into a `uint32_t` assembles a header without alignment faults.",
        ],
        example: {
          caption: "Packing three fields into one control byte, then reading them back",
          stdin: "",
          expected: "reg = 0x17\nenabled = 1\nmode    = 3\nirq     = 1\n",
          code:
            '#include <stdio.h>\n#include <stdint.h>\n\nint main(void) {\n    uint8_t reg = 0;\n    reg |= 1u << 0;\n    reg |= 3u << 1;\n    reg |= 1u << 4;\n    printf("reg = 0x%02x\\n", reg);\n    printf("enabled = %u\\n", (reg >> 0) & 0x1);\n    printf("mode    = %u\\n", (reg >> 1) & 0x7);\n    printf("irq     = %u\\n", (reg >> 4) & 0x1);\n    return 0;\n}\n',
        },
        gotcha: "`1 << 31` is signed overflow. Write `1u << 31`, every time, even when the compiler lets it through.",
        check: {
          q: "How do you read the 3-bit field at bits 1-3?",
          options: ["(reg >> 1) & 0x7", "(reg >> 3) & 0x1", "reg & 0x3", "(reg & 0x7) >> 3"],
          answer: 0,
          why: "Shift the field down to bit 0 first, then mask with a value that covers its width.",
        },
      },
      exercises: [
        {
          id: "c-structs-1",
          title: "Pack a control register",
          difficulty: "warmup",
          prompt:
            "Read three decimal integers on one line: `enabled` (0 or 1), `mode` (0-7) and `irq` (0 or 1). Pack them into one byte: bit 0 enabled, bits 1-3 mode, bit 4 irq. Print the byte as two lowercase hex digits.",
          io: "in: `1 3 1` · out: `17`",
          starter:
            '#include <stdio.h>\n#include <stdint.h>\n\nint main(void) {\n    unsigned enabled = 0, mode = 0, irq = 0;\n    if (scanf("%u %u %u", &enabled, &mode, &irq) != 3) return 1;\n    uint8_t reg = 0;\n    /* pack the three fields */\n    printf("%02x\\n", reg);\n    return 0;\n}\n',
          tests: [
            { stdin: "1 3 1\n", expected: "17\n" },
            { stdin: "0 0 0\n", expected: "00\n" },
            { stdin: "1 7 0\n", expected: "0f\n" },
          ],
          hints: ["`reg |= (enabled & 1) << 0;`", "`reg |= (mode & 0x7) << 1;` and `reg |= (irq & 1) << 4;`"],
          solution:
            '#include <stdio.h>\n#include <stdint.h>\n\nint main(void) {\n    unsigned enabled = 0, mode = 0, irq = 0;\n    if (scanf("%u %u %u", &enabled, &mode, &irq) != 3) return 1;\n    uint8_t reg = 0;\n    reg |= (enabled & 0x1u) << 0;\n    reg |= (mode & 0x7u) << 1;\n    reg |= (irq & 0x1u) << 4;\n    printf("%02x\\n", reg);\n    return 0;\n}\n',
        },
        {
          id: "c-structs-2",
          title: "Unpack the same register",
          difficulty: "warmup",
          prompt: "Read one hex byte and print its three fields as `enabled mode irq` in decimal.",
          io: "in: `17` · out: `1 3 1`",
          starter:
            '#include <stdio.h>\n#include <stdint.h>\n\nint main(void) {\n    unsigned value = 0;\n    if (scanf("%x", &value) != 1) return 1;\n    /* extract the three fields */\n    return 0;\n}\n',
          tests: [
            { stdin: "17\n", expected: "1 3 1\n" },
            { stdin: "0f\n", expected: "1 7 0\n" },
          ],
          hints: ['`printf("%u %u %u\\n", value & 1, (value >> 1) & 7, (value >> 4) & 1);`'],
          solution:
            '#include <stdio.h>\n#include <stdint.h>\n\nint main(void) {\n    unsigned value = 0;\n    if (scanf("%x", &value) != 1) return 1;\n    printf("%u %u %u\\n", value & 0x1u, (value >> 1) & 0x7u, (value >> 4) & 0x1u);\n    return 0;\n}\n',
        },
        {
          id: "c-structs-3",
          title: "Decode a two-byte header",
          difficulty: "core",
          prompt:
            "Read four hex digits, one big-endian 16-bit header. Print the version (the top 4 bits) and the length (the remaining 12 bits) as decimal, separated by a space.",
          io: "in: `a12f` · out: `10 303`",
          starter: C_HEADER + '    uint32_t header = 0;\n    if (scanf("%x", &header) != 1) return 1;\n    /* print version and length */\n    return 0;\n}\n',
          tests: [
            { stdin: "a12f\n", expected: "10 303\n" },
            { stdin: "0123\n", expected: "0 291\n" },
          ],
          hints: ["Version is `(header >> 12) & 0xF`; length is `header & 0xFFF`."],
          solution:
            '#include <stdio.h>\n#include <stdint.h>\n\nint main(void) {\n    uint32_t header = 0;\n    if (scanf("%x", &header) != 1) return 1;\n    printf("%u %u\\n", (header >> 12) & 0xFu, header & 0xFFFu);\n    return 0;\n}\n',
        },
      ],
    },
    {
      id: "c-strings",
      title: "Strings: the terminator convention",
      summary: "A string is a char array plus a zero byte; the functions that eat strings trust that zero implicitly.",
      teach: {
        lead: "A C string is a convention, not a type: chars until the first zero byte. strlen walks to the zero, strchr hunts one byte and reports absence with NULL, and memcmp compares lengths you already know.",
        points: [
          "Strings terminate; protocols carry explicit lengths. Length-known comparison is memcmp; terminator-known is strlen.",
          "strlen has no length parameter: given a pointer, it walks until zero or forever. Bounds come from you.",
          "strchr returns a pointer into the string, or NULL for not-found. Check before you subtract.",
          "A %63s width on scanf into a 64-byte buffer is the bound that leaves room for the terminator.",
        ],
        example: {
          caption: "strchr + the NULL check, on a bench part number",
          stdin: "",
          expected: "dash found\\n8\\n13\\n",
          code: '#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    const char *fw = "nRF52840-QIAA";\n    const char *dash = strchr(fw, \'-\');\n    printf("%s\\n", dash ? "dash found" : "dash missing");\n    printf("%ld\\n", dash ? (long)(dash - fw) : -1L);\n    printf("%zu\\n", strlen(fw));\n    return 0;\n}\n',
        },
        gotcha: "A NULL pointer from strchr or strstr is the COMPILER-CHECKABLE signal that the search failed; dereferencing or subtracting from it is undefined behavior that crashes far from the cause.",
        check: {
          q: "`strchr(fw, '-')` returns NULL. What is the safe next statement?",
          options: ["if (hit == NULL) { ... }", "printf(\"%ld\", hit - fw);", "if (*hit == 0) { ... }", "*hit = 0;"],
          answer: 0,
          why: "NULL is the not-found verdict; checking it before any use is the doctrine.",
        },
      },
      exercises: [
        {
          id: "c-strings-1",
          title: "Walk to the terminator, then reverse",
          difficulty: "warmup",
          prompt: "Read a word (up to 63 bytes) into a 64-byte buffer. Print its length on the first line — counted by YOUR loop, not strlen — then print the string reversed on the second.",
          io: "in: `bootloader` · out: `10` then `redaoltoob`",
          starter: '#include <stdio.h>\nint main(void) {\n    char buf[64];\n    if (scanf("%63s", buf) != 1) return 1;\n    /* count the bytes before the terminator yourself, no strlen */\n    /* then print them reversed on a second line */\n    return 0;\n}\n',
          tests: [
            { stdin: "bootloader\\n", expected: "10\\nredaoltoob\\n" },
            { stdin: "a\\n", expected: "1\\na\\n" },
            { stdin: "0123456789abcdef\\n", expected: "16\\nfedcba9876543210\\n" },
          ],
          hints: ["Length: index, compare to '\\0', increment. Stop at the zero.", "Reverse: walk i from len down to 1, print buf[i-1]."],
          solution: '#include <stdio.h>\nint main(void) {\n    char buf[64];\n    if (scanf("%63s", buf) != 1) return 1;\n    size_t len = 0;\n    while (buf[len] != \'\\0\') len++;\n    printf("%zu\\n", len);\n    for (size_t i = len; i > 0; i--) putchar(buf[i-1]);\n    printf("\\n");\n    return 0;\n}\n',
        },
        {
          id: "c-strings-2",
          title: "strchr with the NULL verdict",
          difficulty: "core",
          prompt: "Read a word and a single character. Find the character with strchr and print its index — or print -1 when it is absent. Missing the NULL check means crashing on the not-found case.",
          io: "in: `bootloader o` · out: `1` · in: `abcdef z` · out: `-1`",
          starter: '#include <stdio.h>\n#include <string.h>\nint main(void) {\n    char buf[64]; char c = 0;\n    if (scanf("%63s %c", buf, &c) != 2) return 1;\n    /* find c in buf with strchr; print its index, or -1 when absent */\n    return 0;\n}\n',
          tests: [
            { stdin: "bootloader o\\n", expected: "1\\n" },
            { stdin: "abcdef z\\n", expected: "-1\\n" },
            { stdin: "vector v\\n", expected: "0\\n" },
            { stdin: "mississippi i\\n", expected: "1\\n" },
          ],
          hints: ["strchr returns a pointer into the string, or NULL.", "Index = hit - buf. The NULL case prints -1 and subtracts nothing."],
          solution: '#include <stdio.h>\n#include <string.h>\nint main(void) {\n    char buf[64]; char c = 0;\n    if (scanf("%63s %c", buf, &c) != 2) return 1;\n    const char *hit = strchr(buf, c);\n    if (hit == NULL) {\n        printf("-1\\n");\n    } else {\n        printf("%ld\\n", (long)(hit - buf));\n    }\n    return 0;\n}\n',
        },
      ],
    },
    {
      id: "c-bits",
      title: "Bitwise: the register screwdriver set",
      summary: "AND clears, OR sets, XOR flips, shifts move; popcount measures differences.",
      teach: {
        lead: "A register is eight one-bit switches at one address. The bitwise six operate on those switches without touching neighbors: & clears, | sets, ^ flips, ~ inverts, << >> move bits between positions and the masks that read them.",
        points: [
          "Shift-then-mask reads a field; mask-then-shift writes one: ((reg & ~0x30) | (mode << 4)).",
          "Integer promotion widens uint8_t before the shift, then the cast truncates: payload can vanish with no warning.",
          "Kernighan popcount: b &= b - 1 deletes exactly one set bit per pass — the loop costs one iteration per SET bit.",
          "XOR the before/after of a fault-injection run and popcount the difference: the count is how many bits the glitch moved.",
        ],
        example: {
          caption: "The whole toolbox on one W25Q128JV-style status byte 0xD3",
          stdin: "",
          expected: "1\\n03\\nd7\\n2c\\n30\\n",
          code: '#include <stdio.h>\n#include <stdint.h>\n\nint main(void) {\n    uint8_t reg = 0xD3;\n    printf("%u\\n", (reg >> 1) & 0x1);\n    printf("%02x\\n", reg & 0x0F);\n    printf("%02x\\n", reg | 0x04);\n    printf("%02x\\n", reg ^ 0xFF);\n    printf("%02x\\n", (uint8_t)(reg << 4));\n    return 0;\n}\n',
        },
        gotcha: "The xor swap (a ^= b; b ^= a; a ^= b) zeroes the value when both operands alias the same memory cell — the idiom is only safe with an aliased-argument guard.",
        check: {
          q: "What does `reg & 0x30` extract from an 8-bit register?",
          options: ["bits 4-5, the rest masked off", "bit 0x30 only", "the register shifted right 4", "the complement of bits 4-5"],
          answer: 0,
          why: "0x30 is 0b00110000: a mask selecting bits 4-5 with & clearing every other position.",
        },
      },
      exercises: [
        {
          id: "c-bits-1",
          title: "Popcount a register with the Kernighan trick",
          difficulty: "warmup",
          prompt: "Read a hex byte and count its set bits using b &= b - 1 in a loop. Print the count as decimal. This is the fault-injection difference measurement in miniature.",
          io: "in: `de` · out: `6`",
          starter: '#include <stdio.h>\n#include <stdint.h>\nint main(void) {\n    unsigned v = 0;\n    if (scanf("%x", &v) != 1) return 1;\n    uint8_t b = (uint8_t)v;\n    /* count the set bits with the Kernighan trick: b &= b - 1 */\n    return 0;\n}\n',
          tests: [
            { stdin: "ff\\n", expected: "8\\n" },
            { stdin: "00\\n", expected: "0\\n" },
            { stdin: "de\\n", expected: "6\\n" },
            { stdin: "55\\n", expected: "4\\n" },
            { stdin: "01\\n", expected: "1\\n" },
          ],
          hints: ["while (b) { b &= (uint8_t)(b - 1); count++; }", "The loop runs once per set bit, so 0x00 never enters it."],
          solution: '#include <stdio.h>\n#include <stdint.h>\nint main(void) {\n    unsigned v = 0;\n    if (scanf("%x", &v) != 1) return 1;\n    uint8_t b = (uint8_t)v;\n    unsigned count = 0;\n    while (b) {\n        b &= (uint8_t)(b - 1);\n        count++;\n    }\n    printf("%u\\n", count);\n    return 0;\n}\n',
        },
        {
          id: "c-bits-2",
          title: "Swap the nibbles of a register",
          difficulty: "core",
          prompt: "Read a hex byte and swap its two nibbles using only shifts and OR (or XOR). Print the result as two lowercase hex digits. This is the read-modify-write vocabulary in one motion.",
          io: "in: `de` · out: `ed`",
          starter: '#include <stdio.h>\n#include <stdint.h>\nint main(void) {\n    unsigned v = 0;\n    if (scanf("%x", &v) != 1) return 1;\n    uint8_t b = (uint8_t)v;\n    /* swap the two nibbles of b with shifts and OR, print as %02x */\n    return 0;\n}\n',
          tests: [
            { stdin: "de\\n", expected: "ed\\n" },
            { stdin: "12\\n", expected: "21\\n" },
            { stdin: "0f\\n", expected: "f0\\n" },
            { stdin: "a5\\n", expected: "5a\\n" },
            { stdin: "00\\n", expected: "00\\n" },
            { stdin: "ff\\n", expected: "ff\\n" },
          ],
          hints: ["High nibble down: b >> 4. Low nibble up: (b << 4), cast to uint8_t.", "Combine with |: (uint8_t)((b << 4) | (b >> 4))."],
          solution: '#include <stdio.h>\n#include <stdint.h>\nint main(void) {\n    unsigned v = 0;\n    if (scanf("%x", &v) != 1) return 1;\n    uint8_t b = (uint8_t)v;\n    uint8_t swapped = (uint8_t)((b << 4) | (b >> 4));\n    printf("%02x\\n", swapped);\n    return 0;\n}\n',
        },
      ],
    },
    {
      id: "c-heap",
      title: "The heap: malloc, calloc, free",
      summary: "Runtime-sized buffers negotiated with the allocator: check NULL, initialize before read, free exactly once on every path.",
      teach: {
        lead: "The heap is the third place memory lives: requested at runtime, owned by contract. malloc hands you n bytes with unspecified contents, calloc hands them zeroed, and free is the obligation every allocation creates — exactly one per success, on every path including the error paths.",
        points: [
          "malloc(n) bytes are uninitialized: whatever the previous tenant left. An uninit buffer reaching a logging path can leak that data.",
          "calloc(n, 1) is zeroed by definition — the only heap memory with a guaranteed content before your first write.",
          "Every successful allocation buys exactly one free; zero frees is a leak, two is undefined behavior.",
          "After free the pointer is poison: use-after-free is a top exploited corruption class. free(NULL) is the safe no-op.",
        ],
        example: {
          caption: "The contract in one program: check, initialize, free",
          stdin: "",
          expected: "buf[0]=aa zero[0]=00\\n",
          code: '#include <stdio.h>\n#include <stdlib.h>\n#include <stdint.h>\n\nint main(void) {\n    uint8_t *buf = malloc(64);\n    if (buf == NULL) return 1;   /* the ask can fail */\n    uint8_t *zero = calloc(64, 1);\n    if (zero == NULL) { free(buf); return 1; }\n    buf[0] = 0xAA;               /* we initialize: malloc made no promise */\n    printf("buf[0]=%02x zero[0]=%02x\\n", buf[0], zero[0]);\n    free(buf); free(zero);        /* every success buys exactly one free */\n    return 0;\n}\n',
        },
        gotcha: "A failed allocation returns NULL — and NULL[n] is undefined behavior. The NULL check is not defensive style, it is part of the call's contract; the double-free/use-after-free pair are the two oldest exploits in the book.",
        check: {
          q: "`malloc(n)` succeeded. What are the contents of the n bytes?",
          options: ["unspecified — previous tenant data until you initialize", "all zero", "all 0xFF", "whatever calloc would give"],
          answer: 0,
          why: "Zeroing is calloc's job; malloc makes no content promise at all — the classic uninit-read leak lives here.",
        },
      },
      exercises: [
        {
          id: "c-heap-1",
          title: "Build a string on the heap",
          difficulty: "warmup",
          prompt: "Read n (1-128). malloc n+1 bytes (terminator included), fill it with 'A'+(i mod 26) for i in 0..n-1, terminate it, then print the strlen and the string on one line, separated by a space. Free exactly once.",
          io: "in: `5` · out: `5 ABCDE`",
          starter: '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\nint main(void) {\n    unsigned n = 0;\n    if (scanf("%u", &n) != 1 || n == 0 || n > 128) return 1;\n    /* malloc n+1 bytes (room for the terminator), build ABC..., prove it with strlen */\n    return 0;\n}\n',
          tests: [
            { stdin: "5\\n", expected: "5 ABCDE\\n" },
            { stdin: "30\\n", expected: "30 ABCDEFGHIJKLMNOPQRSTUVWXYZABCD\\n" },
            { stdin: "1\\n", expected: "1 A\\n" },
          ],
          hints: ["malloc(n + 1) — the terminator needs a seat too.", "copy[i] = 'A' + (i % 26); then copy[n] = '\\0';"],
          solution: '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\nint main(void) {\n    unsigned n = 0;\n    if (scanf("%u", &n) != 1 || n == 0 || n > 128) return 1;\n    char *copy = malloc(n + 1);\n    if (copy == NULL) return 1;\n    for (unsigned i = 0; i < n; i++) copy[i] = \'A\' + (i % 26);\n    copy[n] = \'\\0\';\n    printf("%zu %s\\n", strlen(copy), copy);\n    free(copy);\n    return 0;\n}\n',
        },
        {
          id: "c-heap-2",
          title: "calloc carries the zero contract",
          difficulty: "core",
          prompt: "Read n (1-64). calloc n bytes, fill element i with i+1, then print a[0] and the sum of all elements on one line, space-separated. The zero start is calloc's promise, not yours to enforce.",
          io: "in: `4` · out: `1 10`",
          starter: '#include <stdio.h>\n#include <stdlib.h>\n#include <stdint.h>\nint main(void) {\n    unsigned n = 0;\n    if (scanf("%u", &n) != 1 || n == 0 || n > 64) return 1;\n    /* calloc n bytes, fill 1..n, print a[0] and the sum */\n    return 0;\n}\n',
          tests: [
            { stdin: "4\\n", expected: "1 10\\n" },
            { stdin: "64\\n", expected: "1 2080\\n" },
            { stdin: "1\\n", expected: "1 1\\n" },
          ],
          hints: ["calloc(n, 1): n elements of 1 byte each, zeroed by contract.", "Sum of 1..n is n(n+1)/2 — but compute it with the loop, not the formula, so the drill is the allocation."],
          solution: '#include <stdio.h>\n#include <stdlib.h>\n#include <stdint.h>\nint main(void) {\n    unsigned n = 0;\n    if (scanf("%u", &n) != 1 || n == 0 || n > 64) return 1;\n    uint8_t *a = calloc(n, 1);\n    if (a == NULL) return 1;\n    for (unsigned i = 0; i < n; i++) a[i] = (uint8_t)(i + 1);\n    unsigned sum = 0;\n    for (unsigned i = 0; i < n; i++) sum += a[i];\n    printf("%u %u\\n", a[0], sum);\n    free(a);\n    return 0;\n}\n',
        },
      ],
    },
    {
      id: "c-parse",
      title: "Dynamic memory and a real parser",
      summary: "Walking a TLV buffer without reading past its end.",
      teach: {
        lead:
          "A TLV record is the smallest real binary format: one byte type, one byte length, then that many payload bytes. Bluetooth advertisements, firmware update blocks and configuration stores are all variations on it. Parsing one safely is the same problem every time: check the length against what is left before you read it.",
        points: [
          "`malloc` returns uninitialised memory; `calloc` zeroes it.",
          "Every successful `malloc` needs exactly one `free`, on every exit path.",
          "Walk with an index, not with a pointer you will need to get back to the start from.",
          "A length field is attacker-controlled: bound it before trusting it.",
        ],
        example: {
          caption: "Two TLV records, with the truncation check that keeps it honest",
          stdin: "",
          expected: "type 0x01, 2 bytes, first 0xaa\ntype 0x02, 1 bytes, first 0x7f\n",
          code:
            '#include <stdio.h>\n#include <stdint.h>\n\nint main(void) {\n    const uint8_t buf[] = {0x01, 0x02, 0xAA, 0xBB, 0x02, 0x01, 0x7F};\n    size_t i = 0;\n    while (i + 1 < sizeof buf) {\n        uint8_t type = buf[i];\n        uint8_t len = buf[i + 1];\n        if (i + 2 + len > sizeof buf) break;\n        printf("type 0x%02x, %u bytes, first 0x%02x\\n", type, len, buf[i + 2]);\n        i += 2 + len;\n    }\n    return 0;\n}\n',
        },
        gotcha:
          "Trusting `len` before checking the bytes remaining is a buffer over-read: the shape of a whole class of CVEs, and one a fuzzer finds in minutes.",
        check: {
          q: "Before using a length field from the wire you must:",
          options: [
            "check it against the bytes remaining",
            "trust it, the sender set it",
            "print it for the log",
            "cast it to int",
          ],
          answer: 0,
          why: "The length is input, and input is untrusted. Bounding it against the buffer is the check that prevents the over-read.",
        },
      },
      exercises: [
        {
          id: "c-parse-1",
          title: "Sum TLV payloads",
          difficulty: "core",
          prompt:
            "Read a hex string of TLV records (type, length, payload...). Print the total number of payload bytes whose type is 0x01. Ignore a truncated trailing record.",
          io: "in: `0102aabb02017f` · out: `2`",
          starter:
            '#include <stdio.h>\n#include <string.h>\n#include <stdint.h>\n\nint main(void) {\n    char hex[512];\n    if (scanf("%511s", hex) != 1) return 1;\n    uint8_t buf[256];\n    size_t n = strlen(hex) / 2;\n    for (size_t i = 0; i < n; i++) {\n        unsigned byte = 0;\n        sscanf(hex + 2 * i, "%2x", &byte);\n        buf[i] = (uint8_t)byte;\n    }\n    /* walk the records and add the 0x01 payload lengths */\n    return 0;\n}\n',
          tests: [
            { stdin: "0102aabb02017f\n", expected: "2\n" },
            { stdin: "0101aa0102bbcc\n", expected: "3\n" },
            { stdin: "0101aa0201\n", expected: "1\n" },
            { stdin: "0101ff0201\n", expected: "1\n" },
          ],
          hints: [
            "The loop is `while (i + 1 < n)`, then `type = buf[i]; len = buf[i + 1];`",
            "Break when `i + 2 + len > n`, otherwise advance by `2 + len`.",
          ],
          solution:
            '#include <stdio.h>\n#include <string.h>\n#include <stdint.h>\n\nint main(void) {\n    char hex[512];\n    if (scanf("%511s", hex) != 1) return 1;\n    uint8_t buf[256];\n    size_t n = strlen(hex) / 2;\n    for (size_t i = 0; i < n; i++) {\n        unsigned byte = 0;\n        sscanf(hex + 2 * i, "%2x", &byte);\n        buf[i] = (uint8_t)byte;\n    }\n    unsigned total = 0;\n    size_t i = 0;\n    while (i + 1 < n) {\n        uint8_t type = buf[i];\n        uint8_t len = buf[i + 1];\n        if (i + 2 + len > n) break;\n        if (type == 0x01) total += len;\n        i += 2 + len;\n    }\n    printf("%u\\n", total);\n    return 0;\n}\n',
        },
        {
          id: "c-parse-2",
          title: "CRC-8 in C",
          difficulty: "core",
          prompt:
            "Read a hex string of bytes and print the CRC-8 (polynomial 0x07, initial value 0x00, no reflection, no final XOR) as two lowercase hex digits.",
          io: "in: `313233343536373839` · out: `f4`",
          starter:
            '#include <stdio.h>\n#include <string.h>\n#include <stdint.h>\n\nint main(void) {\n    char hex[512];\n    if (scanf("%511s", hex) != 1) return 1;\n    uint8_t crc = 0;\n    for (size_t i = 0; i + 1 < strlen(hex); i += 2) {\n        unsigned byte = 0;\n        sscanf(hex + i, "%2x", &byte);\n        crc ^= (uint8_t)byte;\n        for (int bit = 0; bit < 8; bit++) {\n            /* shift, and xor the polynomial when the top bit was set */\n        }\n    }\n    printf("%02x\\n", crc);\n    return 0;\n}\n',
          tests: [
            { stdin: "313233343536373839\n", expected: "f4\n" },
            { stdin: "00\n", expected: "00\n" },
          ],
          hints: ["`crc = (crc & 0x80) ? (uint8_t)((crc << 1) ^ 0x07) : (uint8_t)(crc << 1);`", "The cast keeps the register 8 bits wide."],
          solution:
            '#include <stdio.h>\n#include <string.h>\n#include <stdint.h>\n\nint main(void) {\n    char hex[512];\n    if (scanf("%511s", hex) != 1) return 1;\n    uint8_t crc = 0;\n    for (size_t i = 0; i + 1 < strlen(hex); i += 2) {\n        unsigned byte = 0;\n        sscanf(hex + i, "%2x", &byte);\n        crc ^= (uint8_t)byte;\n        for (int bit = 0; bit < 8; bit++) {\n            crc = (crc & 0x80) ? (uint8_t)((crc << 1) ^ 0x07) : (uint8_t)(crc << 1);\n        }\n    }\n    printf("%02x\\n", crc);\n    return 0;\n}\n',
        },
        {
          id: "c-parse-3",
          title: "Count the differing bits",
          difficulty: "core",
          prompt:
            "Read two hex strings of the same length and print how many bits differ between them. This is the measurement behind a fault-injection experiment: one flipped bit is one difference.",
          io: "in: `0f f0` · out: `8`",
          starter:
            '#include <stdio.h>\n#include <string.h>\n#include <stdint.h>\n\nint main(void) {\n    char a[512], b[512];\n    if (scanf("%511s %511s", a, b) != 2) return 1;\n    /* compare byte by byte, counting set bits in the xor */\n    return 0;\n}\n',
          tests: [
            { stdin: "00 00\n", expected: "0\n" },
            { stdin: "00 ff\n", expected: "8\n" },
            { stdin: "0f f0\n", expected: "8\n" },
          ],
          hints: ["XOR the two bytes, then count the set bits of the result.", "`while (x) { x &= x - 1; count++; }`"],
          solution:
            '#include <stdio.h>\n#include <string.h>\n#include <stdint.h>\n\nint main(void) {\n    char a[512], b[512];\n    if (scanf("%511s %511s", a, b) != 2) return 1;\n    size_t n = strlen(a) / 2;\n    unsigned total = 0;\n    for (size_t i = 0; i < n; i++) {\n        unsigned xa = 0, xb = 0;\n        sscanf(a + 2 * i, "%2x", &xa);\n        sscanf(b + 2 * i, "%2x", &xb);\n        uint8_t diff = (uint8_t)(xa ^ xb);\n        while (diff) {\n            diff &= (uint8_t)(diff - 1);\n            total++;\n        }\n    }\n    printf("%u\\n", total);\n    return 0;\n}\n',
        },
      ],
    },
    {
      id: "c-recursion",
      title: "Recursion: nested manifests",
      summary: "A tree-walk on the same TLV shapes as the flat parser: base case, exact-fill, depth cap.",
      teach: {
        lead:
          "A recursive function is a loop that can call itself on a smaller problem. The flat TLV walker becomes a tree-walker the moment a record's payload can be more records. The rules that keep it safe are the same ones from c-12, plus two new ones: exact-fill for nested payloads, and a depth cap because nesting depth is attacker input too.",
        points: [
          "Base case first: `n == 0` clean, `n < 2` a stub is a lie inside a payload.",
          "One int cannot carry three truths: return the status, pass count and consumed through out-params.",
          "Exact-fill: a dir's children must consume its payload exactly, or the structure is a lie.",
          "Cap the depth: unbounded recursion is the tree's buffer overrun.",
        ],
        example: {
          caption: "The nested walker on the lesson fixture (root dir, one child, one grandchild)",
          stdin: "",
          expected: "walk=1 count=2 eaten=11\n",
          code: '#include <stdio.h>\n#include <stdint.h>\n\n#define MAX_DEPTH 8\n\nstatic int walk(const uint8_t *buf, size_t n, int depth, int *count, size_t *consumed) {\n    size_t eaten = 0;\n    while (n > 0) {\n        if (n < 2) return -1;\n        uint8_t len = buf[1];\n        if ((size_t)2 + len > n) return -1;\n        if (buf[0] == 0x01) (*count)++;\n        if (buf[0] == 0x10) {\n            if (depth >= MAX_DEPTH) return -1;\n            size_t inner = 0;\n            if (walk(buf + 2, len, depth + 1, count, &inner) < 0) return -1;\n            if (inner != len) return -1;\n        }\n        eaten += 2 + len;\n        buf += 2 + len;\n        n -= 2 + len;\n    }\n    *consumed = eaten;\n    return 1;\n}\n\nint main(void) {\n    const uint8_t m[] = {\n        0x10, 0x09,\n        0x01, 0x02, 0x05, 0x00,\n        0x10, 0x03,\n        0x01, 0x01, 0xAA,\n    };\n    int count = 0; size_t eaten = 0;\n    int r = walk(m, sizeof m, 0, &count, &eaten);\n    printf("walk=%d count=%d eaten=%zu\\n", r, count, eaten);\n    return 0;\n}\n',
        },
        gotcha:
          "A trailing stub at the top level of a flat stream is silence (c-12); a stub INSIDE a directory's claimed payload is a lie. Same bytes, different meaning, decided by the contract that brought you there.",
        check: {
          q: "A directory record claims 8 payload bytes. Its children parse cleanly, consuming only 4. What is the verdict?",
          options: [
            "lie - the structure did not fill the claimed payload",
            "silence - the rest is padding",
            "clean - children that fit are enough",
            "retry with a larger buffer",
          ],
          answer: 0,
          why: "The dir asserted a length; the content did not back it. Exact-fill is the rule: eaten == len or it is a lie.",
        },
      },
      exercises: [
        {
          id: "c-recursion-1",
          title: "Recursive record count",
          difficulty: "core",
          prompt:
            "Read a hex string of flat TLV records (type, length, payload...). Print the number of records, using a recursive function. A truncated trailing record is not counted (c-12 policy).",
          io: "in: `0102aabb02017f` · out: `2`",
          starter: '#include <stdio.h>\n#include <string.h>\n#include <stdint.h>\n\n/* count the TLV records in a flat stream, recursively */\nstatic size_t count_records(const uint8_t *buf, size_t n, size_t i) {\n    /* TODO: base case (no header fits), lie check, then 1 + recurse */\n    (void)buf; (void)n; (void)i;\n    return 0;\n}\n\nint main(void) {\n    char hex[512];\n    if (scanf("%511s", hex) != 1) return 1;\n    uint8_t buf[256];\n    size_t n = strlen(hex) / 2;\n    for (size_t i = 0; i < n; i++) {\n        unsigned byte = 0;\n        sscanf(hex + 2 * i, "%2x", &byte);\n        buf[i] = (uint8_t)byte;\n    }\n    printf("%zu\\n", count_records(buf, n, 0));\n    return 0;\n}\n',
          tests: [
            { stdin: "0102aabb02017f\n", expected: "2\n" },
            { stdin: "0101aa0102bbcc\n", expected: "2\n" },
            { stdin: "0101aa0201\n", expected: "1\n" },
            { stdin: "01\n", expected: "0\n" },
          ],
          hints: [
            "Base case: `i + 1 >= n` means no header fits -> 0. Lie check: `i + 2 + len > n` -> 0.",
            "Then `return 1 + count_records(buf, n, i + 2 + len);` - the loop became the call.",
          ],
          solution: '#include <stdio.h>\n#include <string.h>\n#include <stdint.h>\n\n/* count TLV records, ignoring a truncated trailing record (c-12 policy) */\nstatic size_t count_records(const uint8_t *buf, size_t n, size_t i) {\n    if (i + 1 >= n) return 0;                 /* base: no header fits */\n    uint8_t len = buf[i + 1];\n    if (i + 2 + (size_t)len > n) return 0;    /* the lie: stop */\n    return 1 + count_records(buf, n, i + 2 + len);\n}\n\nint main(void) {\n    char hex[512];\n    if (scanf("%511s", hex) != 1) return 1;\n    uint8_t buf[256];\n    size_t n = strlen(hex) / 2;\n    for (size_t i = 0; i < n; i++) {\n        unsigned byte = 0;\n        sscanf(hex + 2 * i, "%2x", &byte);\n        buf[i] = (uint8_t)byte;\n    }\n    printf("%zu\\n", count_records(buf, n, 0));\n    return 0;\n}\n',
        },
        {
          id: "c-recursion-2",
          title: "Nested manifest count",
          difficulty: "core",
          prompt:
            "Read a hex string of a NESTED manifest. T=0x01 records count; T=0x10 records are directories whose payload is their children (which may be directories too). Print the number of 0x01 records anywhere in the tree, or -1 if any structure is a lie (length overrun, truncation, or payload not filled exactly). Depth is capped at 8.",
          io: "in: `0102aabb` · out: `1`",
          starter: '#include <stdio.h>\n#include <string.h>\n#include <stdint.h>\n\n#define MAX_DEPTH 8\n\n/* count 0x01 records in a NESTED manifest.\n * 0x10 dir records carry children in their payload; recurse into them.\n * Children must fill the dir payload exactly - slack is a lie.\n * Return 1 clean / -1 lie; count and consumed via out-params. */\nstatic int walk(const uint8_t *buf, size_t n, int depth, int *count, size_t *consumed) {\n    /* TODO: loop records, recurse on 0x10 with exact-fill and depth cap */\n    (void)buf; (void)n; (void)depth; (void)count; (void)consumed;\n    return -1;\n}\n\nint main(void) {\n    char hex[1024];\n    if (scanf("%1023s", hex) != 1) return 1;\n    uint8_t buf[512];\n    size_t n = strlen(hex) / 2;\n    for (size_t i = 0; i < n; i++) {\n        unsigned byte = 0;\n        sscanf(hex + 2 * i, "%2x", &byte);\n        buf[i] = (uint8_t)byte;\n    }\n    int count = 0;\n    size_t eaten = 0;\n    if (walk(buf, n, 0, &count, &eaten) < 0) puts("-1");\n    else                                     printf("%d\\n", count);\n    return 0;\n}\n',
          tests: [
            { stdin: "0102aabb\n", expected: "1\n" },
            { stdin: "010203030201AB10090102050010030101AA\n", expected: "3\n" },
            { stdin: "10000102aabb\n", expected: "1\n" },
            { stdin: "10140102050001\n", expected: "-1\n" },
            { stdin: "10080102050001031100\n", expected: "-1\n" },
            { stdin: "101410121010100e100c100a10081006100410021000\n", expected: "-1\n" },
            { stdin: "0102aabb01\n", expected: "1\n" },
          ],
          hints: [
            "Status in the return value; count and consumed through out-params - one int cannot carry three truths.",
            "After the recursive call on a dir: `if (inner != len) return -1;` - the exact-fill check.",
            "Depth: `if (depth >= MAX_DEPTH) return -1;` before recursing.",
          ],
          solution: '#include <stdio.h>\n#include <string.h>\n#include <stdint.h>\n\n#define MAX_DEPTH 8\n\n/* Count 0x01 records in a nested manifest.\n * T=0x10 dir records carry children as their payload; recurse into them.\n * Children must fill the dir payload exactly - slack is a lie.\n * Status comes back as the return value; count and consumed go\n * through out-parameters, because one int cannot carry three truths. */\nstatic int walk(const uint8_t *buf, size_t n, int depth, int *count, size_t *consumed) {\n    size_t eaten = 0;\n    while (n > 0) {\n        if (n < 2) {\n            /* stub: silence at the top (nothing claimed it), lie inside\n             * a payload (a dir\'s length DID claim it) */\n            if (depth == 0) { *consumed = eaten; return 1; }\n            return -1;\n        }\n        uint8_t len = buf[1];\n        if ((size_t)2 + len > n) return -1;      /* the lie */\n        if (buf[0] == 0x01) (*count)++;\n        if (buf[0] == 0x10) {\n            if (depth >= MAX_DEPTH) return -1;   /* runaway nesting */\n            size_t inner_eaten = 0;\n            if (walk(buf + 2, len, depth + 1, count, &inner_eaten) < 0) return -1;\n            if (inner_eaten != len) return -1;   /* exact fill or no deal */\n        }\n        eaten += (size_t)2 + len;\n        buf += 2 + len;\n        n   -= 2 + len;\n    }\n    *consumed = eaten;\n    return 1;\n}\n\nint main(void) {\n    char hex[1024];\n    if (scanf("%1023s", hex) != 1) return 1;\n    uint8_t buf[512];\n    size_t n = strlen(hex) / 2;\n    for (size_t i = 0; i < n; i++) {\n        unsigned byte = 0;\n        sscanf(hex + 2 * i, "%2x", &byte);\n        buf[i] = (uint8_t)byte;\n    }\n    int count = 0;\n    size_t eaten = 0;\n    if (walk(buf, n, 0, &count, &eaten) < 0) puts("-1");\n    else                                     printf("%d\\n", count);\n    return 0;\n}\n',
        },
      ],
    },
    {
      id: "c-tree",
      title: "Trees: materializing a manifest",
      summary: "Malloc'd nodes, ownership, failure cleanup, and recursive teardown - c-13's walk turned into a structure you own.",
      use: "This is the data-structures rung of the C II bridge: linked structures grown out of the same nested TLV manifest, with heap ownership as the security discipline.",
      teach: {
        lead:
          "A recursive walker consults the attacker's buffer forever. A materialized tree takes a copy and owns it. The cost is the whole heap contract from c-11 - every node is a malloc, every malloc is a branch, every failure must clean up what it built, and the whole thing must come back down without leaks or double-frees.",
        points: [
          "A self-referential struct is the whole idea of a linked structure: `struct tnode *child`, `struct tnode *next`.",
          "Materialization must carry every fact the traversal needs - the node keeps its type byte, or the buffer has to stay alive.",
          "Status by return, quantities by out-param; the c-13 design rules survive intact.",
          "Failure cleanup: each builder frees what it created before returning NULL; ownership passes up only on success.",
          "MAX_DEPTH caps the build, which is what makes the recursive free safe at run time.",
        ],
        example: {
          caption: "Collect version records into a linked list, print, and free - the smallest complete ownership cycle",
          stdin: "",
          expected: "version: 03 03\nversion: aa\n",
          code: '#include <stdio.h>\n#include <string.h>\n#include <stdint.h>\n#include <stdlib.h>\n\ntypedef struct node {\n    uint8_t          payload_len;\n    uint8_t         *value;\n    struct node     *next;\n} node;\n\n/* demo: collect 0x01 records into a list, print, free */\nint main(void) {\n    const uint8_t m[] = {\n        0x01, 0x02, 0x03, 0x03,\n        0x02, 0x01, 0xAB,\n        0x01, 0x01, 0xAA,\n    };\n    node *head = NULL, *tail = NULL;\n    size_t i = 0;\n    while (i + 1 < sizeof m) {\n        uint8_t type = m[i], len = m[i + 1];\n        if (i + 2 + (size_t)len > sizeof m) break;\n        if (type == 0x01 && len > 0) {\n            node *nd = malloc(sizeof *nd);\n            if (!nd) return 1;\n            nd->value = malloc(len);\n            if (!nd->value) { free(nd); return 1; }\n            memcpy(nd->value, m + i + 2, len);\n            nd->payload_len = len;\n            nd->next = NULL;\n            if (tail) tail->next = nd; else head = nd;\n            tail = nd;\n        }\n        i += 2 + len;\n    }\n    for (node *nd = head; nd; nd = nd->next) {\n        printf("version:");\n        for (uint8_t k = 0; k < nd->payload_len; k++) printf(" %02x", nd->value[k]);\n        printf("\\n");\n    }\n    while (head) { node *nx = head->next; free(head->value); free(head); head = nx; }\n    return 0;\n}\n',
        },
        gotcha:
          "Freeing a node before saving its `next` pointer loses the rest of the list. Take the successor into a local first, then free - one extra variable saves the whole tail of the list.",
        check: {
          q: "build_kids fails on its third child, after two nodes are already linked. Who frees the first two?",
          options: [
            "the failing builder, before returning NULL",
            "main(), after noticing NULL",
            "nobody - they leak by design",
            "the third child, by back-pointer",
          ],
          answer: 0,
          why: "Each builder frees what IT created on failure. The two completed siblings belong to the list builder, so the list builder frees them before returning NULL - never the deeper failing call, and never the parent, which cannot know how far the child got.",
        },
      },
      exercises: [
        {
          id: "c-tree-1",
          title: "Linked list of version records",
          difficulty: "core",
          prompt:
            "Read a hex string of flat TLV records. Build a linked list holding a malloc'd copy of every type-0x01 record's value. Print each value as lowercase hex on its own line, then free everything. Empty output is correct when there are no 0x01 records.",
          io: "in: `0102aabb` · out: `aabb`",
          starter: '#include <stdio.h>\n#include <string.h>\n#include <stdint.h>\n#include <stdlib.h>\n\ntypedef struct node {\n    uint8_t          payload_len;\n    uint8_t         *value;\n    struct node     *next;\n} node;\n\n/* build a list of the 0x01 records; head/tail append; malloc-check every ask */\nstatic node *collect_versions(const uint8_t *buf, size_t n) {\n    /* TODO: walk records (c-12 policy on lies); for 0x01 records, malloc\n     * a node + a value copy, append to the list. NULL-return on malloc fail. */\n    (void)buf; (void)n;\n    return NULL;\n}\n\nstatic void free_list(node *head) {\n    /* TODO: free every value and node, exactly once each */\n    (void)head;\n}\n\nint main(void) {\n    char hex[1024];\n    if (scanf("%1023s", hex) != 1) return 1;\n    uint8_t buf[512];\n    size_t n = strlen(hex) / 2;\n    for (size_t i = 0; i < n; i++) {\n        unsigned byte = 0;\n        sscanf(hex + 2 * i, "%2x", &byte);\n        buf[i] = (uint8_t)byte;\n    }\n    node *list = collect_versions(buf, n);\n    for (node *nd = list; nd; nd = nd->next) {\n        for (uint8_t k = 0; k < nd->payload_len; k++)\n            printf("%02x", nd->value[k]);\n        printf("\\n");\n    }\n    free_list(list);\n    return 0;\n}\n',
          tests: [
            { stdin: "0102aabb\n", expected: "aabb\n" },
            { stdin: "0101aa0102bbcc\n", expected: "aa\nbbcc\n" },
            { stdin: "02017f\n", expected: "" },
            { stdin: "010203040201ab\n", expected: "0304\n" },
            { stdin: "01\n", expected: "" },
          ],
          hints: [
            "The c-12 walk: `while (i + 1 < n)`, lie check `i + 2 + len > n` stops the walk. Skip non-0x01 records without allocating.",
            "Two allocations per node: the node itself and the value copy. Check both; on failure free the partial node and stop the walk.",
            "Append with a tail pointer so the list stays in record order; free value first, then node, chasing `next` via a saved local.",
          ],
          solution: '#include <stdio.h>\n#include <string.h>\n#include <stdint.h>\n#include <stdlib.h>\n\n/* c-tree-1: build a linked list of 0x01 (version) records from a flat\n * TLV stream, then traverse the LIST (not the buffer) to print each\n * value\'s bytes. The list is the point: after building it, the buffer\n * is irrelevant.\n *\n * Node: the data-structures lesson in one struct - payload, size, next.\n */\ntypedef struct node {\n    uint8_t          payload_len;\n    uint8_t         *value;      /* malloc\'d copy - the node owns it */\n    struct node     *next;\n} node;\n\nstatic node *collect_versions(const uint8_t *buf, size_t n) {\n    node *head = NULL, *tail = NULL;\n    size_t i = 0;\n    while (i + 1 < n) {\n        uint8_t type = buf[i];\n        uint8_t len  = buf[i + 1];\n        if (i + 2 + (size_t)len > n) break;      /* c-12 policy: lie stops us */\n        if (type == 0x01 && len > 0) {\n            node *nd = malloc(sizeof *nd);\n            if (!nd) break;\n            nd->value = malloc(len);\n            if (!nd->value) { free(nd); break; }\n            memcpy(nd->value, buf + i + 2, len);\n            nd->payload_len = len;\n            nd->next = NULL;\n            if (tail) tail->next = nd; else head = nd;\n            tail = nd;\n        }\n        i += 2 + len;\n    }\n    return head;\n}\n\nstatic void free_list(node *head) {\n    while (head) {\n        node *nx = head->next;\n        free(head->value);       /* every malloc\'d byte... */\n        free(head);              /* ...and every node */\n        head = nx;\n    }\n}\n\nint main(void) {\n    char hex[1024];\n    if (scanf("%1023s", hex) != 1) return 1;\n    uint8_t buf[512];\n    size_t n = strlen(hex) / 2;\n    for (size_t i = 0; i < n; i++) {\n        unsigned byte = 0;\n        sscanf(hex + 2 * i, "%2x", &byte);\n        buf[i] = (uint8_t)byte;\n    }\n    node *list = collect_versions(buf, n);\n    /* traverse the materialized structure, not the buffer */\n    for (node *nd = list; nd; nd = nd->next) {\n        for (uint8_t k = 0; k < nd->payload_len; k++)\n            printf("%02x", nd->value[k]);\n        printf("\\n");\n    }\n    free_list(list);\n    return 0;\n}\n',
        },
        {
          id: "c-tree-2",
          title: "Materialize the nested manifest",
          difficulty: "core",
          prompt:
            "Read a hex string of a nested manifest (T=0x10 dirs carry children in their payload; children may be dirs; exact fill required; MAX_DEPTH 8). Build the full malloc'd tree. Print the total node count and the number of 0x01 nodes, space-separated. Print -1 on any lie, OOM, or depth overrun; 0 0 for a top-level stub.",
          io: "in: `10090102050010030101AA` · out: `4 2`",
          starter: '#include <stdio.h>\n#include <string.h>\n#include <stdint.h>\n#include <stdlib.h>\n\n#define MAX_DEPTH 8\n\ntypedef struct tnode {\n    uint8_t          type;        /* record type byte */\n    uint8_t          payload_len;\n    uint8_t         *value;\n    struct tnode    *child;\n    struct tnode    *next;\n} tnode;\n\n/* free a node, its child list, and its sibling successors */\nstatic void free_tree(tnode *t) {\n    /* TODO: recursive teardown - value, then node, chasing next */\n    (void)t;\n}\n\n/* build one node (+ children if a dir); *consumed = bytes it occupies.\n * returns NULL on lie/depth/OOM, having freed everything it made. */\nstatic tnode *build_one(const uint8_t *buf, size_t n, int depth, size_t *consumed) {\n    /* TODO: stub, lie-check, depth-cap, calloc dir + recurse children\n     * with exact-fill, or leaf malloc+copy. */\n    (void)buf; (void)n; (void)depth; (void)consumed;\n    return NULL;\n}\n\nint main(void) {\n    char hex[1024];\n    if (scanf("%1023s", hex) != 1) return 1;\n    uint8_t buf[512];\n    size_t n = strlen(hex) / 2;\n    for (size_t i = 0; i < n; i++) {\n        unsigned byte = 0;\n        sscanf(hex + 2 * i, "%2x", &byte);\n        buf[i] = (uint8_t)byte;\n    }\n    if (n < 2) { puts("0 0"); return 0; }\n    size_t ate = 0;\n    tnode *tree = build_one(buf, n, 0, &ate);\n    if (!tree) { puts("-1"); return 0; }\n    int nodes = 0, versions = 0;\n    /* count: total nodes, and 0x01 leaves, across the tree */\n    const tnode *stack[64]; int sp = 0;\n    stack[sp++] = tree;\n    while (sp > 0) {\n        const tnode *p = stack[--sp];\n        while (p) {\n            nodes++;\n            if (p->type == 0x01) versions++;\n            if (p->type == 0x10 && p->child) {\n                if (sp < 64) stack[sp++] = p->next;\n                p = p->child;\n            } else {\n                p = p->next;\n            }\n        }\n    }\n    printf("%d %d\\n", nodes, versions);\n    free_tree(tree);\n    return 0;\n}\n',
          tests: [
            { stdin: "10090102050010030101AA\n", expected: "4 2\n" },
            { stdin: "10000102aabb\n", expected: "1 0\n" },
            { stdin: "1000\n", expected: "1 0\n" },
            { stdin: "0201ab\n", expected: "1 0\n" },
            { stdin: "10140102050001\n", expected: "-1\n" },
            { stdin: "101410121010100e100c100a10081006100410021000\n", expected: "-1\n" },
            { stdin: "1000010205\n", expected: "1 0\n" },
            { stdin: "00\n", expected: "0 0\n" },
          ],
          hints: [
            "build_one: stub returns NULL (mid-stream), lie-check first, depth-cap before calloc-ing a dir.",
            "Children: recurse in a loop until payload consumed; compare total eaten to the dir's len - exact fill or the whole subtree fails.",
            "On ANY failure inside the child loop, free the sibling list you built so far plus the current dir node, then return NULL.",
          ],
          solution: '#include <stdio.h>\n#include <string.h>\n#include <stdint.h>\n#include <stdlib.h>\n\n#define MAX_DEPTH 8\n\ntypedef struct tnode {\n    uint8_t          type;        /* record type byte (0x10 for dirs) */\n    uint8_t          payload_len;\n    uint8_t         *value;\n    struct tnode    *child;\n    struct tnode    *next;\n} tnode;\n\n/* Free a node, its child list, and its sibling successors. */\nstatic void free_tree(tnode *t) {\n    while (t) {\n        tnode *nx = t->next;\n        if (t->type == 0x10) free_tree(t->child);\n        free(t->value);                 /* NULL is safe to free (c-11) */\n        free(t);\n        t = nx;\n    }\n}\n\nstatic tnode *new_leaf(uint8_t type, const uint8_t *buf, uint8_t len) {\n    tnode *t = calloc(1, sizeof *t);\n    if (!t) return NULL;\n    t->type = type;\n    t->payload_len = len;\n    t->value = malloc(len ? len : 1);\n    if (!t->value) { free(t); return NULL; }\n    if (len) memcpy(t->value, buf, len);\n    return t;\n}\n\n/* Build one node (with children, if a dir) from the front of buf.\n * Success: node + *consumed. Failure: NULL, all partial allocations\n * freed by the failing builder. */\nstatic tnode *build_one(const uint8_t *buf, size_t n, int depth, size_t *consumed) {\n    if (n < 2) {\n        /* stub: silence at the top, lie inside a claimed payload.\n         * build_one builds exactly ONE node, so a stub always means\n         * "nothing more to build here": NULL without consuming. */\n        return NULL;\n    }\n    uint8_t type = buf[0];\n    uint8_t len  = buf[1];\n    if ((size_t)2 + len > n) return NULL;         /* the lie */\n    if (type == 0x10) {\n        if (depth >= MAX_DEPTH) return NULL;       /* runaway nesting */\n        tnode *t = calloc(1, sizeof *t);\n        if (!t) return NULL;\n        t->type = 0x10;\n        t->payload_len = len;\n        const uint8_t *kids = buf + 2;\n        size_t left = len, eaten = 0;\n        tnode *head = NULL, *tail = NULL;\n        while (left > 0) {\n            size_t kid_ate = 0;\n            tnode *kid = build_one(kids, left, depth + 1, &kid_ate);\n            if (!kid || kid_ate > left) { free_tree(head); free(t); return NULL; }\n            if (tail) tail->next = kid; else head = kid;\n            tail = kid;\n            kids += kid_ate;\n            left -= kid_ate;\n            eaten += kid_ate;\n        }\n        if (eaten != len) { free_tree(head); free(t); return NULL; }  /* exact fill */\n        t->child = head;\n        *consumed = (size_t)2 + len;\n        return t;\n    }\n    tnode *t = new_leaf(type, buf + 2, len);\n    if (!t) return NULL;\n    *consumed = (size_t)2 + len;\n    return t;\n}\n\n/* Count nodes and 0x01 leaves across the materialized tree. */\nstatic void count_all(const tnode *t, int *nodes, int *versions) {\n    for (const tnode *p = t; p; p = p->next) {\n        (*nodes)++;\n        if (p->type == 0x10) {\n            count_all(p->child, nodes, versions);\n        } else if (p->type == 0x01) {\n            (*versions)++;\n        }\n    }\n}\n\nint main(void) {\n    char hex[1024];\n    if (scanf("%1023s", hex) != 1) return 1;\n    uint8_t buf[512];\n    size_t n = strlen(hex) / 2;\n    for (size_t i = 0; i < n; i++) {\n        unsigned byte = 0;\n        sscanf(hex + 2 * i, "%2x", &byte);\n        buf[i] = (uint8_t)byte;\n    }\n    if (n < 2) { puts("0 0"); return 0; }   /* top-level stub: silence, not lie */\n    size_t ate = 0;\n    tnode *tree = build_one(buf, n, 0, &ate);\n    if (!tree) { puts("-1"); return 0; }\n    int nodes = 0, versions = 0;\n    count_all(tree, &nodes, &versions);\n    printf("%d %d\\n", nodes, versions);\n    free_tree(tree);\n    return 0;\n}\n',
        },
      ],
    },
    {
      id: "c-file",
      title: "Files: a dump is bytes you own",
      summary: "stdio as a resource contract: fopen can fail, fread and fclose can fall short, and a dump is carved by offset.",
      use: "The file-IO rung of the C II bridge: get bytes off disk into the same TLV pipeline, then map a flash dump by offset.",
      teach: {
        lead:
          "Every external resource in C is a branch. fopen returns NULL when the file cannot be opened; fread and fwrite can move fewer items than asked; fclose can fail while flushing. A firmware tool that assumes otherwise silently analyzes the wrong bytes - which is worse than crashing.",
        points: [
          "FILE* is a handle, not the file: NULL from fopen is a branch, and fclose is mandatory on every path.",
          "fread/fwrite return counts that can be short; check ferror and compare the count.",
          "fclose can fail: it is the last chance for the disk to admit it dropped your bytes.",
          "Size a regular file with fseek(SEEK_END), ftell, rewind - each call a branch.",
          "Carving a dump is the same TLV walk, now reporting file offsets: 'offset type length' per record.",
        ],
        example: {
          caption: "The smallest complete cycle: write, close, reopen, size, read back, remove",
          stdin: "",
          expected: "read back 3 of 3 bytes\n",
          code: '#include <stdio.h>\n#include <stdint.h>\n\n/* demo: write three bytes to a file, close, reopen, read back, report size */\nint main(void) {\n    const uint8_t data[] = { 0x01, 0x02, 0x03 };\n    FILE *f = fopen("demo.bin", "wb");\n    if (!f) return 1;                       /* fopen can fail: branch */\n    if (fwrite(data, 1, sizeof data, f) != sizeof data) { fclose(f); return 1; }\n    if (fclose(f) != 0) return 1;           /* flush can fail: branch */\n\n    f = fopen("demo.bin", "rb");\n    if (!f) return 1;\n    if (fseek(f, 0, SEEK_END) != 0) { fclose(f); return 1; }\n    long size = ftell(f);\n    rewind(f);\n    if (size < 0) { fclose(f); return 1; }\n    uint8_t buf[16];\n    size_t got = fread(buf, 1, (size_t)size, f);\n    if (ferror(f)) { fclose(f); return 1; }\n    fclose(f);\n    remove("demo.bin");\n    printf("read back %zu of %ld bytes\\n", got, size);\n    return 0;\n}\n',
        },
        gotcha:
          "A trailing stub at the file boundary is silence (no line); a length that overruns the file is a lie ('lie at <offset>'). That is the same c-12 policy expressed over an offset map.",
        check: {
          q: "fwrite returns 3 when you asked to write 10 bytes. What happened, and what should the code do?",
          options: [
            "a partial write - the file does not hold your data; treat it as an error and do not trust the file",
            "normal - stdio buffers the rest and writes it on fclose",
            "nothing - fwrite always returns the item count on success",
            "the file is fine; rewind and read the 3 bytes back",
          ],
          answer: 0,
          why: "fwrite returns the number of items actually written. A short count means a write error or a full disk: the file on disk is not your data. Check the count and fail loudly.",
        },
      },
      exercises: [
        {
          id: "c-file-1",
          title: "Write, reopen, checksum",
          difficulty: "core",
          prompt:
            "Read a hex string, decode it to bytes, and write them to image.bin. Close, reopen, size the file with fseek/ftell, read it back, and print '<size> <checksum>' where checksum is the sum of every byte modulo 256. Remove the file when done. Every I/O call is a branch.",
          io: "in: `0102030405` · out: `5 15`",
          starter: '#include <stdio.h>\n#include <stdint.h>\n#include <string.h>\n#include <stdlib.h>\n\n/* Write the decoded bytes to image.bin, close it, reopen, size it\n * (fseek/ftell), read it back, and print "<size> <checksum>" where\n * checksum is the sum of all bytes modulo 256. Remove the file when\n * done. Every I/O call is a branch: fopen, fwrite, fclose, fseek,\n * ftell, fread. */\nint main(void) {\n    char hex[2048];\n    if (scanf("%2047s", hex) != 1) return 1;\n    size_t n = strlen(hex) / 2;\n\n    /* TODO: decode hex pairs; fopen image.bin "wb"; write; fclose and\n     * check it; reopen "rb"; fseek(SEEK_END)+ftell+rewind; read back;\n     * checksum; print; remove. */\n    (void)n;\n    return 0;\n}\n',
          tests: [
            { stdin: "0102030405\n", expected: "5 15\n" },
            { stdin: "ff\n", expected: "1 255\n" },
            { stdin: "00\n", expected: "1 0\n" },
            { stdin: "aabbccddeeff\n", expected: "6 251\n" },
            { stdin: "0102aabb02017f\n", expected: "7 234\n" },
          ],
          hints: [
            "Open 'wb', write the decoded bytes, and check fwrite's count before fclose. fclose returns 0 on success - check it.",
            "Reopen 'rb'; fseek(f,0,SEEK_END); long size = ftell(f); rewind(f); then malloc(size) and fread. Check fseek, ftell and ferror.",
            "Free the buffer and remove('image.bin') before returning.",
          ],
          solution: '#include <stdio.h>\n#include <stdint.h>\n#include <string.h>\n#include <stdlib.h>\n\n/* c-file-1: decode hex -> write binary to image.bin -> close ->\n * reopen -> size via fseek/ftell -> read back -> checksum.\n * The writing half of file-IO: fopen can fail, fwrite can fall short,\n * fclose can fail; every one of those is a branch. */\nint main(void) {\n    char hex[2048];\n    if (scanf("%2047s", hex) != 1) return 1;\n    size_t n = strlen(hex) / 2;\n    uint8_t *buf = malloc(n ? n : 1);\n    if (!buf) return 1;\n    for (size_t i = 0; i < n; i++) {\n        unsigned byte = 0;\n        sscanf(hex + 2 * i, "%2x", &byte);\n        buf[i] = (uint8_t)byte;\n    }\n\n    FILE *f = fopen("image.bin", "wb");\n    if (!f) { free(buf); return 1; }\n    size_t wrote = fwrite(buf, 1, n, f);\n    if (fclose(f) != 0 || wrote != n) { free(buf); return 1; }\n\n    f = fopen("image.bin", "rb");\n    if (!f) { free(buf); return 1; }\n    if (fseek(f, 0, SEEK_END) != 0) { fclose(f); free(buf); return 1; }\n    long size = ftell(f);\n    rewind(f);\n    if (size < 0) { fclose(f); free(buf); return 1; }\n    uint8_t *check = malloc(size ? (size_t)size : 1);\n    if (!check) { fclose(f); free(buf); return 1; }\n    size_t got = fread(check, 1, (size_t)size, f);\n    fclose(f);\n    remove("image.bin");\n\n    unsigned sum = 0;\n    for (size_t i = 0; i < got; i++) sum += check[i];\n    printf("%ld %u\\n", size, sum % 256);\n    free(check);\n    free(buf);\n    return 0;\n}\n',
        },
        {
          id: "c-file-2",
          title: "Map the dump by offset",
          difficulty: "core",
          prompt:
            "Read a hex string, write it to fw.bin, close, reopen and read it whole. Walk the TLV records from the file and print one line per record: 'offset type length' - offset zero-padded to 3 digits, type as 2 lowercase hex digits, length decimal. A trailing stub is silence (no line); a length overrun prints 'lie at <offset>' and stops. Remove the file when done.",
          io: "in: `02017f0101aa` · out: `000 02 1\n003 01 1`",
          starter: '#include <stdio.h>\n#include <stdint.h>\n#include <string.h>\n#include <stdlib.h>\n\n/* Write stdin hex to fw.bin, close it, reopen and read it whole, then\n * walk the TLV records FROM THE FILE and print one line per record:\n *   "offset type length"\n * offset zero-padded to 3 digits (%03zu), type as 2 hex digits (%02x),\n * length decimal. c-12 policy at the file boundary: a trailing stub is\n * silence (no line); a length overrun prints "lie at <offset>" and stops.\n * Remove the file when done. */\nint main(void) {\n    char hex[2048];\n    if (scanf("%2047s", hex) != 1) return 1;\n\n    /* TODO: decode hex pairs; fopen fw.bin "wb"; fputc each byte; fclose\n     * and check; reopen "rb"; size via fseek/ftell; malloc; fread;\n     * fclose; remove; then the TLV walk over the buffer. */\n    return 0;\n}\n',
          tests: [
            { stdin: "0102aabb\n", expected: "000 01 2\n" },
            { stdin: "02017f0101aa\n", expected: "000 02 1\n003 01 1\n" },
            { stdin: "010203040201ab\n", expected: "000 01 2\n004 02 1\n" },
            { stdin: "0102aabb02\n", expected: "000 01 2\n" },
            { stdin: "0102aabb0201\n", expected: "000 01 2\nlie at 4\n" },
          ],
          hints: [
            "Decode to a temporary buffer, fputc each byte into fw.bin (check for EOF), fclose and check, then reopen and read the whole file back with the fseek/ftell/rewind ritual.",
            "The walk is the c-12 loop with a printf of %03zu %02x %u per record; advance i += 2 + len.",
            "The lie prints 'lie at <offset>' with the offset of the record whose length overran the buffer, then stops. A single trailing byte is a stub: loop ends silently.",
          ],
          solution: '#include <stdio.h>\n#include <stdint.h>\n#include <string.h>\n#include <stdlib.h>\n\n/* c-file-2: write stdin hex to fw.bin, reopen, and map the TLV records\n * BY FILE OFFSET (c-12 policy: trailing stub = silence, overrun = lie).\n * The offset is the record\'s address on disk - the carving idea: a\n * dump is carved by saying what lives where. */\nint main(void) {\n    char hex[2048];\n    if (scanf("%2047s", hex) != 1) return 1;\n    size_t n = strlen(hex) / 2;\n\n    FILE *f = fopen("fw.bin", "wb");\n    if (!f) return 1;\n    for (size_t i = 0; i < n; i++) {\n        unsigned byte = 0;\n        sscanf(hex + 2 * i, "%2x", &byte);\n        if (fputc((int)(uint8_t)byte, f) == EOF) { fclose(f); return 1; }\n    }\n    if (fclose(f) != 0) return 1;\n\n    f = fopen("fw.bin", "rb");\n    if (!f) return 1;\n    if (fseek(f, 0, SEEK_END) != 0) { fclose(f); return 1; }\n    long size = ftell(f);\n    if (size < 0) { fclose(f); return 1; }\n    rewind(f);\n    uint8_t *buf = malloc(size ? (size_t)size : 1);\n    if (!buf) { fclose(f); return 1; }\n    size_t got = fread(buf, 1, (size_t)size, f);\n    if (ferror(f)) { fclose(f); free(buf); return 1; }\n    fclose(f);\n    remove("fw.bin");\n\n    size_t i = 0;\n    while (i + 1 < got) {\n        uint8_t type = buf[i], len = buf[i + 1];\n        if (i + 2 + (size_t)len > got) {     /* the lie: overrun */\n            printf("lie at %zu\\n", i);\n            free(buf);\n            return 0;\n        }\n        printf("%03zu %02x %u\\n", i, type, len);\n        i += 2 + len;\n    }\n    /* trailing stub (i < got with i + 1 == got): silence - not printed */\n    free(buf);\n    return 0;\n}\n',
        },
      ],
    },
    {
      id: "c-arg",
      title: "Arguments: the command line is attacker input",
      summary: "argc/argv as an attacker-controlled array, strict numeric parsing (digit scan before strtoul), and varargs as a contract (va_list sizing, printf format discipline).",
      use: "The final rung of the C II bridge: how bytes and paths arrive when no test harness is holding your hand.",
      teach: {
        lead:
          "argv is a char* array with a count, handed to main by whoever ran the program: no schema, no length field, whatever can be typed is what arrives. A number parsed from argv must be validated byte by byte before conversion, and a varargs function reads its arguments blind off a format string that is a contract, not a suggestion.",
        points: [
          "argc/argv are the array-of-pointers idea in a command line: argv[i] is a NUL-terminated string, argv[argc] is NULL.",
          "argv[0] is a convention, not a guarantee: the caller chooses it. Do not pick safety-critical modes from it.",
          "atoi returns 0 for garbage; strtoul is better but accepts whitespace, + and -. A strict byte-range check scans for digits first.",
          "varargs: the format string is the contract, a va_list is consumed once (copy with va_copy to size then render), and there is no argc for \"...\".",
          "printf(user_input) is a vulnerability class: the format string is itself attacker input when it comes from the caller.",
        ],
        example: {
          caption: "Tokenize a stdin line into argv[], then validate argv[1] strictly: digit scan, range check",
          stdin: "cmd 42\n",
          expected: "argc = 2\nok 42\n",
          code: '#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\n\n/* demo: tokenize a stdin line into argv[], then validate argv[1] strictly.\n * This is what a shell hands main() - here we build it by hand so the\n * exercise can run under the judge, where only stdin exists. */\nint main(void) {\n    char line[256];\n    if (!fgets(line, sizeof line, stdin)) return 0;\n    line[strcspn(line, "\\r\\n")] = \'\\0\';\n\n    char *argv[8];\n    int argc = 0;\n    char *p = line;\n    while (*p && argc < 8) {\n        while (*p == \' \') p++;\n        if (!*p) break;\n        argv[argc++] = p;\n        while (*p && *p != \' \') p++;\n        if (*p) *p++ = \'\\0\';\n    }\n    printf("argc = %d\\n", argc);\n    if (argc < 2) { puts("usage"); return 0; }\n\n    for (const char *q = argv[1]; *q; q++) {\n        if (*q < \'0\' || *q > \'9\') { puts("bad"); return 0; }\n    }\n    long v = strtol(argv[1], NULL, 10);\n    if (v > 255) puts("bad");\n    else         printf("ok %ld\\n", v);\n    return 0;\n}\n',
        },
        gotcha:
          "strtoul accepts a leading minus sign and wraps the value around. \"-3\" becomes a huge positive number, so a range check passes a negative input. The digit scan rejects it before conversion.",
        check: {
          q: "A program does int n = atoi(argv[1]); and the user passes \"set 12x\". What does the program see, and what is the bug?",
          options: [
            "12 - atoi stops at the x, silently accepting a malformed argument",
            "0 - atoi returns 0 for garbage, which may look like a valid default",
            "12x - atoi returns a string pointer",
            "an error code - atoi sets errno and returns -1",
          ],
          answer: 0,
          why: "atoi parses leading digits and ignores the rest, so \"12x\" is 12 - the program proceeds with an argument the user did not intend. (atoi also returns 0 for pure garbage, conflating it with a genuine zero.) The digit scan rejects \"12x\" outright.",
        },
      },
      exercises: [
        {
          id: "c-arg-1",
          title: "Tokenize and validate the command line",
          difficulty: "core",
          prompt:
            "A command line arrives on stdin, whitespace-separated. Token 0 is the program name; the rest are arguments. Tokenize into argv[] and validate argv[1] strictly: argc != 2 prints 'usage'; any non-digit byte in argv[1] prints 'bad'; a value above 255 prints 'bad'; otherwise print 'ok <value>'.",
          io: "in: `set 42` · out: `ok 42`",
          starter: '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\n/* A command line arrives on stdin, whitespace-separated. Token 0 is the\n * program name (argv[0]); the rest are arguments. Tokenize it into argv[]\n * the way the shell would, then validate argv[1] strictly:\n *   argc != 2                     -> "usage"\n *   argv[1] has any non-digit      -> "bad"   (so -3, +5, 12x are all bad)\n *   value > 255                    -> "bad"\n *   otherwise                      -> "ok <value>"\n * Note: strtoul accepts a minus sign and wraps; the digit scan is what\n * stops that. A CLI argument is attacker input like any other byte. */\n\n#define MAX_ARGS 16\n\nint main(void) {\n    char line[2048];\n    if (!fgets(line, sizeof line, stdin)) return 0;\n\n    char *argv[MAX_ARGS];\n    int argc = 0;\n    /* TODO: walk the line, splitting on space/tab/newline (in place,\n     * NUL-terminate each token), storing pointers in argv[]. Stop at\n     * MAX_ARGS. */\n\n    /* TODO: argc check -> "usage"; digit-only scan of argv[1] -> "bad";\n     * strtoul + >255 check -> "bad"; else printf("ok %lu\\n", v). */\n    (void)argc;\n    return 0;\n}\n',
          tests: [
            { stdin: "set 42\n", expected: "ok 42\n" },
            { stdin: "set\n", expected: "usage\n" },
            { stdin: "set 12x\n", expected: "bad\n" },
            { stdin: "set -3\n", expected: "bad\n" },
            { stdin: "set 0\n", expected: "ok 0\n" },
            { stdin: "set 255\n", expected: "ok 255\n" },
            { stdin: "set 256\n", expected: "bad\n" },
            { stdin: "set 5 extra\n", expected: "usage\n" },
            { stdin: "set +5\n", expected: "bad\n" },
          ],
          hints: [
            "Walk the line with a char pointer: skip spaces/tabs/newlines, remember where the token starts, walk to the next delimiter, NUL-terminate it in place, store the pointer in argv[argc++].",
            "After tokenizing: argc != 2 -> usage. Then loop over argv[1]: any byte outside '0'..'9' -> bad.",
            "Then strtoul(argv[1], NULL, 10) — since the digits were already checked, the end pointer is guaranteed to land at the NUL. Check > 255 -> bad, else ok.",
          ],
          solution: '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\n/* c-arg-1: a command line arrives on stdin, whitespace-separated.\n * Token 0 is the program name (argv[0]); the rest are arguments.\n * Build argv[] the way the shell would, then validate strictly:\n *   argc != 2          -> "usage"\n *   argv[1] has any non-digit -> "bad"   (so -3, +5, 12x are all bad)\n *   value > 255         -> "bad"\n *   otherwise           -> "ok <value>"\n * strtoul accepts a minus sign and wraps; the digit check is what\n * stops that. A CLI argument is attacker input like any other byte. */\n\n#define MAX_ARGS 16\n\nint main(void) {\n    char line[2048];\n    if (!fgets(line, sizeof line, stdin)) return 0;\n\n    char *argv[MAX_ARGS];\n    int argc = 0;\n    char *p = line;\n    while (*p && argc < MAX_ARGS) {\n        while (*p == \' \' || *p == \'\\t\' || *p == \'\\n\' || *p == \'\\r\') p++;\n        if (!*p) break;\n        argv[argc++] = p;\n        while (*p && *p != \' \' && *p != \'\\t\' && *p != \'\\n\' && *p != \'\\r\') p++;\n        if (*p) *p++ = \'\\0\';\n    }\n\n    if (argc != 2) { puts("usage"); return 0; }\n\n    const char *s = argv[1];\n    if (!*s) { puts("bad"); return 0; }\n    for (const char *q = s; *q; q++) {\n        if (*q < \'0\' || *q > \'9\') { puts("bad"); return 0; }\n    }\n    char *end = NULL;\n    unsigned long v = strtoul(s, &end, 10);\n    if (*end != \'\\0\' || v > 255) { puts("bad"); return 0; }\n    printf("ok %lu\\n", v);\n    return 0;\n}\n',
        },
        {
          id: "c-arg-2",
          title: "Varargs logger",
          difficulty: "core",
          prompt:
            "Implement emit(level, fmt, ...) with stdarg: size the rendered message with vsnprintf(NULL, 0) on a va_copy, then render on the original. Commands, one per line: 'L <level> <text...>' prints '[<level>] <text>' (or '[?] <text>' for a level outside 0-3); 'N <level> <a> <b>' prints the same with '<a> and <b>' rendered from '%d and %d'.",
          io: "in: `L 1 hello world` · out: `[1] hello world`",
          starter: '#include <stdio.h>\n#include <stdarg.h>\n#include <string.h>\n#include <stdlib.h>\n\n/* A tiny logger. Input commands, one per line:\n *   L <level> <text...>   -> emit(level, "%s", text)\n *   N <level> <a> <b>     -> emit(level, "%d and %d", a, b)\n * Levels 0-3 print "[<level>] <rendered>"; anything else prints "[?] <rendered>".\n * emit() is the varargs lesson: it takes a printf-style format plus "...",\n * sizes the output with vsnprintf(NULL, 0) on a va_copy of the list, then\n * renders on the original va_list. A va_list is consumed once - copy it. */\n\nstatic void emit(int level, const char *fmt, ...) {\n    /* TODO: va_start; va_copy; vsnprintf(NULL,0,cp) to get the length;\n     * va_end(cp); malloc(len+1); vsnprintf(buf,len+1,fmt,ap); va_end(ap);\n     * print "[level] buf" for 0-3 else "[?] buf"; free. */\n    (void)level; (void)fmt;\n}\n\nint main(void) {\n    char line[2048];\n    while (fgets(line, sizeof line, stdin)) {\n        line[strcspn(line, "\\r\\n")] = \'\\0\';\n        char cmd[8] = {0};\n        int level = 0;\n        if (sscanf(line, "%7s %d", cmd, &level) != 2) continue;\n        /* TODO: cmd "L": find the text after the level, emit(level,"%s",text).\n         * cmd "N": parse a,b and emit(level,"%d and %d",a,b). */\n    }\n    return 0;\n}\n',
          tests: [
            { stdin: "L 1 hello world\n", expected: "[1] hello world\n" },
            { stdin: "N 2 7 9\n", expected: "[2] 7 and 9\n" },
            { stdin: "L 5 above the level\n", expected: "[?] above the level\n" },
            { stdin: "N 0 -3 4\n", expected: "[0] -3 and 4\n" },
            { stdin: "L 3 \n", expected: "[3] \n" },
          ],
          hints: [
            "emit: va_start(ap, fmt); va_copy(cp, ap); int need = vsnprintf(NULL, 0, fmt, cp); va_end(cp); malloc(need+1); vsnprintf(buf, need+1, fmt, ap); va_end(ap).",
            "Print '[level] buf' for level 0-3, '[?] buf' otherwise (negative or >3), then free(buf).",
            "In main, for 'L': skip the command word and the level token to find where the text starts (three pointer walks past spaces). For 'N': sscanf '%7s %d %d %d' then emit(level, '%d and %d', a, b).",
          ],
          solution: '#include <stdio.h>\n#include <stdarg.h>\n#include <string.h>\n#include <stdlib.h>\n\n/* c-arg-2: varargs. One tiny logger, two input commands:\n *   L <level> <text...>   -> emit(level, "%s", text)\n *   N <level> <a> <b>     -> emit(level, "%d and %d", a, b)\n * Levels 0-3 print "[<level>] <rendered>"; anything else prints "[?] <rendered>".\n * emit() is the varargs lesson: size with vsnprintf(NULL, 0) on a COPY of\n * the va_list, then render on the original. A va_list is consumed once. */\n\nstatic void emit(int level, const char *fmt, ...) {\n    va_list ap, cp;\n    va_start(ap, fmt);\n    va_copy(cp, ap);\n    int need = vsnprintf(NULL, 0, fmt, cp);\n    va_end(cp);\n    if (need < 0) { va_end(ap); puts("[?] "); return; }\n    char *buf = malloc((size_t)need + 1);\n    if (!buf) { va_end(ap); puts("[?] "); return; }\n    vsnprintf(buf, (size_t)need + 1, fmt, ap);\n    va_end(ap);\n    if (level >= 0 && level <= 3) printf("[%d] %s\\n", level, buf);\n    else                          printf("[?] %s\\n", buf);\n    free(buf);\n}\n\nint main(void) {\n    char line[2048];\n    while (fgets(line, sizeof line, stdin)) {\n        line[strcspn(line, "\\r\\n")] = \'\\0\';\n        char cmd[8] = {0};\n        int level = 0;\n        if (sscanf(line, "%7s %d", cmd, &level) != 2) continue;\n        if (strcmp(cmd, "L") == 0) {\n            const char *p = line;\n            while (*p && *p != \' \') p++;         /* skip command */\n            while (*p == \' \') p++;\n            while (*p && *p != \' \') p++;         /* skip level */\n            while (*p == \' \') p++;\n            emit(level, "%s", p);\n        } else if (strcmp(cmd, "N") == 0) {\n            int a = 0, b = 0;\n            if (sscanf(line, "%7s %d %d %d", cmd, &level, &a, &b) == 4)\n                emit(level, "%d and %d", a, b);\n        }\n    }\n    return 0;\n}\n',
        },
      ],
    },
  ],
};