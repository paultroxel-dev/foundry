// Programming for hardware security: the C, the assembly, and the tools that
// turn a binary back into something you can read.

export const PROGRAMMING = {
  id: "programming",
  title: "Programming",
  short: "Code",
  accent: "azure",
  dek: "C, memory, assembly and the toolchain: enough to read a firmware image and know what it does.",
  why: "Firmware is C with the safety rails removed. You cannot spot an exploitable bug, patch a check or read a disassembly until the language and the machine model are automatic.",
  modules: [
    {
      id: "c",
      title: "C and the machine",
      dek: "Types, memory and the undefined behaviour that becomes a vulnerability.",
      lessons: [
        {
          id: "source-to-binary",
          title: "From source to a running image",
          minutes: 13,
          summary:
            "Preprocess, compile, assemble, link, load. What each stage does, and where the bugs and secrets hide.",
          body: `## Four stages, not one

\`\`\`
.c --preprocess--> .i --compile--> .s --assemble--> .o --link--> elf --load--> memory
\`\`\`

- **Preprocess** expands \`#include\` and \`#define\`. Nothing is type-checked yet. A macro bug happens here.
- **Compile** turns C into assembly. This is where optimisation changes what your source means.
- **Assemble** turns assembly into object code plus symbols and relocations.
- **Link** joins objects and libraries, resolves symbols, and fixes addresses.

## Why each stage matters to you

**Macros** are text. \`#define SQUARE(x) x*x\` with \`SQUARE(a+1)\` gives \`a+1*a+1\`. Parenthesise everything.

**Optimisation** deletes code it can prove is unused, including a memset meant to wipe a key. That is why \`explicit_bzero\` exists. \`-O2\` also reorders, so timing assumptions in C are usually wrong.

**Linking** decides where things land. A firmware image is usually an ELF with loadable segments that a flashing tool extracts; a raw \`.bin\` is just the bytes. \`readelf -l\` shows the mapping and is the first command on any unknown image.

## Inspecting what you built

\`\`\`bash
file firmware.elf              # architecture, endianness, static/dynamic
readelf -hS firmware.elf       # headers, sections, entry point
readelf -l firmware.elf        # segments: what actually gets loaded
arm-none-eabi-objdump -d fw.elf | head -60
nm -C firmware.elf | grep -i key
strings -n 6 firmware.elf | head
\`\`\`

\`strings\` finds debug messages, URLs and default passwords. \`nm\` finds symbol names left in a non-stripped build. Both are the first two minutes of a firmware assessment.

## Where this bites

A stripped binary still has its code; it lost names, not logic. Entry point plus interrupt vector table is enough to start reading, and the vector table is the fastest way to find \`main\` on a Cortex-M image.`,
          essential: [
            "Four stages: preprocess, compile, assemble, link. Macros expand as text.",
            "Optimisation can delete a key wipe or a timing check — read the generated code.",
            "readelf -l and -S tell you what loads and where; that is step one on any image.",
            "strings and nm find secrets and symbols before you disassemble anything.",
          ],
          skip: "Linker script syntax beyond the memory map, and relocation formats.",
          applies: ["spi-decode"],
        },
        {
          id: "types-and-overflow",
          title: "Types, widths and integer bugs",
          minutes: 14,
          summary:
            "Fixed-width types, implicit conversions, overflow and the four ways a length check gets bypassed.",
          body: `## Widths are a promise the compiler keeps badly

\`int\` is 32 bits on most platforms, 16 on some small MCUs. \`long\` is 32 on Windows and 64 on Linux. Use \`<stdint.h>\`: \`uint8_t\`, \`int32_t\`, \`size_t\`, \`uintptr_t\`. A register map is \`volatile uint32_t *\`, never \`int *\`.

## The conversion rules that bite

When signed and unsigned meet, the signed value converts to unsigned. So:

\`\`\`c
int len = -1;
unsigned int n = 10;
if (len < n) { /* TRUE in intent, but len converts to 4294967295 → FALSE */ }
\`\`\`

Every compiler will warn with \`-Wsign-compare\`; almost nobody enables it. Turn it on.

## Four overflow patterns

\`\`\`c
// 1. multiplication overflow in a size calculation
size = count * sizeof(struct item);        // count huge → wraps small → undersized alloc

// 2. subtraction underflow in a length
payload = total - header;                  // total < header → huge

// 3. truncation on assignment
uint16_t n = read_u32();                   // high half silently discarded

// 4. signed overflow is undefined behaviour
int x = INT_MAX; x += 1;                   // compiler may assume it never happens
\`\`\`

Patterns 1 and 2 are the classic prelude to a heap overflow: an allocation is made too small and the copy uses the original count.

## Checking arithmetic properly

\`\`\`c
if (count > SIZE_MAX / sizeof(struct item)) return -1;
size_t size = count * sizeof(struct item);
\`\`\`

GCC and Clang have \`__builtin_add_overflow\` and friends, which is the honest way. Check before you allocate, not after you copy.

## Where this bites

Casting to silence a warning. A cast is a promise you have checked the range; every cast in a length calculation deserves a comment saying why it is safe.`,
          essential: [
            "Use stdint.h widths everywhere, and size_t for lengths.",
            "Signed meets unsigned → signed converts to unsigned; the check silently inverts.",
            "Multiplication overflow and subtraction underflow are the two preludes to a heap overflow.",
            "Check before allocating with a division test or __builtin_*_overflow.",
          ],
          skip: "The integer conversion rank table, and bit-field portability rules.",
          applies: ["stack-smash", "heap-spray"],
        },
        {
          id: "pointers-and-arrays",
          title: "Pointers, arrays and strings",
          minutes: 14,
          summary:
            "Address arithmetic, the array-pointer equivalence, and why a string function is where the overflow lives.",
          body: `## A pointer is an address with a type

The type tells the compiler how many bytes one step is. \`p + 1\` moves by \`sizeof(*p)\`, not one byte. That single fact explains most pointer confusion.

\`\`\`c
uint32_t *reg = (uint32_t *)0x40021000;
reg[2] = 0x1;             // writes address 0x40021008
\`\`\`

## Arrays decay, and that is the trap

An array name becomes a pointer to its first element in most expressions, so \`sizeof(arr)\` inside a function that took \`arr\` as a parameter gives the pointer size, not the array size. Never compute a bound from \`sizeof\` on a parameter:

\`\`\`c
void fill(char *dst, size_t n) {
  memcpy(dst, src, sizeof(dst));   // WRONG: 4 or 8, not n
}
\`\`\`

## Strings are just arrays with a terminator

C has no string type. A string is bytes up to a \`\\0\`, and every function that assumes one is a candidate for a bug:

\`\`\`c
strcpy(dst, src);        // unbounded
strncpy(dst, src, n);    // may leave dst unterminated
sprintf(buf, "%s", s);   // unbounded
snprintf(buf, sizeof buf, "%s", s);   // the only one you should write
\`\`\`

The unterminated case is its own bug class: the string is "safe" until something reads past the end.

## Pointer provenance

A pointer to memory that has been freed, to a stack frame that returned, or outside its object is undefined behaviour even if the address is valid. In practice this is the primitive behind use-after-free and stack reuse exploits: the bytes are still there, and attacker-controlled data can now occupy them.

## Where this bites

Off-by-one at the terminator. \`snprintf\` needs room for the null; a buffer sized exactly to the string length is one byte short.`,
          essential: [
            "Pointer arithmetic steps by the pointed-to type's size.",
            "An array parameter is a pointer: sizeof it and you get 4 or 8.",
            "Use snprintf and explicit lengths; strcpy/strcat/sprintf are the bug.",
            "A pointer to freed or out-of-object memory is UB even when it still works.",
          ],
          skip: "Pointer-to-member syntax, complex declarators, and restrict semantics.",
          applies: ["stack-smash", "heap-spray"],
        },
        {
          id: "memory-layout",
          title: "Stack, heap, BSS and the map of a process",
          minutes: 15,
          summary:
            "Where each kind of data lives, what a stack frame looks like, and why the layout decides the exploit.",
          body: `## The segments

\`\`\`
high addresses
  stack     local variables, return addresses, grows down
  ...
  heap      malloc'd memory, grows up
  .bss      zero-initialised globals
  .data     initialised globals
  .rodata   constants, strings
  .text     code (read + execute)
low addresses
\`\`\`

On an MCU there is no MMU and often no heap worth using: globals are at fixed addresses in SRAM and the stack is a fixed-size region at the top of RAM. A stack overflow on a Cortex-M does not corrupt the heap, it walks off into whatever is below and the part faults or silently scribbles.

## A stack frame

Calling a function pushes arguments (or puts them in registers), a return address, the saved frame pointer, then locals. On x86-64 the return address sits just above the locals, so a buffer overflow in a local can overwrite it. That is the entire mechanism of the classic stack smash.

\`\`\`
[ ... caller frame ... ]
[ return address      ]  <- overwritten by a long copy
[ saved rbp           ]
[ local buffer[64]    ]  <- the copy starts here and runs upward
\`\`\`

## Why heap exploits are different

The heap has no return addresses to overwrite. It has metadata — chunk sizes, free lists, pointers — and corrupting that metadata gives you a write primitive that lands anywhere. Every heap technique is a way of turning metadata corruption into control.

## Reading a memory map

\`\`\`bash
cat /proc/self/maps          # Linux: what is mapped and with what permissions
readelf -l fw.elf            # firmware: load segments and addresses
\`\`\`

If a region is \`rwx\`, that is a finding. If a firmware section is writable and executable, that is the same finding on a smaller machine.

## Where this bites

Assuming the stack grows a particular way, or that locals are laid out in declaration order. Optimisation reorders and removes them. Read the disassembly, not the source, when a bug depends on layout.`,
          essential: [
            "stack grows down, heap grows up, code and constants sit low.",
            "A stack frame holds locals then the saved return address above them.",
            "Stack overflow → return address; heap overflow → metadata → arbitrary write.",
            "Check maps for rwx regions; on firmware, look for writable+executable sections.",
          ],
          skip: "Page-table internals, ASLR implementation, and allocator tuning.",
          applies: ["stack-smash", "heap-spray"],
        },
        {
          id: "structs-endianness",
          title: "Structs, unions, packing and endianness",
          minutes: 12,
          summary:
            "How the compiler lays out a struct, why a register map needs packed, and which byte comes first.",
          body: `## Padding is not optional

The compiler aligns members to their natural boundary, inserting padding:

\`\`\`c
struct { uint8_t a; uint32_t b; uint8_t c; };   // sizeof == 12, not 6
\`\`\`

That is fine for RAM and fatal for a register map or a wire format, where offsets are defined by a datasheet. \`__attribute__((packed))\` removes the padding, at the cost of unaligned accesses which fault on some architectures and are slow on most.

## Unions are type punning

\`\`\`c
union { uint32_t word; uint8_t bytes[4]; } u;
u.word = 0x11223344;
// u.bytes[0] is 0x44 on little-endian, 0x11 on big-endian
\`\`\`

This is the fastest way to see endianness, and also a legitimate way to split a word into fields. It is not portable across endianness and you must know which one your target is.

## Endianness

Little-endian stores the least significant byte first. ARM is bi-endian but almost always little; AVR, x86, RISC-V are little; some network protocols and a few DSPs are big. When you read a capture:

\`\`\`
bytes on the wire: 00 01 02 03
little-endian u32: 0x03020100
big-endian u32:    0x00010203
\`\`\`

Getting this wrong turns a plausible address into an impossible one, which is a good sanity check: if a parsed pointer looks like garbage, suspect byte order before suspecting the target.

## Register maps

\`\`\`c
typedef struct {
  volatile uint32_t CR;      // offset 0x00
  volatile uint32_t SR;      // offset 0x04
  volatile uint32_t DR;      // offset 0x08
} uart_t;
#define UART1 ((uart_t *)0x40011000)
\`\`\`

With \`volatile\` and correct offsets, this is exactly what the datasheet describes. Without \`volatile\`, the compiler may cache the status register in a loop and never see the flag change.

## Where this bites

\`sizeof(struct)\` on a wire format. Always \`offsetof\` or a static assert when the layout is a protocol.`,
          essential: [
            "Structs get padding; register maps and wire formats need packed layouts or explicit offsets.",
            "Unions reveal endianness and split words into fields.",
            "Most targets are little-endian; a nonsense parsed address is usually byte order.",
            "volatile is mandatory for memory-mapped registers.",
          ],
          skip: "Bit-field packing rules across compilers, and alignas beyond alignment of 8.",
          applies: ["spi-decode"],
        },
        {
          id: "bit-manipulation",
          title: "Bit manipulation and masks",
          minutes: 12,
          summary:
            "Set, clear, toggle and test bits, plus the shifts that go wrong. The daily language of register work.",
          body: `## The four operations

\`\`\`c
x |=  (1u << n);        // set bit n
x &= ~(1u << n);        // clear bit n
x ^=  (1u << n);        // toggle bit n
if (x & (1u << n)) {}   // test bit n
\`\`\`

Add \`1u\` and \`1ul\` to shifts: \`1 << 31\` is signed overflow, \`1u << 31\` is not.

## Fields, not just bits

\`\`\`c
#define FIELD_POS   4
#define FIELD_MASK  (0xFu << FIELD_POS)

x = (x & ~FIELD_MASK) | ((value << FIELD_POS) & FIELD_MASK);
value = (x & FIELD_MASK) >> FIELD_POS;
\`\`\`

The double mask looks paranoid and is not: it protects against a caller passing a value wider than the field, which would corrupt the neighbouring bits. Every HAL you have ever used does this.

## Shifts that go wrong

- **Shift by the width.** \`x << 32\` on a 32-bit type is undefined; on x86 the shift count is taken mod 32, so you get \`x << 0\` and a silent bug.
- **Arithmetic right shift** of a negative signed value copies the sign bit; whether that is what you want depends on the algorithm.
- **Sign extension** when promoting a small type: \`(uint8_t)0xFF\` widened to \`int\` is 255, but \`(int8_t)0xFF\` widened is -1.

## Bit hacks worth recognising

\`\`\`c
x & (x - 1)        // clears the lowest set bit; zero means power of two
x & -x             // isolates the lowest set bit
__builtin_popcount(x)   // number of set bits, one instruction on most targets
\`\`\`

Hamming weight — the count of set bits — is not an academic curiosity. It is the leakage model in half the side-channel literature, because CMOS power tracks the number of bits that switch.

## Where this bites

Byte order inside a word. \`x >> 24\` is the top byte of the value, not the first byte on the wire.`,
          essential: [
            "|=, &=~, ^=, & for set, clear, toggle, test. Always 1u for shifts.",
            "Mask twice when writing a field: value shifted and masked, field cleared and masked.",
            "Shifting by the type width is undefined and silently becomes a no-op on x86.",
            "Hamming weight is the standard leakage model: bits set, not value magnitude.",
          ],
          skip: "Bit-twiddling puzzles (reverse bits, next permutation) beyond recognising them.",
          applies: ["power-trace-cpa", "spi-decode"],
        },
        {
          id: "embedded-c",
          title: "Embedded C: volatile, static, interrupts",
          minutes: 14,
          summary:
            "The five keywords that change behaviour on a microcontroller, and the concurrency you get for free.",
          body: `## volatile

Tells the compiler the value can change outside the program's control, so every access must actually touch memory. Required for:

- memory-mapped registers (\`*(volatile uint32_t *)0x40011000\`)
- variables written by an interrupt handler and read by \`main\`
- busy-wait loops on a status flag

It does **not** make anything atomic or thread-safe. It only prevents caching and reordering with respect to other volatiles.

## static

Three different meanings, which is why it confuses people:

\`\`\`c
static int counter;              // file scope: internal linkage, invisible to other files
void f(void) { static int n; }   // function scope: persists across calls, initialised once
static void helper(void);        // internal linkage for a function
\`\`\`

On an MCU, a \`static\` local is a cheap way to keep state without a global, and a cheap way to create a reentrancy bug if an interrupt also calls the function.

## const, inline, register

\`const\` is a promise the compiler may act on and place in flash. \`inline\` is a hint. \`register\` is ignored by every modern compiler; do not use it.

## Interrupts are threads you did not ask for

An ISR can run between any two instructions. Rules that keep this sane:

- Keep ISRs short: set a flag, push to a ring buffer, return.
- Any variable shared with an ISR is \`volatile\`, and any multi-byte update needs a critical section or an atomic.
- Never call a blocking function from an ISR.
- Clear the interrupt flag before returning, or you re-enter immediately.

\`\`\`c
volatile uint8_t rx_ready;
void USART1_IRQHandler(void) {
  rx_byte = USART1->DR;       // reading DR clears the flag on STM32
  rx_ready = 1;
}
\`\`\`

## Where this bites

\`volatile\` and optimisation. A "fixed" race that disappears at \`-O0\` and returns at \`-O2\` is almost always a missing \`volatile\` or a missing critical section, not a compiler bug.`,
          essential: [
            "volatile = always touch memory; it is not atomic and not thread-safe.",
            "static means internal linkage at file scope and persistent storage in a function.",
            "Any ISR-shared variable is volatile, and multi-byte updates need a critical section.",
            "Keep ISRs to a flag and a buffer; never block inside one.",
          ],
          skip: "Attribute extensions, section placement pragmas, and compiler-specific intrinsics.",
          applies: ["uart-timing", "jtag-discovery"],
        },
      ],
    },
    {
      id: "machine",
      title: "The machine and the tools",
      dek: "Reading what the compiler produced, and driving the tools that show you it.",
      lessons: [
        {
          id: "reading-assembly",
          title: "Reading disassembly",
          minutes: 16,
          summary:
            "Registers, the stack, calling conventions and the handful of instruction shapes that make up almost all code.",
          body: `## Start with the shapes

Real disassembly looks enormous and is mostly five patterns:

\`\`\`
load/store      ldr r0, [r1, #4]      mov rax, [rbp-0x8]
arithmetic      add r0, r0, #1        lea rax, [rip+0x2f1]
compare/branch  cmp r0, #0 / beq ...  cmp eax, 1 / jne ...
call/return     bl foo / bx lr        call foo / ret
move            mov r1, r0            mov edi, eax
\`\`\`

Everything else is an optimisation of those. Read a function by finding its branches and its calls, then fill in.

## Registers

**ARM Cortex-M (Thumb)**: r0–r3 arguments and scratch, r4–r11 callee-saved, r12 scratch, r13 stack pointer, r14 link register, r15 program counter. The return address is in lr, not on the stack, which is why a stack overflow on Cortex-M does not immediately redirect execution the way it does on x86.

**x86-64 (System V)**: rdi, rsi, rdx, rcx, r8, r9 are arguments; rax is the return value; rsp and rbp frame the stack; the return address is on the stack at \`[rsp]\`.

## Calling convention in one picture

\`\`\`
x86-64                     Cortex-M
push args beyond 6         r0-r3 args, rest on stack
call → pushes ret addr     bl → lr = return address
prologue: push rbp; mov rbp,rsp     push {r4, lr}
epilogue: leave; ret                 pop {r4, pc}
\`\`\`

Recognising a prologue is how you find function boundaries in a stripped binary.

## Finding the interesting function

- Look for calls to \`memcpy\`, \`strcpy\`, \`malloc\` — imported symbols often survive stripping.
- Look for comparisons against constants: a length check is a \`cmp\` and a conditional branch.
- Look for the string you found with \`strings\` and follow the cross-reference backwards.
- On Cortex-M, the vector table at address 0 lists every ISR; the reset handler leads to the startup code and then \`main\`.

## Where this bites

Trusting the decompiler over the assembly. A decompiler guesses types; when a check looks absent in the C output, read the instructions before concluding the vulnerability is real.`,
          essential: [
            "Five shapes cover most code: load/store, arithmetic, compare/branch, call, move.",
            "ARM passes args in r0-r3 and returns via lr; x86-64 uses rdi/rsi/rdx and the stack.",
            "Function boundaries are prologues; imports and string xrefs are your entry points.",
            "Confirm in assembly what the decompiler claims; it guesses types and misses checks.",
          ],
          skip: "SIMD/NEON instruction sets, x87 floating point, and obscure flag semantics.",
          applies: ["jtag-discovery", "stack-smash"],
        },
        {
          id: "debuggers",
          title: "Debuggers, breakpoints and cores",
          minutes: 15,
          summary:
            "GDB and OpenOCD in practice: breakpoints, watchpoints, stepping into firmware, and reading a crash dump.",
          body: `## What a debugger actually is

A debugger is a process that controls another process through the OS (ptrace) or through a hardware probe (SWD/JTAG). Breakpoints are either a software instruction replaced in memory or a hardware comparator. Knowing which tells you why a breakpoint in flash "did not work": you cannot write to flash, so you need a hardware breakpoint unit.

## The commands you will use

\`\`\`bash
gdb ./target
(gdb) break *main+42          # address, not symbol
(gdb) break check_password    # symbol
(gdb) watch *(int*)0x20001000 # data breakpoint: stop when it changes
(gdb) run < input.txt
(gdb) info registers
(gdb) x/16xb $rsp             # examine 16 bytes of stack
(gdb) disassemble /m main     # mixed source and asm
(gdb) bt                      # backtrace
\`\`\`

\`watch\` is the underrated one: it finds where a variable is written without reading a single line of code.

## Firmware

\`\`\`bash
openocd -f interface/stlink.cfg -f target/stm32f4x.cfg
# in another terminal
gdb-multiarch firmware.elf -ex 'target extended-remote :3333'
\`\`\`

Then \`monitor reset halt\`, \`load\`, \`break main\`, \`continue\`. OpenOCD's \`monitor\` commands reach the probe: reset, halt, flash write, and reading memory that the program itself cannot reach.

## Reading a crash

A hard fault on Cortex-M gives you a stacked frame: r0-r3, r12, lr, pc, xpsr at the stack pointer. Dump those seven words and you have the faulting instruction address (pc) and the return address (lr). Decode the fault status registers (CFSR, HFSR) before guessing: they tell you bus fault, memory fault or undefined instruction.

On Linux, a core file plus \`gdb ./target core\` and \`bt\` gives the same answer, plus \`info locals\` if debug info survived.

## Where this bites

Debugging a target whose clocks or power are wrong. If the probe cannot halt the core, that is a hardware problem, not a GDB one.`,
          essential: [
            "Software breakpoints write memory; flash needs hardware breakpoints.",
            "watch stops when data changes — the fastest way to find who writes a value.",
            "OpenOCD monitor commands reach the probe: reset, halt, flash, raw memory reads.",
            "A Cortex-M hard fault hands you pc and lr in the stacked frame; read CFSR before guessing.",
          ],
          skip: "Conditional breakpoint scripting, Python GDB extensions and time-travel debugging.",
          applies: ["jtag-discovery", "uart-timing"],
        },
        {
          id: "python-analysis",
          title: "Python for analysis",
          minutes: 13,
          summary:
            "Reading binary data, computing statistics over thousands of traces, and automating a bench sweep.",
          body: `## Why Python

You need to parse a hex dump, compute a correlation over 50,000 traces and plot the result before lunch. Python plus NumPy does that in twenty lines. It is the lingua franca of every side-channel and reversing notebook you will find.

## Bytes are not text

\`\`\`python
data = open("fw.bin", "rb").read()
data[:4].hex()                      # '7f454c46'
int.from_bytes(data[4:8], "little") # 0x0102...
for i in range(0, 16, 4):
    print(data[i:i+4].hex(" "))
\`\`\`

Opening in text mode corrupts everything. \`struct.unpack\` is the typed version and worth learning for repeated records.

## Statistics without a library fight

\`\`\`python
import numpy as np
traces = np.load("traces.npy")        # shape (N, samples)
model  = np.array(guess_hamming)      # shape (N,)
m = model - model.mean()
t = traces - traces.mean(axis=0)
num = (t * m[:, None]).sum(axis=0)
den = np.sqrt((t**2).sum(axis=0) * (m**2).sum())
corr = num / den                      # one correlation per sample
\`\`\`

That is CPA for one key guess. Wrap it in a loop over 256 guesses and you have the lab.

## Automation

\`pyserial\` for a console, \`pyvisa\` for instruments, \`subprocess\` for the toolchain. The pattern that matters: log every parameter of every run, because a sweep you cannot reconstruct is a sweep you will repeat.

\`\`\`python
for width in range(100, 1200, 50):
    for offset in range(0, 2000, 100):
        run(width=width, offset=offset)   # log both, always
\`\`\`

## Where this bites

Loading 50,000 × 5,000 traces as float64 is 2 GB. Use \`float32\` or \`np.memmap\`, and reduce along an axis before allocating anything else.`,
          essential: [
            "Open binaries in 'rb' and use .hex() and int.from_bytes; text mode corrupts data.",
            "NumPy vectorises the correlation over samples — no per-sample Python loop.",
            "Log every parameter of a sweep or you cannot reproduce a result.",
            "float64 traces are enormous; use float32 or memmap.",
          ],
          skip: "Pandas for time series, matplotlib styling, and Jupyter beyond running cells.",
          applies: ["power-trace-cpa", "glitch-window"],
        },
        {
          id: "shell-toolchain",
          title: "Shell and the binutils you actually use",
          minutes: 12,
          summary:
            "objdump, readelf, strings, nm, xxd, dd, hexdump and the pipelines that answer questions in one line.",
          body: `## The ten commands

\`\`\`bash
file fw.bin                     # what is this
xxd fw.bin | head               # hex + ascii, the default view
xxd -s 0x1000 -l 64 fw.bin      # slice at an offset
strings -n 6 -t x fw.bin        # printable runs with offsets
readelf -hS fw.elf              # sections and entry
objdump -d -M intel fw.elf      # disassemble
nm -n fw.elf                    # symbols by address
binwalk fw.bin                  # find embedded filesystems
dd if=fw.bin of=part.bin bs=1 skip=$((0x4000)) count=$((0x2000))
sha256sum fw.bin                # prove you analysed what you say you did
\`\`\`

## Pipelines worth memorising

\`\`\`bash
# every string with its file offset, sorted by offset
strings -t x -n 5 fw.bin | sort -k1,1

# find a byte pattern: the UART init sequence 8N1 at 115200
xxd -p fw.bin | tr -d '\\n' | grep -o -b '0000c201'

# compare two firmware versions and see what changed
cmp -l old.bin new.bin | head -40

# carve everything that looks like gzip
binwalk -e fw.bin
\`\`\`

## Scripting the loop

\`\`\`bash
for f in samples/*.bin; do
  echo "== $f"
  strings -n 8 "$f" | grep -iE 'pass|key|token|admin' | head -5
done
\`\`\`

That four-line loop over a directory of dumps is a real assessment technique, not a toy.

## Where this bites

\`dd\` block sizes. \`bs=1\` is correct and slow; on a 16 MB image use \`bs=4k skip=... count=...\` with aligned offsets, or you will think the tool has hung.`,
          essential: [
            "xxd, strings -t x, readelf, objdump, nm and sha256sum cover most first-contact questions.",
            "strings with offsets plus sort gives you a map of the image's text.",
            "binwalk finds embedded filesystems; dd carves the region you care about.",
            "A loop over a directory of dumps finds the same secret in fifty devices.",
          ],
          skip: "awk/sed mastery, process substitution tricks, and shell portability.",
          applies: ["spi-decode"],
        },
      ],
    },
  ],
};