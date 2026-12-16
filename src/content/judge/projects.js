/**
 * Three things worth building once you can write the language, per track.
 * Each is a tool someone on a review team would actually use.
 */
export const JUDGE_PROJECTS = {
  python: [
    {
      id: "py-triage",
      title: "The firmware triage tool",
      kicker: "one image in, one report out",
      brief:
        "Take a hexdump of a firmware header, read the magic, version and length, verify the CRC-8, and list every printable string in the sample. One command, one paragraph of output.",
      deliverables: [
        "Read a six-byte header with mixed endianness and print the fields.",
        "Compute CRC-8 over the payload and compare it with the stored byte.",
        "Extract runs of four or more printable characters as strings.",
        "Print one summary line per image: name, version, length, crc verdict.",
      ],
      skills: ["struct", "bytes", "argument parsing"],
      stretch: "Accept a second argument that forces big-endian, and fail cleanly when the file is truncated.",
    },
    {
      id: "py-logs",
      title: "The boot-log correlator",
      kicker: "two devices, one table",
      brief:
        "Parse boot logs from two boards, count the error codes each one emits, and print a table that shows which codes appear on both. This is the script you run before a triage call.",
      deliverables: [
        "Parse lines that carry a stage, a code and a message.",
        "Count codes per device with a dictionary.",
        "Print codes present on both devices, sorted.",
        "Exit non-zero when either log is empty.",
      ],
      skills: ["dictionaries", "text parsing", "exit codes"],
      stretch: "Add a timestamp window so only failures within ten seconds of the first error count.",
    },
    {
      id: "py-harness",
      title: "The fault-injection harness",
      kicker: "ten thousand resets",
      brief:
        "Simulate a glitch campaign: each trial has a probability of landing in the vulnerable window, you run N trials, and you report the success rate with a confidence interval.",
      deliverables: [
        "A seeded run so the same seed gives the same numbers.",
        "A loop over N trials that records hits and misses.",
        "A printed success rate with a 95% interval.",
        "A summary that says whether the interval excludes zero.",
      ],
      skills: ["random", "loops", "statistics"],
      stretch: "Sweep the glitch width and print the width where the success rate peaks.",
    },
  ],
  c: [
    {
      id: "c-driver",
      title: "The register map driver",
      kicker: "the header every vendor ships",
      brief:
        "Write a header of register masks and a small API: set, clear, toggle and read a named bit. Then a test program that prints the register after each operation, so you can check the maths by eye.",
      deliverables: [
        "A header with named masks and no magic numbers in the .c file.",
        "Functions for set, clear, toggle and test.",
        "A test program that walks every bit and prints the register in hex.",
        "A comment per function naming the datasheet bit it implements.",
      ],
      skills: ["masks", "headers", "printf formats"],
      stretch: "Add a field extractor that takes a shift and a width, and test it at both ends of the range.",
    },
    {
      id: "c-tlv",
      title: "The bounded TLV parser",
      kicker: "the parser that survives a fuzzer",
      brief:
        "Parse type-length-value records out of a buffer, refusing any record whose length runs past the end. Print each record and the offset it started at, then a final count.",
      deliverables: [
        "A loop that advances by the length it just read, never by a guess.",
        "A bound check before every read, including the header.",
        "A clear error line for a truncated record, with the offset.",
        "A count of records parsed before the failure.",
      ],
      skills: ["pointers", "bounds", "error paths"],
      stretch: "Feed it a mutated buffer and show that it never reads past the end, using a canary byte.",
    },
    {
      id: "c-wire",
      title: "The byte-order layer",
      kicker: "one header, two machines",
      brief:
        "Write pack and unpack functions for an eight-byte header, in both endiannesses. Round-trip a value through both and print the bytes, so the difference is visible rather than remembered.",
      deliverables: [
        "Pack a magic, a version and a length into eight bytes.",
        "Unpack them back, big-endian and little-endian.",
        "A round-trip test that prints the hex of each result.",
        "A comment on which order the wire actually uses.",
      ],
      skills: ["shifts", "endianness", "hex output"],
      stretch: "Add a float field and show why casting a char pointer at it is not portable.",
    },
  ],
  cpp: [
    {
      id: "cpp-decoder",
      title: "The image decoder with RAII",
      kicker: "no leak on the error path",
      brief:
        "A class that owns its buffer, reads a header, and returns `std::optional<Record>` per record. A destructor prints when it runs, so the cleanup order is visible in the output.",
      deliverables: [
        "A class with a vector member and no manual new or delete.",
        "A decode method returning optional, empty on a malformed record.",
        "A destructor that logs its run, so scope is observable.",
        "A main that decodes a good image and a truncated one.",
      ],
      skills: ["RAII", "optional", "classes"],
      stretch: "Make the class movable and prove with a log line that a move does not copy the buffer.",
    },
    {
      id: "cpp-histogram",
      title: "The trace analyzer",
      kicker: "count what the device did",
      brief:
        "Read a capture of opcodes, group them by value, and print a histogram sorted by frequency. This is the first pass over any logic-analyser capture.",
      deliverables: [
        "Read lines of hex opcodes into a vector.",
        "Count with a map, then sort by count.",
        "Print a bar per opcode scaled to the maximum.",
        "Report the total and the number of distinct opcodes.",
      ],
      skills: ["containers", "algorithms", "formatting"],
      stretch: "Add a second file of expected opcodes and print the difference.",
    },
    {
      id: "cpp-register",
      title: "The compile-time register library",
      kicker: "wrong width will not build",
      brief:
        "A templated register type that carries its width in the type, with constexpr masks and a `static_assert` that refuses a field wider than the register.",
      deliverables: [
        "`template <typename T> struct Register` with set, clear and test.",
        "A constexpr mask builder.",
        "A static_assert that fails on a too-wide field.",
        "A test that exercises 8, 16 and 32-bit registers.",
      ],
      skills: ["templates", "constexpr", "static_assert"],
      stretch: "Add a `Field<shift, width>` helper and use it to replace every hand-written shift.",
    },
  ],
  asm: [
    {
      id: "asm-hexdump",
      title: "The hex dumper",
      kicker: "eight bytes, sixteen characters",
      brief:
        "Read up to eight bytes and print them as lowercase hex, no separators. Then print the byte count. Two syscalls and a loop of nibbles.",
      deliverables: [
        "Read into a buffer and keep the count `read` returned.",
        "Convert each nibble with the 0x30 / 0x57 rule.",
        "Write once, not once per character.",
        "Handle a short read without printing padding.",
      ],
      skills: ["shifts", "loops", "buffers"],
      stretch: "Print the classic `0000  de ad be ef` layout with an offset column.",
    },
    {
      id: "asm-checksum",
      title: "The checksum routine",
      kicker: "xor every byte",
      brief:
        "Read a buffer, XOR every byte together, and print the result as two hex digits. The same routine appears in every protocol you will reverse.",
      deliverables: [
        "A loop that walks the buffer using the count from `read`.",
        "The running XOR in a register that survives the syscall.",
        "Two hex digits printed from the accumulator.",
        "A zero-length input that prints `00`.",
      ],
      skills: ["loops", "registers", "hex output"],
      stretch: "Replace XOR with a CRC-8 loop and compare the two outputs on the same input.",
    },
    {
      id: "asm-oracle",
      title: "The branch oracle",
      kicker: "three words, one compare",
      brief:
        "Read one byte and print `low`, `mid` or `high` depending on which range it falls in. This is a `switch` written the way a compiler writes one.",
      deliverables: [
        "Read one byte and keep it in a register.",
        "Two comparisons and two conditional jumps, no more.",
        "One write path per word, and a single exit.",
        "A comment on which jump would change for an unsigned comparison.",
      ],
      skills: ["cmp", "conditional jumps", "layout"],
      stretch: "Turn it into a jump table with an indexed indirect jump and explain the trade.",
    },
  ],
};

export const projectsFor = (trackId) => JUDGE_PROJECTS[trackId] || [];