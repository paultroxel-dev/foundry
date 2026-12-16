/**
 * The second half of the Python track: text, binary records, integrity checks and
 * the command-line discipline a bench tool needs.
 */
export const PYTHON_MORE = [
  {
    id: "py-text",
    title: "Text, encodings and the log line",
    summary: "A device sends bytes; a human reads text. Everything between them is a decision you have to make explicitly.",
    use: "Every hardware review starts with a log. The first hour of a firmware triage is usually spent turning a 200 MB capture of mixed text and binary into fields you can count.",
    teach: {
      lead:
        "`bytes` is what came off the wire. `str` is what a person reads. The two are not interchangeable, and the decode between them can fail, so the error handling is part of the program rather than an afterthought.",
      points: [
        "`raw.decode(\"utf-8\")` raises on the first invalid byte; `errors=\"replace\"` keeps the rest of the line.",
        "`line.split()` collapses any run of whitespace, `line.split(\",\")` does not.",
        "`.strip()` removes the trailing newline but not a NUL pad: that is `.rstrip(\"\\x00\")`.",
        "A field is found by prefix, not by position, when the producer is allowed to add fields later.",
      ],
      example: {
        caption: "Decode a line that has one byte nobody planned for",
        stdin: "",
        expected: "boot: stage2\n0x3f\nTrue\n",
        code:
          'raw = b"boot: stage2 crc=0x3f ack\\xff\\n"\ntext = raw.decode("utf-8", errors="replace")\nparts = text.strip().split(" ")\nprint(parts[0], parts[1])\nprint(parts[2].split("=")[1])\nprint(parts[-1].startswith("ack"))\n',
      },
      gotcha:
        "`decode` without an error policy is the classic parser crash: one corrupt byte in the middle of a boot log and the whole run stops at line 41 992.",
      check: {
        q: "Which call survives a line that contains a single invalid byte?",
        options: ['raw.decode("utf-8", errors="replace")', 'raw.decode("utf-8")', "str(raw)", 'raw.encode("utf-8")'],
        answer: 0,
        why: "The replace policy substitutes the bad byte instead of raising, which is what a log parser wants.",
      },
    },
    exercises: [
      {
        id: "py-text-1",
        title: "The third field",
        difficulty: "warmup",
        prompt: "Read one log line of space-separated fields and print the third one.",
        io: "in: `BOOT v1.2 stage2 OK` · out: `stage2`",
        starter: "line = input()\n# print the third field\n",
        tests: [
          { stdin: "BOOT v1.2 stage2 OK\n", expected: "stage2\n" },
          { stdin: "BOOT v2.0 loader OK\n", expected: "loader\n" },
        ],
        hints: ["`line.split()` gives a list of fields.", "Lists count from zero: the third is `[2]`."],
        solution: "print(input().split()[2])\n",
      },
      {
        id: "py-text-2",
        title: "Find a field by name",
        difficulty: "easy",
        prompt:
          "Read one line of `key=value` fields separated by spaces. Print the value of `crc`, or `none` when the line does not carry one.",
        io: "in: `boot crc=0x3f ack=1` · out: `0x3f`",
        starter: "fields = input().split()\nvalue = \"none\"\n# look for the crc= field\nprint(value)\n",
        tests: [
          { stdin: "boot crc=0x3f ack=1\n", expected: "0x3f\n" },
          { stdin: "boot ack=1\n", expected: "none\n" },
        ],
        hints: ["`field.startswith(\"crc=\")` tests the name.", "`field[4:]` drops the four characters of `crc=`."],
        solution:
          'fields = input().split()\nvalue = "none"\nfor field in fields:\n    if field.startswith("crc="):\n        value = field[4:]\nprint(value)\n',
      },
      {
        id: "py-text-3",
        title: "Collapse the whitespace",
        difficulty: "easy",
        prompt:
          "Read one line that may contain runs of spaces and tabs. Print the same fields separated by exactly one space.",
        io: "in: `BOOT   v1.2\\tstage2` · out: `BOOT v1.2 stage2`",
        starter: "line = input()\n# normalise the spacing\n",
        tests: [
          { stdin: "BOOT   v1.2\tstage2\n", expected: "BOOT v1.2 stage2\n" },
          { stdin: "  a  b  \n", expected: "a b\n" },
        ],
        hints: ["`split()` with no argument splits on any whitespace run.", "`\" \".join(...)` puts it back together."],
        solution: 'print(" ".join(input().split()))\n',
      },
    ],
  },
  {
    id: "py-struct",
    title: "Packing and unpacking a firmware header",
    summary: "`struct` is how Python agrees with a device about layout, width and byte order.",
    use: "A firmware image starts with a header: magic, version, length, checksum. The first tool anyone writes is the one that reads those eight bytes correctly, on both endiannesses.",
    teach: {
      lead:
        "A binary header is a contract: four bytes of magic, two of version, four of length, in an order the vendor chose. `struct.unpack` is the whole contract in one line, and the format string is where the bugs live.",
      points: [
        "`<` is little endian, `>` is big endian, and the marker is not optional.",
        "The format string must describe the data exactly, or `unpack` raises.",
        "`struct.calcsize(\"<IHH\")` tells you the header length without counting by hand.",
        "`unpack` always returns a tuple, even for one field: `(value,)`.",
      ],
      example: {
        caption: "Read a magic, a version and a length out of eight bytes",
        stdin: "",
        expected: "magic: MAGI\nversion: 2\nlength: 64\n",
        code:
          'import struct\n\nheader = bytes([0x4D, 0x41, 0x47, 0x49, 0x02, 0x00, 0x40, 0x00])\nprint("magic:", header[:4].decode("ascii"))\nversion, length = struct.unpack("<HH", header[4:8])\nprint("version:", version)\nprint("length:", length)\n',
      },
      gotcha:
        "Reading little-endian data with `>` produces a number that looks plausible and is wrong, which is worse than an exception: it reaches a report.",
      check: {
        q: "What does `struct.unpack(\"<H\", b\"\\x01\\x02\")` return?",
        options: ["(513,)", "(258,)", "(2,)", "a bytes object"],
        answer: 0,
        why: "Little endian means the first byte is the low byte: 0x0201 is 513.",
      },
    },
    exercises: [
      {
        id: "py-struct-1",
        title: "A big-endian length field",
        difficulty: "easy",
        prompt:
          "Read eight hexadecimal characters on stdin, the way a hexdump prints them. Print the value as an unsigned 32-bit big-endian integer.",
        io: "in: `00000040` · out: `64`",
        starter: "import struct\n\nraw = bytes.fromhex(input().strip())\n# unpack four bytes, big endian\n",
        tests: [
          { stdin: "00000040\n", expected: "64\n" },
          { stdin: "00001000\n", expected: "4096\n" },
        ],
        hints: ["`bytes.fromhex` turns the text into four bytes.", '`struct.unpack(">I", raw)[0]` gives the number.'],
        solution: 'import struct\n\nraw = bytes.fromhex(input().strip())\nprint(struct.unpack(">I", raw)[0])\n',
      },
      {
        id: "py-struct-2",
        title: "Two fields, two byte orders",
        difficulty: "medium",
        prompt:
          "Read twelve hexadecimal characters: six bytes. The first two are a big-endian magic, the next four are a little-endian length. Print the two values separated by a space.",
        io: "in: `beef00010000` · out: `48879 256`",
        starter: "import struct\n\ndata = bytes.fromhex(input().strip())\n# magic is big endian, length is little endian\n",
        tests: [
          { stdin: "beef00010000\n", expected: "48879 256\n" },
          { stdin: "cafe34120000\n", expected: "51966 4660\n" },
        ],
        hints: ["`data[:2]` is the magic, `data[2:6]` is the length.", 'Use `">H"` for the first and `"<I"` for the second.'],
        solution:
          'import struct\n\ndata = bytes.fromhex(input().strip())\nmagic = struct.unpack(">H", data[:2])[0]\nlength = struct.unpack("<I", data[2:6])[0]\nprint(magic, length)\n',
      },
      {
        id: "py-struct-3",
        title: "Build a header",
        difficulty: "medium",
        prompt:
          "Read a magic and a length as two integers on one line (the magic may be written as hex). Print the six-byte header you would send to the device as lowercase hex: the magic big-endian, then the length as a big-endian 32-bit value.",
        io: "in: `0xbeef 256` · out: `beef00000100`",
        starter: "import struct\n\nmagic, length = [int(token, 0) for token in input().split()]\n# pack and print hex\n",
        tests: [
          { stdin: "0xbeef 256\n", expected: "beef00000100\n" },
          { stdin: "0x1234 0\n", expected: "123400000000\n" },
        ],
        hints: ['`struct.pack(">HI", magic, length)` gives six bytes.', "`.hex()` prints them as lowercase hex."],
        solution:
          'import struct\n\nmagic, length = [int(token, 0) for token in input().split()]\nprint(struct.pack(">HI", magic, length).hex())\n',
      },
    ],
  },
  {
    id: "py-crc",
    title: "Checksums, CRCs and integrity",
    summary: "Why a byte sum passes a corrupted image, and what a CRC does instead.",
    use: "Every update path, every boot stage and every packet on a board has a check byte. Reading it correctly is the difference between trusting a device and guessing at it.",
    teach: {
      lead:
        "An integrity check exists to catch the errors the transport makes. A sum or an XOR catches a single bad byte and nothing else: swap two bytes and the sum is unchanged. A CRC is a polynomial division over the data, and it catches the bursts that actually happen.",
      points: [
        "XOR over all bytes: cheap, catches one flipped bit, blind to reordering.",
        "Sum modulo 256: catches more, still blind to any two errors that cancel.",
        "CRC-8: `crc ^= byte`, then eight shifts, XOR the polynomial 0x07 whenever the top bit is set.",
        "Mask with `& 0xFF` after every shift, or Python grows the number and the check stops matching.",
      ],
      example: {
        caption: "The same CRC-8 a small MCU runs, in nine lines",
        stdin: "",
        expected: "f4\n00\n",
        code:
          'def crc8(data, poly=0x07):\n    crc = 0\n    for byte in data:\n        crc ^= byte\n        for _ in range(8):\n            if crc & 0x80:\n                crc = ((crc << 1) ^ poly) & 0xFF\n            else:\n                crc = (crc << 1) & 0xFF\n    return crc\n\nprint(f"{crc8(b\'123456789\'):02x}")\nprint(f"{crc8(bytes([0x00])):02x}")\n',
      },
      gotcha:
        "There is no such thing as the CRC-8: initial value, reflection and final XOR all vary by vendor. Match the implementation on the device, not the one in the article.",
      check: {
        q: "Which error does a plain XOR checksum miss?",
        options: ["two bytes swapped", "a single flipped bit", "a truncated message", "none of them"],
        answer: 0,
        why: "XOR is commutative, so reordering bytes leaves the checksum identical.",
      },
    },
    exercises: [
      {
        id: "py-crc-1",
        title: "XOR checksum",
        difficulty: "easy",
        prompt: "Read hexadecimal bytes on stdin. Print the XOR of every byte as two lowercase hex digits.",
        io: "in: `deadbeef` · out: `22`",
        starter: "data = bytes.fromhex(input().strip())\nvalue = 0\n# xor every byte\nprint(f\"{value:02x}\")\n",
        tests: [
          { stdin: "010203\n", expected: "00\n" },
          { stdin: "deadbeef\n", expected: "22\n" },
        ],
        hints: ["`value ^= byte` inside the loop.", "The last line is already written for you."],
        solution:
          'data = bytes.fromhex(input().strip())\nvalue = 0\nfor byte in data:\n    value ^= byte\nprint(f"{value:02x}")\n',
      },
      {
        id: "py-crc-2",
        title: "Sum modulo 256",
        difficulty: "easy",
        prompt:
          "Read hexadecimal bytes on stdin. Print the sum of every byte, modulo 256, as two lowercase hex digits.",
        io: "in: `ff0101` · out: `01`",
        starter: "data = bytes.fromhex(input().strip())\n# sum the bytes, keep the low 8 bits\n",
        tests: [
          { stdin: "010203\n", expected: "06\n" },
          { stdin: "ff0101\n", expected: "01\n" },
        ],
        hints: ["`sum(data)` adds every byte.", "`& 0xFF` keeps the low byte of the total."],
        solution: 'data = bytes.fromhex(input().strip())\nprint(f"{sum(data) & 0xFF:02x}")\n',
      },
      {
        id: "py-crc-3",
        title: "CRC-8 with polynomial 0x07",
        difficulty: "medium",
        prompt:
          "Read hexadecimal bytes on stdin. Print the CRC-8 (polynomial 0x07, initial value 0, no reflection, no final XOR) as two lowercase hex digits.",
        io: "in: `313233343536373839` (the bytes of `123456789`) · out: `f4`",
        starter:
          "def crc8(data, poly=0x07):\n    crc = 0\n    for byte in data:\n        crc ^= byte\n        for _ in range(8):\n            # shift and conditionally xor the polynomial\n            pass\n    return crc\n\nprint(f\"{crc8(bytes.fromhex(input().strip())):02x}\")\n",
        tests: [
          { stdin: "313233343536373839\n", expected: "f4\n" },
          { stdin: "00\n", expected: "00\n" },
        ],
        hints: [
          "Test the top bit with `crc & 0x80`.",
          "Shift left, mask to 8 bits, and XOR 0x07 only when the bit was set.",
        ],
        solution:
          'def crc8(data, poly=0x07):\n    crc = 0\n    for byte in data:\n        crc ^= byte\n        for _ in range(8):\n            if crc & 0x80:\n                crc = ((crc << 1) ^ poly) & 0xFF\n            else:\n                crc = (crc << 1) & 0xFF\n    return crc\n\nprint(f"{crc8(bytes.fromhex(input().strip())):02x}")\n',
      },
    ],
  },
  {
    id: "py-cli",
    title: "Scripts that behave: stdin, stdout, exit codes",
    summary: "A tool is a contract: what goes in, what comes out, and what happens when the input is wrong.",
    use: "Fault-injection campaigns are scripts. A harness that prints progress to stdout instead of stderr corrupts the data it was meant to collect.",
    teach: {
      lead:
        "The difference between a script and a tool is that a tool can be used by another program. That means stdout carries data and nothing else, stderr carries everything a human needs, and a bad input exits non-zero so the caller can notice.",
      points: [
        "`sys.stdin.read()` takes the whole stream; iterating it gives one line at a time.",
        "`print(..., file=sys.stderr)` keeps progress out of the data.",
        "`sys.exit(2)` marks a usage error; the caller can test `$?`.",
        "A hexdump line is an offset plus the bytes: `f\"{offset:04x}: {chunk.hex()}\"`.",
      ],
      example: {
        caption: "Count the records, ignore the blank lines",
        stdin: "",
        expected: "records: 2\n",
        code:
          'import sys\n\ndata = "aa\\n\\nbb\\n"\nlines = [line for line in data.splitlines() if line.strip()]\nprint(f"records: {len(lines)}")\n',
      },
      gotcha:
        "Reading `input()` in a loop stops at the first empty line in some terminals and blocks forever in others. Read the stream once and split it.",
      check: {
        q: "Where should progress messages go?",
        options: ["stderr", "stdout", "a file named log.txt", "the exit code"],
        answer: 0,
        why: "stdout is the data channel; mixing progress into it breaks anything downstream that parses the output.",
      },
    },
    exercises: [
      {
        id: "py-cli-1",
        title: "Count the records",
        difficulty: "warmup",
        prompt: "Read all of stdin. Print the number of lines that contain something other than whitespace.",
        io: "in: two records and two blank lines · out: `2`",
        starter: "import sys\n\nlines = sys.stdin.read().splitlines()\n# count the non-empty ones\n",
        tests: [
          { stdin: "aa\n\nbb\n\n", expected: "2\n" },
          { stdin: "x\n", expected: "1\n" },
        ],
        hints: ["`line.strip()` is empty for a blank line.", "Count with a comprehension and `len`."],
        solution: 'import sys\n\nlines = sys.stdin.read().splitlines()\nprint(len([line for line in lines if line.strip()]))\n',
      },
      {
        id: "py-cli-2",
        title: "Only the failures",
        difficulty: "easy",
        prompt:
          "Read all of stdin. Print every line that contains `ERR`, in order, then one final line `errors: N` with the count.",
        io: "in: three lines, two of them failures · out: the two lines, then `errors: 2`",
        starter: "import sys\n\nfor line in sys.stdin.read().splitlines():\n    # print the failures, count them\n    pass\n",
        tests: [
          { stdin: "BOOT ok\nERR crc\nERR timeout\n", expected: "ERR crc\nERR timeout\nerrors: 2\n" },
          { stdin: "BOOT ok\n", expected: "errors: 0\n" },
        ],
        hints: ["`\"ERR\" in line` is the test.", "Print the summary after the loop, not inside it."],
        solution:
          'import sys\n\nerrors = 0\nfor line in sys.stdin.read().splitlines():\n    if "ERR" in line:\n        print(line)\n        errors += 1\nprint(f"errors: {errors}")\n',
      },
      {
        id: "py-cli-3",
        title: "Hex dump with offsets",
        difficulty: "easy",
        prompt:
          "Read all of stdin. Print each line prefixed with its zero-based index as four digits, a colon and a space, like a hexdump offset.",
        io: "in: `aa` then `bb` · out: `0000: aa` then `0001: bb`",
        starter: "import sys\n\nfor index, line in enumerate(sys.stdin.read().splitlines()):\n    # print the offset and the line\n    pass\n",
        tests: [
          { stdin: "aa\nbb\n", expected: "0000: aa\n0001: bb\n" },
          { stdin: "x\n", expected: "0000: x\n" },
        ],
        hints: ["`enumerate` gives the index.", "`f\"{index:04d}: {line}\"`."],
        solution:
          'import sys\n\nfor index, line in enumerate(sys.stdin.read().splitlines()):\n    print(f"{index:04d}: {line}")\n',
      },
    ],
  },
];