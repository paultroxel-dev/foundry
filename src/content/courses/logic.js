export default {
  id: "logic",
  track: "eecore",
  title: "Logic Design Refresher: Gates to State Machines",
  short: "Logic Design",
  blurb:
    "Boolean algebra, the combinational blocks that appear inside every peripheral, and the timing rules that turn a correct design into a reliable one.",
  level: "Refresher",
  icon: "binary",
  accent: "azure",
  prereq: "Logic design",
  lessons: [
    {
      id: "log-01",
      title: "Boolean algebra, K-maps, and the cost of a term",
      minutes: 19,
      summary:
        "The identities worth keeping, why the minimal expression is not always the fastest, and the hazard a K-map will happily hand you.",
      sources: ["harris-ddc", "weste-cmos", "kocher-1999", "patterson-co"],
      body: `Two-level logic is the language every datasheet, every synthesis report and every glitch speaks in. You are not going to design a CPU in this lesson. You are going to be able to read a truth table, a schematic or a bitstream, say what it computes, estimate what it costs, and name the conditions under which it stops being true. [[1]]

## The identities that actually do the work

Everything reduces to a handful of manipulations. Learn these four and derive the rest:

\`\`\`
A + A'B  = A + B          absorption
A + AB   = A              redundancy
AB + A'C + BC = AB + A'C  consensus
(AB)'    = A' + B'        De Morgan
\`\`\`

The consensus theorem is the one people forget, and it is the one that matters on a bench. The term \`BC\` is redundant in the algebraic sense, because every input that makes it true also makes one of the other two terms true. It is not redundant electrically: it is the term that holds the output steady while \`A\` changes. Remove it and you get a static-1 hazard, which is a one-gate-delay glitch on an output that was supposed to stay high. [[2]]

Canonical forms exist so you never have to argue about equivalence. A sum of products (SOP) is an OR of AND terms; a product of sums (POS) is an AND of OR terms. Both are two-level, and both are directly realisable in NAND or NOR alone, which is why "two-level" is a meaningful class: it is the shallowest logic you can build, so it is the fastest and the easiest to analyse. [[1]]

## Minimisation is three goals, not one

A K-map minimises literals. That is one of three things you care about:

- **Literals** set the gate count and the fan-in. Fewer is cheaper.
- **Logic depth** sets the delay. Two levels is the floor for an arbitrary function; three levels of small gates can be faster than two levels of enormous ones.
- **Fan-in** sets the real delay, because a 6-input NAND is not one gate but a tree of them with its own internal timing.

This is why a synthesiser will sometimes refuse your hand-minimised expression. It is not being difficult: a wide AND-OR is a long chain in the target cell library, and it will rebalance into something with more literals and less delay. Read the timing report, not the equation.

## Reading a K-map

A K-map is a truth table in Gray order, so any two neighbouring cells differ in exactly one variable. That adjacency is the entire trick: a group of 2^k adjacent 1s eliminates k variables, because those k variables take both values inside the group.

- Two adjacent 1s eliminate one variable.
- Four in a line or a 2x2 square eliminate two.
- Eight eliminate three.
- The edges wrap, and the four corners of a 4-variable map are mutually adjacent.

Groups must be rectangular, must be a power of two in size, and should be as large as possible. Overlapping groups are allowed and usually necessary.

## Worked example

Take \`F(A,B,C) = Σ(0,1,2,5,6,7)\`. Canonical SOP is six three-literal terms, eighteen literals. On a K-map the 1s sit at \`000, 001, 010, 101, 110, 111\`. Six prime implicants exist: \`{0,1}\` gives \`A'B'\`, \`{0,2}\` gives \`A'C'\`, \`{1,5}\` gives \`B'C\`, \`{2,6}\` gives \`BC'\`, \`{5,7}\` gives \`AC\`, and \`{6,7}\` gives \`AB\`. Two different minimal covers of three pairs each exist. One is \`{0,1}\`, \`{2,6}\`, \`{5,7}\` — those three cover all six minterms:

\`\`\`
F = A'B' + BC' + AC
\`\`\`

Six literals instead of eighteen. The second minimal cover is the other three primes (\`{0,2} = A'C'\`, \`{1,5} = B'C\` and \`{6,7} = AB\`), so the minimal answer is not unique. Both are correct; pick the one whose terms map to the cells you have.

::widget kmap::

## Don't-care terms, and the trap inside them

If an input combination genuinely cannot occur, mark it \`X\` and include it in a group whenever that shrinks the result. This is how a decoder for ten valid states comes out tiny. The trap is that "cannot occur" is a claim about the rest of the system, not about the logic you are minimising. A don't-care that can occur is a latent bug that no simulation will show you, because the simulation inherits your assumption. Prove the impossibility from the state machine or the protocol, then use it. [[1]]

## Hazards, and why an attacker cares

A static-1 hazard is a momentary 0 on an output that should hold 1. It appears when two product terms are adjacent in the map but not covered by a shared term, so during the transition the output is briefly the OR of two zeros. Adding the consensus term removes it.

This matters in two directions. Defensively, a glitch on a write-enable or a chip-select is a spurious transaction. Offensively, it is a target: a design that latches a comparison result can be made to latch the pre-comparison value by shifting the clock edge by a few nanoseconds, which is the physical basis of many clock-glitch attacks. [[2]]

Comparison logic has a second, purely software-visible leak. A naive string or MAC comparison exits on the first mismatching byte, so the time it takes reveals how many leading bytes were correct. Kocher's original timing work made this class of leak famous, and constant-time comparison is now the standard mitigation. [[3]] When you read firmware and see an early \`return 0\` inside a compare loop, you have found a real vulnerability, not a style issue.

## Exercise

Minimise \`F(A,B,C) = Σ(0,1,2,5,6,7)\` on paper before touching the widget, then check the widget's answer. Then add a consensus term by hand and say, in one sentence, which transition it protects.`,
    },
    {
      id: "log-02",
      title: "The combinational blocks inside every peripheral",
      minutes: 20,
      summary:
        "Mux, decoder, adder, comparator, and the register file: five blocks that explain almost every digital circuit you will ever read.",
      sources: ["harris-ddc", "patterson-co", "intel-sdm", "armv7-m"],
      body: `**The multiplexer is universal.** Any boolean function of n variables can be implemented with a 2^n-to-1 mux and constants on its data inputs: the select lines are the variables, the data inputs are the truth table. That is not trivia, it is why an FPGA lookup table is literally a truth table with a mux in front of it, and why a bitstream is readable as logic. [[1]]

\`\`\`
Y = S ? B : A          /* 2-to-1 mux */
Y = S1 ? (S0 ? D3 : D2) : (S0 ? D1 : D0)
\`\`\`

**The decoder** takes n bits to one of 2^n outputs, exactly one of which is high. A 3-to-8 decoder plus an OR gate is another universal construction, and it is how address decoding works: the chip select for a peripheral at \`0x4001_0000\` is a decoder looking at the top address bits, qualified by the bus strobe. When you find a peripheral responding at an address the datasheet does not document, you have found a decoder whose mask is wider than the documentation says. [[2]]

**Adders.** A ripple-carry adder is n full adders chained, and the carry chain is the critical path: delay grows linearly with width. Carry-lookahead breaks the chain by computing generate (\`G = A & B\`) and propagate (\`P = A ^ B\`) in parallel, then combining them with a prefix tree. You rarely design one, but the pattern recurs everywhere: a priority encoder, a leading-zero counter and a fast comparator are all prefix computations. Recognising it tells you where the timing will hurt. [[1]]

**Comparators** are subtractors whose result you throw away. Equality is an XNOR tree; magnitude is a subtractor plus sign logic. The subtlety is signedness. \`0xFFFFFFFF\` is \`-1\` as \`int32\` and \`4294967295\` as \`uint32\`, and the hardware comparison differs only in whether the sign bit participates. A C compiler emits \`setl\` versus \`setb\` for the same source-level \`<\`, and a bounds check written with the wrong type silently accepts a negative index. [[3]]

**The register file** is a dual-ported RAM with two read decoders and one write decoder. It is small enough to be built from flops with muxes, which is why register access is single-cycle on almost every core, and why a fault injected into the write decoder corrupts two registers at once. [[2]]

## Registers are not just storage

\`\`\`c
struct ctrl {
    uint32_t en      : 1;   /* bit 0  */
    uint32_t mode    : 3;   /* bits 3:1 */
    uint32_t clkdiv  : 4;   /* bits 7:4 */
    uint32_t reserved: 24;
};
\`\`\`

A bitfield like that is a mux and a decoder on the other side of a bus. Reading a peripheral register is a mux selecting one of many internal signals; writing it is a decoder driving one of many enables. This is why the reserved bits matter: on many parts a write to a reserved bit is silently dropped, on others it sets a bit that enables a test mode. The Intel SDM documents reserved-bit behaviour per MSR for exactly this reason. [[3]]

::widget bitfield::

## Where this shows up in an attack

Firmware routinely implements in software what the hardware already does. If you understand that a password comparison is an XNOR tree, you understand why an early-exit loop turns it into a chain with a timing signature. If you understand that a bounds check is a signed comparison, you understand why a length field read as \`int8_t\` turns \`len = 0xFF\` into \`-1\` and passes a \`len < 256\` check. Both bugs are in the CWE Top 25 for the same reason: the hardware semantics are not what the source appears to say. [[4]]

## Exercise

Express a 2-to-1 mux as a sum of products and as a product of sums. Then take the bitfield widget, set \`len = 0xF\`, and write down what a loop \`for (i = 0; i < len; i++)\` does if \`len\` is declared \`int8_t\` instead of \`uint8_t\`.`,
    },
    {
      id: "log-03",
      title: "Sequential logic, setup and hold, metastability",
      minutes: 21,
      summary:
        "The timing rules that decide whether a correct design works, the synchroniser you should never skip, and why glitching is metastability with intent.",
      sources: ["weste-cmos", "harris-ddc", "hhh", "armv7-m"],
      body: `A flip-flop samples its input at a clock edge. For the sample to be meaningful the data must be stable for **t_setup** before that edge and **t_hold** after it. These are not suggestions: they are the window during which the internal latch is resolving, and data that changes inside the window can leave the output at an intermediate level for an unbounded time. That condition is metastability. [[1]]

The single-cycle timing equation for a path between two flops is:

\`\`\`
T_clk >= t_cq + t_comb + t_setup + t_skew
slack  = T_clk - (t_cq + t_comb + t_setup)
\`\`\`

Everything you do in timing-driven design is either shortening \`t_comb\` (logic depth, fan-out, wire) or buying back skew. When a design fails timing, the report names the path, and the path is almost always a carry chain, a wide comparator, or a long high-fan-out net. [[2]]

::widget timing::

## The synchroniser

An asynchronous input, a button, a reset from another domain, or another clock domain's output will eventually violate setup or hold. There is no schedule that avoids it, only a probability you can make small.

Two flip-flops in series is the standard answer:

\`\`\`
async --[FF1]--[FF2]--> sync
\`\`\`

The first may go metastable. The second samples a full clock period later, by which time the first has resolved with overwhelming probability. The honest word is probability, because the mean time between failures is finite:

\`\`\`
MTBF = e^(t_resolve / tau) / (T0 * f_clk * f_data)
\`\`\`

\`tau\` and \`T0\` are technology constants, \`f_data\` is how often the input changes, and \`t_resolve\` is the slack the second flop gives the first. The exponent is the whole story: doubling the resolution time squares the MTBF, which is why one extra flop buys decades and why a third flop is cheap insurance on a fast clock. [[1]]

Two rules that catch people:

- Never pass a multi-bit bus through independent synchronisers. The bits resolve on different cycles and you sample a mixture of old and new values. Use a handshake, a Gray-coded counter, or an asynchronous FIFO.
- Never synchronise a signal and then use its unsynchronised version elsewhere. The synchronised copy is the only one that is safe.

## Latches, and the rule that keeps you out of trouble

A latch is level-sensitive and transparent for half the clock; a flop is edge-sensitive. Latches are smaller and faster, and they are also how you build a race condition by accident. The discipline that works: one clock, one edge, no combinational feedback, every state element a flop. If you need a latch, you have a specific reason, and you can explain the hold-time consequence. [[2]]

## Reset is a timing problem too

An asynchronous reset that releases near a clock edge produces the same metastability as any other asynchronous input, so it needs a reset synchroniser: assert asynchronously, de-assert synchronously to the clock. On Cortex-M parts the reset and clock controller does this for you; on an FPGA you write it. [[4]]

## Why an attacker cares

Glitching works by violating exactly these rules. Shorten one clock period by a few nanoseconds and the setup time is violated, so a flop captures the value from the previous cycle: a counter skips, a comparison latches its pre-comparison state, or a branch resolves to the not-taken path. Fault injection is metastability with intent, and the wider the violation window you can create, the more reliable the fault. [[3]]

The defensive corollary is that a security check implemented in a single flop is a single point of failure. Double-sampling a comparison result, or recomputing it after the fact, costs one flop and removes an entire class of attack.

## Exercise

Using the timing widget, find the clock period at which a 100 MHz part with \`t_cq = 1.2 ns\`, \`t_comb = 4.5 ns\` and \`t_setup = 0.8 ns\` fails, then find the resolution time a two-flop synchroniser needs to reach a 1000-year MTBF at 1 MHz of asynchronous data.`,
    },
    {
      id: "log-04",
      title: "Finite state machines, and why every protocol is one",
      minutes: 19,
      summary:
        "Moore, Mealy, state encoding, and reading a bus transaction as a graph you can attack.",
      sources: ["harris-ddc", "nxp-i2c", "usb2", "ieee1149"],
      body: `A state machine is a set of states, a transition function, and an output function. If the output depends only on the state it is a **Moore** machine; if it depends on state and input it is **Mealy**, which responds one cycle earlier and pays for it with a combinational path from input to output. Every bus controller, every parser, every bootloader is one of these, whether or not the author drew the diagram. [[1]]

## Reading a protocol as a graph

I2C is a small machine with a large edge case list: idle, start, address, ack, data, ack, stop, and the repeated-start case where a new address replaces the stop. The specification's state diagram is normative, which means every implementation either matches it or has a bug you can find by comparison. [[2]]

USB is the same idea at a larger scale: the protocol engine is a machine over packet types, and the interesting attacks live in the transitions the specification allows but the implementation did not expect. [[3]]

JTAG is the cleanest example because the standard publishes the diagram: sixteen states, a mandatory reset path, and an instruction register that decides what the data register is connected to. Once you can read that graph you can drive a TAP you have never seen before. [[4]]

## The bugs are always in the missing state

A parser without an explicit "address received, not acknowledged" state will accept a transaction it should reject. A bootloader without a "locked" state will accept commands it was never meant to. A protocol engine without a "waiting for the host to drain the buffer" state will drop a byte under load, which is the origin of a surprising number of firmware CVEs.

The security-critical property is what the default transition does. Fail-open means an unexpected input returns you to idle and you try again; fail-closed means an unexpected input parks you in a state that only a reset leaves. For anything that authenticates, fail-closed is the only acceptable choice. [[1]]

\`\`\`c
typedef enum { IDLE, ADDR, DATA, DONE, LOCKED } st_t;

st_t step(st_t s, uint8_t b) {
    switch (s) {
    case IDLE:   return (b == CMD_START) ? ADDR : IDLE;
    case ADDR:   return validate(b) ? DATA : LOCKED;
    case DATA:   return (b == CMD_STOP) ? DONE : DATA;
    case DONE:   return IDLE;
    case LOCKED: return LOCKED;      /* the security property lives here */
    }
    return LOCKED;                   /* default: fail closed */
}
\`\`\`

::widget fsm::

## State encoding is an attack surface

- **Binary** uses the fewest flops and the most next-state logic.
- **One-hot** uses one flop per state, decodes trivially, and is the FPGA default.
- **Gray** changes one bit per transition, which removes glitches on the state bus.

The encoding changes what a single bit flip does. In a one-hot machine, flipping a state bit can jump to an unrelated state, and if that state is "authenticated" the fault is a privilege escalation. In a binary encoding, a flip usually lands on a neighbouring state, which is often harmless. Attackers count states, look at the encoding in the bitstream or the disassembly, and choose the flip with the best outcome. This is why safety-critical designs add redundant state encoding: the cost is a few gates, the benefit is that single faults are detected rather than obeyed. [[1]]

## Exercise

Draw the state graph for the UART receiver in the bus lab. Count the states, then work out which single bit you would flip to make it accept a frame with a bad stop bit. Then do the same for the machine in the widget and note which flip gets you out of \`LOCKED\`.`,
    },
  ],
};