export const ENCYCLOPEDIA_CATEGORIES = [
  "Foundations",
  "Silicon",
  "Firmware",
  "Buses",
  "Attack",
  "Defence",
  "Bench",
  "AI",
];

import { ENCYCLOPEDIA_EXTRA } from "./encyclopedia-extra";
import { ENCYCLOPEDIA_DEEP } from "./encyclopedia-deep";
import { ENCYCLOPEDIA_AI } from "./encyclopedia-ai";

export const ENCYCLOPEDIA = [
  {
    id: "boot-chain",
    title: "The Embedded Boot Chain",
    category: "Foundations",
    dek: "From the first instruction after reset to the application: who verifies whom, where the root of trust actually lives, and why recovery consoles undo everything.",
    read: 11,
    tags: ["boot", "rom", "secure boot", "trust", "recovery"],
    sections: [
      {
        h: "What happens in the first millisecond",
        body: `Reset releases the core, the program counter loads from a fixed address burned into mask ROM, and the ROM code runs. On most SoCs that address holds a small, unchangeable bootloader whose only job is to find the next stage: read a strap pin, probe SPI flash, try eMMC, then USB, then UART.

Two things about this stage matter for everything that follows. First, the ROM is the only code the vendor cannot patch, so it is where the root of trust is implemented and where its bugs live forever. Second, the ROM decides what "next stage" means, which makes it the single most valuable target in a device: compromise the ROM's parsing and every later verification is irrelevant.

The chain is a sequence of increasingly capable loaders, each verifying the next: ROM to first-stage bootloader, first stage to second stage, second stage to the operating system or application. Each link inherits its trust from the one before it, which is why the chain is only as strong as the weakest link and only as strong as the ROM.`,
      },
      {
        h: "Where trust is actually anchored",
        body: `A signature check is only meaningful if the key it checks against cannot be changed. In practice that means the public key or its hash lives in one of three places: mask ROM, one-time-programmable fuses, or a region of flash that the boot ROM refuses to re-verify after it is locked.

The common failure is not a broken cipher, it is a key stored in the same flash as the image it verifies. If you can write the flash you can replace both the image and the key, and the chain verifies a forgery happily. The second common failure is partial coverage: the header is signed but the section table is not, so an attacker repoints a section at their own payload without touching a signed byte.

When you audit a chain, write down four things per link: what is verified, with what key, from where the key is read, and what happens on failure. Anything that does not fail closed is a vulnerability, not a design choice.`,
      },
      {
        h: "Stages you will actually meet",
        body: `**BootROM** is masked into the die. It sets up clocks and DRAM, then loads stage one from a configurable source. On many parts it also implements a recovery protocol over USB or UART that cannot be disabled, which is the single most reliable entry point in hardware hacking.

**First-stage bootloader** (SPL, MLO, X-Loader, FSBL) is small, lives in on-chip SRAM, and initialises DRAM. It is often unsigned even on devices whose later stages are signed, because it was written before the signing requirement existed.

**Second stage** (U-Boot, U-Boot proper, Little Kernel) is where you find a console, a command prompt, and environment variables that decide what gets booted. U-Boot is a small operating system with a shell, and its environment is stored in flash where you can usually edit it.

**The application** is the payload. On Linux devices this is a kernel plus a root filesystem; on bare-metal parts it is your firmware.`,
      },
      {
        h: "The recovery console problem",
        body: `Almost every device ships with a way to recover from a failed update: a USB DFU mode, a UART download mode, an SD-card boot fallback, a test point that forces a specific boot source. These exist because manufacturing and field returns demand them, and they are frequently less protected than the normal boot path.

The audit question is not "is there a recovery mode" but "what does it verify". If the recovery path accepts an unsigned image because it must work when the signature is the thing that broke, you have a permanent bypass. The fix is a recovery image signed by a key that lives in fuses and is never exposed, plus a hardware-only entry condition such as a shorted pad inside the case.

Practically: before you spend a week on glitching, look for the recovery path. Short the boot strap, hold a button, or apply a specific voltage at reset and watch what the console says. A surprising number of "secure" devices hand you a shell in DFU mode.`,
      },
    ],
    seeAlso: ["secure-boot", "spi-flash", "jtag-swd"],
  },
  {
    id: "jtag-swd",
    title: "Debug Ports: JTAG and SWD",
    category: "Silicon",
    dek: "The four-wire state machine that owns your processor, the two-wire version that replaced it, and the protection bits that stand between you and a memory dump.",
    read: 12,
    tags: ["jtag", "swd", "openocd", "tap", "idcode", "debug"],
    sections: [
      {
        h: "The TAP is a state machine, not a bus",
        body: `JTAG is four signals: TCK, TMS, TDI, TDO. There is no address bus and no read strobe. Instead, TMS is sampled on every TCK rising edge and walks a sixteen-state machine called the Test Access Port. From the TAP you shift bits into an instruction register or a data register.

To identify a device you walk the TAP to Shift-IR, shift in the IDCODE instruction (all ones, 32 bits), then walk to Shift-DR and shift out 32 bits. A valid IDCODE has bit 0 set and decodes to a manufacturer and part number. A stream of all zeros or all ones means you have the wrong pin, the wrong order, or a held reset.

Because the TAP is a shift register chain, multiple devices on one board can be daisy-chained: their TDI and TDO connect in series and the total instruction register is the sum of all widths. This is why a JTAG scan on a populated board reports several IDs, and why you must know the chain order to address one part.`,
      },
      {
        h: "SWD: two wires, same power",
        body: `ARM's Serial Wire Debug replaces the TAP with a packet protocol on SWDIO and SWCLK. There is still a state machine, but it is driven by a line protocol: a request packet of eight bits, a turnaround cycle, then a read or write of up to 32 bits, then a parity check.

The practical consequences are good for you. Two pins fit on a 0.05 inch header that a pogo jig can hit, the protocol tolerates longer leads than JTAG, and every Cortex-M part has it. SWD also gives access to the debug access port, a small memory-mapped router that reaches the core's registers, the flash controller, and vendor-specific blocks.

A minimal SWD hookup is SWDIO, SWCLK, GND, and often nRESET. Do not connect the target's VCC unless you need to sense it; powering the target from your probe is how you brown out a running device and lose the state you were trying to observe.`,
      },
      {
        h: "What a halted core gives you",
        body: `Once the core halts you have effectively root. You can read any address the bus can reach, including flash, SRAM, and peripherals. You can write memory, which means patching a comparison instruction in place and letting the device continue. You can set hardware breakpoints on execution or data access, which is how you find the exact cycle where a key is compared.

The three operations worth memorising in OpenOCD are \`halt\`, \`mdw\` (memory display word), and \`dump_image\`. With GDB attached, \`x/32wx\` and \`set {int}addr = value\` do the same thing with better ergonomics.

Read the memory map before you dump. Dumping a 512 MB flash region that is mostly unmapped takes hours and fills your disk with zeros; read the linker script or the datasheet and dump the regions that exist.`,
      },
      {
        h: "Protection: RDP, DBGEN, and lock bits",
        body: `Vendors ship a register that gates debug access. STM32 calls it readout protection: level 0 is open, level 1 blocks reads of flash and backup SRAM but still allows a mass erase, level 2 is permanent and disables the port for the life of the die. NXP and Nordic have equivalents with different names and different failure modes.

Level 1 is the interesting case, because the port still works for some operations and the protection lives in a flash option byte that the boot ROM reads at reset. That combination is exactly what a voltage or clock glitch can disturb: fault the option-byte read and the part comes up believing it is unprotected. This is the most common published attack on STM32 parts and it needs a ChipWhisperer, not a soldering iron.

Before concluding a port is dead, verify the basics: correct pinout, ground shared with your probe, target powered, nRESET not held low, and the correct transport selected. A surprising share of "protected" devices are simply wired wrong.`,
      },
    ],
    seeAlso: ["boot-chain", "swd-openocd", "glitching"],
  },
  {
    id: "memory-corruption",
    title: "Memory Corruption on Embedded Targets",
    category: "Firmware",
    dek: "Stack frames, heap metadata, and the countermeasures that are usually compiled out. Why embedded exploitation is easier than desktop exploitation, and where that stops being true.",
    read: 13,
    tags: ["stack", "heap", "canary", "aslr", "overflow", "exploit"],
    sections: [
      {
        h: "The frame is the vulnerability",
        body: `A function's prologue subtracts from the stack pointer and saves the return address. Locals sit at positive offsets from the new stack pointer, and above them sit the canary, the saved frame pointer, and the return address. Because the stack grows down on ARM and x86, writing past the end of a local array walks upward through every one of those fields.

So the exploitation primitive is almost always the same: a length that is not checked against the buffer it fills. The bug may be a \`strcpy\`, a \`memcpy\` with a length from the wire, a loop that trusts a count in a header, or a format string that writes. The offset from buffer start to return address is a subtraction, not a guess, and you derive it from the frame layout or from a debugger.

On bare-metal ARM there is no MMU and no address randomisation, so the return address you write is an absolute address you already know from the image. That is why embedded exploitation reads as almost trivially easy compared to modern desktop work: no ASLR, no PIE, no NX if the region is marked executable, and often no canary.`,
      },
      {
        h: "Heap corruption is metadata corruption",
        body: `Free-list allocators store bookkeeping next to the payload: a size, a next pointer, sometimes a previous pointer and a flag. Overflowing one allocation overwrites the next chunk's metadata, and the allocator's own code then writes an attacker-chosen pointer where you pointed it.

The classic sequence is: overflow into the next chunk's size and forward pointer, free the first chunk so the allocator unlinks the corrupted neighbour, and the unlink writes \`fd\` to \`bk\` and \`bk\` to \`fd + offset\`. Choose those two values and you get a write-what-where without ever controlling the instruction pointer directly.

Embedded allocators are frequently simpler than glibc: a bump allocator has no metadata to corrupt, while a small free-list allocator is easier to exploit than glibc's because there are no safe-linking checks. Read the allocator source before you design the exploit; guessing the heap layout wastes days.`,
      },
      {
        h: "Countermeasures and how they fail",
        body: `**Stack canary.** A random word between the locals and the saved return address, checked on return. It stops the naive contiguous overflow. It does not stop a write that skips the canary, a leak that reveals it, or a fault that skips the check instruction.

**Non-executable stack.** Requires an MPU or MMU region attribute. Many Cortex-M parts have an MPU that is simply left disabled, and even when enabled, an overflow that targets a return address into existing code (return-to-libc style) does not need executable stack.

**ASLR and PIE.** Rare on bare-metal, common on embedded Linux. On Linux devices the real defence is a hardened kernel plus a non-writable, non-executable userspace, and the practical bypass is usually an information leak rather than brute force.

**Control-flow integrity.** Compiler-inserted checks that a branch target is legitimate. Effective where implemented, and on embedded toolchains it is usually not enabled at all.`,
      },
      {
        h: "Reading a crash as evidence",
        body: `A hard fault on Cortex-M gives you the fault status registers and a stacked frame. The program counter in that frame tells you where execution died; the link register tells you who called. A fault at an address made of repeating 0x41 bytes means your overflow reached the return address and the CPU tried to execute your padding.

Reproduce with the debugger attached before you write a single byte of exploit. Confirm the offset by sending a cyclic pattern and reading which four bytes land in the program counter. Everything after that is arithmetic and a decision about what to jump to: a function that prints the flag, a shell if one exists, or a small ROP chain if the region is not executable.

The habit that separates a working exploit from a week of guessing is this: never assume an offset, always measure it, and record the measurement in your lab notebook.`,
      },
    ],
    seeAlso: ["stack-frames", "firmware-analysis", "heap"],
  },
  {
    id: "power-analysis",
    title: "Power Analysis",
    category: "Attack",
    dek: "Why a chip's current draw is a function of the data it processes, how correlation turns that into a key, and what alignment and TVLA are for.",
    read: 14,
    tags: ["cpa", "dpa", "tvla", "leakage", "shunt", "aes"],
    sections: [
      {
        h: "The physical mechanism",
        body: `CMOS logic draws current when it switches. A register writing a value with many 0-to-1 transitions draws more than one writing a value with few, because each transition charges a gate capacitance. The total current during a clock cycle is therefore loosely proportional to the number of bits that changed, which is the Hamming distance between the old and new value.

That is the entire premise of power analysis: an internal value that depends on the secret key influences a measurable quantity. You do not need to predict the current exactly. You need your hypothesis to rank values in the same order as the physics, because correlation is invariant to scale and offset.

The measurement is a small voltage across a resistor in the ground path, amplified and digitised. Typical signal is millivolts on a supply drawing tens of milliamps, buried in switching noise from every other block on the die.`,
      },
      {
        h: "Correlation power analysis, step by step",
        body: `Capture N traces, each with a known input. For each of 256 key guesses, compute the hypothesised intermediate value for every trace, convert it to a leakage model such as Hamming weight, and correlate that column against every sample point of the traces.

The result is a 256 by samples matrix of correlation coefficients. Take the maximum absolute value per row and sort. The correct key guess is an outlier: it correlates at a specific sample point because that is where the S-box output is written, while wrong guesses produce noise that wanders around \`1/sqrt(N)\`.

Two practical notes. First, the peak sample point is your leakage point, and finding it is half the work; if the whole matrix is flat you have a trigger problem, not a statistics problem. Second, more traces always helps, but alignment matters more: if the capture is not triggered at the same instruction every time, averaging and correlation both degrade.`,
      },
      {
        h: "Leakage models",
        body: `**Hamming weight** of the S-box output assumes the register was zero before the write. **Hamming distance** between the previous and current value is more accurate when you know both. **Identity** works on parts whose power draw is dominated by a single bit or by an analogue quantity such as an ADC reading.

A useful trick is to attack the S-box output and the S-box input separately. The input is \`plaintext ^ key\`, which leaks with a different timing signature, and on some implementations it is the only thing that leaks at all.

When a model fails, do not assume the attack is impossible. Try the inverse, try one bit, try a different sample window, and try a different trigger offset. The literature calls this "leakage assessment by trying harder", and it is what practitioners actually do.`,
      },
      {
        h: "TVLA and the evaluation mindset",
        body: `Test Vector Leakage Assessment answers a different question: does this device leak at all, without knowing the key? Capture one set of traces with fixed inputs and another with random inputs, then run a Welch t-test per sample point. A t-value above 4.5 indicates a detectable difference between the sets, which means the device leaks something.

TVLA is the first thing an evaluator runs because it needs no key and no model. It is also the first thing a vendor runs before claiming a part is protected, which is why the interesting question is always how much of the trace the countermeasure covers.

Countermeasures you will encounter: masking (split every value into shares so no single wire carries the secret), hiding (randomise timing or add noise), and constant-time implementation. Masking is the strongest and the most expensive; hiding is the most common and the most defeatable with enough traces.`,
      },
    ],
    seeAlso: ["cpa-lab", "chipwhisperer-capture", "fault-injection"],
  },
  {
    id: "fault-injection",
    title: "Fault Injection",
    category: "Attack",
    dek: "Clock, voltage, and electromagnetic glitches: how to violate setup time on purpose, characterise a success window, and recognise a countermeasure.",
    read: 12,
    tags: ["glitch", "clock", "voltage", "em", "fault model", "sweep"],
    sections: [
      {
        h: "One physical effect, three delivery mechanisms",
        body: `Every glitch attack is the same physics: make a flip-flop capture a value before the combinational logic feeding it has settled. Clock glitching inserts an extra short clock edge. Voltage glitching drops the core rail for a few hundred nanoseconds so propagation delay rises and the same clock edge arrives too early. Electromagnetic glitching couples a pulse into the die without touching the pins.

Clock glitching is the most deterministic and the easiest to characterise: you control the exact edge, so the success window is a stable interval of offsets. Voltage glitching is more invasive but works on parts with internal clock generation where you cannot inject an edge. EM is the most surgical and the most expensive in equipment and patience.

What you are aiming at is a fault model, not a random crash. The useful models are instruction skip (one instruction does not execute), instruction corruption (it executes with a wrong operand), and data corruption (a value is read as wrong).`,
      },
      {
        h: "Characterising a window",
        body: `Sweep one parameter at a time with everything else fixed. Start with the offset relative to a trigger you control, at a wide glitch width, and record for each offset whether the target took the success path. You get a strip of hits and misses.

Then narrow. Sweep the width at the centre offset to find the reliable range, then re-sweep the offset at the best width. A real window is a small two-dimensional region, and its size is your margin: a one-offset window that works once in ten attempts is not usable, while a nine-offset window that works every time is.

Repeat every candidate at least twenty times before believing it. Glitch results are noisy, and the human instinct to stop at the first success produces writeups that nobody can reproduce.`,
      },
      {
        h: "What the target does when you hit it",
        body: `On a signature check, a fault on the comparison often leaves the comparison's result register holding a previous, successful value, so the check passes. On a password comparison implemented as an early-exit loop, a fault on the branch can skip the whole loop. On a boot verification, a fault on the branch that selects the recovery path can be more useful than one on the signature check itself.

The lesson is that you should map the branches before you glitch. Disassemble the check, find the conditional branch that guards success, and aim at the cycle where its condition is evaluated. Blind sweeping finds windows; understanding the code finds the right window.

When the target resets instead of succeeding, you are probably hitting a brown-out detector or a clock monitor rather than the logic. That is a different problem and needs a shorter or shallower pulse.`,
      },
      {
        h: "Countermeasures",
        body: `**Detectors.** Voltage and clock monitors that flag out-of-spec events and reset the part. Effective against pulses longer than their response time; defeated by pulses shorter than it. The bandwidth of the detector is the whole argument.

**Redundancy.** Execute the sensitive check twice and compare. A single fault cannot corrupt both results, unless the fault hits the comparison itself, which is why the comparison must also be hardened.

**Randomised timing.** Insert random delays so the attacker cannot align the glitch to the target instruction. Defeated by triggering on a signal that still precedes the target by a fixed interval.

**Fail-closed design.** Any detected anomaly leads to a permanent lock or a reset, never to a default-allow path. This is cheap and it is the one that actually stops most published attacks.`,
      },
    ],
    seeAlso: ["glitching", "boot-chain", "chipwhisperer-glitch"],
  },
  {
    id: "spi-flash",
    title: "External SPI Flash",
    category: "Silicon",
    dek: "The eight-pin package that holds most firmware images, how to read it without desoldering, and when encryption makes the whole exercise pointless.",
    read: 10,
    tags: ["spi", "flash", "soic8", "flashrom", "chip-off", "jedec"],
    sections: [
      {
        h: "Why this is the first thing to try",
        body: `Most routers, cameras, embedded Linux boards and a great many microcontrollers keep their firmware in a serial NOR flash chip in an eight-pin SOIC or WSON package. Reading it needs no desoldering, no debug port, and no exploit: clamp a clip over the package, connect a programmer, and read.

The chip answers to a small command set. \`0x9F\` returns the JEDEC ID, three bytes identifying manufacturer and part. \`0x03\` reads at arbitrary addresses. \`0x05\` reads the status register, whose write-enable and block-protect bits decide whether you can write at all.

The reason this matters is that the flash is the entire filesystem, the bootloader, the keys, and often the web interface. Everything downstream in the analysis pipeline starts with a dump of this part.`,
      },
      {
        h: "In-circuit reading and the bus contention problem",
        body: `With the board powered off, the SoC's SPI pins are usually high-impedance, so a clip and a programmer can drive the bus alone. That is the ideal case and it works more often than not.

It fails when the SoC holds the pins in a driven state, when the flash is powered from a rail that is also backfeeding the SoC, or when the board's decoupling makes the programmer's signal edges too slow. Symptoms are a JEDEC ID of all zeros or all ones, or a read that returns plausible data that changes on every attempt.

Three fixes, in order of intrusiveness: power the board from its own supply while the programmer drives only the signal lines; hold the SoC in reset by shorting its reset pad to ground; or desolder the chip. The reset-hold trick is the one to reach for first because it is reversible and takes ten seconds.`,
      },
      {
        h: "Writing back without bricking",
        body: `You will usually want to modify the dump and write it back: patch a check, insert a shell, change a root password. Before you write, read the original twice and compare the hashes. A dump you only read once is not a backup.

Preserve the chip's status register and block protection. Many parts ship with the top or bottom blocks protected, which means your write silently fails for the region that contains the bootloader. Clear the protection deliberately, write, then restore it.

Keep the original image somewhere you will find it, and label it with the board revision and the date. The most common way to lose a device is to write a modified image over the only copy of the original.`,
      },
      {
        h: "When the contents are useless",
        body: `Encrypted external flash is now common on anything with a security story. The SoC holds a key in fuses, decrypts the image in hardware on the fly, and the bytes you read are indistinguishable from random.

You can tell quickly: a sliding-window entropy plot that sits flat near 8 for the whole image, with no recognisable strings and no filesystem signature. If the image is encrypted, chip-off gains you nothing and the attack moves to the key: glitch the decryption path, read the key from the SoC's debug interface, or attack the running system.

Some parts encrypt only the application region and leave the bootloader in clear. Check the entropy profile by offset before you give up; a clear bootloader is enough to understand the decryption routine and where the key comes from.`,
      },
    ],
    seeAlso: ["firmware-analysis", "chip-off", "boot-chain"],
  },
  {
    id: "uart-console",
    title: "Serial Consoles and Bootloaders",
    category: "Buses",
    dek: "Finding the three-pin header, agreeing on a baud rate, and what a U-Boot prompt is worth.",
    read: 9,
    tags: ["uart", "console", "u-boot", "baud", "shell"],
    sections: [
      {
        h: "Finding the port",
        body: `Look for a row of three or four pads near the SoC or the power input, often labelled TX, RX, GND, sometimes J1, sometimes nothing. With the board powered, a multimeter in DC mode finds ground in seconds: it is continuous with the shield or the negative terminal. The other pads sit at a steady 3.3 V while idle, because UART idles high.

Two pads at 3.3 V and one at ground is the classic signature. To tell TX from RX without a scope, connect your adapter's RX to a candidate pad through a series resistor and watch for boot text at power-on. TX transmits; RX receives. If you see nothing on either, the port may be disabled in firmware or the pad may be a GPIO.

Never connect a 5 V adapter to a 3.3 V target without checking. It is the fastest way to turn a working device into a paperweight, and it happens to everyone once.`,
      },
      {
        h: "Agreeing on a rate",
        body: `The receiver must know the bit rate. If you get garbage, you have the wrong rate, the wrong parity, or inverted logic. Try 115200 first, then 57600, then 9600; those three cover most devices. Some bootloaders run at 921600 or at an odd rate derived from a divided clock.

If you have a logic analyser, measure the shortest pulse in the stream. That is one bit time. Divide one million by the pulse width in microseconds and you have the rate: 8.68 us gives 115200, 104 us gives 9600.

Garbage that looks like consistent bytes at the wrong rate is a sign you are close; total silence is a sign you have the wrong pin or the console is disabled.`,
      },
      {
        h: "What a U-Boot prompt gives you",
        body: `U-Boot is a small operating system with a shell. From its prompt you can read and write memory (\`md\`, \`mw\`), read and write flash (\`sf read\`, \`nand read\`), change the boot arguments, and load an image over TFTP or USB.

The environment is stored in flash and holds \`bootcmd\`, \`bootargs\`, and often a password. If the console is protected by a password, the environment is usually still readable, and the boot arguments tell you where the kernel and rootfs live.

Interrupting autoboot is a matter of sending a key during the countdown. If the countdown is zero, the environment variable \`bootdelay\` is the thing to change, which requires either a writable environment or a second route in.`,
      },
      {
        h: "Getting a shell",
        body: `Once you have a bootloader prompt, the standard move is to change \`bootargs\` to add \`init=/bin/sh\` or \`single\`, then boot. On many devices the kernel honours it and you land in a root shell with no password.

If the bootloader verifies the kernel, look for a way to load your own: a TFTP server on your laptop, a USB stick, or a memory card. Bootloaders are frequently less careful about what they load than the OS is about what it runs.

If there is no bootloader access at all, the console may still print the kernel log, which leaks the filesystem layout, the driver list, and sometimes a crash trace with addresses. That is still useful intelligence even without a prompt.`,
      },
    ],
    seeAlso: ["bus-pirate-uart", "firmware-analysis", "spi-flash"],
  },
  {
    id: "firmware-analysis",
    title: "The Firmware Analysis Pipeline",
    category: "Firmware",
    dek: "Acquire, identify, extract, emulate, instrument. A repeatable order of operations that turns a blob into a debuggable system.",
    read: 13,
    tags: ["binwalk", "squashfs", "qemu", "ghidra", "entropy", "pipeline"],
    sections: [
      {
        h: "Acquire and preserve",
        body: `Every analysis starts with a byte-exact copy and a hash. Read the flash twice, compare the two dumps, and record the SHA-256 with the board revision and the date. If the two dumps differ you have a flaky connection, not a firmware update, and everything downstream is fiction.

Store the original read-only. Work on a copy, and keep a note of every modification you make to the copy, because the moment you patch a byte for an experiment you have lost the ability to diff against the vendor's image.

If the image came from a vendor download rather than a chip, unzip it and check for a container format before treating it as raw flash. Many vendor downloads are a wrapper around a flash image plus a header.`,
      },
      {
        h: "Identify before you extract",
        body: `Run \`file\`, then \`binwalk\` without extraction to see what signatures are present and at what offsets. Then plot entropy against offset. A flat 8 means compressed or encrypted, a drop means a header or padding, a staircase means partitions.

This step is where you decide whether to carve or to reverse. A blob that is a container of containers wants binwalk and a filesystem extractor. A blob that is a single flat binary with no signatures wants a disassembler. A blob that is encrypted wants you to go back to the device and attack the key.

The output of this step should be a one-page table: offset, length, type, and what you think it is. That table is the map for the rest of the work.`,
      },
      {
        h: "Extract and read the boot story",
        body: `Extract the filesystems, then read the boot scripts first: \`/etc/init.d\`, \`/etc/rc.local\`, \`/etc/inittab\`, systemd units, and the web server configuration. They tell you what runs, as whom, and in what order, which is the highest-value information in the whole image.

Then read the binaries that the boot scripts start. Look for \`system()\`, \`popen()\`, \`strcpy()\`, and for anything that takes input from the network. A shell command built with \`sprintf\` from an HTTP parameter is the most common vulnerability in embedded Linux and it is found by reading, not by fuzzing.

Keep a notes file with the file path and the offset of each interesting string. You will need to go back.`,
      },
      {
        h: "Emulate, then instrument",
        body: `Running the binary is faster than reading it. \`qemu-arm -L ./rootfs ./binary\` executes a single MIPS or ARM Linux binary with the extracted libraries, which is enough to reach the parsing code you care about. Anything that touches a peripheral will fail, so stub it.

For deeper work, run the whole rootfs under QEMU with a virtual network and attach GDB. This lets you set breakpoints in the web server's request handler and watch what a crafted request does to memory.

When emulation is impossible (bare-metal, custom hardware, timing-dependent), the fallback is a debugger on real silicon plus a logic analyser on the bus. That combination reproduces most of what emulation would give you, at the cost of speed.`,
      },
    ],
    seeAlso: ["spi-flash", "boot-chain", "memory-corruption"],
  },
  {
    id: "secure-boot",
    title: "Secure Boot and Key Storage",
    category: "Defence",
    dek: "What a signature actually protects, where keys must live to be worth anything, and the design mistakes that keep appearing.",
    read: 11,
    tags: ["signature", "rsa", "ecdsa", "efuse", "rollback", "trust"],
    sections: [
      {
        h: "Sign what you verify, verify what you execute",
        body: `A signature scheme protects exactly the bytes it covers. If the header is signed and the section table is not, an attacker repoints a section. If the image is signed but loaded into RAM by a bootloader that trusts a length field, an attacker changes the length. Coverage is the first question, cryptography is the second.

The correct pattern is to hash the entire image including every table and length, sign that hash, and have the verifier recompute it over exactly the bytes it will execute. Any field that influences execution must be inside the hash.

Replay is the other half. A validly signed old image with a known vulnerability is still a validly signed image, so a secure boot chain needs a monotonic counter in fuses that refuses to boot an image older than the counter. Without it, downgrade is a one-line attack.`,
      },
      {
        h: "Where keys can live",
        body: `**In mask ROM.** Immutable and free, but you cannot rotate it, and a leak is permanent.

**In OTP fuses.** Written once at manufacture, readable only by the boot hardware. The standard choice for a public key hash. If the fuse region is readable through a debug interface you have lost.

**In flash.** Convenient and wrong for a root of trust. If the attacker can write the flash they can replace the key. Acceptable only when the flash region holding the key is write-protected by a mechanism the attacker cannot reach, which usually means fuses anyway.

**Derived from a device secret.** A per-device key in fuses, combined with a signed manifest. This gives you revocation per device and per batch, at the cost of a provisioning step.`,
      },
      {
        h: "The failure patterns that repeat",
        body: `**The unsigned recovery path.** A DFU mode that accepts any image because it must work when the signature check is what failed. Every such path is a permanent bypass.

**The debug port left open.** Readout protection disabled at the factory for test, never re-enabled. The flash is then readable and the key with it.

**The key in the image.** A private key, or a symmetric key, shipped inside the firmware that it is supposed to protect. This happens more than anyone admits, and it is found by running \`strings\` and looking for base64 blobs.

**The check that returns success on error.** A verify function whose error path leaves the result variable at its initialised, allow value. Fault injection targets exactly this.

**The comparison that leaks timing.** \`memcmp\` against a signature, returning at the first differing byte, which reveals how much of a forged signature was correct.`,
      },
      {
        h: "How to evaluate a chain",
        body: `Work from the bottom. Identify the ROM's verification, then ask what the ROM trusts and whether that thing is writable. Repeat for each stage. At each link record: the algorithm, the key location, the coverage, the failure behaviour, and the rollback protection.

Then attack the weakest link you found, not the strongest. A perfect ECDSA implementation on the application is irrelevant if stage one is unsigned, and an unsigned stage one is very common on devices whose marketing mentions secure boot.

Finally, test the failure behaviour physically. Pull power mid-verification, short a data line, hold reset at the wrong moment. A chain that boots an unverified image after a brown-out is not a secure boot chain, it is a chain with a race condition.`,
      },
    ],
    seeAlso: ["boot-chain", "fault-injection", "spi-flash"],
  },
  {
    id: "buses-compared",
    title: "Buses Compared: UART, SPI, I2C, SWD",
    category: "Buses",
    dek: "Four protocols, one question each: what clocks the data, who talks first, and how does a frame end.",
    read: 10,
    tags: ["uart", "spi", "i2c", "swd", "protocol", "framing"],
    sections: [
      {
        h: "The four questions",
        body: `Every serial protocol answers the same four questions. What clocks the data: a shared clock line, a clock embedded in the data, or an agreed rate. Who initiates: a master, either party, or the host. How is a frame delimited: a chip select, a start and stop condition, or a start bit and a stop bit. How are errors detected: parity, ACK, CRC, or nothing.

Once you can answer those four for an unknown bus, you can decode it from a logic analyser capture without a datasheet. That is the skill this page is for.

The practical corollary: if you see a clock line, it is synchronous and you can sample on an edge. If you do not, it is asynchronous and you must measure the bit time before you can read anything.`,
      },
      {
        h: "UART",
        body: `Asynchronous, point-to-point, no clock. Idle high, one start bit low, five to nine data bits LSB first, optional parity, one or two stop bits high. Ten bit times per byte at 8N1.

Because there is no clock, both ends must agree on the rate to within about two percent over ten bits. That is why an unknown console gives you garbage rather than silence: the framing is right and the sampling is drifting.

UART has no addressing and no arbitration. It is a wire between two parties, which is why it is the console and not the bus.`,
      },
      {
        h: "SPI",
        body: `Synchronous, four wires: SCLK, MOSI, MISO, CS. The master generates the clock, chip select defines the frame, and data is shifted on one edge and sampled on the other. CPOL sets the idle clock level, CPHA sets which edge samples; mode 0 (idle low, sample on rising) is the most common.

SPI has no acknowledgement and no error detection. A device that is not listening simply returns 0xFF or 0x00 and the master has no way to know. That is why SPI flash reads are verified by reading the JEDEC ID first.

Multiple devices share the clock and data lines with separate chip selects, which means a capture with one CS per device decodes cleanly and a capture without them does not.`,
      },
      {
        h: "I2C and SWD",
        body: `I2C is synchronous, two wires, open-drain with pull-ups so both lines idle high. A start condition is SDA falling while SCL is high. Then a seven-bit address plus a read/write bit, then an acknowledge bit driven by the target. A missing ACK means nobody at that address.

I2C is a real bus: multiple masters, arbitration, clock stretching. It is also slow (100 kHz to 1 MHz typical) and it is where you find EEPROMs, sensors, and the occasional unprotected secret.

SWD is not a bus in the same sense. It is a debug transport: two wires, a packet protocol with parity, and a target that is a processor rather than a peripheral. It belongs in this list because it is the third wire pair you will probe on an unknown board, and because its idle-high, packet-oriented shape looks nothing like SPI on a scope.`,
      },
    ],
    seeAlso: ["uart-console", "spi-flash", "jtag-swd"],
  },
  {
    id: "bench-toolkit",
    title: "The Bench, and When Each Instrument Lies",
    category: "Bench",
    dek: "Multimeter, scope, logic analyser, programmer, debug probe, glitcher. What each one is for, and the specific way each one misleads you.",
    read: 12,
    tags: ["multimeter", "scope", "logic analyser", "probe", "measurement"],
    sections: [
      {
        h: "Multimeter",
        body: `The first instrument and the one you will use most. Continuity mode maps a board: which pad is ground, which test point connects to which pin, whether a header is populated. Voltage mode tells you whether a rail is alive and what logic level the part expects.

It lies in two ways. Continuity mode injects a small current, so a reading through a semiconductor junction can be misleading; a path that beeps is not necessarily a short. And a cheap meter's DC reading averages a switching signal, so a rail that reads 3.3 V may be oscillating between 0 and 5 V at a frequency the meter cannot see.

Use it for topology, not for signal integrity.`,
      },
      {
        h: "Oscilloscope",
        body: `Analogue truth. Use it when the shape of the signal matters: rise time, overshoot, ringing, a slow edge that a logic analyser would report as a clean transition, or a supply droop during an operation.

It lies through its probe. A 10x probe with a long ground lead has an inductance that turns a fast edge into a ringing mess, and a scope with 100 MHz of bandwidth cannot show you a 2 ns event honestly. The rule of thumb is bandwidth greater than 0.35 divided by the rise time you need to see.

Also check the coupling and the probe attenuation setting before you believe anything. A 10x probe read as 1x gives you a number ten times too large and a very confusing afternoon.`,
      },
      {
        h: "Logic analyser",
        body: `Many channels, deep memory, fast. The right tool for decoding buses and for correlating several signals in time. Sample at least ten times the fastest clock you care about; twenty is better.

It lies by simplifying. Every input is reduced to a zero or a one at a threshold, so a marginal signal becomes a clean-looking waveform and you conclude the hardware is fine when it is not. It also has limited analogue range: a 1.8 V bus on a 3.3 V threshold reads as constant low.

Ground is not optional. One ground lead per few channels, as short as possible. A logic analyser with a long shared ground produces captures that look like protocol errors and are actually ground bounce.`,
      },
      {
        h: "Programmer, debug probe, glitcher",
        body: `**Programmer** (flashrom, Bus Pirate, CH341A) reads and writes flash. It lies when the target is still driving the bus: you get plausible data that changes between reads. Verify with the JEDEC ID and with a second read.

**Debug probe** (J-Link, ST-Link, CMSIS-DAP) halts the core and reads memory. It lies about the target's state: halting the core stops the watchdog refresh, changes timing, and can make a race condition disappear. If a bug vanishes under the debugger, suspect timing.

**Glitcher** (ChipWhisperer, custom FPGA) injects faults. It lies about reproducibility: a single success is not a window. Twenty consecutive successes at the same parameters is a window.

The meta-lesson: every instrument is a model of the circuit, and every model has a range where it is valid. Knowing the range is the skill.`,
      },
    ],
    seeAlso: ["logic-analyser-capture", "multimeter-continuity", "jtag-swd"],
  },
  {
    id: "pcb-forensics",
    title: "Board-Level Reconnaissance",
    category: "Bench",
    dek: "Reading a board you have no schematic for: identifying parts, finding test points, mapping nets, and spotting the port the vendor forgot.",
    read: 10,
    tags: ["pcb", "recon", "test point", "schematic", "continuity"],
    sections: [
      {
        h: "Photograph before you touch",
        body: `Both sides, in even light, at the highest resolution you have, with a ruler or a coin for scale. Then take close-ups of every chip, every header, and every unpopulated footprint. These photographs are your schematic when you have nothing else, and they are the only record of the board as it was.

Write the markings down. A chip marked \`25Q128\` is a 16 MB SPI flash. \`MX25\`, \`W25Q\`, \`S25FL\` are all serial NOR. An eight-pin part near the SoC with a clock, data, and chip select is almost always the firmware store.

Look for unpopulated footprints: a four-pin header with no pins, a row of test pads, a pair of pads with a trace between them. Manufacturing leaves these behind and they are frequently the most useful thing on the board.`,
      },
      {
        h: "Find ground, then find the rails",
        body: `Ground is continuous with the shield, the negative terminal, and the large copper pours. Confirm with continuity before trusting any other measurement.

Then find the regulators. An inductor and a small IC near the power input is a buck converter; its output is a rail. Measure it. A 3.3 V rail tells you the logic level, which tells you what adapter to use and what not to connect.

With the board powered, probe the candidate pads. Idle-high pads at the rail voltage near the SoC are UART transmit lines. Pairs of pads that toggle at power-on are a console. A pad that sits at half the rail is a resistor divider, often a sense point.`,
      },
      {
        h: "Map the nets you care about",
        body: `You do not need the whole schematic, you need the path from the port to the chip. With the board unpowered, use continuity to find which pin of the flash connects to which pad, which pad goes to the SoC, and which goes to a resistor to a rail.

Draw it. A hand sketch with pin numbers is enough and it prevents the mistake of probing the wrong pad while the board is live.

If the board has a debug header, count the pins and look for the pattern: four pins is often SWD plus ground and sometimes reset; ten or twenty pins is JTAG. A JTAGulator or a systematic continuity sweep will confirm in minutes what guessing takes hours.`,
      },
      {
        h: "The ports nobody documents",
        body: `Vendors leave themselves doors. Look for: a footprint for a USB connector that is not populated but is wired to the SoC, a row of pads with silkscreen labels like \`DBG\`, \`TP1\`, \`J4\`, a switch that is not mentioned in the manual, a pair of pads under a sticker.

Read the boot log with a console attached and look for what the bootloader tries when a pin is grounded. Strap pins are the standard mechanism: a GPIO sampled at reset that selects USB recovery, or SD boot, or a test mode.

This is the highest-yield activity on any new target and it costs a multimeter and an afternoon. Do it before you buy a glitcher.`,
      },
    ],
    seeAlso: ["bench-toolkit", "uart-console", "jtag-swd"],
  },
  ...ENCYCLOPEDIA_EXTRA,
  ...ENCYCLOPEDIA_DEEP,
  ...ENCYCLOPEDIA_AI,
];

export function getEntry(id) {
  return ENCYCLOPEDIA.find((e) => e.id === id);
}

export function searchEncyclopedia(query, category) {
  const q = String(query || "").trim().toLowerCase();
  return ENCYCLOPEDIA.filter((e) => {
    if (category && category !== "All" && e.category !== category) return false;
    if (!q) return true;
    const hay = [e.title, e.dek, e.category, ...e.tags, ...e.sections.map((s) => s.h + " " + s.body)]
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  });
}

export function entryText(entry) {
  if (!entry) return "";
  return [entry.title, entry.dek, ...entry.sections.map((s) => `${s.h}. ${s.body}`)].join("\n\n");
}