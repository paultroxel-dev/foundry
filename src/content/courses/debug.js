export default {
  id: "debug",
  track: "firmware",
  title: "Debug Ports and Trace",
  short: "Debug & Trace",
  blurb:
    "JTAG and SWD as instruments rather than mysteries: the TAP state machine, boundary scan, halting a core, patching a check, and what trace leaks.",
  level: "Advanced",
  icon: "cpu",
  accent: "amber",
  prereq: "C, the boot chain lesson, a probe and a board you own",
  lessons: [
    {
      id: "dbg-01",
      sources: ["ieee1149", "practical-iot"],
      title: "The TAP state machine",
      minutes: 14,
      summary: "Sixteen states, one data line, and the reason every JTAG problem is a timing-of-TMS problem.",
      body: `JTAG is not a protocol with packets. It is a sixteen-state machine clocked by \`TCK\` and steered by \`TMS\`, with data moving on \`TDI\` and \`TDO\`. Once you can picture the machine, every "my probe does not see the chain" problem becomes a question about which state you are in.

## The machine

\`\`\`
        Test-Logic-Reset
              |
        Run-Test/Idle
         /          \\
   Select-DR      Select-IR
      |               |
   Capture-DR      Capture-IR
      |               |
   Shift-DR        Shift-IR        <- data moves here
      |               |
   Exit1-DR        Exit1-IR
      |               |
   Update-DR       Update-IR
\`\`\`

Two paths branch off: \`Pause-DR\`/\`Pause-IR\` between \`Exit1\` and \`Exit2\`, which exists so a slow host can hold the chain without losing its place. Five \`TMS=1\` clocks from anywhere reach \`Test-Logic-Reset\`, which is why "clock TMS high five times" is the universal reset. [[1]]

## Registers, not memory

The chain has an instruction register and at least one data register. You shift an opcode into \`IR\`, then shift data through whichever \`DR\` that opcode selected. The mandatory ones are:

- \`BYPASS\` — a single-bit \`DR\`, used to shorten the chain so a device can be skipped.
- \`IDCODE\` — a 32-bit register whose bit 0 is always 1, bits 1–11 are the manufacturer, and the rest identify the part.

\`IDCODE\` is the diagnostic you should always run first. A chain of all ones means nothing is driving \`TDO\` (wiring or power). A chain of all zeros means the same in the other direction. A plausible 32-bit value with a known manufacturer is proof that the port is alive and that your clocking is correct. [[1]]

## The usual mistakes

- **\`TMS\` floating.** It must be pulled up on the target, but a missing pull-up means the chain lands in random states.
- **Wrong \`TCK\` rate.** Start slow, at 100 kHz, and raise it only after \`IDCODE\` is stable. Long cables and slow level shifters fail at speed.
- **\`VTREF\` unconnected.** The probe needs to know the IO voltage. Without it, it either refuses or drives the wrong level into the target.
- **Chain length unknown.** If \`IDCODE\` returns a value shifted by a few bits, there is another device in the chain you did not account for.

## Exercise

Clock the chain to \`Test-Logic-Reset\`, run \`IDCODE\`, and decode the manufacturer field by hand. Then add a second device in a chain and watch the total \`IR\` length change.
`,
    },
    {
      id: "dbg-02",
      sources: ["ieee1149", "harris-ddc"],
      title: "Boundary scan as a wiring diagram",
      minutes: 12,
      summary: "EXTEST and SAMPLE turn every pin into a readable and drivable bit, which is a netlist you did not have to draw.",
      body: `Boundary scan exists so that a board can be tested without physical probes. Every IO pin of a compliant device sits behind a scan cell: a flip-flop you can preload, capture, or drive. That is an instrument, and it is usually left enabled on production hardware because nobody thought of it as a security feature.

## The two instructions that matter

- **\`SAMPLE/PRELOAD\`** captures the current pin states into the boundary register without disturbing operation. You get a snapshot of every pin at one clock, which is a logic analyser with hundreds of channels.
- **\`EXTEST\`** disconnects the device's internal logic from its pins and drives the boundary register out instead. You now control every pin from the chain.

Together they let you trace a net without a schematic: drive a pin low on one device, sample the candidate pins on another, and the one that went low is the connection. A \`BSDL\` file, if the vendor published one, tells you the cell order so you do not have to discover it.

## Reading a board

The practical loop:

1. \`IDCODE\` every device in the chain and write down the order.
2. Load \`SAMPLE\` and capture the pin states while the board runs. You have a snapshot of the whole board's IO at one instant.
3. Load \`EXTEST\` and walk a single bit across the register, sampling the rest of the chain. Each step tells you which pins are tied together.
4. Hold a boot pin low, or a chip select high, at exactly the right moment, without touching the board.

## Where it stops being a test tool

\`EXTEST\` driving pins is a physical attack from inside the device. Hold the flash's \`CS\` high while the SoC boots and you can read the bus without contention. Hold a reset line to keep one device out of the way. Pulse a pin in a window the firmware never expected.

The mitigations are blunt: disable the boundary scan cells in production (a permanent, one-way fuse on many parts), or accept that the port is an attack surface. Many vendors choose the second option, which is why the technique still works. [[1]]

## Exercise

With a device you own and its \`BSDL\`, use \`SAMPLE\` to capture the state of every pin while the device is idle. Identify the flash chip select from the snapshot alone.
`,
    },
    {
      id: "dbg-03",
      sources: ["armv7-m", "yiu-cortex"],
      title: "SWD: the two-wire core door",
      minutes: 13,
      summary: "The debug port and access port model, the IDCODE handshake, and reading memory through a two-wire link.",
      body: `SWD is the ARM answer to "JTAG is four wires and I have two". \`SWCLK\` and \`SWDIO\`, with a bidirectional data line, and the same core access as JTAG on most Cortex-M parts. It is the port you will actually meet on a modern board.

## Two layers

SWD gives you access to a **debug port**, which gives you access to one or more **access ports**, which are the things that actually read memory.

- The **DP** answers a fixed \`IDCODE\` and manages the connection. Its register 0 is the \`IDCODE\` in \`DPIDR\`, which is how you confirm the link before anything else.
- The **AP** is where the work happens. The \`MEM-AP\` (\`AHB-AP\` on most parts) exposes the bus: write an address to \`TAR\`, read or write data through \`DRW\`, and you are reading memory with two wires.

A typical read is three transfers: select the AP, write \`TAR\`, read \`DRW\`. Tools hide this, but knowing the shape explains why a slow probe is slow and why a bad clock gives you plausible garbage.

## Confirming the link

Read \`DPIDR\` and check it against the documented value for the part family. A value of all ones means \`SWDIO\` is not being driven; all zeros usually means the line is held low or the target is not powered. Getting a real value is the entire handshake. [[1]]

## Debug authentication

Modern parts add a layer above the DP: a debug authentication challenge that must be answered before the AP opens. If you do not have the credential, the AP returns errors that look like wiring faults. Before you spend an hour on a cable, check the part's documentation for a debug authentication or lifecycle state, because a locked part and a miswired probe behave similarly.

## Trace and the SWO pin

An optional third pin, \`SWO\`, carries trace and \`printf\` output. It is not needed for memory access but it is a gift when present: a firmware that prints its state at boot tells you more in one capture than an hour of static analysis.

## Exercise

Read \`DPIDR\` from a Cortex-M you own, then read four bytes from the vector table at \`0x00000000\` and confirm the initial stack pointer looks like a RAM address. If it does, you have a working memory read.
`,
    },
    {
      id: "dbg-04",
      sources: ["practical-re", "yiu-cortex"],
      title: "Halting, reading, patching",
      minutes: 14,
      summary: "Breakpoints, watchpoints, and the two-line patch that turns a signature check into a no-op.",
      body: `A debug port is only half the story. What you do with it is a workflow, and the workflow is the same on every target.

## Halt, then look

Halting the core gives you every register and the whole address space at that instant. The useful first moves:

- Read the **vector table** to find the reset handler and the initial stack pointer.
- Read the **memory map** by trying reads: RAM answers fast, unmapped regions fault. The fault pattern is a map.
- Search for the **strings** you saw in the extracted image, and follow references back to the code that uses them.

## Breakpoints and watchpoints

A hardware breakpoint is a comparator on the address bus; a watchpoint is a comparator on a data address. They need no code modification, which matters when the flash is read-only and checksummed.

The pattern that solves most challenges: set a watchpoint on the byte the firmware compares against, run, and read the value when the watchpoint fires. You have just extracted a secret by watching it being used, without reading the storage it came from. [[1]]

## The two-line patch

Signature checks and license checks almost always end in a conditional branch. Halting at the branch and forcing the program counter past it is enough to prove the finding. To make it permanent:

\`\`\`
original:  cmp  r0, #0
           beq  fail
patched:   movs r0, #1
           nop
\`\`\`

Two bytes changed, same length, no branch. On a flash target this is a \`BL\` to \`NOP\` or a register load, and it is why "the firmware is signed" and "the firmware cannot be modified" are different claims: the signature protects the image at rest, not the core at run time.

## Where the patch lives

If the image is verified at boot, a modified flash image fails the check, so the patch has to happen after verification: in RAM at run time through the debug port, or by glitching the check. That distinction is the whole reason the fault track exists.

## Exercise

On a target you own, find the check that decides whether a debug command is accepted, halt at the branch, and force the accepted path without modifying flash. Then write down what a permanent patch would need.
`,
    },
    {
      id: "dbg-05",
      sources: ["arm-a-profile", "sp800-193"],
      title: "Trace, and the cost of locking it down",
      minutes: 12,
      summary: "Instruction trace as an oracle, and what readout protection actually covers once the port is closed.",
      body: `Trace is the debug feature that does not need to stop the processor. Instead of halting, the core streams what it executed to a buffer or a pin, and you reconstruct the program from the record.

## Why trace is worse than a breakpoint

A breakpoint tells you one address. Trace tells you the path: every branch taken, every function entered, every exception. Two uses matter for security:

- **Recovering a control flow** you cannot disassemble because the code is encrypted in flash and only decrypted at run time. Trace shows the decrypted execution path.
- **Confirming a key-dependent branch.** If the trace differs for two different keys, the branch is key-dependent, and that is a timing leak you can measure without a scope.

On ARM, \`ETM\` provides instruction trace and \`ITM\` provides software-generated messages; both are configured through the same debug access. If they are enabled, a probe is a complete observability platform. [[1]]

## Locking it down

Readout protection is the usual countermeasure, and it is worth understanding exactly what it does:

- **It blocks the debug port** from reading the protected flash region. That is all it does.
- **It does not encrypt the array.** Code can still read its own flash; that is the whole point.
- **Level 1 is often reversible** by a mass erase, which destroys the secret and returns the part to an open state. Level 2 is permanent.
- **It does not cover external memory**, a bootloader's own copy, or a key printed to a log.

So the honest statement is: readout protection raises the cost from "clip and read" to "find a way around the lock". The ways around it are the fault track and the side-channel track, and both exist because the lock is a check in the boot path rather than a property of the silicon. [[2]]

## The design that actually works

The property you want is that the secret is never present in a form an attacker can read, at any level of access: keys held in a secure element that will not export them, encrypted external memory whose key never leaves the die, and debug permanently disabled on shipped parts. Everything else is a speed bump, and saying so plainly is the value of an assessment.

## Exercise

For a part you use, look up the exact wording of its readout protection levels. Write one sentence per level stating what an attacker with the port open can and cannot do. Then check whether the vendor's marketing claims match.
`,
    },
  ],
};