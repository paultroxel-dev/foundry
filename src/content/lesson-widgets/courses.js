// Two interactive pieces per course lesson, keyed by lesson id.

export const COURSE_WIDGETS = {
  // ---------------------------------------------------------------- logic
  "log-01": {
    model: "bits",
    ask: {
      q: "F(A,B,C) = Σm(1,3,5,7) minimises to which single literal?",
      choices: ["A", "B", "C", "A + B"],
      a: "C",
      e: "Every minterm has C = 1, so the whole function is C. A naive sum of products would be four 3-input AND terms into an OR.",
    },
  },
  "log-02": {
    model: "budget",
    match: [
      ["Decoder", "one output per address"],
      ["Multiplexer", "select one of many inputs"],
      ["Adder", "the carry chain sets its delay"],
      ["Comparator", "equality or magnitude, bit by bit"],
    ],
  },
  "log-03": {
    model: "budget",
    ask: {
      q: "tco 2 ns, logic 4 ns, setup 1.5 ns, skew 0.5 ns. Maximum clock, in MHz?",
      a: 125,
      unit: "MHz",
      e: "The period must cover all four: 8 ns, so 125 MHz. Hold is checked separately against the shortest path.",
    },
  },
  "log-04": {
    order: [
      "Write down what each state means",
      "Draw the transition table",
      "Assign state codes",
      "Derive the next-state logic",
      "Add the output logic",
      "Simulate every input sequence you can think of",
    ],
    prompt: "Design an FSM in the order that works",
    ask: {
      q: "An overlapping 1011 detector needs how many states?",
      a: 4,
      e: "Four: nothing, 1, 10, 101. The output can be a Moore or a registered Mealy signal on the transition into the match.",
    },
  },

  // ---------------------------------------------------------------- circuits
  "cir-01": {
    model: "divider",
    ask: {
      q: "3.3 V divided by 10 kΩ over 20 kΩ: open-circuit output, in volts?",
      a: 2.2,
      unit: "V",
      e: "3.3 × 20/30 = 2.2 V, with a source impedance of 6.67 kΩ — and that impedance is what makes the probe lie.",
    },
  },
  "cir-02": {
    model: "rc",
    ask: {
      q: "10 kΩ and 100 nF. What is τ, in milliseconds?",
      a: 1,
      unit: "ms",
      e: "RC = 10⁴ × 10⁻⁷ = 1 ms. Rise time 10–90% is 2.2τ = 2.2 ms, and the bandwidth is 0.35/2.2 ms ≈ 160 Hz.",
    },
  },
  "cir-03": {
    model: "resonance",
    ask: {
      q: "A 50 Ω line ends in 150 Ω. What is the reflection coefficient (2 dp)?",
      a: 0.5,
      e: "Γ = (150 − 50)/(150 + 50) = 0.5, so a third of the incident voltage reflects back and rings the line.",
      hint: "(ZL − Z0)/(ZL + Z0).",
    },
  },
  "cir-04": {
    model: "power",
    ask: {
      q: "A 100 nF capacitor must supply 0.5 A for 10 ns. How far does the rail droop, in mV?",
      a: 50,
      unit: "mV",
      e: "ΔV = I·t/C = 0.5 × 10n/100n = 50 mV. The trace inductance to the capacitor usually costs more than the capacitor itself.",
    },
  },

  // ---------------------------------------------------------------- firmware
  "fw-01": {
    order: [
      "Identify the flash part from its markings",
      "Find the debug or SPI header",
      "Hold the SoC in reset",
      "Read the flash with a clip or programmer",
      "Verify the dump against a second read",
    ],
    prompt: "How to acquire an image without bricking the board",
    ask: {
      q: "Which tool copies a byte range out of a dump?",
      choices: ["dd", "nm", "ldd", "make"],
      a: "dd",
      e: "dd if=dump.bin of=part.bin bs=1 skip=OFFSET count=LEN — the workhorse of carving.",
    },
  },
  "fw-02": {
    match: [
      ["SquashFS", "hsqs magic, compressed, read-only"],
      ["JFFS2", "node-based, erase-block aware"],
      ["UBI", "wear-levelling layer for NAND"],
      ["binwalk", "scans for signatures and offsets"],
    ],
    ask: {
      q: "A long high-entropy region in a firmware blob usually means:",
      choices: [
        "compressed or encrypted data",
        "a header table",
        "padding",
        "uninitialised flash",
      ],
      a: "compressed or encrypted data",
      e: "Low-entropy gaps are headers, padding and tables; the spikes are the payload. The pattern is the partition map.",
    },
  },
  "fw-03": {
    model: "bits",
    ask: {
      q: "Under the ARM AAPCS calling convention, the first argument arrives in which register?",
      choices: ["r0", "r1", "r7", "sp"],
      a: "r0",
      e: "r0–r3 hold the first four arguments, r0 carries the return value, and the caller saves nothing above r3.",
    },
  },
  "fw-04": {
    model: "bits",
    ask: {
      q: "len = 6, then memcpy(dst, payload, len - 8). What size is passed, as an unsigned 32-bit value?",
      a: 4294967294,
      e: "6 − 8 wraps to 2³² − 2 = 4 294 967 294. The guard must test len < 8 before the subtraction, not after.",
      hint: "Unsigned subtraction cannot go negative; it wraps to the top of the range.",
    },
  },
  "fw-05": {
    order: [
      "Load the image into the emulator",
      "Map flash and RAM at the addresses the image expects",
      "Stub the peripherals that block boot",
      "Run to the first function you care about",
      "Trace the path you are investigating",
    ],
    prompt: "Emulating an image you cannot flash",
    ask: {
      q: "Why emulate rather than flash the real board?",
      choices: [
        "to iterate without risking the hardware",
        "because it is faster than a scope",
        "to bypass code signing",
        "to read the clock",
      ],
      a: "to iterate without risking the hardware",
      e: "It also lets you stub hardware you do not have, and see every memory access without a debug port.",
    },
  },

  // ---------------------------------------------------------------- buses
  "bus-01": {
    match: [
      ["CPOL 0", "the clock idles low"],
      ["CPHA 0", "sample on the first edge"],
      ["CS", "frames the whole transaction"],
      ["MISO", "data from slave to master"],
    ],
    ask: {
      q: "SPI mode 0 samples data on which clock edge?",
      choices: ["rising", "falling"],
      a: "rising",
      e: "Mode 0 idles low and samples on the rising edge. Mode 3 idles high and samples on the falling edge — the same data eye, a different idle level.",
    },
  },
  "bus-02": {
    model: "rc",
    ask: {
      q: "4.7 kΩ pull-ups and 200 pF. Rise time to 70%, in microseconds (2 dp)?",
      a: 1.13,
      unit: "µs",
      e: "τ = 0.94 µs, t = 1.204τ = 1.13 µs — nearly four times the 300 ns fast-mode limit, so this bus needs 1.8 kΩ.",
    },
  },
  "bus-03": {
    model: "budget",
    ask: {
      q: "A 10-bit UART frame sampled mid-bit can tolerate about what total clock error, in percent?",
      a: 5,
      e: "Half a bit over 9.5 bits is about 5%, but 2–3% is the practical budget once both ends can be wrong in opposite directions.",
    },
  },
  "bus-04": {
    order: [
      "Find ground with a multimeter",
      "Identify the clock and the data lines",
      "Capture with a logic analyser",
      "Decode the protocol",
      "Match the bytes to what the firmware does",
    ],
    prompt: "Sniffing a bus with no schematic",
    ask: {
      q: "Which line segments a capture into frames?",
      choices: ["the clock", "chip select", "the data line", "ground"],
      a: "chip select",
      e: "CS falling and rising define the transactions. Without it a stream of bits has no beginning.",
    },
  },
  "bus-05": {
    match: [
      ["Arbitration", "two masters, wired-AND, no corruption"],
      ["Clock stretching", "the slave holds the clock low"],
      ["Nine clocks", "recovers a stuck bus"],
      ["Open drain", "lets many devices share one line"],
    ],
    ask: {
      q: "An I2C bus needs a 300 ns rise with 200 pF. What is the largest pull-up, in kΩ (2 dp)?",
      a: 1.77,
      unit: "kΩ",
      e: "R = t/(0.8473·C) = 300n/(0.8473 × 200p) = 1.77 kΩ. Below about 1 kΩ the sink current becomes the limit.",
    },
  },

  // ---------------------------------------------------------------- debug
  "dbg-01": {
    order: [
      "Reset the TAP",
      "Shift the instruction register",
      "Select the data register it named",
      "Shift data through that register",
      "Return to run-test idle",
    ],
    prompt: "Every JTAG operation, in order",
    ask: {
      q: "The BYPASS instruction connects what between TDI and TDO?",
      choices: ["one flip-flop", "the whole boundary scan chain", "the debug registers", "nothing"],
      a: "one flip-flop",
      e: "BYPASS costs one bit of delay per device, which is how you talk to one part in a chain of three.",
    },
  },
  "dbg-02": {
    model: "bits",
    ask: {
      q: "Boundary scan can directly detect:",
      choices: [
        "a short between two pins",
        "a wrong firmware image",
        "a missing pull-up",
        "a cold joint on the ground plane",
      ],
      a: "a short between two pins",
      e: "It drives and samples the pins, so it finds opens and shorts on the nets it covers — not firmware, not analogue faults.",
    },
  },
  "dbg-03": {
    model: "bits",
    ask: {
      q: "SWD needs how many signal pins, besides ground and reset?",
      a: 2,
      e: "SWCLK and SWDIO. That is the whole reason it exists: two pins where JTAG needs four or five.",
    },
  },
  "dbg-04": {
    order: [
      "Halt the core",
      "Read the register or memory you care about",
      "Write the new value or instruction",
      "Single-step to confirm the effect",
      "Resume and observe the behaviour",
    ],
    prompt: "Patching live, without a rebuild",
    ask: {
      q: "A watchpoint compares what?",
      choices: ["a data address", "an instruction address", "a register index", "a clock edge"],
      a: "a data address",
      e: "That is what makes it able to catch a write to a variable. Instruction breakpoints compare the fetch address instead.",
    },
  },
  "dbg-05": {
    match: [
      ["RDP level 1", "debug blocked, flash still readable by the app"],
      ["RDP level 2", "the debug port is permanently disabled"],
      ["SWO", "single-wire trace output"],
      ["ETM", "full instruction trace"],
    ],
    ask: {
      q: "Readout protection primarily stops:",
      choices: ["debug access to flash", "power analysis", "glitching", "bus sniffing"],
      a: "debug access to flash",
      e: "It closes the debug port, not the physics. A glitch that re-enables the port is the standard counter to it.",
    },
  },

  // ---------------------------------------------------------------- side channel
  "sc-01": {
    model: "avg",
    ask: {
      q: "How many bits are set in 0xA5?",
      a: 4,
      e: "1010 0101 has four ones. Hamming weight is the model that correlates against a bus write, and it is a lie whenever the implementation is not a plain bus write.",
    },
  },
  "sc-02": {
    model: "avg",
    ask: {
      q: "Averaging 1000 aligned traces reduces noise by how many dB?",
      a: 30,
      unit: "dB",
      e: "10·log10(1000) = 30 dB. Misalignment destroys it: a feature that moves averages to a blur.",
    },
  },
  "sc-03": {
    model: "avg",
    ask: {
      q: "To halve the noise on your correlation you need how many times more traces?",
      a: 4,
      e: "Noise falls as 1/√N, so halving it costs 4× the traces. Every 6 dB of SNR is a factor of four in capture time.",
    },
  },
  "sc-04": {
    model: "avg",
    ask: {
      q: "A template attack needs something CPA does not:",
      choices: [
        "a profiling device of the same type",
        "the key",
        "the plaintext",
        "a faster scope",
      ],
      a: "a profiling device of the same type",
      e: "You characterise the leakage on a device you control, then match one trace from the target. It needs far fewer traces and much more preparation.",
    },
  },
  "sc-05": {
    match: [
      ["Masking", "splits every value into random shares"],
      ["Hiding", "random delays and constant-time code"],
      ["Shunt", "measures current through a resistor"],
      ["TVLA", "fixed-versus-random statistical test"],
    ],
    ask: {
      q: "Masking pushes the attacker to which order of analysis?",
      choices: ["first-order", "second-order", "timing", "fault"],
      a: "second-order",
      e: "Single-point leakage no longer correlates, so the attack combines two points — more traces, more maths, not impossible.",
    },
  },

  // ---------------------------------------------------------------- faults
  "fi-01": {
    model: "exp",
    ask: {
      q: "Shortening a clock period below the critical path violates:",
      choices: ["setup time", "hold time", "the reset threshold", "the PLL lock"],
      a: "setup time",
      e: "The register captures a value that has not settled, so the core executes a different instruction rather than crashing.",
    },
  },
  "fi-02": {
    order: [
      "Trigger on a known event",
      "Sweep the offset",
      "Sweep the width or depth",
      "Record success, reset and no-effect",
      "Repeat with more attempts at the best point",
    ],
    prompt: "Finding the glitch window",
    ask: {
      q: "A droop that is too deep causes what?",
      choices: ["a brown-out reset", "a clean skip", "a crash dump", "a clock stretch"],
      a: "a brown-out reset",
      e: "The whole attack lives between 'too small to matter' and 'reset'. The BOR threshold is the wall you are working against.",
    },
  },
  "fi-03": {
    model: "bits",
    ask: {
      q: "Skipping the branch that guards a password check gives you:",
      choices: [
        "the code path after the check",
        "the password",
        "the key",
        "a reset",
      ],
      a: "the code path after the check",
      e: "You do not learn the password; you make the device believe you typed it. That is why the fault model matters more than the fault.",
    },
  },
  "fi-04": {
    match: [
      ["Clock monitor", "resets on a period violation"],
      ["Redundant check", "two comparisons must agree"],
      ["Random delay", "moves the glitch window every run"],
      ["Brown-out detector", "resets on a rail droop"],
    ],
    ask: {
      q: "A random delay countermeasure attacks which part of the attack?",
      choices: ["alignment", "the key schedule", "the power model", "the cipher"],
      a: "alignment",
      e: "If the sensitive instruction lands at a different time every run, the attacker cannot average or align — which costs them traces, not the attack.",
    },
  },

  // ---------------------------------------------------------------- signals course
  "sig-01": {
    model: "rc",
    ask: {
      q: "For an RC step, the 10–90% rise time is what multiple of τ (2 dp)?",
      a: 2.2,
      e: "2.2τ. That is where bandwidth ≈ 0.35/t_r comes from — the two numbers are the same fact in different units.",
    },
  },
  "sig-02": {
    model: "sine",
    ask: {
      q: "A rectangular pulse convolved with itself gives:",
      choices: ["a triangle", "a square", "a sinc", "an impulse"],
      a: "a triangle",
      e: "Width doubles, peak is the product of the areas. It is why a pulse narrower than an amplifier's rise time comes out as a trapezoid, then a bump.",
    },
  },
  "sig-03": {
    model: "filter",
    ask: {
      q: "2048 points at 2 MS/s: what is the bin width, to the nearest hertz?",
      a: 977,
      unit: "Hz",
      e: "2e6/2048 = 976.6 Hz. A tone off the bin centre leaks into neighbours unless you window the capture.",
    },
  },
  "sig-04": {
    model: "avg",
    ask: {
      q: "Pearson's r ranges over:",
      choices: ["−1 to 1", "0 to 1", "−∞ to ∞", "0 to 100"],
      a: "−1 to 1",
      e: "It is a normalised covariance. r = 0 means no linear relationship — which is not the same as no relationship.",
    },
  },
  "sig-05": {
    model: "avg",
    ask: {
      q: "Averaging 10 traces improves SNR by how many dB (1 dp)?",
      a: 10,
      unit: "dB",
      e: "10·log10(10) = 10 dB. 100 traces is 20 dB, 1000 is 30 — and misalignment gives you none of it.",
    },
  },

  // ---------------------------------------------------------------- cfw
  "cfw-01": {
    match: [
      ["Flash", "code and constants, read-only at run time"],
      ["SRAM", "stack, heap, .data and .bss"],
      ["Peripherals", "memory-mapped registers"],
      ["OTP", "written once, read forever"],
    ],
    ask: {
      q: "Which section must be copied out of flash before main runs?",
      choices: [".text", ".data", ".bss", ".rodata"],
      a: ".data",
      e: "It has initial values, so it lives in flash and is copied to RAM. .bss has no initialiser and is just zeroed.",
    },
  },
  "cfw-02": {
    model: "bits",
    ask: {
      q: "sizeof(int *) on a 32-bit target?",
      a: 4,
      e: "Four bytes. On a 64-bit host it is eight, which is why a struct with a pointer in it changes size between your laptop and the target.",
    },
  },
  "cfw-03": {
    model: "bits",
    ask: {
      q: "sizeof(struct { uint8_t a; uint32_t b; uint16_t c; }) on a 4-byte-aligned target?",
      a: 12,
      e: "Offsets 0, 4 and 8 plus two bytes of tail padding. Packing it saves three bytes and costs you unaligned access faults on Cortex-M0.",
    },
  },
  "cfw-04": {
    model: "bits",
    ask: {
      q: "A pointer to a memory-mapped register must be declared:",
      choices: ["volatile", "const", "static", "register"],
      a: "volatile",
      e: "Without volatile the compiler may cache the value or elide a write that appears to have no effect — which is exactly what a register write looks like.",
    },
  },
  "cfw-05": {
    model: "bits",
    ask: {
      q: "Signed integer overflow in C is:",
      choices: ["undefined behaviour", "defined to wrap", "a compile error", "implementation defined"],
      a: "undefined behaviour",
      e: "The compiler may assume it never happens and delete the check around it. Unsigned overflow is defined to wrap — a difference that turns into an exploit.",
    },
  },

  // ---------------------------------------------------------------- ctf craft
  "ctf-01": {
    order: [
      "Run strings and look for banners and paths",
      "Check the file type and the entropy",
      "Look for a filesystem offset",
      "Mount or carve what you found",
      "Search for the flag or a credential",
    ],
    prompt: "The first ten minutes of a firmware challenge",
    ask: {
      q: "Fastest first look at an unknown binary?",
      choices: ["strings", "objdump", "gdb", "strace"],
      a: "strings",
      e: "It costs nothing and usually hands you a path, a format string or a version banner to search for.",
    },
  },
  "ctf-02": {
    match: [
      ["UART console", "boot prompt and a shell"],
      ["SPI flash", "dump it with a clip"],
      ["Secure boot", "signature bypass"],
      ["Debug lock", "glitch to re-enable the port"],
    ],
    ask: {
      q: "A boot prompt is most often reached by:",
      choices: [
        "holding a key during the countdown",
        "erasing the flash",
        "shorting the supply",
        "replacing the crystal",
      ],
      a: "holding a key during the countdown",
      e: "Send characters continuously from power-on, not after you see output — the countdown may be over by then.",
    },
  },
  "ctf-03": {
    model: "exp",
    ask: {
      q: "Base64 of 30 bytes is how many characters?",
      a: 40,
      e: "Every 3 bytes become 4 characters, so 30 bytes → 40 characters, with no padding needed. That ratio is how you spot base64 by eye.",
      hint: "Base64 is 4 characters per 3 bytes.",
    },
  },
  "ctf-04": {
    order: [
      "State the goal",
      "Describe what you observed",
      "Show the failed attempts briefly",
      "Show the method that worked",
      "End with what generalises",
    ],
    prompt: "What a good writeup actually contains",
    ask: {
      q: "A writeup should open with:",
      choices: [
        "the problem and what you knew",
        "the answer",
        "the flag",
        "a list of tools",
      ],
      a: "the problem and what you knew",
      e: "The reasoning is the value. A writeup that starts at the answer teaches nobody, including your future self.",
    },
  },

  // ---------------------------------------------------------------- surface
  "srf-01": {
    order: [
      "List every interface you can reach",
      "Find the debug and test points",
      "Read the chip markings",
      "Look up the FCC filing",
      "Rank what each one gives an attacker",
    ],
    prompt: "Threat modelling a board you just picked up",
    ask: {
      q: "Which gives internal photographs and often a schematic?",
      choices: ["the FCC ID", "the MAC address", "the serial number", "the boot log"],
      a: "the FCC ID",
      e: "The equipment authorisation database holds internal photos, test reports and sometimes the schematic — before you ever touch a probe.",
    },
  },
  "srf-02": {
    match: [
      ["UART", "two wires, a text console"],
      ["SWD", "two wires, core debug"],
      ["JTAG", "four to five wires, TAP and boundary scan"],
      ["nRESET", "holds the core for a clean attach"],
    ],
    ask: {
      q: "Which pad is ground?",
      choices: [
        "the one continuous with the shield",
        "the one sitting at 3.3 V",
        "the one that pulses at boot",
        "the widest pad",
      ],
      a: "the one continuous with the shield",
      e: "Continuity to a known ground is the first measurement, and the pad you will clip to for everything afterwards.",
    },
  },
  "srf-03": {
    order: [
      "ROM verifies the bootloader",
      "The bootloader verifies the next stage",
      "The kernel mounts the root filesystem",
      "Trust extends to the device tree and configuration",
      "Any input a trusted stage accepts unchecked is the break",
    ],
    prompt: "Where a chain of trust actually ends",
    ask: {
      q: "Where must the root public key live?",
      choices: ["in ROM or OTP", "in flash", "in the bootloader", "on the SD card"],
      a: "in ROM or OTP",
      e: "If the key is in flash, an attacker who can write flash signs their own firmware. The root has to be unchangeable.",
    },
  },
  "srf-04": {
    model: "leak",
    ask: {
      q: "Why hold the SoC in reset while reading its flash?",
      choices: [
        "so it does not drive the bus",
        "to cool it down",
        "to raise the voltage",
        "to enable JTAG",
      ],
      a: "so it does not drive the bus",
      e: "Two drivers on one bus corrupt the read or crash the SoC. Reset is the cheapest way to get exclusive access.",
    },
  },
  "srf-05": {
    order: [
      "Reach the interface",
      "Get a shell or debug access",
      "Read the firmware",
      "Find the check",
      "Bypass it with a glitch or a patch",
    ],
    prompt: "From a port to the physics",
    ask: {
      q: "Which is the physical step at the end of the chain?",
      choices: [
        "glitching the check",
        "decoding strings",
        "reading the schematic",
        "looking up the FCC ID",
      ],
      a: "glitching the check",
      e: "Everything before it is reading. The last step is the only one that changes the device's behaviour at the silicon level.",
    },
  },

  // ------------------------------------------------------------- linuxcli
  "cli-01": {
    ask: {
      q: "You type a command and press Enter. Which program parses that line and launches the tool?",
      choices: ["The terminal emulator", "The shell (bash)", "The kernel", "The pty driver"],
      a: "The shell (bash)",
      e: "The terminal emulator draws the window and relays keystrokes through a pty; the shell reads, expands and execs. The kernel schedules what gets launched.",
    },
    match: [
      ["Terminal emulator", "draws the window, relays keystrokes"],
      ["Shell", "reads lines, expands them, launches programs"],
      ["Kernel", "provides ptys, schedules the launched process"],
      ["Serial console", "your Tigard, speaking UART to a target"],
    ],
  },
  "cli-02": {
    ask: {
      q: "A file lists as -rw-r-----. Which octal mode is that?",
      choices: ["600", "640", "644", "740"],
      a: "640",
      e: "rw- is 6 for the owner, r-- is 4 for the group, --- is 0 for others. Secrets should go one step further: 600, nothing for group.",
    },
    match: [
      ["d", "directory"],
      ["l", "symbolic link"],
      ["c", "character device, like your /dev/ttyUSB0"],
      ["-", "regular file"],
    ],
  },
  "cli-03": {
    order: [
      "The command runs and writes stdout into the pipe buffer",
      "grep reads the pipe and filters the lines",
      "wc counts what survived the filter",
      "The pipeline reports the LAST stage's exit code",
    ],
    prompt: "Trace ls | grep error | wc -l end to end",
    ask: {
      q: "You run ./validate.sh > log.txt and the validator's error text appears on screen anyway. Why?",
      choices: [
        "Errors went to stdout",
        "Errors went to stderr, which still points at the terminal",
        "The log file was full",
        "The shell suppressed the redirect",
      ],
      a: "Errors went to stderr, which still points at the terminal",
      e: "stderr is a separate descriptor. Add 2> log.txt or 2>&1 AFTER the stdout redirect — a clean log with a failed run is exactly this smell.",
    },
  },
};
