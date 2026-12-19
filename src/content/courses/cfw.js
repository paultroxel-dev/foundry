export default {
  id: "cfw",
  track: "integrations",
  twin: { kind: "course", id: "c", label: "C on the Metal" },
  title: "C for Firmware: Memory, Pointers & Undefined Behaviour",
  short: "C for Firmware",
  blurb:
    "You know C. This is the part that only matters when there is no operating system to catch you: sections, packing, volatile, and the undefined behaviour that becomes an exploit.",
  level: "Refresher",
  icon: "braces",
  accent: "azure",
  prereq: "C programming",
  lessons: [
    {
      id: "cfw-01",
      sources: ["csapp", "armv7-m"],
      title: "The memory map you are actually writing into",
      minutes: 12,
      summary: "Text, rodata, data, bss, heap, stack, and why a global array of zeros is free.",
      body: `A firmware image is laid out in sections, and the layout explains most of the bugs you will read about.

\`\`\`
.text    executable code, usually flash
.rodata  constants, string literals, usually flash
.data    initialised globals, copied from flash to RAM at boot
.bss     zero-initialised globals, RAM only, no flash cost
heap     malloc, grows up
stack    locals, return addresses, grows down
\`\`\`

The \`.bss\` detail is worth internalising: \`static char buffer[4096];\` at file scope costs zero bytes of flash because the loader just zeroes RAM. \`static char buffer[4096] = {1};\` costs four kilobytes of flash because the initialiser has to be stored. On a 64 KB part that difference is the difference between shipping and not.

## Where the addresses come from

On a Cortex-M the vector table sits at the start of flash: initial stack pointer, then the reset handler address, then the exception vectors. The linker script decides where each section lands. When you reverse firmware, the linker script and the map file are the two documents that tell you what you are looking at.

\`\`\`
0x08000000  .isr_vector
0x08000100  .text
0x0801A000  .rodata
0x20000000  .data   (load address in flash, run address in RAM)
0x20000200  .bss
\`\`\`

## The stack, precisely

On ARM, the stack grows **downwards**. A function prologue subtracts from SP, pushes the link register, and locals live at positive offsets from SP. When you overflow a buffer on the stack, you are writing towards higher addresses, which means towards the saved registers and the return address. That single fact is why the classic buffer overflow works at all.

## Exercise

Take any C file you have written. Predict which of its globals land in \`.data\` and which in \`.bss\`. Then check with \`size\` and \`objdump -h\`. Most people get the string literals wrong the first time.
## Sections are chosen by the linker, not by you

\`.text\` holds code and is usually in flash, \`.rodata\` holds constants and also stays in flash, \`.data\` holds initialised variables and costs twice: the initial values are stored in flash and copied to RAM by startup code, \`.bss\` holds zero-initialised variables and costs nothing but RAM because the startup code just clears it. [[1]]

That is the whole reason a large zeroed buffer is free in the image and a large initialised one is not. It is also why a 4 kB lookup table declared \`const\` disappears from your RAM budget and the same table without \`const\` does not.

## The regions that do not survive reset

Two more sections matter on a microcontroller: \`.noinit\`, which the startup code deliberately does not clear, and the vector table at the start of flash. \`.noinit\` is where a bootloader leaves a magic value across a reset; the vector table is the first thing a debugger reads to find out whether the image is sane. [[2]]

A common bug: a variable placed in \`.noinit\` read before anything writes it, so the first cold boot sees whatever was in SRAM at power-on, which is not zero and is not stable.

## Stack sizing is a budget, not a guess

The stack grows down from the top of RAM toward your heap and your globals. Its size is fixed at link time, and an overflow does not fault on most parts: it silently corrupts whatever it lands on. Measure the high-water mark in a test build, then double it. [[2]]
`,
    },
    {
      id: "cfw-02",
      sources: ["csapp", "cwe-787"],
      title: "Pointers, array decay, and the sizeof trap",
      minutes: 11,
      summary: "Three rules that prevent most of the memory bugs you will meet in real firmware.",
      body: `**Arrays decay to pointers.** An array name in an expression becomes a pointer to its first element, and \`sizeof\` stops telling you the array size the moment it does.

\`\`\`c
char buf[64];
void f(char *p) { sizeof(p); }  /* 4 or 8, not 64 */
void g(char a[64]) { sizeof(a); } /* also a pointer: 4 or 8 */
\`\`\`

Pass the length alongside, always. This is the single most common source of overflow in C.

**Pointer arithmetic scales.** \`p + 1\` advances by \`sizeof(*p)\` bytes, not one byte. Casting to \`uint8_t *\` is how you get byte granularity, and it is the idiomatic way to walk a struct.

\`\`\`c
uint8_t *b = (uint8_t *)&header;
for (int i = 0; i < 4; i++) checksum += b[i];
\`\`\`

**Null is not the only bad pointer.** A pointer to freed memory, a pointer one past the end, a pointer into a stack frame that has returned: all of these are valid-looking addresses. On a microcontroller with no MMU there is no page fault to save you. The write succeeds, silently corrupts something else, and the crash happens a hundred instructions later in an unrelated function.

## Reading a type

\`\`\`c
char *argv[]        /* array of pointers to char */
char (*argv)[16]    /* pointer to array of 16 char */
void (*handler)(int)/* pointer to function taking int */
\`\`\`

Function pointers matter in firmware because they are how dispatch tables and callbacks are built, and therefore how control flow gets hijacked.

## Exercise

Write a function that copies a string into a fixed buffer and returns an error code. Then write the same function the way it appears in vulnerable firmware. Note exactly one line of difference.
## Three rules that prevent most of these bugs

**\`sizeof\` on a parameter is the size of a pointer.** In \`void f(char buf[64])\`, \`buf\` is a \`char *\`, so \`sizeof(buf)\` is 4 or 8. Pass the length alongside the pointer, always. [[1]]

**Pointer arithmetic scales by the pointed-to type.** \`p + 1\` moves \`sizeof(*p)\` bytes, which is why \`(char *)p + 1\` and \`p + 1\` differ on any type wider than a byte. Mixing the two is a classic off-by-N. [[1]]

**Array decay hides bounds.** Once an array is a pointer, nothing carries its length. That is the mechanical cause of the whole out-of-bounds family: the callee has no way to know where the object ends. [[2]]
`,
    },
    {
      id: "cfw-03",
      sources: ["armv7-m", "csapp"],
      title: "Structs, packing, and endianness",
      minutes: 12,
      summary: "Why your 6-byte packet header is 8 bytes in RAM, and why the wire disagrees with your CPU.",
      body: `The compiler aligns struct members so the CPU can access them efficiently. On a 32-bit ARM:

\`\`\`c
struct hdr {
    uint8_t  type;    /* offset 0 */
    uint32_t len;     /* offset 4, three bytes of padding after type */
    uint16_t crc;     /* offset 8 */
};                    /* total 12 bytes, not 7 */
\`\`\`

The padding is invisible in source and very visible on the wire. If you \`memcpy\` that struct into a buffer and send it, you send three bytes of uninitialised stack memory. That is both a protocol bug and an information leak.

## Packing

\`\`\`c
struct __attribute__((packed)) hdr {
    uint8_t type; uint32_t len; uint16_t crc;
};
\`\`\`

This is 7 bytes, and on some architectures it is dangerous: an unaligned 32-bit load raises a fault on older ARM cores and is simply slower on newer ones. The safe pattern is to keep the packed struct for serialisation only and copy fields into aligned locals.

## Endianness

Little-endian stores the least significant byte first. So \`0xDEADBEEF\` in memory is \`EF BE AD BE\`... precisely:

\`\`\`
uint32_t v = 0xDEADBEEF;
bytes: EF BE AD DE
\`\`\`

Network byte order is big-endian. Every protocol header you parse has to be converted, and every firmware bug of this class looks the same: a length field read as 0x00001000 instead of 0x00000010, followed by a 4096-byte copy into a 32-byte buffer.

\`\`\`c
len = ntohl(hdr->len);   /* host order */
\`\`\`

## The attack surface

Any code that parses a packed, network-ordered struct from an untrusted source is a prime target: a single mis-sized field, one forgotten conversion, and the bounds check compares against the wrong number. When you audit firmware, read every struct definition and every \`memcpy\` that touches one.
## Padding is not optional

On a 32-bit target, a \`uint8_t\` followed by a \`uint32_t\` gets three bytes of padding so the 32-bit member lands on a 4-byte boundary. The struct is 8 bytes, not 5, and the compiler is right to do it: unaligned word access is either slow or a fault depending on the core. [[1]]

Reorder members largest-first and the same data fits in 5 bytes. Pack the struct with an attribute and you get 5 bytes on the wire, then discover that taking the address of a packed member is undefined behaviour, so any code doing \`&s.field\` breaks. The safe pattern is to pack only the wire format and copy it into a natural struct immediately. [[2]]

::widget bitfield::

## Endianness is a wire property

The CPU's byte order is fixed; the protocol's is whatever the specification says. A 0x12345678 stored little-endian reads back as 78 56 34 12 in a hex dump, and every protocol with a multi-byte field either states its order or is a bug waiting to be filed. [[2]]
`,
    },
    {
      id: "cfw-04",
      sources: ["armv7-m", "yiu-cortex"],
      title: "Volatile, bitfields, and memory-mapped I/O",
      minutes: 11,
      summary: "Talking to hardware registers without lying to the optimiser.",
      body: `A hardware register is memory whose value can change without your program writing it. The optimiser does not know that, so it caches the value in a register and your polling loop spins forever.

\`\`\`c
volatile uint32_t *const STATUS = (uint32_t *)0x40001000;

while ((*STATUS & 0x01) == 0) { }   /* correct */
\`\`\`

\`volatile\` means "read and write this every time I say so, in this order". It does **not** mean atomic, and it does not order accesses relative to other memory. For that you need barriers, and for shared state you need real synchronisation.

## Read-modify-write races

\`\`\`c
*CTRL |= (1 << 3);   /* read, or, write: three instructions */
\`\`\`

If an interrupt sets bit 5 between the read and the write, the write clears it. Real peripherals solve this with set and clear registers (\`BSRR\`, \`OUTSET\`, \`W1C\` flags). Use them. On hardware that lacks them, disable the interrupt around the sequence.

## Bitfields

\`\`\`c
struct ctrl {
    uint32_t enable : 1;
    uint32_t mode   : 3;
    uint32_t div    : 8;
};
\`\`\`

Convenient, and non-portable: the allocation order and packing are implementation-defined. Firmware written for one compiler breaks on another. The portable alternative is explicit masks:

\`\`\`c
#define CTRL_EN   (1u << 0)
#define CTRL_MODE(v) (((v) & 0x7u) << 1)
\`\`\`

## Why this is security relevant

A register written without masking can set bits that were never meant to be touched, sometimes unlocking a debug port or clearing a protection flag. \`REG = 0x1;\` is a full-word write: every other bit becomes zero. \`REG |= 0x1;\` preserves them. Confusing the two is a genuine class of hardware vulnerability, and it is one line long.

## Exercise

Find a datasheet with a status register that has write-one-to-clear flags. Write the two-line sequence that clears exactly one flag without disturbing the others.
## Three hazards worth naming

**Read-modify-write.** \`REG |= BIT\` compiles to a load, an OR, and a store. On a peripheral where writing a 1 to a status bit clears it, that store writes back every other bit as it was read, including the one you just cleared. The hardware manual will mention it in a footnote. [[1]]

**\`volatile\` is not atomic.** It stops the compiler caching a value in a register; it does not make a 32-bit access atomic on an 8-bit part, and it does not order two accesses against each other. Use it for memory-mapped registers and for variables a handler writes, and use a barrier when order matters. [[1]]

**Bitfield layout is implementation-defined.** Adjacent bitfields may be packed into the same word in an order the standard does not fix, so a struct of bitfields that matches a register on one compiler may not on another. For hardware, use shifts and masks. [[2]]
`,
    },
    {
      id: "cfw-05",
      sources: ["cwe-190", "cwe-125", "cwe-787"],
      title: "Undefined behaviour that becomes an exploit",
      minutes: 13,
      summary: "Five lines of ordinary C, five vulnerability classes, and what the compiler is allowed to do.",
      body: `Undefined behaviour is not "the compiler picks something reasonable". It is a licence for the optimiser to assume the condition never happens, which is how a bounds check disappears.

**Signed overflow.** \`int\` overflow is UB, so the compiler may assume \`i + 1 > i\` is always true and delete your check. Unsigned arithmetic wraps by definition, so use unsigned for anything that wraps.

**Out-of-bounds indexing.** \`buf[i]\` with no check is the root of most embedded CVEs. The classic shape is a length from the network compared against a buffer size that was computed differently:

\`\`\`c
uint16_t len = ntohs(pkt->len);       /* up to 65535 */
char tmp[256];
memcpy(tmp, pkt->data, len);          /* no comparison at all */
\`\`\`

**Integer truncation.** \`uint8_t n = len;\` silently keeps the low byte. A 0x0100 length becomes zero, passes a \`n > 0\` check, and a later loop writes far past the buffer.

**Off-by-one.** \`for (i = 0; i <= 256; i++)\` on a 256-byte buffer writes one byte past the end. If that byte is a saved frame pointer, the next function return goes somewhere else.

**Use after free.** \`free(p); ... p->field = x;\` On a microcontroller with a simple allocator, the freed block is immediately reusable, so you are writing into whatever was allocated next. Heap metadata corruption is the usual consequence.

## Reading a vulnerability

When you look at a firmware bug, ask in order: where does the length come from, is it validated, is it the same type as the buffer size, and is the copy bounded. Four questions, and they find most of them.

## Exercise

Write the smallest C program you can that a compiler will optimise into something that does not do what the source says. A signed overflow check is the easiest place to start. Then compile at \`-O2\` and read the disassembly.
## The one that gets shipped

\`size_t len = header_len + body_len;\` with both fields from the wire. If the sum wraps, \`len\` is small, the allocation is small, and the copy that follows writes the body past the end of it. This is integer overflow leading directly to heap overflow, and it is the shape of a very large share of real embedded CVEs. [[1]]

The fix is not a bigger integer, it is a check before the arithmetic: reject any length that is already larger than the buffer, then add, then check the result. Two comparisons, in the right order. [[2]]

## Out-of-bounds reads are quieter and just as expensive

A read past the end of a buffer rarely crashes. It returns adjacent memory, which is then written into a log, a packet, or a response, and the attacker gets a memory disclosure without ever touching the control flow. That is why the read family sits at the top of the CWE list year after year. [[3]]

## Why the compiler makes it worse

Because signed overflow is undefined, the optimiser is entitled to assume it never happens and to delete the check you wrote against it. Unsigned overflow is defined and wraps, so the check survives but the value is wrong. Neither behaviour is a compiler bug, and both are why the check belongs before the arithmetic rather than after. [[1]]
`,
    },
  ],
};