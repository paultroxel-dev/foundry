export const PYTHON_TRACK = {
  id: "python",
  language: "python",
  title: "Python for hardware work",
  blurb:
    "The language you reach for when a log needs parsing, a firmware image needs unpacking, or a fault-injection run needs scripting. Starts at integer width and ends at a binary parser.",
  level: "start here",
  modules: [
    {
      id: "py-values",
      title: "Values, width and bit patterns",
      summary: "Integers without a width, and why that bites when the thing on the other end is a register.",
      teach: {
        lead:
          "Python integers grow as large as you need. That is exactly why firmware work goes wrong in Python: 0xFF in a register is 255 here, and 0xFFFF is not 'negative' until you decide it is. Every hardware value has a width, and the code has to carry it.",
        points: [
          "`&` masks a value to a width: `x & 0xFF` keeps the low byte.",
          "`f\"{x:02x}\"` prints lowercase hex, two digits, no `0x`.",
          "Sign is an interpretation, not a property: `0xFF` is 255 unsigned and -1 signed 8-bit.",
          "`int(text, 0)` parses both `57005` and `0xDEAD`.",
        ],
        example: {
          caption: "Mask once, then read the same byte two ways",
          stdin: "",
          expected: "low byte = 0xad\nunsigned: 173\nsigned:   -83\nnibbles:  13 14\n",
          code:
            'raw = 0xDEAD\nlow = raw & 0xFF\nprint(f"low byte = 0x{low:02x}")\nprint("unsigned:", low)\nprint("signed:  ", low - 256 if low & 0x80 else low)\nprint("nibbles: ", raw >> 12, (raw >> 8) & 0xF)\n',
        },
        gotcha:
          "`~x` is `-x-1` in Python, not a mask. Invert and mask in the same expression: `(~x) & 0xFF`.",
        check: {
          q: "What is `0x80` read as a signed 8-bit value?",
          options: ["-128", "128", "0", "-127"],
          answer: 0,
          why: "The top bit is the sign bit, so 0x80 is the most negative value an 8-bit signed integer can hold.",
        },
      },
      exercises: [
        {
          id: "py-values-1",
          title: "Low byte as hex",
          difficulty: "warmup",
          prompt:
            "Read one hexadecimal value on stdin. It may carry a `0x` prefix and may be wider than 8 bits. Print its low byte as two lowercase hex digits.",
          io: "in: `0xDEAD` · out: `ad`",
          starter: "# read the value, keep the low byte, print two hex digits\n",
          tests: [
            { stdin: "0xDEAD\n", expected: "ad\n" },
            { stdin: "0x1234\n", expected: "34\n" },
          ],
          hints: [
            "`int(input().strip(), 0)` accepts both `0xDEAD` and `57005`.",
            "`value & 0xFF` then `f\"{byte:02x}\"`.",
          ],
          solution: 'value = int(input().strip(), 0)\nprint(f"{value & 0xFF:02x}")\n',
        },
        {
          id: "py-values-2",
          title: "Sign-extend a byte",
          difficulty: "warmup",
          prompt:
            "Read one 8-bit hex value and print it as a signed decimal integer, the way a CPU interprets that byte in a signed comparison.",
          io: "in: `0xFF` · out: `-1`",
          starter: "b = int(input().strip(), 0) & 0xFF\n# print the signed interpretation\n",
          tests: [
            { stdin: "0xFF\n", expected: "-1\n" },
            { stdin: "0x7F\n", expected: "127\n" },
            { stdin: "0x80\n", expected: "-128\n" },
          ],
          hints: [
            "Test the top bit with `b & 0x80`.",
            "Subtract 256 when it is set.",
          ],
          solution: 'b = int(input().strip(), 0) & 0xFF\nprint(b - 256 if b & 0x80 else b)\n',
        },
        {
          id: "py-values-3",
          title: "Split a word into nibbles",
          difficulty: "warmup",
          prompt:
            "Read a 16-bit hex value and print its four nibbles, most significant first, separated by single spaces, in decimal.",
          io: "in: `0xDEAD` · out: `13 14 10 13`",
          starter: "value = int(input().strip(), 0) & 0xFFFF\n# print four nibbles, most significant first\n",
          tests: [
            { stdin: "0xDEAD\n", expected: "13 14 10 13\n" },
            { stdin: "0x00F0\n", expected: "0 0 15 0\n" },
          ],
          hints: ["Shift by 12, 8, 4, 0 and mask with 0xF each time."],
          solution:
            'value = int(input().strip(), 0) & 0xFFFF\nprint(*[(value >> shift) & 0xF for shift in (12, 8, 4, 0)])\n',
        },
      ],
    },
    {
      id: "py-loops",
      title: "Loops and the bit loop",
      summary: "Consume a value one bit at a time, which is the shape of every checksum and encoder.",
      teach: {
        lead:
          "Almost every bit-level routine is the same shape: a loop that consumes the value from the least significant end, one bit or one byte at a time, and a running result.",
        points: [
          "`while x:` stops when x reaches 0, so the loop runs once per set bit if you clear as you go.",
          "`x >>= 1` shifts; `x & 1` tests the bit you just exposed.",
          "`bin(x).count('1')` is the shortcut, but write the loop once so you can see it.",
          "`x.bit_length() - 1` is the index of the highest set bit, and -1 when x is 0.",
        ],
        example: {
          caption: "Population count, then the shortcut that checks it",
          stdin: "",
          expected: "set bits: 5\ncross-check: 5\n",
          code:
            'x = 0b10110110\ncount = 0\nwhile x:\n    count += x & 1\n    x >>= 1\nprint("set bits:", count)\nprint("cross-check:", bin(0b10110110).count("1"))\n',
        },
        gotcha: "`while x & 1:` never terminates once the low bit is set: the condition does not consume the value.",
        check: {
          q: "How many set bits are in `0xF0`?",
          options: ["4", "2", "8", "1"],
          answer: 0,
          why: "0xF0 is 1111 0000: four bits set, all in the high nibble.",
        },
      },
      exercises: [
        {
          id: "py-loops-1",
          title: "Population count",
          difficulty: "warmup",
          prompt: "Read a 16-bit hex value and print the number of set bits in it.",
          io: "in: `0x00FF` · out: `8`",
          starter: "value = int(input().strip(), 0) & 0xFFFF\n# count the set bits with a loop\n",
          tests: [
            { stdin: "0x00FF\n", expected: "8\n" },
            { stdin: "0x8001\n", expected: "2\n" },
            { stdin: "0x0000\n", expected: "0\n" },
          ],
          hints: ["`x &= x - 1` clears the lowest set bit and runs once per set bit.", "Or shift and test the low bit each round."],
          solution:
            "x = int(input().strip(), 0) & 0xFFFF\nn = 0\nwhile x:\n    x &= x - 1\n    n += 1\nprint(n)\n",
        },
        {
          id: "py-loops-2",
          title: "Reverse the bits of a byte",
          difficulty: "core",
          prompt:
            "Read a byte as hex and print it with its bit order reversed, as two lowercase hex digits. This is the first half of a bit-banged SPI send.",
          io: "in: `0x01` · out: `80`",
          starter: "b = int(input().strip(), 0) & 0xFF\nout = 0\n# shift bits out of b and into out\n",
          tests: [
            { stdin: "0x01\n", expected: "80\n" },
            { stdin: "0xA5\n", expected: "a5\n" },
            { stdin: "0x0F\n", expected: "f0\n" },
          ],
          hints: ["Eight rounds: `out = (out << 1) | (b & 1)` then `b >>= 1`."],
          solution:
            'b = int(input().strip(), 0) & 0xFF\nout = 0\nfor _ in range(8):\n    out = (out << 1) | (b & 1)\n    b >>= 1\nprint(f"{out:02x}")\n',
        },
        {
          id: "py-loops-3",
          title: "Highest set bit",
          difficulty: "core",
          prompt:
            "Read a 16-bit hex value and print the index of its highest set bit, where bit 0 is the least significant. Print `-1` when the value is zero.",
          io: "in: `0x0001` · out: `0`",
          starter: "value = int(input().strip(), 0) & 0xFFFF\n# print the index of the highest set bit\n",
          tests: [
            { stdin: "0x0001\n", expected: "0\n" },
            { stdin: "0x8000\n", expected: "15\n" },
            { stdin: "0x0000\n", expected: "-1\n" },
          ],
          hints: ["`value.bit_length()` counts the bits needed, so the index is one less.", "Zero has a bit_length of 0, which gives -1 for free."],
          solution: "value = int(input().strip(), 0) & 0xFFFF\nprint(value.bit_length() - 1)\n",
        },
      ],
    },
    {
      id: "py-bytes",
      title: "Bytes, hex and binary records",
      summary: "The difference between a hex string and the bytes a device actually sends.",
      teach: {
        lead:
          "Firmware speaks in bytes. Python's `bytes` type is the honest representation: a hex string on stdin is text, and `bytes.fromhex` turns it into the bytes a device would put on the wire.",
        points: [
          "`bytes.fromhex('dead')` is `b'\\xde\\xad'`; `.hex()` goes back to text.",
          "Iterating over `bytes` gives integers 0-255, not characters.",
          "`int.from_bytes(data, 'little')` is how a register value is assembled.",
          "`struct.unpack('<I', data)` when the layout is fixed and you want named fields.",
        ],
        example: {
          caption: "One four-byte record, read both ways round",
          stdin: "",
          expected: "byte 0: 120\nas LE u32: 305419896\nas BE u32: 2018915346\ndump: 78 56 34 12\n",
          code:
            'raw = bytes.fromhex("78563412")\nprint("byte 0:", raw[0])\nprint("as LE u32:", int.from_bytes(raw[:4], "little"))\nprint("as BE u32:", int.from_bytes(raw[:4], "big"))\nprint("dump:", " ".join(f"{b:02X}" for b in raw))\n',
        },
        gotcha: "`bytes.fromhex` ignores spaces but rejects a `0x` prefix: strip it before parsing user input.",
        check: {
          q: "What does `int.from_bytes(b'\\x01\\x00', 'little')` give?",
          options: ["1", "256", "16", "0"],
          answer: 0,
          why: "Little-endian means the first byte is the least significant, so the value is 1.",
        },
      },
      exercises: [
        {
          id: "py-bytes-1",
          title: "Hex dump",
          difficulty: "warmup",
          prompt:
            "Read a hex string (spaces allowed, no `0x` prefix) and print its bytes separated by single spaces, uppercase, two digits each.",
          io: "in: `deadbeef` · out: `DE AD BE EF`",
          starter: "data = bytes.fromhex(input().strip())\n# print the bytes, uppercase, space separated\n",
          tests: [
            { stdin: "deadbeef\n", expected: "DE AD BE EF\n" },
            { stdin: "00ff10\n", expected: "00 FF 10\n" },
          ],
          hints: ['`" ".join(f"{b:02X}" for b in data)`'],
          solution: 'print(" ".join(f"{b:02X}" for b in bytes.fromhex(input().strip())))\n',
        },
        {
          id: "py-bytes-2",
          title: "CRC-8",
          difficulty: "core",
          prompt:
            "Read the bytes of a message as a hex string and print the CRC-8 that a small sensor appends to every reading: polynomial 0x07, initial value 0x00, no reflection, no final XOR. Print two lowercase hex digits.",
          io: "in: `313233343536373839` · out: `f4`",
          starter:
            "data = bytes.fromhex(input().strip())\ncrc = 0\nfor byte in data:\n    crc ^= byte\n    for _ in range(8):\n        pass  # shift and conditionally xor\n",
          tests: [
            { stdin: "313233343536373839\n", expected: "f4\n" },
            { stdin: "00\n", expected: "00\n" },
          ],
          hints: [
            "Each round: if the top bit is set, `crc = ((crc << 1) ^ 0x07) & 0xFF`, otherwise `crc = (crc << 1) & 0xFF`.",
            "The mask after the shift is what keeps the register 8 bits wide.",
          ],
          solution:
            'data = bytes.fromhex(input().strip())\ncrc = 0\nfor byte in data:\n    crc ^= byte\n    for _ in range(8):\n        crc = ((crc << 1) ^ 0x07) & 0xFF if crc & 0x80 else (crc << 1) & 0xFF\nprint(f"{crc:02x}")\n',
        },
        {
          id: "py-bytes-3",
          title: "Little-endian word",
          difficulty: "warmup",
          prompt:
            "Read four bytes as a hex string and print the 32-bit unsigned integer they encode in little-endian order.",
          io: "in: `78563412` · out: `305419896`",
          starter: "data = bytes.fromhex(input().strip())\n# assemble the first four bytes as a little-endian word\n",
          tests: [
            { stdin: "78563412\n", expected: "305419896\n" },
            { stdin: "01000000\n", expected: "1\n" },
          ],
          hints: ["`int.from_bytes(data[:4], 'little')`"],
          solution: 'data = bytes.fromhex(input().strip())\nprint(int.from_bytes(data[:4], "little"))\n',
        },
      ],
    },
    {
      id: "py-parse",
      title: "Structures that survive real input",
      summary: "Dictionaries, sets and queues: choosing the structure is most of the design.",
      teach: {
        lead:
          "A register map is a dictionary, the set of addresses you have already seen is a set, and a stream of samples is a queue. Get the structure right and the parsing code almost writes itself.",
        points: [
          "`dict` for name to address; `set` for 'have I seen this'; `collections.deque(maxlen=n)` for a rolling window.",
          "Split records on their delimiter with `line.split(':')`, never by fixed columns.",
          "A parser that silently skips a bad record hides the bug you are about to spend a day on.",
          "`sys.stdin.read().splitlines()` reads the whole input; `input()` per line is fine too.",
        ],
        example: {
          caption: "A register table and a rolling window",
          stdin: "",
          expected: "1073741828\n0x40000000\n[12, 13, 14]\n",
          code:
            'from collections import deque\n\ntable = {}\nfor line in ["CTRL:0x40000000", "STATUS:0x40000004"]:\n    name, addr = line.split(":")\n    table[name] = int(addr, 16)\n\nprint(table["STATUS"])\nprint(f"{table[\'CTRL\']:#010x}")\n\nwindow = deque(maxlen=3)\nfor sample in [11, 12, 13, 14]:\n    window.append(sample)\nprint(list(window))\n',
        },
        gotcha: "`deque(maxlen=n)` drops from the left automatically; a list with slicing copies every time it slides.",
        check: {
          q: "Which structure answers 'have I already seen this address' fastest?",
          options: ["set", "list", "string", "tuple"],
          answer: 0,
          why: "A set hashes the value, so the check costs the same no matter how many addresses are in it.",
        },
      },
      exercises: [
        {
          id: "py-parse-1",
          title: "Register lookup",
          difficulty: "core",
          prompt:
            "The first line is an integer n. The next n lines are records `NAME:0xADDRESS`. The last line is a register name. Print that register's address as hex with a `0x` prefix and no leading zeros, or `unknown` when the name is not in the map.",
          io: "in: `2` then `CTRL:0x40000000`, `STATUS:0x40000004`, then `STATUS` · out: `0x40000004`",
          starter: "import sys\n\nlines = sys.stdin.read().splitlines()\nn = int(lines[0])\n# build the table, then answer the query\n",
          tests: [
            {
              stdin: "2\nCTRL:0x40000000\nSTATUS:0x40000004\nSTATUS\n",
              expected: "0x40000004\n",
            },
            { stdin: "1\nCTRL:0x40000000\nMISSING\n", expected: "unknown\n" },
          ],
          hints: ["The query line is `lines[n + 1]`.", "`hex(address)` already prints the prefix with no leading zeros."],
          solution:
            'import sys\n\nlines = sys.stdin.read().splitlines()\nn = int(lines[0])\ntable = {}\nfor line in lines[1 : n + 1]:\n    name, addr = line.split(":")\n    table[name] = int(addr, 0)\nquery = lines[n + 1].strip()\nprint(hex(table[query]) if query in table else "unknown")\n',
        },
        {
          id: "py-parse-2",
          title: "Rolling window of samples",
          difficulty: "core",
          prompt:
            "Read one sample per line until the input ends. Print the last three samples on one line, space separated, oldest first. If fewer than three arrived, print the ones there are.",
          io: "in: `11`, `12`, `13`, `14` · out: `12 13 14`",
          starter: "import sys\nfrom collections import deque\n\nsamples = [line.strip() for line in sys.stdin if line.strip()]\n# keep only the last three and print them\n",
          tests: [
            { stdin: "11\n12\n13\n14\n", expected: "12 13 14\n" },
            { stdin: "5\n", expected: "5\n" },
          ],
          hints: ["`deque(samples, maxlen=3)` keeps the tail without any slicing."],
          solution:
            'import sys\nfrom collections import deque\n\nsamples = [line.strip() for line in sys.stdin if line.strip()]\nprint(" ".join(deque(samples, maxlen=3)))\n',
        },
        {
          id: "py-parse-3",
          title: "XOR a payload",
          difficulty: "core",
          prompt:
            "Read a hex string of ciphertext bytes, then a one-byte key in hex on the next line. Decrypt with a repeating single-byte XOR and print the plaintext as text.",
          io: "in: `626f666665` and `2a` · out: `HELLO`",
          starter: "import sys\n\nlines = sys.stdin.read().split()\n# xor every byte with the key, then decode\n",
          tests: [
            { stdin: "626f666665\n2a\n", expected: "HELLO\n" },
            { stdin: "48534d\n01\n", expected: "IRL\n" },
          ],
          hints: ["`bytes(b ^ key for b in data)` then `.decode('ascii')`."],
          solution:
            'import sys\n\nlines = sys.stdin.read().split()\ndata = bytes.fromhex(lines[0])\nkey = int(lines[1], 16)\nprint(bytes(b ^ key for b in data).decode("ascii"))\n',
        },
      ],
    },
  ],
};