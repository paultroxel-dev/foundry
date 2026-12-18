// The C programming course — Programming track. Poured in batches; this first
// commit ships c-01..c-04. Judge drills attach per lesson via ::widget
// directives; the course-end ladder ships with c-12.

export default {
  id: "c",
  track: "programming",
  title: "C on the Metal",
  short: "C",
  blurb:
    "The language firmware is actually written in. Fixed-width types, pointers, masks and a real binary parser — built from hello world to TLV frames, one runnable drill at a time.",
  level: "Beginner",
  icon: "binary",
  accent: "mint",
  prereq: "Linux CLI (recommended)",
  lessons: [
    {
      id: "c-01",
      title: "From text to binary: what gcc actually does",
      minutes: 25,
      summary:
        "Preprocess, compile, assemble, link — the four acts of turning your text into a program, and how to watch each one happen on your own machine.",
      sources: ["knr-c", "cppreference", "gcc-docs"],
      body: `You have written C before — functions were your ceiling in C I. This course starts at the floor and rebuilds it, because hardware security work demands you understand what happens *between* typing code and seeing output. The first secret: your C file never "runs." It is transformed, stage by stage, into something the CPU can chew.

## The four acts

When you type \`gcc hello.c -o hello\`, you are launching a pipeline of four distinct programs, each passing its output to the next: [[1]]

1. **Preprocessor** — the \`#\` lines. \`#include <stdio.h>\` is literally find-and-replace: the preprocessor pastes the entire text of stdio.h into your file at that spot. No type checking, no compiling — just text surgery. You can see the result yourself: \`gcc -E hello.c\` dumps the expanded text to your terminal.
2. **Compiler** — the transformation of C into assembly for your exact CPU. This is where your syntax errors are caught, your types checked, your optimizations chosen. \`gcc -S hello.c\` stops here and leaves hello.s — readable assembly, which later in this course you will read like a native language.
3. **Assembler** — assembly text into machine bytes. \`gcc -c hello.c\` produces hello.o, an *object file*: real machine code for the functions you wrote, but with holes where library calls and other-file functions go.
4. **Linker** — the hole-filler. It stitches your object file together with the standard library implementations and writes the final executable. \`printf\` does not exist until this step; until linking, it is a promise.

::widget bitfield::

Most tutorials blur this into "compiling." Hardware security people cannot afford the blur, because each stage is a place things go wrong — and a place exploits can live. Preprocessor abuse is a vulnerability class of its own. Miscompiled code is a research topic. Linked libraries are an attack surface. You will meet all of these later; today you learn to *watch the acts happen*.

## Watching it happen

Try this on your machine — and yes, actually typing these matters for your fingers, not just your eyes:

\`\`\`
gcc -E hello.c | wc -l     # count preprocessed lines — thousands
gcc -S hello.c             # open hello.s: your code, as assembly
gcc -c hello.c             # hello.o: machine code with holes
file hello.o                # "relocatable" — the linker's raw material
gcc hello.c -o hello        # all four acts, one command
\`\`\`

The jump from a ~10-line source file to thousands of preprocessed lines surprises everyone the first time. That expansion *is* what the compiler actually sees — not your tidy file, but a mountain of declarations your code sits on top of. [[2]]

## Hello, world — read for comprehension now

The classic, annotated line by line, because every token earns its place:

\`\`\`c
#include <stdio.h>   /* paste stdio.h here: declares printf */

int main(void) {     /* the entry point: returns a status to the OS */
    printf("hello, hardware\\n");   /* \\n: newline, or your prompt sticks */
    return 0;        /* 0 = success; nonzero codes are how scripts detect failure */
}
\`\`\`

Three facts people learn late, so you learn them now: \`main\` returns \`int\` because the *operating system* reads that value — \`echo $?\` after running any program shows you the last exit status in your shell. \`printf\` returns a value too (the character count), which almost nobody checks — the start of a long theme: in C, return values are for *you* to check, and \`scanf\` and friends punish those who do not. And \`"\\n"\` is one character, not two — the backslash is an escape that modifies the next character, your first taste of C's love of dense notation. [[1]]

::widget drill-c-toolchain-1::

## Why the bench cares

On your bench, "compile" is rarely one command. Cross-compilation — building on your x86 laptop *for* an ARM Cortex target — uses the same four acts with a different toolchain name (\`arm-none-eabi-gcc\`), and firmware engineers argue about compilers the way electricians argue about multimeters. When you flash a board later, the file you flash was born from these exact stages, minus the final linking act: firmware often links itself into a fixed memory address and stops there. The mental model you built today — *text, expanded text, assembly, object, executable* — is the map you will use the rest of this course.`,
    },
    {
      id: "c-02",
      title: "Types, widths, and why int betrays you",
      minutes: 30,
      summary:
        "int is a lie of convenience: fixed-width types from stdint.h, hex notation as a first language, and the mask operation hardware people use ten times a day.",
      sources: ["knr-c", "cppreference"],
      body: `In mathematics, a number is a number. In C, a number *lives somewhere* — it occupies bytes, real physical bytes, and the number of bytes decides what it can hold. This lesson is about widths, and it is the single most load-bearing concept in the entire course. Hardware security work is constant width-thinking: an address is 32 bits here, 64 there; a register field is 3 bits wide; a flash page is 256 bytes and overflowing it corrupts its neighbor.

## int is a promise nobody signed

The C standard makes a guarantee about \`int\` so vague it is nearly useless: *at least 16 bits*. On your laptop it is probably 32; on a small microcontroller it might be 16. Code that assumes more than the standard promises is code that works on your desk and fails on somebody's target — the exact genre of surprise this academy exists to kill. [[1]]

The fix is \`<stdint.h>\`, the fixed-width types, and they should be your default vocabulary in every program you write from today forward:

::widget bitfield::

- \`uint8_t\` / \`int8_t\` — exactly 8 bits, unsigned or signed
- \`uint16_t\` / \`int16_t\` — exactly 16 bits
- \`uint32_t\` / \`int32_t\` — exactly 32 bits
- \`uint64_t\` / \`int64_t\` — exactly 64 bits

When you read a datasheet — and you have already read a real one, the W25Q128JV — every register, every address, every page size is stated in bits and bytes. The datasheet speaks stdint. Meeting the hardware halfway by writing your code in the same widths is not style; it is the contract that keeps your shifts, your masks, and your struct layouts aligned with the silicon.

## Hex is the native language

You already met hex in the low-byte drill context, and now we make it formal. One hex digit = exactly 4 bits = one *nibble*. Two hex digits = one byte. This is why hardware people think in hex: it is binary with better handwriting. \`0xFF\` is eight 1-bits. \`0x10\` is 16, and the fact that it does not look like ten is *good* — it reminds you this is bit-pattern 00010000, not a count. Datasheets, memory dumps, and protocol captures all speak hex; fluency is assumed from here forward. [[2]]

## The mask: your first real tool

To keep only the low byte of a wider value: AND it with \`0xFF\`.

\`\`\`c
uint32_t value = 0xDEADBEEF;
uint8_t  low   = value & 0xFFu;      /* 0xEF — everything above bit 7 wiped */
\`\`\`

Why does AND do that? Write both in binary and AND them column by column: any bit AND 0 is 0 (gone), any bit AND 1 is itself (kept). \`0xFF\` is eight "keep" switches and, above bit 7, implicit infinitely many "kill" switches. Masking is not an advanced trick — it is the load-bearing operation of register manipulation, protocol parsing, and every exploit technique that manipulates packed fields. You will perform it thousands of times.

::widget drill-c-types-1::

## Signed, unsigned, and the trap between them

A byte holds 256 patterns. What the patterns *mean* is a signing convention: unsigned reads them as 0-255, signed uses two's complement and reads them as -128 to 127. The same bits, two interpretations — and C lets you flip between them with casts, silently, any time. \`0xFF\` as a \`uint8_t\` is 255. The same byte as an \`int8_t\` is -1. Nobody warns you at runtime; the bits do not change, only the reading. [[1]]

This is why the sign-extend drill below is worth your fingers: converting a signed byte into a wider value must copy the sign upward (all the new high bits become copies of bit 7), or your -1 mysteriously becomes 255 and a comparison somewhere quietly fails.

::widget drill-c-types-2::

When in doubt, be explicit. Signedness mismatches are a top-tier source of real vulnerabilities — the comparison \`if (byte == 0xFF)\` is famously never true when \`byte\` is a signed char that can only reach 127, and whole CVE families descend from that one-line genre of mistake.`,
    },
    {
      id: "c-03",
      title: "Control flow: if, switch, while — and what the hardware wants",
      minutes: 28,
      summary:
        "Branches and loops with bench discipline: switch as a jump table, the loop that reads hardware until it is ready, and how the while loop becomes a busy-wait.",
      sources: ["knr-c", "cppreference"],
      body: `Every program so far has run straight downhill. Real programs decide, retry, and repeat — and on a microcontroller, control flow patterns are *physical*: loops become busy-waits, branches become timing. This lesson is standard C control flow, taught with one eye on the metal.

## if, and the comparison that lies

\`\`\`c
if (status & 0x02) {
    /* bit 1 of the status register is set */
}
\`\`\`

Notice what that condition does NOT say: it does not compare to 1. \`status & 0x02\` yields the masked bits themselves (here, either 0x02 or 0), and any nonzero value is true in C. Testing a *bit* is mask-and-truthiness, the idiom you will type forever — \`status & mask\` inside the if, the result used as the condition. Comparing \`== 1\` is a classic beginner bug, because the masked result is 2, not 1. [[1]]

## switch: the branch that scales

\`\`\`c
switch (opcode & 0x0F) {
    case 0x0: handle_nop(); break;
    case 0x1: handle_load(); break;
    default:   handle_bad_opcode(opcode);
}
\`\`\`

The C teacher's warning is real — forgetting \`break\` falls through to the next case — but the hardware framing is richer: a dense switch is often compiled into a *jump table*, a lookup of jump targets indexed by the value, one memory access to dispatch anywhere. That is why command parsers, opcode dispatchers, and UART protocol handlers are written as switches, and it foreshadows your assembly lessons, where the same pattern appears as a computed jump.

::widget match::

## while: the loop that watches hardware

The single most idiomatic embedded loop in existence polls a status bit until the hardware is ready:

\`\`\`c
while (!(UART_STATUS & TX_READY)) {
    /* spin — the transmitter is busy */
}
\`\`\`

The hardware sets a bit when it can accept another byte; your code spins reading it. This *busy-wait* is simple, correct, and profligate — it burns CPU doing nothing, which is fine here, fatal there. Later courses treat these loops as attack surface (timing!), but today, learn the shape: read-status, mask, invert, loop. It appears in datasheets' pseudocode almost verbatim. [[2]]

\`\`\`c
for (uint32_t i = 0; i < page_size; i += 4) {
    flash_word_program(addr + i, data);
}
\`\`\`

And note the loop counter: \`uint32_t i\`, because indexes and addresses are the same species — unsigned. The signed \`int i\` habit causes real trouble at the 2-gigabyte boundary, and signed overflow is *undefined behavior* in C: the compiler is entitled to do anything, including delete your loop. Unsigned overflow, by contrast, is defined and wraps — one of the quiet reasons systems code prefers unsigned. [[1]]

::widget drill-c-control-1::

## Truthiness tables

Memorize what C counts as false: zero, in every costume — \`0\`, \`0.0\`, \`'\\0'\`, a null pointer. Everything else is true, including negative numbers. Combined with masks, you get the compact register idiom above; combined with pointers, you get the C world's most common loop condition: the null-terminated pattern, which strings use and which Lesson 9 dissects on the bench.`,
    },
    {
      id: "c-04",
      title: "Functions, prototypes, and the stack frame",
      minutes: 32,
      summary:
        "How a call actually works: frame layout, locals living and dying, why prototypes exist, and the calling-convention handshake the ABI dictates.",
      sources: ["knr-c", "cppreference"],
      body: `You finished C I with functions as your ceiling. This lesson lifts it: not the syntax — you know that — but what a call *is* on the machine, because hardware security lives in that layer. Vulnerabilities like stack overflows are functions-as-machinery gone wrong.

## The prototype as a promise

\`\`\`c
uint16_t pack_flags(uint8_t enable, uint8_t mode, uint8_t trigger);
\`\`\`

A prototype declares a promise before the definition arrives: here is the argument count and the return type. Before C99, C famously *guaranteed* nothing — calling an undeclared function assumed \`int\` returns, and chaos followed silently. Modern compilers warn (and newer standards forbid), but the *reason* prototypes exist is the ABI — the calling convention that says: arguments go in registers r0-r3 in order, then the stack; the return value comes back in r0; caller cleans up. Both sides must agree, or the function call is two programs shouting past each other. [[1]]

## The stack frame, lived

When \`main\` calls \`read_sensor(port)\`, the machine:

1. Places the argument where the ABI says it goes (a register, usually).
2. Pushes the *return address* — the memory location to resume at.
3. Moves the stack pointer down to make room and lays out the frame: saved registers, the return address bookkeeping, and your *local* variables.

Locals are the frame's tenants — they exist because the stack pointer moved, and when the function returns, the pointer moves back and they are gone. Not freed politely: *abandoned*. The memory still holds their bytes; nothing marks them invalid. Dereference a pointer to a dead local and you read whatever moved in since. The compiler helps you only if you ask nicely (\`-Wall\`), and not always even then.

\`\`\`c
uint8_t *dangerous(void) {
    uint8_t local = 0xAA;
    return &local;      /* returns an address into a dead frame */
}
\`\`\`

Every stack-smashing exploit in history is a variation on "too much data written into the frame's local area" — overflowing a local buffer backward toward that saved return address, so that when the function returns, the CPU resumes into attacker bytes. You will perform a controlled version of exactly this in the exploitation units later. Today: know the frame, know the return address lives there, know locals are mortal. [[2]]

::widget ask::

## Passing by value, always

C has exactly one argument rule: *copy*. \`void tweak(uint8_t x)\` receives a copy; changing it changes nothing upstream. To let a function affect your data, you pass the *address* of it — which is the entire motivation for pointers, next lesson's subject, and the reason C programs are full of the \`&\` operator at call sites.

\`\`\`c
void set_low_byte(uint32_t *word, uint8_t byte) {
    *word = (*word & ~0xFFu) | byte;
}
\`\`\`

Read that function slowly — it is tomorrow's whole lesson compressed to three lines. \`word\` is not a number, it is the *address of* a number. \`*word\` follows the address to the number itself. The function writes through the address: caller's variable changed, no copy made. And notice the register idiom: clear the low byte with \`~0xFFu\` (the inverse mask), set the new one with OR.

::widget drill-c-functions-1::

## Scope, lifetime, and where things live

Three storage classes matter on the bench: *locals* (stack frame, die at return), *globals and statics* (fixed address, live for the program's whole run, initialized data lives in the binary), and *heap* (claimed with malloc, Lesson 11's subject). In embedded work, globals at fixed addresses are the norm — the linker assigns them real, inspectable locations you can find in the .map file, and hardware registers themselves are just globals at magic addresses. The frame-versus-global distinction also drives the attack: locals are corruptible by overflow, globals are visible to any code that names them, and both have torn real firmware apart. [[1]]`,
    },

    {
      id: "c-05",
      title: "Arrays, memory layout, and the great decay",
      minutes: 30,
      summary:
        "Where values actually live in RAM: contiguous elements, indexing as base-plus-offset-times-width, and the moment an array name stops being an array.",
      sources: ["knr-c", "cppreference", "gcc-docs"],
      body: `Functions gave you frames. Now go one floor down: the array, C's only real container, and the closest thing programming has to a row of labeled drawer slots in physical memory. This is the lesson where pointers stop being abstract — because an array already is one, hiding in plain sight.

## Contiguous means what it says

\`uint8_t buf[4] = {0xDE, 0xAD, 0xBE, 0xEF};\`

That line asks the compiler for four bytes, **side by side**, no gaps. Not four pointers to four values: four values, touching. On the bench this is not negotiable: a flash page is a contiguous array of 256 bytes. A UART ring buffer is an array with a read finger and a write finger chasing each other through it. Datasheet register maps are arrays of volatile addresses. When you picture an array, picture real physical locations — because the CPU does. [[1]]

::widget bitfield::

## Indexing is arithmetic, not magic

\`buf[3]\` does not mean "the fourth drawer by name." It means: start address of the array, plus three times the width of one element, read that many bytes. Draw it: if \`buf\` starts at 0x2000_0000, \`buf[3]\` is the byte AT 0x2000_0003. Same width, same stride, every step.

That is why C numbers arrays from zero — the zeroth element is "zero steps from the start" — and why \`buf[n]\` on an n-element array walks off the end into whatever lives at address \`start + n\`: there is no fence, just the next memory cell. The famous Heartbleed bug is this sentence with consequences. [[3]]

## sizeof honesty — and where it dies

Where the array is declared and lives, sizeof tells the truth:

\`\`\`
sizeof(buf)           /* 4  — total bytes */
sizeof(buf[0])        /* 1  — one element */
sizeof(buf) / sizeof(buf[0])   /* 4 — element count, the classic idiom */
\`\`\`

## The great decay

Now the trap that generations of C programmers hit: **pass the array anywhere, and it stops being an array.**

\`\`\`c
void take(uint8_t b[4]) {
    sizeof(b);    /* 8 on a 64-bit machine: a POINTER'S size, not the array's */
}
\`\`\`

The \`[4]\` in the parameter is decorative — the compiler reads \`uint8_t *b\`. Inside \`take\`, \`sizeof(b)\` reports the pointer's width, and the element count is simply gone. This is "decaying to a pointer": the array name, at almost every use, quietly becomes "address of the first element."

The consequence is a C law you already saw in c-04 and now get to enforce: **you cannot ask an array how big it is; you must pass the size beside it, every single time.** Buffer parsing functions like \`memcpy(dst, src, len)\` take the length as an explicit argument for exactly this reason — \`src\` cannot know its own size anymore. [[2]]

::widget ask::

## Fill it, walk it, sum it

The classic trio of array operations, done the bench way — read real bytes, count them, add them up:

\`\`\`c
uint8_t flash[8];
for (uint32_t i = 0; i < 8; i++) {
    if (scanf("%hhx", &flash[i]) != 1) return 1;   /* read 8 hex bytes */
}
uint32_t sum = 0;
for (uint32_t i = 0; i < 8; i++) sum += flash[i];
printf("%u\\n", sum);
\`\`\`

No malloc yet (that is Lesson 11) — a fixed-size array on the frame, walked by index, summed into an accumulator. This is 90% of firmware loop code.

::widget drill-c-arrays-1::

## Zero, initialization, and what lives there

\`uint8_t buf[4] = {0};\` zeros all four bytes. Omit the initializer and the contents are **whatever was there before** — the stack never wipes itself between uses, and leftover bytes from a previous call are a genuine leak vector: a previous function's locals could still be readable in your uninitialized buffer. On the bench, "uninitialized buffer" has literally shipped other people's secrets to attackers. Initialize or be deliberate about not. [[2]]`, 
    },
    {
      id: "c-06",
      title: "Pointers: addresses you can hold",
      minutes: 35,
      summary:
        "The ampersand gives an address, the star follows one back — and the c-04 mystery function finally makes sense. Out-parameters, NULL, and how firmware pokes hardware registers.",
      sources: ["knr-c", "cppreference", "gcc-docs"],
      body: `Lesson 4 left you a promise: \`set_low_byte(&word, byte)\` works because \`word\` is not a number, it is the address of a number. Today the promise matures into the full idea. A pointer is a variable whose *value* is an address. That is all. Every strange thing pointers do is that one sentence wearing a costume.

## The two operators, and their dance

\`&\` (ampersand) asks "where do you live?" — it yields the *address of* a variable. \`*\` (star, in front of a pointer) asks "what lives at this address?" — it *dereferences*, following the address back to the value. They are inverse operations:

\`\`\`c
uint32_t sensor = 0xABCD;
uint32_t *addr = &sensor;      /* addr holds the ADDRESS of sensor */
uint32_t again = *addr;        /* follow the address back: again == 0xABCD */
printf("%x\\n", again);         /* prints abcd */
\`\`\`

The declaration line deserves slow reading, right to left, the C way: \`uint32_t *addr\` says "\`addr\` is a pointer (\`*\`), and what it points at is a \`uint32_t\`". The star belongs to the *name*, not the type — declare two pointers and the classic mistake writes \`uint32_t *a, b;\` where only \`a\` is a pointer and \`b\` is an ordinary number. One declaration per line, forever. [[1]]

::widget ask::

## NULL: the address that means "nowhere"

A pointer can hold a distinguished non-address, \`NULL\`, and every pointer you create should either hold a real address or \`NULL\` — never random junk. The check \`if (p == NULL)\` before dereferencing is the seatbelt. Functions that search often return \`NULL\` for "not found" (\`strchr\` does), and dereferencing a NULL pointer is the classic crash the OS reports as a segmentation fault — you will do it this week; everyone does. What you must never do is dereference a *garbage* pointer: NULL crashes politely, garbage corrupts silently. [[2]]

## Out-parameters: how a function writes YOUR variable

C copies arguments — c-04's iron law. So how does a function modify a caller's variable? It can't reach the variable itself, but it CAN receive a copy of its *address* and write through it:

\`\`\`c
void set_low_byte(uint32_t *word, uint8_t byte) {
    *word = (*word & ~0xFFu) | byte;
}

uint32_t config = 0x123456FF;
set_low_byte(&config, 0x42);
/* now config == 0x12345642 — the CALLER's variable, modified */
\`\`\`

Read the call site slowly: \`&config\` hands over the address; inside, \`*word\` follows that address back to the caller's storage. Note also the C idiom: pointer parameters are named for what they point at (\`word\`, not \`ptr_to_word\`) — the \`*\` in the parameter carries the pointer-ness. Output-parameters are everywhere in systems code: \`recv(fd, buf, len, &flags)\`, every \`errno\`-style API, and half of every driver you will ever read. A pointer parameter whose name ends in \`_out\` or whose docs say "written on success" is this exact pattern.

## The map so far — and why firmware people love this

Here is the fact that makes pointers *click* for the bench: to hardware folks, an address is not an abstraction. The peripheral registers of your chip genuinely live at fixed, published addresses — the datasheet TELLS you the GPIO output register is at \`0x40020014\`. Touching that register, from C, is literally this:

\`\`\`c
volatile uint32_t *gpio_out = (volatile uint32_t *)0x40020014u;
*gpio_out |= 1u << 5;         /* set pin 5 high — the LED lights up */
\`\`\`

One cast, one dereference, and a physical pin changes voltage. Every driver you will ever read, every datasheet register table you will ever use, and every memory-mapped peripheral in the firmware course is THIS LESSON. The pointer is not a C feature; it is the machine's native language, and C barely translates. [[3]]

::widget bitfield::

## Write through a pointer, then prove it

Now the drill: read two hex values, swap them *through pointers* — the canonical pointer exercise. No globals, no arrays: two locals, one swap function taking two addresses.

\`\`\`c
void swap(uint32_t *a, uint32_t *b) {
    uint32_t t = *a;
    *a = *b;
    *b = t;
}
\`\`\`

Three dereferences, four lines, the entire idea. Trace it with a pencil on real addresses: \`a\` holds 0x2000_0010, \`b\` holds 0x2000_0014, and the values hop between the two houses via the temporary. When you can swap through pointers without thinking, pointers are yours.

::widget drill-c-pointers-warmup::
`,
    },
    {
      id: "c-07",
      title: "Pointer arithmetic: walking the buffer",
      minutes: 32,
      summary:
        "p + 1 skips a whole element, a[i] is *(a + i) wearing a hat, and the sentinel walk with its one-past-the-end fence rule.",
      sources: ["knr-c", "cppreference", "gcc-docs"],
      body: `Pointers hold addresses — that was c-06's whole idea. Now the superpower: addresses can be *computed*. \`p + 1\` does not add one to the address; it moves the pointer forward by ONE ELEMENT. Pointer arithmetic is stride-aware, and the stride is the width of whatever the pointer points at. Miss this and every buffer walk you write silently skips bytes.

## p + 1 skips a whole element

\`\`\`c
uint16_t words[4] = {0x1111, 0x2222, 0x3333, 0x4444};
uint16_t *p = words;      /* points at 0x1111 */
p = p + 1;                /* points at 0x2222 — the address moved 2 BYTES */
\`\`\`

If each \`uint16_t\` is two bytes, the address under \`p\` advances by two, not one. The pointer remembers its type: \`uint16_t *\` strides 2, \`uint32_t *\` strides 4, \`uint8_t *\` strides 1. This is why pointers are *typed* — not decoration, but stride information. Walk a \`uint8_t *\` over a byte stream and you move a byte at a time; walk a \`uint32_t *\` over the same memory and every \`+1\` jumps four bytes. Two pointers with different types can hold the same address and disagree about what "next" means. [[1]]

::widget ask::

## Indexing is this arithmetic wearing a hat

c-05 said \`a[i]\` means "base plus i times width." Now the formal statement: **\`a[i]\` is exactly \`*(a + i)\`** — offset by i elements, then dereference. The compiler literally reads it that way, which is why subscripting works on pointers too:

\`\`\`c
*(words + 2)    /* same as words[2] — 0x3333 */
2[words]        /* ALSO words[2] — it parses: *(2 + words) */
\`\`\`

Yes, the second line is legal C: addition commutes, so \`a[i]\` and \`i[a]\` are the same expression. Nobody writes that on purpose — but it proves the deeper fact: there is no "array indexing" in C. There is only pointer arithmetic and dereference, with two spellings. [[1]]

## The sentinel walk — the firmware loop of record

Index loops are fine, but the idiom that dominates real firmware walks one pointer against a fixed END marker:

\`\`\`c
uint8_t *p = buf;
const uint8_t *end = buf + 8;
while (p < end) {
    /* touch *p */
    p++;
}
\`\`\`

Two pointers: one moving, one marking the wall. Every buffer-processing loop in every driver you will ever read has this shape — scan for a header, skip a field, copy until end. The wall pointer is computed once and never dereferenced; it exists to be compared against, nothing else.

## One past the end: legal to point, illegal to touch

Here is the rule that surprises everyone: computing \`buf + n\` — one element *past* the last — is **legal**. Dereferencing it is not. The pointer may stand on the fence; it may not look over. Touch \`*end\` and the behavior is undefined: no fence, no neighbor guarantee, compiler entitled to anything — c-03's lesson again, now in pointer form.

And one step further than that — \`buf + n + 1\` — is not even legal to *compute*. The fence has exactly one legal foothold, then thin air. Between them, these two rules draw the sharpest line in C: pointing one past the end is a tool; touching anything at or beyond it is the bug class that fills CVE databases. [[2]]

::widget match::

## The bench: signature hunting in a dump

Real firmware triage walks a pointer over a dumped flash image looking for magic bytes — and turns the pointer back into an offset with pointer *subtraction*:

\`\`\`c
const uint8_t sig[4] = {0xDE, 0xAD, 0xBE, 0xEF};
for (const uint8_t *p = dump; p < dump_end - 3; p++) {
    if (p[0] == sig[0] && p[1] == sig[1] &&
        p[2] == sig[2] && p[3] == sig[3]) {
        printf("hit at offset %ld\\n", (long)(p - dump));
    }
}
\`\`\`

Read the last line twice: \`p - dump\` subtracts two pointers into the SAME array and yields the distance *in elements* — the reverse of this lesson's addition. That is how scanners report "found at offset 0x2A0" without ever counting a loop variable: the pointer difference IS the offset. Notice also the loop bound \`dump_end - 3\`: the fence rule in action, stepping back so the four-byte read can never cross the wall. (Production code would say \`memcmp(p, sig, 4) == 0\` — the strings lesson makes that idiom yours.)

## Two ends, one reversal

The classic in-place reversal: one pointer at each end, swap, walk inward, stop at the crossing:

\`\`\`c
uint8_t *l = buf, *r = buf + n - 1;
while (l < r) {
    uint8_t t = *l;
    *l = *r;
    *r = t;
    l++;
    r--;
}
\`\`\`

Four moves per pass, no index arithmetic at all — the pointers ARE the arithmetic. This loop is c-06's swap and this lesson's walk fused together, and it is exactly your drill below.

::widget drill-c-arith-1::
`,
    },
    {
      id: "c-08",
      title: "Structs, unions, and bitfields: naming the fields in a byte",
      minutes: 25,
      sources: ["kNR — *The C Programming Language*, Kernighan & Ritchie", "cppreference — c_bitfield.html", "gcc-docs — Layout of bit-fields ..."],
      body: `Three lessons have made you dangerous with raw bytes: arrays gave you rows of them, pointers gave you addresses, arithmetic gave you walks. But reading a datasheet, you do not think in bytes — you think in *fields*: a 1-bit enable, a 3-bit mode, a 4-bit version. C's tool for named fields is the struct, and today it meets the bit-twiddling you already own.

## The struct: a record with named rooms

\`\`\`c
struct sensor_reading {
    uint16_t raw;        /* 10-bit ADC value, right-aligned */
    uint8_t  channel;   /* which input pin */
    uint32_t timestamp;  /* tick count at capture */
};
\`\`\`

A struct is a composite type: named members, each with its own type, living together as one value. Access is the dot: \`reading.channel = 3;\`. Declaring with the keyword every time gets old, so C grew the typedef idiom you will see in every driver header:

\`\`\`c
typedef struct {
    uint16_t raw;
    uint8_t  channel;
    uint32_t timestamp;
} sensor_reading_t;
\`\`\`

Now \`sensor_reading_t\` is a first-class type name. The \`_t\` suffix is house style in embedded code — when you see it, someone is handing you a noun, not a verb. [[1]]

::widget ask::

## Layout, and the padding tax

Members sit in declaration order — but the compiler may insert *padding* between them so each member lands at a naturally aligned address (multiples of its width; a \`uint32_t\` wants to sit at a multiple of 4). Reorder those same members smallest-last and the struct grows, because padding rushes in to keep the big members happy. On a microcontroller, sizeof surprises are not trivia: struct arrays overlay DMA buffers, and a two-byte padding surprise breaks a protocol. Two disciplines follow: order members largest-first when layout matters, and never memcpy a struct across machines with different alignments — the wire format and the in-memory format are different things. [[2]]

## The union: same bytes, many readings

A union overlays its members on the *same* storage. Bytes that can be read two ways — you have met this idea twice already:

\`\`\`c
union {
    uint16_t word;
    struct { uint8_t lo, hi; } bytes;
} endian_probe;

endian_probe.word = 0x1234;
printf("%02x%02x\\n", endian_probe.bytes.hi, endian_probe.bytes.lo);
\`\`\`

This is the runtime endianness probe. On this little-endian machine (verified with gcc before this prose shipped), \`lo\` reads 0x34 and \`hi\` reads 0x12, because little-endian stores the low byte first — \`lo\` is the member at offset 0. Notice the trap: \`printf("%02x%02x", hi, lo)\` prints \`1234\`, which looks like the value you started with. That is a coincidence of print order, not evidence: printing hi before lo un-reverses what memory did. The actual assertion that proves little-endian is \`lo == 0x34\` (and \`hi == 0x12\`) — trust comparisons, not displays. Firmware detects endianness with exactly this union; the W25Q128JV's status byte takes the mirror-image trick, overlaying struct fields onto a single byte so the driver can poke one field at a time while the flash chip sees one byte. Unions are also the classic type-punning trick — modern C gives you the sanctioned spelling, and production code leans on \`memcpy\` when it wants zero controversy. You will meet both in real drivers. [[1]]

## Bitfields: readable, and that is the whole sales pitch

The register — c-02's masks, now with names:

\`\`\`c
typedef struct {
    uint8_t busy     : 1;   /* bit 0 */
    uint8_t wel      : 1;   /* bit 1 */
    uint8_t reserved : 6;   /* bits 2-7 */
} w25q_status_t;

w25q_status_t s;
uint8_t raw = read_status_register();
memcpy(&s, &raw, 1);        /* interpret the byte */
if (s.busy) { /* flash is mid-write; wait */ }
\`\`\`

Reads beautifully: \`s.busy\` instead of \`raw & 0x01\`. But the fine print is a security lesson: **bitfield layout is implementation-defined** — which end the bits pack from, whether ints can straddle boundaries, all of it is compiler territory. The standard does not promise that \`busy\` is bit 0. So the production rule you will see in every serious driver:

**Masks at the wire, structs inside.** Parse incoming bytes with explicit shifts and masks (c-02, deterministic everywhere), then fill a struct for the program to read. Never overlay a bitfield directly onto bytes from another machine — gcc and clang disagree, little- and big-endian disagree, and a wire protocol cannot afford a compiler-dependent parse. Bitfields are ergonomics, not serialization. [[2]]

::widget bitfield::

## The payoff: the W25Q128JV status register

You have already read this datasheet for real. Its status register S0/S1... is exactly this shape: BUSY in bit 0 (writes in progress), WEL in bit 1 (write-enable latch), and the block-protection bits you masked in an earlier drill live up in bits 4-6. Everything in this batch was aimed at this: \`uint8_t\` so the widths match the datasheet, masks so the fields survive any compiler, a struct so the code reads like the register table, and pointers because the flash controller is a magic address holding exactly this byte. When you later drive real SPI flash on the bench, the driver file will look like this lesson wrote it.

## Two drills, pack and unpack

The register idiom has two directions, and you will run both: pack three named fields into one byte, then peel them back apart. Same register, both spellings — write side, read side.

::widget drill-c-structs-1::

::widget drill-c-structs-2::
`,
    },
    {
      id: "c-09",
      title: "Strings: the terminator convention",
      minutes: 25,
      sources: ["kNR — *The C Programming Language*, Kernighan & Ritchie", "cppreference — c_string/strchr.html"],
      body: `Three tools ago you learned that a C string is a convention, not a type. Now it gets dangerous: the functions that consume strings assume the convention holds — and on a device, a missing terminator is not a cosmetic bug, it is the moment a buffer walk reads past its allocation and into whatever lives next. Firmware triage lives in exactly this gap.

## The terminator is part of the deal

\`\`\`c
char msg[8] = {'B','O','O','T','\\0'};
\`\`\`

A "string" is a char array whose content runs until the first 0 byte. \`strlen\` counts the bytes before the terminator and never includes it — and it cannot check anything, because it has no length parameter: given a pointer, it walks until it finds a zero or falls off the world. Every string function in the standard library has this shape: **no length parameter, trust in the terminator**. [[1]]

::widget ask::

## The walk, made manual

Before you trust \`strlen\`, write it yourself once — the loop is the whole concept:

\`\`\`c
size_t my_strlen(const char *s) {
    size_t n = 0;
    while (s[n] != '\\0') n++;
    return n;
}
\`\`\`

Index, compare, increment — stop at the terminator. This exact loop is what \`strlen\` does, what a firmware strings utility does when dumping a flash image, and what an attacker hopes you did NOT bound when the input is hostile. Note what the loop never has: an upper limit. The bound has to come from somewhere else, and on the bench it comes from *you*.

## Finding bytes: strchr and the NULL verdict

The other half of the doctrine is the callback pattern: a lookup that can fail must have a way to say "not found." C spells failure with a pointer:

\`\`\`c
const char *fw = "nRF52840-QIAA";
const char *dash = strchr(fw, '-');   /* offset 8 */
if (dash == NULL) { /* not found — handle it */ }
\`\`\`

\`strchr\` returns a pointer INTO the string on success — offset by subtraction, c-07's pointer math again — or \`NULL\` when the byte is absent. The rule that saves you on real devices: **check before you subtract**. A NULL minus anything is undefined behavior; the crash lands far from the cause. Bench example: part-number parsing that probes for a separating dash before trusting the suffix is exactly one \`strchr\` + NULL check, and the same shape guards every "search the serial output for the prompt character" loop you will ever write. [[2]]

::widget match::

## memcmp: comparing lengths you know

For bytes whose length you KNOW — a fixed signature, a protocol header — \`memcmp(a, b, n)\` compares n bytes and returns zero when equal. It does not stop at terminators; it compares raw memory, exactly the tool for scanning a dumped flash image for the magic bytes from c-07. The pairing to internalize: **strings terminate, protocols carry lengths**. The \`%2x\` hex-record walkers you will meet in c-12's parser drills are length-known comparisons, and every single one of them gets \`memcmp\`, never \`strcmp\`.

## The security frame: terminator as attack surface

Here is the fact that turns this from a C lesson into a hardware-security lens: the terminating zero is the only boundary most string code believes in. Overflow a device's string buffer with input that lacks a zero, and the walk continues past the buffer's end, reading adjacent RAM — serial numbers, keys, whatever sits nearby. Null-byte termination is why firmware extraction tools flag string tables in dumped images, why \`safe_strncpy\`-style helpers exist in embedded codebases, and why "sanitize input" on a microcontroller is mostly "guarantee a terminator and a bound, in that order."

Two directions now: count the bytes yourself, then hunt a single one and handle absence like a professional.

::widget drill-c-strings-1::

::widget drill-c-strings-2::
`,
    },
    {
      id: "c-10",
      title: "Bitwise: the register screwdriver set",
      minutes: 25,
      sources: ["kNR — *The C Programming Language*, Kernighan & Ritchie", "cppreference — c/language/operator.html"],
      body: `Registers do not have fields. A status byte is eight independent one-bit switches sharing an address, and C's bitwise operators are the only screwdriver set that fits them. You met masks in c-02 as a *rule*; today they become a *working vocabulary* — and popcount shows up wearing its fault-injection costume.

## The six operators, in their natural habitat

Every operation below is something you do to a real register. Watch one byte — 0xD3, which is the W25Q128JV's BUSY|WEL plus protection bits — go through the whole toolbox:

\`\`\`c
(reg >> 1) & 0x1   /* READ bit 1 (WEL): shift down, mask — answer 1   */
reg & 0x0F         /* mask low nibble            — answer 0x03      */
reg | 0x04         /* SET bit 2                  — answer 0xD7      */
reg ^ 0xFF         /* INVERT all bits             — answer 0x2C      */
(uint8_t)(reg << 4) /* shift left 4, truncated to 8 bits — 0x30      */
\`\`\`

The pairs to burn in: \`&\` clears bits you did not ask for, \`|\` sets bits without disturbing neighbors, \`^\` flips exactly the ones in the mask. Shifting moves fields to where the mask is — that is why the idiom is **shift-then-mask** for reads and **mask-then-shift** for writes: \`((reg & ~0x30) | (mode << 4))\` plants a 2-bit mode field at bits 4-5 without touching the rest. [[1]]

::widget ask::

## The one trap in the set: shifts truncate

\`(reg << 4)\` on a \`uint8_t\` promotes to \`int\` first, so the intermediate is 32-bit — cast back to \`uint8_t\` and the high bits are GONE. That is not a compiler whim; it is the integer-promotion rule, and it means a left shift can silently discard payload. The bench version: UART baud-rate registers that shift a divisor left and lose the top bits produce a wrong rate with zero warning. Test your shift expectations the way you test everything: against the hardware, or against gcc.

## Popcount: how many bits differ?

\`while (b) { b &= b - 1; count++; }\` — the Kernighan trick. Subtracting 1 flips the lowest set bit and borrows through the zeros above it, so \`b & (b-1)\` deletes exactly one set bit per pass. The loop runs once per SET bit, not per bit position: 0xFF needs 8 passes, 0x01 needs one, 0x00 needs zero.

This is not a trivia optimization. On the bench it IS the fault-injection measurement: dump a register twice — once with the fault injected, once clean — XOR them, and popcount the difference. **One flipped bit is one difference, and the count tells you how many bits your glitch moved.** The Correlation Hunt compendium tool is built out of exactly this primitive. [[2]]

::widget xor::

## The swap that needs no third variable

\`a ^= b; b ^= a; a ^= b;\` — three XORs swap two values without a temp. Verify it on paper with 0xDE and 0xAD, then notice the catastrophic footnote: **if a and b are the same memory cell, the sequence zeroes it.** \`a ^= a\` is 0, and every step after that is 0. The xor swap is a beautiful idiom and a production landmine in one line; firmware codebases that use it always guard against aliasing first.

## Shifts build masks, masks build fields

Left-shift builds power-of-two masks at compile time (\`1 << 3\` IS 0x08), and the combination \`(~(1 << n))\` clears bit n while leaving everything else intact — the clear-bit companion to \`reg | 0x04\`. Read-modify-write on a real register is three operators in a trench coat: mask off the field with \`& ~mask\`, shift your new value up with \`<<\`, glue it back with \`|\`.

The drills below run both directions of this trade: count the changed bits, then swap two fields in one register using nothing but masks.

::widget drill-c-bits-1::

::widget drill-c-bits-2::
`,
    },
    {
      id: "c-11",
      title: "The heap: malloc, calloc, free",
      minutes: 25,
      sources: ["kNR — *The C Programming Language*, Kernighan & Ritchie", "cppreference — c/memory/c_malloc.html"],
      body: `So far every buffer you owned lived in one of two places: the stack (gone when the function returns) or static storage (there before main). The heap is the third place, and the only one you negotiate for at runtime: you ask for n bytes, you get them for exactly as long as you promise to give them back, and in between you obey two contracts — one with the allocator, one with the attacker who wants to read what you forgot.

## malloc: n bytes, zero promises

\`\`\`c
uint8_t *buf = malloc(64);        /* 64 bytes: contents UNSPECIFIED */
if (buf == NULL) { /* the ask can fail — check before use */ }
\`\`\`

Three facts in one line. \`malloc(n)\` returns a pointer to at least n usable bytes. Those bytes are **not zero** — they are whatever the allocator's most recent tenant left behind. And the call can fail, returning \`NULL\`, which means every allocation is a branch you must take. Reading freshly-malloc'd bytes without initializing them is the classic uninit-read bug, and it has a security face: **the garbage is not noise, it is the previous tenant's data.** On a device that just processed a key or a password, an uninitialized buffer handed to a logging path can leak exactly that. [[1]]

::widget ask::

## calloc: zeroed by contract

\`calloc(n, 1)\` allocates n bytes and zeroes them — that is not a courtesy, it is the function's definition. When a buffer will be parsed, accumulated into, or exposed, starting from zero is the difference between "empty" and "whatever was there before." The allocator cannot promise what malloc'd memory contains, but calloc'd memory has exactly one legal content before your first write.

## free: every success buys exactly one

\`\`\`c
free(buf);        /* the promise kept — or leaked if skipped */
\`\`\`

The deal has no garbage collector backing it: **every successful allocation needs exactly one free.** Zero frees is a leak — the block is lost until the process dies, and on a long-running device, leaks are not slow, they are a clock counting down to allocation failure. Two frees, or a free followed by use, is undefined behavior — and use-after-free is not a crash you get politely on real hardware; it is one of the most exploited memory-corruption classes in existence, because the freed block often still holds your pointer-shaped data, ready for whoever asks next. Dangling-pointer discipline: after \`free(buf)\`, the pointer value is poison — assign it \`NULL\` if that helps you remember (\`free(NULL)\` is legal and does nothing).

## Where this sits on a real device

Many bare-metal firmware images ship with **no heap at all** — static and stack allocation only — precisely because malloc's failure modes are hostile on a device nobody reboots. Where the heap exists (RTOS, Linux-driven boards), the production checklist reads: bound every size before it reaches malloc, check NULL, initialize before read, free exactly once on every path — including the error paths — and never hand a raw heap pointer across a subsystem boundary without saying who owns the free. That owner question, more than any API detail, is what heap code reviews argue about.

Two drills now, both sides of the deal: build on the heap and prove every byte, then let calloc carry the zero contract.

::widget drill-c-heap-1::

::widget drill-c-heap-2::
`,
    },
    {
      id: "c-12",
      title: "The TLV parser: bound before trust",
      minutes: 30,
      sources: ["kNR — *The C Programming Language*, Kernighan & Ritchie", "cppreference — c/string/byte/memcpy.html", "W25Q128JV datasheet — Winbond, section on continuous read / JEDEC (0x9F) and SFDP (0x5A) fixed-length frames"],
      body: `Every protocol you will ever put a logic analyzer on speaks some dialect of the same three-word sentence: *this is what I am (type), this is how big I am (length), this is me (value).* Type-Length-Value — TLV — is the skeleton underneath I2C register maps, USB descriptors, TLS extensions, TPM command streams, and the firmware-update manifest your host reads off the W25Q128JV before deciding whether the image is worth booting. Eleven lessons ago you started with types. This capstone assembles everything into the real artifact: a parser. And the one fact that separates a parser from a security hole is this: **the length byte is not metadata — it is an attacker-controlled claim.**

## The shape of a record

A TLV stream is a buffer plus a promise nobody made to you. Each record begins with a header you may read only after proving it exists: one byte of type, one byte of length. The length says how many value bytes follow. Nothing enforces that number. The bytes came off a bus, out of a flash dump, over a wire — any one of them can be corruption, truncation, or an attack. The parser's job is to walk the records, consume what is real, and refuse to touch a single byte past the buffer on the strength of a length field's word alone.

## Walk with an index

Pointers were the victory of the middle lessons, but a parser wants an index, because the index IS your bound arithmetic — one variable holds both "where I am" and "how far is left":

\`\`\`c
/* firmware manifest: type 0x01 = version (2 bytes), 0x02 = crc8 (1 byte) */
int walk_manifest(const uint8_t *buf, size_t n, int *ok) {
    int records = 0;
    size_t i = 0;
    *ok = 1;
    while (i + 1 < n) {              /* a header FITS: T and L both readable */
        uint8_t type = buf[i];
        uint8_t len  = buf[i + 1];   /* a CLAIM, not a fact */
        if (i + 2 + (size_t)len > n) {
            *ok = 0;                 /* the lie is detected; the walk stops */
            break;
        }
        /* consume buf[i + 2 .. i + 2 + len - 1] — now licensed to exist */
        records++;
        i += 2 + (size_t)len;        /* index arithmetic is the whole parser */
    }
    return records;
}
\`\`\`

Three idiom details worth fixing in muscle memory. \`while (i + 1 < n)\` is the header check: with fewer than 2 bytes left there is no record to read, only padding. The bound test \`i + 2 + (size_t)len > n\` runs BEFORE any payload byte is touched — the cast documents that the sum is width-safe, since \`len\` promotes to a wide integer for the arithmetic and can never overflow it from 8 bits. And \`i += 2 + (size_t)len\` is the advance: the same expression that gated the record is the one that steps over it, so the check and the stride can never drift apart. [[2]]

::widget ask::

## Bound before trust

The order of operations is the lesson. Read the header, test the claim, and only then dereference what the claim licenses — the copy, the loop trip count, the offset you add to the index. Learners reach for the memcpy first and the bounds check second; that ordering is the vulnerability, in every CVE whose name contains "out-of-bounds read." The length field is a privilege the buffer grants or denies, and the check is where the denial happens. One check, made first, and the record is real.

## Silence versus alarm

Run the walker (compiled with \`gcc -std=c11 -Wall -Wextra\`) on three buffers and watch the policy surface appear:

\`\`\`text
--- good manifest ---      01 02 01 02  02 01 ab  01 02 03 04
records=3 ok=1            version, crc, version: every claim backed

--- lying length ---      01 01 aa  02 0f bb
records=1 ok=0            a claim of 15 payload bytes, 1 present: ALARM

--- stub header ---        01 01 aa  02
records=1 ok=1            nothing was claimed: silence
\`\`\`

Not every early exit means the same thing. A truncated header is silence — trailing bytes too few to even lie with, the loop simply ends. A truncated payload is an alarm: a length was asserted and the buffer refused to back it. What you DO with the alarm is policy: the drill below takes the skip-and-stop policy, while a boot ROM treats a lying manifest as grounds to refuse the update entirely. The unforgivable answer is treating the check as optional, because the attacker's entire deliverable is a length field your parser chose to believe.

## Strings terminate, protocols carry lengths — and lengths lie

In the strings lesson the rule was "strings terminate, protocols carry lengths." Here is the darker half of that contract: an explicit length is a number stored in attacker-controllable memory, which is why every parser bound check you write is a security control, not a courtesy. And parsers run early — a firmware-update flow often walks the manifest BEFORE signature verification, so the parser is the attack surface of the unverified blob. Hand the buffer to a robust walker and the signature check happens on real structure; hand it to a hopeful one and the signature check never happens at all.

Two bench witnesses close the course. Integrity: a CRC-8 is the cheapest tamper-evidence a stream can carry, and you can compute it by hand. And measurement: the fault-injection experiments ahead compare golden and glitched dumps bit by bit — the popcount-of-the-xor from the bitwise lesson is that instrument's readout.

::widget drill-c-parse-2::

::widget drill-c-parse-3::

## The ladder

Twelve lessons, one climb: types gave you sizes, operators gave you arithmetic, control flow gave you the walk, functions gave you the contract, pointers gave you the buffer, arrays gave you the stride, structs gave you the record, strings gave you the terminator, bitwise gave you the masks and the difference-count, the heap gave you runtime ownership — and the parser needs every one of them at once. The course-end ladder runs four rungs, one problem at a time, oldest skill first. Clear it and C on the Metal is yours; the bench tools that grow out of this lesson — TLV Frame Lab in the Compendium — will meet you there.

::widget ladder-c:c-types-1,c-pointers-1,c-structs-2,c-parse-1::`
    },
    {
      id: "c-13",
      title: "Recursion: walking a nested manifest",
      minutes: 25,
      sources: ["kNR — *The C Programming Language*, Kernighan & Ritchie", "cppreference — c/language/function.html"],
      body: `The flat manifest walker you built in c-12 was a loop with a disciplined index — a straight line you could hold in one hand. Real update packages are not straight lines. A firmware bundle is a tree: a root directory record whose value is a list of children, where a child can itself be a directory with children of its own. When the data is a tree, the walk has to be a tree-walk. That means recursion — a function that calls itself with a smaller, well-formed version of the same problem — and the discipline to prove the call is actually smaller every time.

## The two parts of every recursion

Every recursive function is two things wearing one name. The **base case** is the question so small it can be answered without recursing: no bytes left, no header fits, the claim already checked. The **inductive case** shrinks the problem and trusts the answer: consume one record, hand the remainder (the rest of the buffer, one level up or one level down) to the same function.

The old loop becomes the new skeleton almost word for word:

\`\`\`c
static int walk(const uint8_t *buf, size_t n, int *count) {
    if (n == 0) return 1;                       /* base: nothing left */
    if (n < 2) return -1;                       /* stub mid-stream: lie */
    uint8_t len = buf[1];
    if ((size_t)2 + len > n) return -1;         /* the c-12 lie check, again */
    if (buf[0] == 0x01) (*count)++;             /* count it, then... */
    return walk(buf + 2 + len, n - 2 - len, count);  /* ...shrink and recurse */
}
\`\`\`

Compare it against c-12: the loop's \`i += 2 + len\` became the recursive call's argument, the loop condition \`i + 1 < n\` became the base case, and the bound check is unchanged because the attacker's length field does not care how it is consumed. **The loop is the unrolled recursion**; recursion is the compressed loop. Neither is more correct — the loop wins on stack cost, the recursion wins when the shape itself branches.[[1]]

## The tree is where loops run out

A directory record (type \`0x10\`) holds its children in its payload the same way every record holds its value: a byte count and that many bytes of content. But those content bytes are themselves a record stream, and any record in that stream may be another directory. There is no single loop that walks that shape — you need one loop per level, and you do not know how many levels there are. That is the moment recursion stops being a trick and becomes the only honest tool: the same walker applies to the child stream, called with the child's bytes and the depth counter incremented:

\`\`\`c
if (buf[0] == 0x10) {                       /* a directory: recurse on its value */
    if (depth >= MAX_DEPTH) return -1;      /* runaway nesting is a lie */
    size_t eaten = 0;
    if (walk(buf + 2, len, depth + 1, count, &eaten) < 0) return -1;
    if (eaten != len) return -1;            /* children must fill it exactly */
}
\`\`\`

## One return value is not enough

The lesson the fixture taught the hard way. A tree-walker needs to report **three** things: did the structure validate (status), how many hits were recorded, and how many bytes this level consumed (so the parent's exact-fill check can fire). A C function returns one value. The fix is the C idiom that separates them: return the **status** (-1 lie, 1 clean), and let the **count** and the **bytes eaten** leave through pointer out-params. One int cannot carry three truths; a status plus two out-params can. Notice that \`&eaten\` is exactly the pointer machinery from the pointers lesson, aimed at the walker's own bookkeeping instead of the attacker's buffer — the same tool, pointed inward.[[2]]

## Exact-fill: where silence turns to a lie

In c-12 a trailing stub was **silence** — fewer than two bytes left at the top of a flat stream is padding, not an assertion, so the walk simply ends. A stub **inside** a directory's claimed payload is a different animal: the directory asserted it had \`len\` bytes of children, and those bytes turned out not to be a clean record stream. That is not padding — that is a length claim the content did not back. **Exact-fill is the rule**: \`eaten == len\` or the structure is a lie. One principle decides both cases, and it is the same at every level: **silence when no claim covers the bytes, a lie when a container's length claimed them and the bytes do not back it.** That is the same judgment call every firmware parser makes — *where does silence end and a lie begin?* — and the depth-aware stub rule is its direct translation: a stub at the top level (claimed by nothing) is silence, the same stub inside a dir (claimed by its length) is a lie. The drill below pins this: a trailing stub byte at the top level reads as silence, while a stub inside a claimed payload reads as a lie. [[2]]

## The cap: recursion depth is attacker input too

A directory that contains itself — or a crafted bundle wrapped a million levels deep — will exhaust the stack and crash your parser before any length check completes. The depth counter with \`MAX_DEPTH\` is **not** a formality: nesting depth is attacker-controlled, and unbounded recursion is the tree's version of a buffer overrun. The cap turns "the parser died" into "the parser said no." That is the definition of a security control.

::widget drill-c-recursion-1::

::widget drill-c-recursion-2::

## Where this bites

A recursive parser with no depth cap and no exact-fill check reads the tree of whatever you hand it — and crashes or walks off the buffer on the first crafted bundle. This is the shape of a CVE that has shown up in real firmware loaders: a length field believed one level down. The fixture you just built is the whole discipline in miniature: shrink, check, trust the child.

## The ladder

The course-end ladder gains a rung: the walk you proved in c-12, made recursive on the same binary shapes. Clear it and the nested manifest is yours.

::widget ladder-c:c-types-1,c-pointers-1,c-parse-1,c-recursion-1::
`,
    },
    {
      id: "c-14",
      title: "Trees: materializing a manifest",
      minutes: 30,
      sources: ["kNR — *The C Programming Language*, Kernighan & Ritchie", "cppreference — c/memory/c_malloc.html", "CVE-2026-16668 — MCUboot serial-recovery stack exhaustion advisory", "GHSA-4fp3-3qw2-25jv — MCUboot TLV bounds advisory"],
      body: `The recursive walker from c-13 holds the whole manifest in one buffer and consults it on every step. That works — and it leaves the data in the place the attacker put it. Materializing turns the parse into a possession: malloc a node for each record, link them into a structure, and after that the buffer can vanish and the answers remain. That is what "data structures" means on the metal: not abstract trees on a whiteboard, but heap nodes you own, traverse, and — the part that separates C from toy languages — tear down without leaking or double-freeing.

## The node

c-08 gave you structs; the one new trick is a struct that points at its own kind:

\`\`\`c
typedef struct tnode {
    uint8_t          type;        /* record type byte — the node remembers what it was */
    uint8_t          payload_len;
    uint8_t         *value;       /* malloc'd copy: the node owns it */
    struct tnode    *child;       /* first child (dirs only) */
    struct tnode    *next;        /* next sibling in the parent's list */
} tnode;
\`\`\`

The \`struct tnode *\` inside \`tnode\` is the whole idea: the struct declares "somewhere out there is another one of me." And notice \`type\` — a field that looks redundant next to \`is_dir\` until you need to know *which* leaf you are holding. The first version of this walker used a boolean and threw the type byte away; the moment we wanted to count version records from the materialized tree alone, the information was gone and had to be re-added. Materialization must carry every fact the traversal will need, or the buffer has to stay alive to answer questions the tree cannot. [[1]]

## Build: the same discipline, one allocation deeper

The c-13 design rules survive intact: status by return value, consumed by out-param, exact-fill checked at the parent, depth capped at 8. The MAX_DEPTH=8 choice has real company: production parsers ship caps from 30 (OpenSSL's ASN.1 decoder) to 64 (Bouncy Castle) to 100 (protobuf's default recursion budget) — and zcbor, the CBOR decoder that lives inside MCUboot-based bootloaders, defaults to exactly 8. The cap is not a compromise; it is the load-bearing security control in this whole class. When MCUboot's serial-recovery parser skipped that control, the result was CVE-2026-16668: unbounded recursion, pre-authentication stack exhaustion, in a real bootloader — anyone with a serial cable could crash it before proving a thing. [[2]]

\`\`\`c
static tnode *build_one(const uint8_t *buf, size_t n, int depth, size_t *consumed) {
    if (n < 2) return NULL;                       /* stub mid-stream: lie */
    uint8_t type = buf[0];
    uint8_t len  = buf[1];
    if ((size_t)2 + len > n) return NULL;         /* the c-12 lie check */
    if (type == 0x10) {
        if (depth >= MAX_DEPTH) return NULL;       /* runaway nesting */
        tnode *t = calloc(1, sizeof *t);
        if (!t) return NULL;                      /* every malloc is a branch */
        t->type = 0x10;
        /* build children until the payload is exactly consumed ... */
    }
    /* leaf: allocate, copy, own */
}
\`\`\`

Two heap rules from c-11 apply with teeth here: **every success buys exactly one free**, and **malloc can fail**. A parser that ignores a NULL return isn't robust — it is an attacker's length field away from a null dereference. Production parsers keep learning this: a 2026 MCUboot advisory (a sibling of the TLV lesson from c-12) was exactly a length the iterator trusted past the flash area it lived in. [[2]]

## Failure cleanup: who frees the half-built tree?

The walker never faced this; the builder does. Suppose the third child fails to build — the first two are already malloc'd into a sibling list. Who owns them now? The doctrine that scales: **each builder frees what it created on failure.** \`build_one\` frees its partial subtree before returning NULL; the child-list builder frees the siblings it has assembled so far. On success it does NOT free them — it hands them up, ownership and all, to the parent that will link them. Ownership is a baton: passed up on success, destroyed in place on failure, never dropped. That is the same "owner of the free" contract from the heap lesson, now recurring down a tree.

## Teardown: recursion's other direction

\`\`\`c
static void free_tree(tnode *t) {
    while (t) {
        tnode *nx = t->next;
        if (t->type == 0x10) free_tree(t->child);
        free(t->value);                 /* NULL is safe to free (c-11) */
        free(t);
        t = nx;
    }
}
\`\`\`

Free in the reverse order of ownership: children before the parent that holds them, value before the node that holds it. And note what is missing — no depth cap. Teardown depth is bounded by the same MAX_DEPTH that gated the build: a tree that was validated into existence cannot be deeper than the parser allowed. The cap at build time is what makes the recursive free safe at run time.

::widget drill-c-tree-1::

::widget drill-c-tree-2::

## Where this bites

A materialized structure that leaks on a malformed input is a parser you can point at any attacker's file to make it bleed memory — the resource-exhaustion cousin of the stack exhaustion above. Run your builder against the c-13 lie vectors, count allocations before and after, and expect the number to return to zero every time. That expectation — *the allocator's ledger closes* — is the real acceptance test for any data structure in C.

## The ladder

The materialized tree is the bridge's last new machinery: recursion built it, structs shape it, the heap funds it, and the walk validates it. The next rung descends into the world beyond the program: files.

::widget ladder-c:c-types-1,c-pointers-1,c-parse-1,c-recursion-1,c-tree-2::`,
    },
    {
      id: "c-15",
      title: "Files: a dump is bytes you own",
      minutes: 30,
      sources: ["cppreference — c/io/fopen.html", "cppreference — c/io/fread.html", "cppreference — c/io/fclose.html"],
      body: `Everything so far lived in memory: bytes arrive on stdin, parsed into structs, freed. Real firmware does not arrive on stdin. It lives in a file — a dump pulled over SPI, an update package downloaded, a flash image carved off a device. The next rung is the border crossing: getting bytes off disk and into the same pipeline c-12 through c-14 built. In C, that crossing has a name — stdio — and a contract that is almost entirely about failure.

## FILE* is a handle, not the file

\`fopen\` returns a \`FILE *\`: an opaque handle to a buffered stream the C library holds on your behalf. You never see the buffer, never see the kernel's descriptor; you see a pointer, and the only two facts that matter are that it can be NULL and that you must hand it back to \`fclose\` when done.

That NULL is the whole point. The file might be absent, unreadable, a directory, on a full or failed disk. \`fopen\` does not return "a file that will fail later" — it returns NULL, right there, and every line after it assumes otherwise. The first bug of file-IO is code written as if \`fopen\` cannot fail:

\`\`\`c
FILE *f = fopen("fw.bin", "rb");
if (!f) { /* the branch that must exist */ return 1; }
\`\`\`

Compare with the malloc rules from c-11 and c-14: an allocation is a branch because it can fail, and a file open is the same shape. Every external resource in C — heap, file, socket — is either checked or a landmine.

## Three ways to fail, plus one silent lie

\`fread\` and \`fwrite\` do not fail like \`fopen\` does. They return the number of items moved, and that number can be short — fewer than you asked for — because a read hit end-of-file or an error, or a write hit a full disk. So the C contract for a read-to-end is two checks:

\`\`\`c
size_t got = fread(buf, 1, size, f);
if (ferror(f)) { /* hard error: nothing is trustworthy */ ... }
\`\`\`

and for a write:

\`\`\`c
size_t wrote = fwrite(buf, 1, n, f);
if (wrote != n) { /* partial write: the file on disk is not your data */ ... }
if (fclose(f) != 0) { /* close can fail too: flush buffers to disk */ ... }
\`\`\`

That last line deserves respect. \`fclose\` flushes stdio's buffer and reports the flush failure — the last chance for the disk to tell you it never actually held your bytes. Code that ignores \`fclose\`'s return leaves the door open for "I wrote the firmware and it verified fine" to be a lie.

## Size a file without guessing

To read a whole file into memory you need its size first. The portable ritual: seek to the end, ask where you are, seek back.

\`\`\`c
fseek(f, 0, SEEK_END);
long size = ftell(f);
rewind(f);
\`\`\`

Every call can fail: \`fseek\` on a pipe returns nonzero; \`ftell\` can return -1; something that is not a regular file has no meaningful size. Treat every one of those as a branch, exactly like the heap. (In a real carving tool on live hardware you would not do this at all — you would know the flash size from the datasheet. But for a dump you hold, this is the idiom.)

## Close, remove, and the tidy path

\`fclose\` is the resource half of the exercise, and \`remove\` is cleanup for self-tests: the exercise writes a file, reads it back, and removes it so the sandbox stays clean. Every FILE* opened on every failure branch must still be closed — a leaked handle in a long-running tool exhausts the process's descriptor table exactly the way a leak exhausts the heap.

## Carving a dump by offset

Once the bytes are in a buffer, nothing changes: the TLV parser from c-12 and the recursive walker from c-13 consume the same array whether it came from stdin or a file. What file-IO adds is the offset. A flash image is not one manifest — it is a record at offset 0x000, another at 0x104, a manifest at 0x200, a signature at the end. Carving a dump means reporting what lives where: for each record, the offset you found it at and its type.

That is what the second exercise asks you to build: a tiny "map" that prints one line per record — \`offset type length\` — walking the file the same way every time, with the c-12 policy at the file boundary: a trailing stub is silence, a length that overruns the file is a lie. This is the first tool in the arc that looks like something you could actually run against a real dump. A real SPI dump from the W25Q would come in through exactly this function; the only difference is where the bytes came from.

::widget drill-c-file-1::

::widget drill-c-file-2::

## Where this bites

A firmware tool that trusts \`fopen\` or ignores a short \`fread\` is a tool that silently analyzes the wrong bytes — and passes its tests, because the tests had a perfect file. The failure is not a crash; it is a confident wrong answer. Add the branches, and an I/O failure turns into a clear \`return 1\` instead of a corrupted diagnosis. One more: never trust a \`FILE*\` you did not open, and close everything you did.

## The ladder

The bridge now has the loop, the recursion, the structure, and the file. The last rung is the command line itself: how bytes and paths arrive when no test harness is holding your hand.

::widget ladder-c:c-types-1,c-pointers-1,c-parse-1,c-recursion-1,c-tree-2,c-file-2::
`,
    },
    {
      id: "c-16",
      title: "Arguments: the command line is attacker input",
      minutes: 30,
      sources: ["cppreference — c/language/main_function.html", "cppreference — c/variadic/va_copy.html", "cppreference — c/string/byte/strtoul.html", "CWE-22/CWE-134 — argument injection, format string"],
      body: `Every program you have written so far got its input from a harness: a hex string on stdin, handed over politely. Real tools do not have a harness. They have a command line — the shell splits a line into words and hands the program an array of strings before main runs. That is the last border crossing in this bridge: from bytes in a buffer to a program that someone, possibly an attacker, has told what to do.

## argc and argv are just an array

\`\`\`c
int main(int argc, char **argv) {
    // argc = number of words (argv[0] is the program name itself)
    // argv[i] = a NUL-terminated string; argv[argc] == NULL
}
\`\`\`

The signature is the lesson: \`argv\` is a \`char *\` array — the array-of-pointers idea from c-07, dressed as a command line. Every word the user typed is a string somewhere in memory, and \`argc\` is how many there are. There is no string type, no length field, no schema. Whatever the user can type, the program receives.

That is the security sentence. A command line is input from the least trusted side of the machine. The user may type the wrong thing, a script may pass the wrong thing, or an attacker may pass the one thing that makes the next line of code misbehave. \`argv\` is an attacker-controlled byte array with a count, exactly like the buffer that came off the wire in c-12. The discipline does not change because the source is a keyboard instead of a socket.

## argv[0] is not the program name you can trust

Convention says \`argv[0]\` is the program name. It is a convention, not a guarantee: the caller chooses it. Logging it, displaying it, or branching on it assumes the caller is honest. Programs that pick a mode by looking at \`argv[0]\` (the busybox trick) are building on sand — it works because the caller cooperates, and it trusts the caller to cooperate. Where the mode matters for safety, take an explicit argument.

## Strict parsing: the digit scan

The classic first bug: \`atoi(argv[1])\` returns 0 both for "the user typed 0" and for "the user typed garbage". No error, wrong answer. \`strtoul\` is better — it gives you an end pointer — but its rules are subtler than they look: it skips leading whitespace, accepts a leading \`-\` (and wraps the result around), and accepts a leading \`+\`. So a strict "unsigned byte 0–255" check wants a digit scan first:

\`\`\`c
for (const char *q = s; *q; q++)
    if (*q < '0' || *q > '9') return bad();
unsigned long v = strtoul(s, NULL, 10);
if (v > 255) return bad();
\`\`\`

That is the same shape as every check in c-12: do not ask "is this probably a number", ask "is every byte a digit". \`-3\` is not a byte; \`+5\` is not a byte; \`12x\` is not a byte. Reject before you convert, and there is no arithmetic surprise waiting downstream. (And note: checking a range against an unsigned type with a negative comparison is exactly the trap that made c-03's integer lesson — the scan is the simple way out.)

## Varargs: \`...\` is a contract, not a free lunch

A function you can pass a variable number of arguments to — \`printf\` is the famous one — is declared with \`...\` and read with the \`stdarg\` family:

\`\`\`c
void emit(int level, const char *fmt, ...) {
    va_list ap, cp;
    va_start(ap, fmt);
    va_copy(cp, ap);
    int need = vsnprintf(NULL, 0, fmt, cp);   /* size on the copy */
    va_end(cp);
    char *buf = malloc(need + 1);
    vsnprintf(buf, need + 1, fmt, ap);        /* render on the original */
    va_end(ap);
    ...
}
\`\`\`

Three things to see there. **The format string is the contract**: the caller says what types are coming, and the callee reads them blind — \`%d\` reads an int, \`%s\` reads a char pointer, and a mismatched format is undefined behaviour the compiler will not catch. The format string is input, and where it comes from the user it is the vulnerability class behind about half of C's history: a \`printf(user_input)\` hands the attacker the machine's registers. **A \`va_list\` is consumed once** — after one pass you cannot read it again, which is why the two-pass sizing idiom copies it with \`va_copy\` first. And **you cannot count arguments**: there is no argc for \`...\`. The format string is the only thing that says how many, which is why the caller and callee must agree on it completely.

For the exercise, that agreement is a tiny logger: a \`level\` and a printf-style format, sized first, rendered second, printed with a level tag. The variadic machinery is small; the discipline is that the contract (the format) is fixed in code and never assembled from untrusted text.

::widget drill-c-arg-1::

::widget drill-c-arg-2::

## Where this bites

A tool accepting a numeric argument that calls \`atoi\` — garbage becomes zero, zero becomes a valid-looking value, and the program keeps going with a wrong answer it will never flag. A directive that passes attacker text straight into \`printf\` — the attacker's format walks your stack. The command line is the most convenient attacker surface you will ever ship; treat every \`argv\` byte the way you treated every wire byte.

## The ladder

Each rung: bytes from the wire (c-12) → walked (c-13) → owned (c-14) → off disk (c-15) → from the user's own hands (c-16). The C II bridge is complete; the metal below it is now a place you can stand.

::widget ladder-c:c-types-1,c-pointers-1,c-parse-1,c-recursion-1,c-tree-2,c-file-2,c-arg-2::
`,
    },
  ],
};




