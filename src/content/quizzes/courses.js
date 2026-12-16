// Quiz sets that sit alongside the core curriculum courses.

export const COURSE_QUIZZES = [
  {
    id: "quiz-logic",
    title: "Logic design: gates to state machines",
    kind: "quiz",
    track: "Courses",
    course: "logic",
    accent: "amber",
    minutes: 9,
    blurb:
      "Truth tables, K-maps, counters and setup time — the material the digital labs assume you already have.",
    deeper: { label: "Open the logic course", href: "/courses/logic" },
    questions: [
      {
        id: "log1",
        kind: "mc",
        prompt: "A NAND gate has both inputs high. What is its output?",
        choices: [
          { id: "a", text: "High" },
          { id: "b", text: "Low" },
          { id: "c", text: "Undefined" },
          { id: "d", text: "High impedance" },
        ],
        answer: "b",
        solution: "NAND is the inverse of AND. Both inputs high gives AND = 1, so NAND = 0.",
        remedial:
          "NAND is AND with the output inverted. Read it as not-all-inputs-high: the output is low only when every input is high.",
      },
      {
        id: "log2",
        kind: "written",
        prompt: "How many rows does the truth table for a 4-input function have?",
        accepted: ["16"],
        solution: "2⁴ = 16 rows.",
        remedial:
          "A truth table has one row per input combination, so 2ⁿ for n inputs. That is also why K-maps beyond six variables stop being useful by hand.",
      },
      {
        id: "log3",
        kind: "mc",
        prompt: "Which grouping is valid on a Karnaugh map?",
        choices: [
          { id: "a", text: "Any three adjacent cells" },
          { id: "b", text: "A group of four cells forming a 2×2 block, including wrap-around" },
          { id: "c", text: "A diagonal pair" },
          { id: "d", text: "Any group of five cells" },
        ],
        answer: "b",
        solution:
          "Groups must contain 1, 2, 4, 8 … cells in a rectangle, and the map wraps at the edges. Diagonals are not adjacent.",
        remedial:
          "Each group removes a variable, so groups must be powers of two in a rectangle. The wrap-around counts as adjacency because the map is a torus in each dimension.",
      },
      {
        id: "log4",
        kind: "written",
        prompt: "An 8-bit counter counts up from 0. What is its largest value before it wraps?",
        accepted: ["255"],
        solution: "An 8-bit unsigned counter holds 0–255, so the maximum is 255.",
        remedial:
          "n bits hold 2ⁿ values, from 0 to 2ⁿ − 1. That off-by-one is why a 32-bit millisecond counter wraps after about 49.7 days, not 50.",
      },
      {
        id: "log5",
        kind: "mc",
        prompt: "Setup time is:",
        choices: [
          { id: "a", text: "How long the data must be stable before the clock edge" },
          { id: "b", text: "How long the data must remain stable after the clock edge" },
          { id: "c", text: "The clock-to-output delay of a flip-flop" },
          { id: "d", text: "The time a flip-flop takes to reset" },
        ],
        answer: "a",
        solution:
          "Setup is the window before the edge; hold is the window after it. Violating either can produce metastability.",
        remedial:
          "Setup and hold bracket the clock edge: data must be steady before and briefly after. A path that meets setup but violates hold cannot be fixed by slowing the clock.",
      },
      {
        id: "log6",
        kind: "written",
        prompt: "Why is Gray code used for encoders and FIFO pointers? Answer in a sentence.",
        accepted: ["only one bit changes"],
        solution:
          "Adjacent Gray-code values differ in exactly one bit, so a sample taken mid-transition can be off by at most one position instead of producing a wildly wrong value.",
        remedial:
          "Binary counters can change several bits at once, and a mid-transition read can produce any combination. Gray code makes the error bounded — that is why it appears wherever a value crosses a clock domain.",
      },
    ],
  },
  {
    id: "quiz-firmware",
    title: "Firmware: memory, stacks and MMIO",
    kind: "quiz",
    track: "Courses",
    course: "fwre",
    accent: "ember",
    minutes: 9,
    blurb:
      "Stack direction, register access, page sizes and byte order — the facts you need before reading a crash dump.",
    deeper: { label: "Open the firmware course", href: "/courses/fwre" },
    questions: [
      {
        id: "fw1",
        kind: "mc",
        prompt: "On a typical ARM Cortex-M, which way does the stack grow?",
        choices: [
          { id: "a", text: "Upward, toward higher addresses" },
          { id: "b", text: "Downward, toward lower addresses" },
          { id: "c", text: "It depends on the linker script only" },
          { id: "d", text: "It does not grow; frames are fixed" },
        ],
        answer: "b",
        solution:
          "Cortex-M uses a full descending stack: the stack pointer decrements before the push, so the stack grows toward lower addresses.",
        remedial:
          "Growing down means the stack starts high and moves toward the heap. A deep recursion therefore walks into the data section — which is why an overflow corrupts variables rather than hitting an unmapped page.",
      },
      {
        id: "fw2",
        kind: "written",
        prompt:
          "A flash region runs from 0x08000000 to 0x0800FFFF inclusive. How many bytes is that?",
        accepted: ["65536", "64k", "64 kib", "65535"],
        units: ["bytes", "byte"],
        solution: "0x0800FFFF − 0x08000000 + 1 = 0x10000 = 65 536 bytes = 64 KiB.",
        remedial:
          "A range is end minus start plus one. Forgetting the plus one is the classic off-by-one in linker scripts and memory maps.",
      },
      {
        id: "fw3",
        kind: "mc",
        prompt: "Why must a memory-mapped register read not be optimised away?",
        choices: [
          { id: "a", text: "It is slower than a normal load" },
          { id: "b", text: "The read can trigger a hardware action, so removing it changes behaviour" },
          { id: "c", text: "The compiler cannot encode the address" },
          { id: "d", text: "It always returns a different value" },
        ],
        answer: "b",
        solution:
          "Peripheral registers can clear flags or start conversions when read, so the access is a side effect, not a value fetch. volatile tells the compiler not to remove it.",
        remedial:
          "A register is not memory: reading it may consume a byte from a FIFO or acknowledge an interrupt. That is why volatile exists and why a debugger that peeks at a register can change the program's behaviour.",
      },
      {
        id: "fw4",
        kind: "written",
        prompt: "How many bits of address are needed to index a 4 KiB page?",
        accepted: ["12"],
        units: ["bits", "bit"],
        solution: "4 KiB = 4096 bytes = 2¹², so 12 offset bits.",
        remedial:
          "Page offset bits are log₂ of the page size. 4 KiB pages use 12 bits of offset and the remaining address bits select the page — which is exactly what a memory-protection unit checks.",
      },
      {
        id: "fw5",
        kind: "mc",
        prompt: "Network byte order is:",
        choices: [
          { id: "a", text: "Big-endian" },
          { id: "b", text: "Little-endian" },
          { id: "c", text: "Platform-dependent" },
          { id: "d", text: "Middle-endian" },
        ],
        answer: "a",
        solution:
          "Network order is big-endian, which is why htons and ntohl exist: most processors are little-endian and must swap.",
        remedial:
          "Big-endian puts the most significant byte first. When a protocol says network order, convert explicitly at the boundary; assuming the host order is little-endian works until it does not.",
      },
      {
        id: "fw6",
        kind: "written",
        prompt: "Why does a stack overflow often corrupt a return address? Answer in a sentence.",
        accepted: ["it grows into the return address"],
        solution:
          "The saved return address sits just above the local frame, and a descending stack growing past its frame writes straight into it, so an oversized buffer overwrites where the function will return to.",
        remedial:
          "A buffer is next to the bookkeeping that makes a function return. Overflowing the buffer overwrites that bookkeeping, which is how a crash becomes control-flow hijack — and why canaries sit between the two.",
      },
    ],
  },
];