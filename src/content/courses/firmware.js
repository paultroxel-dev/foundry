export default {
  id: "fwre",
  track: "firmware",
  title: "Firmware Reverse Engineering",
  short: "Firmware RE",
  blurb:
    "From a flash dump to a working exploit hypothesis: carving filesystems, recognising architectures, finding the parser that trusts the network.",
  level: "Core",
  icon: "cpu",
  accent: "amber",
  prereq: "C, some assembly, comfort with a terminal",
  lessons: [
    {
      id: "fw-01",
      title: "Acquiring an image",
      minutes: 18,
      summary:
        "Five ways to get firmware, why the update file is usually the easiest, and what to verify before you trust a dump.",
      sources: ["sp800-193", "jedec-sfdp", "practical-iot", "practical-re"],
      body: `Everything downstream depends on having the right bytes. A dump that is off by one sector, XOR-scrambled, or read through a bootloader's redirection layer will produce a plausible-looking analysis of something that is not the firmware.

## Start with what the vendor publishes

An update file is the cheapest image you will ever get: it is complete, versioned, and usually signed, which tells you exactly which bytes the vendor considers authoritative. Download the last three versions, not the newest one. The diff between them is the fastest way to find what changed in a security fix, and a reverted fix is a vulnerability. [[1]]

## Enumerate what you actually have

- **Update package**: often a header plus a compressed or encrypted payload. Look for high-entropy regions and known magic bytes.
- **SPI flash dump**: a physical read of the whole chip, including the bootloader and the parameter blocks. This is the ground truth.
- **eMMC/SD dump**: a block device, so you get the partition table for free.
- **Memory image from a running device**: incomplete, but it contains decrypted code and live keys that never touch flash.
- **Vendor recovery tool**: frequently ships a signed or unsigned blob you can extract from the installer.

## Reading flash properly

Serial flash is not memory-mapped at the bench. You read it with a programmer or with the chip's own read commands, and the parts you must not forget are the ones the datasheet buries: the status register write-protect bits, the OTP region, and the SFDP table that describes the chip's own parameters. [[2]]

\`\`\`
flashrom -p ch341a_spi -r dump.bin
flashrom -p ch341a_spi -r dump2.bin
cmp dump.bin dump2.bin && echo "stable read"
\`\`\`

Two reads that match are the minimum evidence that your clip is seated and your supply is clean. A single read that "looks fine" is how people analyse a floating bus.

## Verify before you analyse

- **Size**: a 16 Mbit part is 2 MiB. A dump of 2 097 152 bytes with the top 4 KiB repeated is a wrap, not a feature.
- **Entropy**: encrypted or compressed regions are near 8 bits per byte; code is around 6; erased flash is 0xFF and has entropy 0.
- **Strings**: a boot banner is proof you have the application image and not just the bootloader.
- **Signature blocks**: a public key or certificate in the image tells you the verification scheme before you spend a day on it. [[3]]

## What the image tells you about the trust model

Write down, per region: what it is, whether it is signed, where the key lives, and what happens when verification fails. NIST's platform firmware resiliency guidance frames this as three properties you can test for: protection, detection, and recovery. A device with a signed bootloader, no detection, and no recovery path is one bad write away from a brick, and that is a security property as much as a reliability one. [[1]]

## Exercise

Take any published router or camera firmware. Identify the container format from its magic bytes, note the compression, and record the entropy of each region. Then state, in one sentence per region, whether the vendor could replace it without a signature.`,
    },
    {
      id: "fw-02",
      title: "Carving, entropy, and filesystems",
      minutes: 19,
      summary:
        "Finding structure inside a blob of bytes, and knowing when there is none.",
      sources: ["practical-re", "practical-iot", "sp800-193", "jedec-sfdp"],
      body: `A firmware image is a stack of containers, and your job is to peel it without assuming the order. The reliable method is not guesswork, it is measurement.

## Entropy first

\`\`\`
binwalk -E image.bin        # entropy plot
\`\`\`

Flat high entropy means compressed or encrypted. A flat low-entropy region with visible strings means code. Sharp steps mean containers: a header, then a compressed payload, then a trailing signature. Entropy is the cheapest structural signal you have and it never lies about where a boundary is, only about what caused it. [[1]]

## Magic bytes, in the order you will meet them

- \`hdr0\` / \`HSQS\` / \`sqsh\`: vendor headers and SquashFS, the default in embedded Linux.
- \`UBI#\`: UBI volumes, which wrap UBIFS and carry their own erase-block layout.
- \`\x1f\x8b\` / \`BZh\` / \`\xfd7zXZ\`: gzip, bzip2, xz.
- \`\xd0\x0d\xfe\xed\`: device tree blob, which names the hardware and the partition layout.
- \`ANDROID!\`: Android boot image, with a kernel and a ramdisk.

\`\`\`
binwalk -Me image.bin       # recursive extract
unsquashfs -l squashfs-root/   # list before you extract
\`\`\`

Recursive extraction fails often, and the failure is informative: an unsupported compression, a modified SquashFS superblock, or an encrypted payload. Each failure narrows the search. [[2]]

## When there is no filesystem

Bare-metal images have no filesystem, and carving them means finding vectors and functions. Two anchors make this tractable:

- **The vector table.** On Cortex-M the first word is the initial stack pointer and the second is the reset handler, both pointing into SRAM and flash respectively. A table of addresses spaced 4 bytes apart, all inside the flash range, is a vector table and it hands you the exception handlers by name. [[4]]
- **The string xref.** Vendor code loves a banner. Find the string, find the address, then find the literal pool entry that references it.

## Partitions you should expect

A typical layout has a bootloader, an environment block, a kernel, a rootfs, and a parameter or "factory" partition that survives a firmware update. That last one is the interesting one: it holds calibration data, MAC addresses, and sometimes a private key that no update will ever rotate. [[3]]

## What to write down

For every region: offset, length, type, entropy, whether it is signed, and whether an update can modify it. That table is the deliverable. It is also the map you will use for the rest of the course, because every later finding gets a location.

## Exercise

Run an entropy scan and a recursive extraction on two different vendor images. For each, produce the region table above and mark the one region you would attack first, with a one-sentence justification.`,
    },
    {
      id: "fw-03",
      title: "Architecture, calling conventions, and finding main",
      minutes: 20,
      summary:
        "Reading ARM and Thumb well enough to follow the argument that matters, and the three anchors that locate main without symbols.",
      sources: ["armv7-m", "yiu-cortex", "riscv-unpriv", "practical-re"],
      body: `You do not need to read every instruction. You need to follow data from an untrusted input to a sensitive operation, and that means recognising a small vocabulary of patterns.

## The parts of ARM that matter

- **Registers**: r0-r3 are arguments and scratch, r4-r11 are callee-saved, r13 is the stack pointer, r14 the link register, r15 the program counter. On Cortex-M, r13 is the MSP or PSP depending on the mode.
- **Thumb**: 16-bit encodings, and the low bit of a function pointer is set to select Thumb. This is why addresses in a vector table look odd.
- **Literal pools**: constants and string addresses live inline after the code that uses them, loaded with \`ldr r0, [pc, #n]\`. This is how you resolve a string reference.
- **The AAPCS**: arguments in r0-r3, further arguments on the stack, return in r0. A function that returns a struct gets a hidden pointer in r0. [[1]]

\`\`\`
ldr r3, [pc, #0x1c]    ; r3 = address of the literal
ldr r0, [r3]           ; r0 = string pointer
bl  printf
\`\`\`

## Three anchors to find main

1. **The vector table.** Reset handler at offset 4. Follow the first \`bl\` chain: the reset handler calls SystemInit, then \`__libc_init_array\`, then \`main\`. That last call is main. [[2]]
2. **The startup banner.** Find the string, find its literal pool entry, then find the code that loads that literal. Vendor code prints a banner within a few hundred bytes of main.
3. **The RTOS pattern.** With FreeRTOS or Zephyr, main creates tasks with function pointers, and the task entry points appear as arguments to \`xTaskCreate\`. Those pointers are the real application entry points, and they are usually more interesting than main. [[4]]

## Recovering structure without symbols

Rebuild a call graph from the \`bl\` targets, then label functions by what they touch: anything that references a UART base address is a console routine, anything that references a socket API is a network handler. On a Cortex-M part the peripheral base addresses come from the memory map in the reference manual, so a function that writes to \`0x4001_1000\` is talking to USART1 and you can name it. [[2]]

RISC-V images are increasingly common in cheap IoT hardware, and the same method works with a different vocabulary: \`jal\` for calls, \`auipc\` plus \`addi\` to build addresses, and a very regular instruction encoding that decompiles cleanly. [[3]]

## What you are actually looking for

Not "the algorithm". You are looking for the boundary: the function that takes bytes from the outside world and decides what to do with them. In a web server it is the request parser; in a bootloader it is the image header parser; in a radio stack it is the frame handler. Find the boundary, name it, and the audit in the next lesson becomes mechanical.

## Exercise

Take a Cortex-M image with no symbols. Locate the vector table, follow the reset chain to main, and produce a list of five functions with a one-line guess at each function's job, justified by the string or peripheral it references.`,
    },
    {
      id: "fw-04",
      title: "Finding the bug: parsers, copies, and integers",
      minutes: 21,
      summary:
        "A repeatable audit pattern for the code that touches untrusted input, applied to the three bug classes that produce most embedded CVEs.",
      sources: ["cwe-787", "cwe-125", "cwe-190", "cwe-top25"],
      body: `Most embedded vulnerabilities are not exotic. They are a length field that was trusted, a copy that did not check it, and an arithmetic operation that wrapped before the check ran. The CWE Top 25 has been stable on this point for years: out-of-bounds write, out-of-bounds read, integer wraparound and use-after-free account for the overwhelming majority of memory-safety findings. [[4]]

## The audit pattern

For every function that touches input, answer five questions in order:

1. Where does the length come from, and is it attacker-controlled?
2. Is the destination size a compile-time constant or a field?
3. Is the comparison signed or unsigned, and on what width?
4. What happens at exactly the boundary value?
5. If the copy fails, does the function return an error or continue with partial data?

Question 5 is where embedded code fails most often, because the error path is written last and tested least.

## The three bugs, with the arithmetic

**Trusting a length field.** \`memcpy(dst, src, hdr->len)\` where \`hdr->len\` is a \`uint16_t\` from the network and \`dst\` is a 64-byte stack buffer. Any length above 64 is a stack overflow, and the return address is on that stack. This is CWE-787. [[1]]

**Integer wraparound before the check.** \`if (len + 4 > sizeof(buf)) return -1;\` with \`len\` as a \`uint16_t\` of 0xFFFE. The addition wraps to 2, the check passes, and the copy writes 65534 bytes. The fix is to check \`len > sizeof(buf) - 4\`, which cannot wrap. This is CWE-190, and it is the single most common "but we checked the length" bug in firmware. [[3]]

**Signedness in a bound.** \`int8_t len\` read from a byte, then \`if (len > MAX) reject;\`. A value of 0xFF is -1, which is not greater than MAX, so it passes. The copy then takes \`len\` as a \`size_t\` and becomes 4294967295. The type of the variable, not the check, is the vulnerability. [[2]]

::widget bitfield::

## Where these live in firmware

- **Image header parsers** in the bootloader: signed, run before any verification, and reachable by anyone who can write flash.
- **Configuration import**: a "restore settings" file is an attacker-supplied binary format parsed by privileged code.
- **Protocol handlers**: the network stack in a device with no MMU has no isolation, so a stack overflow is a full compromise.
- **OTA update**: the most privileged parser in the device, and the one most likely to be reachable remotely.

## Proving it

A finding is not a finding until you can show the path. Record: the entry point, the call chain, the field that is controlled, the destination size, and the instruction that performs the copy. Then show the boundary value that breaks it. If you cannot name the instruction, you have a suspicion, and suspicions do not survive a vendor disclosure process. [[1]]

## Exercise

Using the bitfield widget, construct a 16-bit value that passes \`if (len + 4 > 64)\` and then write the corrected comparison. Then find one such check in an image you have already carved and record the five audit answers for it.`,
    },
    {
      id: "fw-05",
      title: "Emulation and dynamic analysis",
      minutes: 18,
      summary:
        "Running firmware you do not have hardware for, and knowing exactly when emulation lies to you.",
      sources: ["armv7-m", "yiu-cortex", "practical-iot", "practical-re"],
      body: `Static reading gets you the shape of the code. Emulation gets you the values. The difference matters when a bug depends on a length field you cannot see until the parser runs.

## Three levels of fidelity

- **User-mode emulation** (QEMU user): runs a single binary with syscalls translated to the host. Fast, no peripherals, no MMU tricks. Good for a Linux userland binary extracted from a rootfs.
- **System emulation** (QEMU system): boots a kernel and a rootfs, with a machine model. You get drivers and a console, but only for the machine types that exist.
- **Instruction-level emulation** (Unicorn, or a custom harness): you map memory, set registers, and step. No OS at all. This is the only practical way to run a bare-metal parser in isolation. [[1]]

## The bare-metal trick that works

You rarely need the whole image. Map flash at its link address, map SRAM, set the stack pointer from the vector table, set the program counter to the function you want, put your input buffer at the address the function expects, and run until the return address. That is a twenty-line harness, and it turns a static hypothesis into a concrete crash with a register dump. [[3]]

\`\`\`python
from unicorn import Uc, UC_ARCH_ARM, UC_MODE_THUMB
uc = Uc(UC_ARCH_ARM, UC_MODE_THUMB)
uc.mem_map(0x08000000, 0x100000)   # flash
uc.mem_map(0x20000000, 0x20000)    # sram
uc.reg_write(UC_ARM_REG_SP, 0x20010000)
\`\`\`

## Where emulation lies

- **Unmapped peripherals.** A read from a register that does not exist returns zero in your harness and a real value on hardware. Branch decisions built on a status register will diverge silently.
- **Timing.** Nothing you observe about duration in emulation is true on silicon, so every timing side channel is invisible.
- **Fault behaviour.** A glitch has no meaning in an emulator. You cannot emulate a voltage glitch, only its effect, and only if you know the effect.
- **Undocumented instructions and coprocessor state.** Some parts use vendor coprocessors for crypto; the emulator will not have them, and the crypto will appear to return garbage.

The discipline is to use emulation for control flow and data flow, and hardware for anything that depends on the analogue world. [[2]]

## Dynamic analysis on real hardware

When you have the device, the highest-value instrumentation is a debug port and a breakpoint on the copy. If JTAG or SWD is open, you get registers, memory and a call stack at the moment of the fault, which is worth more than a week of static reading. If it is locked, you are back to side channels, and the analysis course is where that lives. [[4]]

## Exercise

Build a Unicorn harness for a parser function you have already located. Feed it a valid header, then a header with an oversized length field, and record the program counter at the fault. Then list the three ways your harness could differ from the real device.`,
    },
  ],
};