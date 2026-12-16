// Homework set two: the main curriculum courses. Same shape as the foundations
// sets, so one component renders both, and every item hangs off a real lesson
// so it shows up on that lesson's page as well as in the practice hub.

export const PROBLEMS_HW_B = [
  // ---------------------------------------------------------------- logic
  {
    id: "hw-logic-nand",
    course: "logic",
    lesson: "log-01",
    kind: "practice",
    level: "intro",
    title: "Build NOT, AND, OR, XOR from NAND only",
    prompt:
      "NAND is universal: every other gate can be made from it.\n\n**(a)** NOT from one NAND.\n**(b)** AND from two.\n**(c)** OR from three.\n**(d)** How many NANDs for XOR, and why is XOR expensive in a gate array?",
    hint: "NAND(a,a) is NOT a. Invert the output of NAND to get AND. For OR, invert both inputs first (De Morgan).",
    solution:
      "**(a)** `NAND(a, a) = NOT a` — **1 gate**.\n\n**(b)** `NAND(a, b)` then invert → **2 gates**.\n\n**(c)** `OR(a, b) = NAND(NOT a, NOT b)` → two inverters plus a NAND = **3 gates**.\n\n**(d)** **4 NANDs**: `XOR = NAND(NAND(a, NAND(a,b)), NAND(b, NAND(a,b)))`. XOR needs 8 transistors in CMOS versus 4 for a NAND, which is why adders (built from XOR) dominate an ALU's area and why a full adder costs 28 transistors instead of the 18 the logic diagram suggests.",
    refs: ["harris_kmap", "nand2tetris"],
  },
  {
    id: "hw-logic-adder",
    course: "logic",
    lesson: "log-04",
    kind: "worked",
    level: "core",
    title: "Carry chains: why 32-bit adders are not free",
    prompt:
      "A full adder has a carry-out that depends on carry-in, and a gate delay of 2 per stage.\n\n**(a)** How many gate delays does a 32-bit ripple-carry adder take?\n**(b)** Write the carry-lookahead terms G and P for bit 0.\n**(c)** Express C2 in terms of G, P and C0.\n**(d)** What is the practical result for a 1 GHz design?",
    hint: "Ripple: the carry walks through every bit. Lookahead: generate and propagate.",
    solution:
      "**(a)** 32 stages × 2 delays = **64 gate delays**. At 1 ns per delay that is 64 ns, which is 15 MHz — the ripple adder is the reason early CPUs were slow.\n\n**(b)** `G0 = a0 AND b0` (this bit generates a carry regardless), `P0 = a0 XOR b0` (this bit propagates an incoming carry).\n\n**(c)** `C1 = G0 OR (P0 AND C0)`, then `C2 = G1 OR (P1 AND G0) OR (P1 AND P0 AND C0)` — the carry-in disappears from the critical path after a few levels, because it is only in the last term.\n\n**(d)** A pure lookahead for 32 bits has terms with 32 inputs, so real designs group: 4-bit lookahead blocks chained by a second-level lookahead. The result is about **6–8 gate delays instead of 64**, and the adder stops being the limit. That is why every synthesis library ships a carry-lookahead or carry-select adder rather than letting you write `a + b` and hoping.",
    refs: ["harris", "ocw6004"],
  },
  {
    id: "hw-logic-decode",
    course: "logic",
    lesson: "log-03",
    kind: "practice",
    level: "core",
    title: "The chip that answers to four addresses",
    prompt:
      "A 74HC138 decoder drives chip selects from A15..A13, with the enable tied to A14 = 0.\n\n**(a)** Which address ranges select output 0?\n**(b)** The board only decodes A15..A13 and ignores A12..A0. How many addresses alias onto the same device?\n**(c)** Why does that matter when a driver probes for hardware?\n**(d)** How would you fix it in the decode?",
    hint: "Each decoder output covers a block of the address space. Count the undecoded lines.",
    solution:
      "**(a)** Output 0 with A15..A13 = 000 and A14 = 0 gives the block **0x0000–0x1FFF** (8 KB) when A14 is part of the comparison; more precisely, every address with A15 = 0, A14 = 0 and A13 = 0 selects it, which is a 16 KB block at 0x0000 with 8 KB of it decoded.\n\n**(b)** The low 13 bits are ignored, so **8192 addresses** hit the same device — the device appears 8192 times in the memory map.\n\n**(c)** A driver that probes by writing a pattern and reading it back finds the device at every one of those addresses. Worse, an unrelated access to a neighbouring region also selects it, so a stray pointer silently writes to your peripheral instead of faulting. This is the mechanism behind 'my code crashes only when I declare one more variable'.\n\n**(d)** Decode the remaining lines (or at least A12) into the enable, so the block is the size the device actually needs; or put the peripheral behind an MPU region so an out-of-range access traps instead of aliasing.",
    refs: ["harris", "aac_digital"],
  },

  // ---------------------------------------------------------------- circuits
  {
    id: "hw-cir-bjt",
    course: "circuits",
    lesson: "cir-01",
    kind: "practice",
    level: "core",
    title: "Design a base resistor for a transistor with a beta you do not know",
    prompt:
      "An NPN switches a 100 mA load from a 3.3 V GPIO. Vbe = 0.7 V, and beta ranges from 50 to 300.\n\n**(a)** What base current is needed at beta = 50?\n**(b)** What resistor gives that at 3.3 V?\n**(c)** Why do you design with a forced beta of 10 instead?\n**(d)** What happens if the GPIO is actually 3.0 V and the transistor is cold?",
    hint: "Ic = beta × Ib, but saturation needs more base current than the linear relation suggests.",
    solution:
      "**(a)** 100 mA/50 = **2 mA**.\n\n**(b)** Rb = (3.3 − 0.7)/2 mA = **1.3 kΩ**.\n\n**(c)** Because at beta = 300 that same base current is 6× more than needed and drives the transistor deep into saturation — good — but if you designed for beta = 300 instead (0.33 mA), the beta = 50 part would not saturate and would dissipate Vce × Ic = 1.5 V × 0.1 A = **150 mW** in a part rated 350 mW, hot but surviving, while a slower part dies. Forced beta of 10 (base current = Ic/10) guarantees saturation across the whole spread at the cost of base current you can afford.\n\n**(d)** At 3.0 V the base current is (3.0 − 0.7)/1.3k = 1.77 mA, still above the 1 mA needed for forced beta 100. Cold raises Vbe to about 0.8 V, dropping it further to 1.69 mA. Both still saturate — that is what the margin was for.",
    refs: ["aac_semi", "aoe"],
  },
  {
    id: "hw-cir-ldo",
    course: "circuits",
    lesson: "cir-02",
    kind: "worked",
    level: "core",
    title: "An LDO that is 66% efficient, and why that is fine",
    prompt:
      "An LDO regulates 5 V to 3.3 V at 300 mA, with 5 mA quiescent and 250 mV dropout.\n\n**(a)** How much power does the load get, and how much does the LDO burn?\n**(b)** What is the efficiency?\n**(c)** What is the lowest input voltage it can accept?\n**(d)** When is an LDO the right choice anyway?",
    hint: "P = V·I for both sides. Efficiency is Pout/Pin, including quiescent current.",
    solution:
      "**(a)** Load: 3.3 × 0.3 = **0.99 W**. LDO: (5 − 3.3) × 0.3 = **0.51 W**, plus quiescent 5 V × 5 mA = 25 mW → **0.535 W**.\n\n**(b)** 0.99/(0.99 + 0.535) = **65%**. Two thirds of the input power reaches the load; the rest is heat in a SOT-23.\n\n**(c)** 3.3 + 0.25 = **3.55 V**. Below that it stops regulating and the output follows the input down.\n\n**(d)** When the drop is small, the current is small, or the noise matters more than the efficiency. A 3.6 V to 3.3 V LDO at 50 mA burns 15 mW and gives you 60 dB of supply rejection with no switching noise, no inductor and no layout problem. Put a switcher where the ratio is wide and the current is high, and an LDO after it to clean up — that is the standard cascade, and the LDO's 65% efficiency at 5 V is exactly why it is not the first stage.",
    refs: ["aac_semi", "aoe"],
  },
  {
    id: "hw-cir-esd",
    course: "circuits",
    lesson: "cir-03",
    kind: "practice",
    level: "hard",
    title: "Where the 8 kV goes",
    prompt:
      "A connector has a 100 Ω series resistor and a TVS diode clamping at 12 V before an IC input rated 5.5 V absolute maximum. An 8 kV HBM event arrives.\n\n**(a)** What is the peak current if the TVS clamps at 12 V?\n**(b)** How much current reaches the IC, and what voltage does it see?\n**(c)** Why is the resistor before the diode, not after?\n**(d)** What does the TVS's own inductance do?",
    hint: "HBM has about 1.5 kΩ of source resistance, so the current is limited by the source, not the load.",
    solution:
      "**(a)** HBM is a 100 pF capacitor discharged through 1.5 kΩ: I ≈ 8000/1500 = **5.3 A** peak, rising in under a nanosecond.\n\n**(b)** The TVS clamps the node at 12 V, but the IC input sees 12 V through 100 Ω, and its own ESD diode conducts: the current into the IC is (12 − 5.5)/100 ≈ **65 mA**, brief but well above what an input diode tolerates continuously. The voltage at the pin is 5.5 V plus the diode drop, which is why the resistor's value is chosen to keep that current under the datasheet's clamp rating.\n\n**(c)** Because the resistor has to drop the voltage **before** the clamp does its work; after the diode, the IC has already seen the full 12 V. The resistor also limits the current through the TVS itself, which is what determines whether the TVS survives.\n\n**(d)** The clamp cannot respond instantly: a few nanohenries of package and trace inductance means the node spikes to `Vclamp + L·di/dt` — with 5 A in 1 ns and 2 nH, that is another 10 V. This is why ESD protection is a layout problem: short, wide, straight to a ground plane, with the TVS within a few millimetres of the connector.",
    refs: ["aac_semi", "aoe"],
  },

  // ---------------------------------------------------------------- firmware
  {
    id: "hw-fw-linker",
    course: "fwre",
    lesson: "fw-01",
    kind: "practice",
    level: "core",
    title: "What actually happens before main()",
    prompt:
      "A firmware image has .text 60 KB, .data 4 KB, .bss 8 KB, and 64 KB of flash with 20 KB of RAM.\n\n**(a)** What is stored in flash, and what is the RAM cost at startup?\n**(b)** Which section must be copied, and which only zeroed?\n**(c)** Does the image fit? Show the arithmetic.\n**(d)** A `const` table of 8 KB is declared without `const`. What breaks?",
    hint: ".data has an initial value so it lives in flash and is copied; .bss has no initial value so it is zeroed.",
    solution:
      "**(a)** Flash holds .text (60 KB) **plus the initialiser image of .data** (4 KB) = **64 KB**. RAM holds .data (4 KB) + .bss (8 KB) = **12 KB** at the moment main() starts, before any stack or heap.\n\n**(b)** .data is **copied** from flash to RAM by the startup code; .bss is **zeroed** (the standard says it must be, and forgetting it is a classic bug where a static counter starts at 0xDEADBEEF).\n\n**(c)** Flash: 64 KB used of 64 KB → **it fits exactly, with zero bytes of margin**, which means the next change breaks the link. RAM: 12 KB of 20 KB, leaving 8 KB for stack and heap — workable but tight, and a deep recursion or a large `printf` buffer will overflow it silently.\n\n**(d)** It moves from .text (flash) to .data (RAM), costing 8 KB of the 20 KB and 8 KB of flash for the initialiser — and the RAM budget is now 20 KB of 20 KB. This single missing `const` is one of the most common reasons an embedded build suddenly stops fitting.",
    refs: ["coreboot", "csapp3"],
  },
  {
    id: "hw-fw-image",
    course: "fwre",
    lesson: "fw-02",
    kind: "worked",
    level: "core",
    title: "An image header you can actually trust",
    prompt:
      "A bootloader reads a 32-byte header: magic, version, length, load address, CRC32, then the payload.\n\n**(a)** In what order must it validate the fields, and why?\n**(b)** Why is CRC32 not enough on a device an attacker can touch?\n**(c)** How does an A/B update with a rollback counter work?\n**(d)** The device loses power mid-write. What does the bootloader see?",
    hint: "Validate the cheap fixed fields first, then the length against the flash size, then the CRC over exactly that many bytes.",
    solution:
      "**(a)** Magic → version → **length against the flash region** → CRC over exactly `length` bytes. The length must be bounded before you use it, or a corrupted header makes the bootloader CRC 4 GB of address space (or read past the flash and fault). Never trust a field you have not bounded.\n\n**(b)** CRC32 detects accidental corruption; it is linear and an attacker can append bytes that keep it valid. Integrity against an attacker needs a **signature** (ECDSA or Ed25519 over the header and payload) with the public key in ROM or OTP, plus a monotonic counter so an old but validly signed image cannot be replayed.\n\n**(c)** Two slots and a counter. The bootloader boots the slot marked valid and highest, the update writes the other slot, verifies the signature, sets a flag, and reboots. The new image must confirm itself (or the bootloader marks it bad) before the flag is committed, so a bad update falls back to the previous slot. The rollback counter is stored monotonically — increment-only, in OTP or a counter register — so a downgrade to a known-vulnerable version is refused even though its signature is genuine.\n\n**(d)** A partially written slot with a **valid magic but a failing CRC**. That is why the bootloader checks CRC before booting, and why the 'valid' flag must be written last, after the payload is complete and flushed.",
    refs: ["coreboot", "ost2"],
  },
  {
    id: "hw-fw-wear",
    course: "fwre",
    lesson: "fw-03",
    kind: "practice",
    level: "core",
    title: "Write amplification and the log that ate the flash",
    prompt:
      "A logger appends a 64-byte record every second to a 4 KB sector, erasing when full.\n\n**(a)** How many records fit in a sector, and how often is it erased?\n**(b)** With 10 000 erase cycles, how long does one sector last?\n**(c)** What is the write amplification of this scheme?\n**(d)** How do you make it last years?",
    hint: "4096/64 = 64 records per erase. One erase per 64 writes.",
    solution:
      "**(a)** 64 records per sector, so one erase every **64 seconds**.\n\n**(b)** 10 000 × 64 s = 640 000 s = **7.4 days**. A device that should last a decade dies in a week, and the failure is a sector that will not erase, which usually reads as a corrupt filesystem.\n\n**(c)** You write 4 KB of erase per 4 KB of data, but the *erase* is what wears the cell, so the amplification is **1 erase per 64 records = 64 bytes of wear per 64 bytes written**. The real amplification appears when a log-structured scheme copies live records forward: each erase then rewrites the live set, so amplification is (live + new)/new.\n\n**(d)** Two things: **spread the writes** across all sectors (a circular log over the whole partition, which multiplies life by the sector count), and **write less often** — buffer a minute of records in RAM and commit them in one go, which divides wear by 60 for free. A third option is to keep the fast-changing data in FRAM or an external flash with higher endurance and leave the internal flash for firmware.",
    refs: ["kernel_spi_nor", "ost2"],
  },

  // ---------------------------------------------------------------- buses
  {
    id: "hw-bus-i2c",
    course: "buses",
    lesson: "bus-01",
    kind: "practice",
    level: "core",
    title: "Two devices, one address, and a stuck bus",
    prompt:
      "**(a)** An EEPROM is strapped to 0x50 and an IO expander to 0x50 as well. What does the master see?\n**(b)** A slave holds SDA low and never releases it. What does the bus look like, and how do you recover?\n**(c)** What is clock stretching and which side is allowed to do it?\n**(d)** Why does the standard use open-drain outputs instead of push-pull?",
    hint: "Two devices answering one address drive the same bits, so a read returns the wired-AND of both. Recovery is nine clocks.",
    solution:
      "**(a)** Both devices acknowledge and both drive the read data, so the master receives the **bitwise AND** of the two (open-drain pulls low, so any 0 wins). Sometimes it looks like working hardware and returns plausible garbage — the worst failure mode, because nothing errors.\n\n**(b)** SDA is held low, so **every transaction times out** and the master reports bus-busy forever. Recovery: clock SCL nine times with SDA released, which walks the stuck slave through the rest of its byte and lets it release, then issue a STOP. Every I2C driver should do this on init; without it one glitch bricks the bus until power cycle.\n\n**(c)** A slave holds SCL low to say 'not yet'. Only a **slave** may stretch, and the master must sample SCL rather than assume its own timing. A master with a fixed-delay bit-bang driver will read garbage from a stretching device.\n\n**(d)** Open-drain gives you **wired-AND**: any device can pull low without shorting another that drives high, which is what makes arbitration, clock stretching and multi-master work at all. The cost is the rise time and the pull-up current, which is the trade you sized in the timing problem.",
    refs: ["nxp_i2c"],
  },
  {
    id: "hw-bus-spi",
    course: "buses",
    lesson: "bus-02",
    kind: "worked",
    level: "core",
    title: "SPI mode 0 versus mode 3, and the CS that must not blink",
    prompt:
      "A flash chip specifies mode 0. A driver is configured for mode 3.\n\n**(a)** What is the difference between the modes?\n**(b)** Why does a read often work in both, and where does it fail?\n**(c)** What goes wrong if CS is deasserted between the command byte and the address?\n**(d)** Why is SPI 'faster' than I2C, in numbers?",
    hint: "CPOL sets the idle clock level, CPHA sets which edge samples. Mode 0 = CPOL 0, CPHA 0; mode 3 = CPOL 1, CPHA 1.",
    solution:
      "**(a)** Mode 0 idles SCLK low and samples on the **rising** edge; mode 3 idles high and samples on the **falling** edge. Both end up sampling in the middle of the data eye, so they are compatible for a device that does not care when its clock idles.\n\n**(b)** A read often works because the first bit shifts out on the first edge in both cases and the data is stable around it. It fails at **higher clock rates, at temperature, or on a slow slave** where the setup time actually matters, and it fails as an occasional bit error in one field — a CRC failure you blame on the flash.\n\n**(c)** The chip treats CS high as **end of transaction** and resets its command state machine. The address byte arrives as a new command, which the flash interprets as something else entirely (often an erase or a status write). Always hold CS low for the whole frame, and never share a CS between devices unless you have a decoder.\n\n**(d)** SPI has no addressing overhead, no acknowledge bit, and is **push-pull** on both directions, so it runs at 10–100 MHz against I2C's 400 kHz–3.4 MHz. It costs one chip select per device and no way to detect a missing device — I2C's acknowledge is what SPI gives up for that speed.",
    refs: ["kernel_spi", "aac_digital"],
  },
  {
    id: "hw-bus-uart",
    course: "buses",
    lesson: "bus-03",
    kind: "practice",
    level: "core",
    title: "The baud error budget",
    prompt:
      "A UART frame is 10 bits (start, 8 data, stop), sampled at the middle of each bit.\n\n**(a)** How much cumulative timing error can a frame tolerate before the last bit is sampled wrong?\n**(b)** Express that as a percentage clock error.\n**(c)** A 3% error at 115200 — what does the receiver see?\n**(d)** What do you see on a scope, and what is the cheap fix?",
    hint: "The receiver resynchronises on the start edge, so error accumulates across the remaining 9.5 bits.",
    solution:
      "**(a)** Sampling at the middle of each bit means you can drift **half a bit** before a sample lands outside its bit. Over 9.5 bits after the start edge, that is 0.5/9.5 = **5.3%** of a bit period — the theoretical limit.\n\n**(b)** About **5%**, but the standard advice is under **2–3%** to leave room for both ends being wrong in the same direction. Two devices at 3% opposite ways is 6%, which fails.\n\n**(c)** 3% of 10 bits is 0.3 bits of drift at the stop bit — inside the 0.5 limit, so it **works**, but the margin is gone and a marginal cable or a slow edge will push it over. You see it as occasional framing errors, not as a clean failure.\n\n**(d)** On a scope: edges that do not line up with the grid as you move along the frame, then a garbled byte followed by good ones. Fixes: derive both ends from crystals (not RC oscillators), use the same divisor on both, or drop to 9600 for a long or noisy link. An autobaud bootloader measures the first 0x55 instead of guessing.",
    refs: ["kernel_spi", "aac_digital"],
  },

  // ---------------------------------------------------------------- debug
  {
    id: "hw-dbg-swd",
    course: "debug",
    lesson: "dbg-01",
    kind: "practice",
    level: "core",
    title: "Two pins, four breakpoints",
    prompt:
      "A Cortex-M target exposes SWDIO, SWCLK, GND and nRESET.\n\n**(a)** What do the two signal pins do?\n**(b)** The part has 2 hardware breakpoints. You need 5. What are the options?\n**(c)** You want to know when a variable is written, not where the code is. What do you use?\n**(d)** The debugger connects but the target will not halt. Give three causes.",
    hint: "SWD is a two-wire packet protocol into the Debug Access Port. Breakpoints compare the instruction address.",
    solution:
      "**(a)** SWCLK is the clock (driven by the debugger), SWDIO is bidirectional data — a request/response packet protocol into the DAP, which then reads and writes memory and core registers. No separate data-in/data-out, which is why SWD costs two pins where JTAG costs four or five.\n\n**(b)** **Flash patch breakpoints**: the debugger writes a breakpoint instruction into a small patch unit's comparators, or into RAM if the code runs from RAM. Beyond the hardware limit you can single-step with a software breakpoint (`BKPT`), which works anywhere but is much slower and changes the code. In a pinch: set a watchpoint on a counter, or use a GPIO toggle and a scope.\n\n**(c)** A **watchpoint** on the address, not the instruction. It is a separate comparator and usually scarcer than breakpoints (often 1–2). On a part with none, the usual trick is to poll the value in a low-priority task, or make it volatile and inspect it with the debugger's live memory view.\n\n**(d)** 1) **Readout protection** is enabled, so the DAP refuses debug access (this is the intended behaviour, and the reason glitching exists). 2) The core is in a **low-power mode** that stops the debug clock — DBGMCU bits must keep the clock alive in sleep. 3) **Reset is held** or the part is in a boot loop that re-locks the debug port before you attach; attach under reset to catch it. A fourth, common on cheap boards: SWDIO/SWCLK swapped, or the 10 kΩ pull-up on SWDIO missing.",
    refs: ["arm_adi", "ost2"],
  },
  {
    id: "hw-dbg-jtag",
    course: "debug",
    lesson: "dbg-02",
    kind: "worked",
    level: "core",
    title: "The TAP state machine and a chain of three devices",
    prompt:
      "A JTAG chain has a SoC, a CPLD and a flash programmer.\n\n**(a)** What does the TAP controller do, and how do IR and DR differ?\n**(b)** Why does the chain length matter when you read IDCODE?\n**(c)** What is the BYPASS instruction for?\n**(d)** A new board has the chain reversed. What symptom do you see?",
    hint: "IR selects which register is connected between TDI and TDO; DR shifts the data through that register. The chain is a shift register.",
    solution:
      "**(a)** The TAP is a 16-state machine driven by TCK/TMS that decides whether you are shifting the **instruction register** or a **data register**. The IR holds one instruction per device (which DR gets connected); the DR is the data itself — IDCODE, boundary scan, or a debug register. Every operation is: shift the IR, then shift the DR.\n\n**(b)** TDI and TDO are daisy-chained, so the bits you shift come out after passing through **every device's** IR or DR. If the tool thinks the chain is 2 devices and it is 3, the bits land in the wrong register and the IDCODE read is a shifted version of the real one — the classic 'IDCODE mismatch' that means 'your chain description is wrong', not 'your chip is dead'.\n\n**(c)** **BYPASS** connects a single flip-flop between TDI and TDO, so the device contributes 1 bit of delay instead of hundreds. You program every other device to BYPASS and then talk to the one you care about.\n\n**(d)** Reads return data from the wrong device, or all-ones. It is tempting to blame the cable; check the chain order in the tool first, then check that the board's TDI/TDO are not swapped at the header.",
    refs: ["arm_adi", "ost2"],
  },
  {
    id: "hw-dbg-boot",
    course: "debug",
    lesson: "dbg-03",
    kind: "practice",
    level: "core",
    title: "Interrupting a bootloader",
    prompt:
      "A router's U-Boot prints nothing on the UART you found.\n\n**(a)** Give three reasons you might see no output.\n**(b)** How do you find the baud rate without documentation?\n**(c)** You see output but the autoboot countdown passes in a fraction of a second. What do you do?\n**(d)** You get a prompt but it asks for a password. What are the next two moves?",
    hint: "TX/RX may be swapped, the console may be on a different UART, or the bootloader may be silent by default. A logic analyser answers the baud question directly.",
    solution:
      "**(a)** 1) **TX and RX swapped** — you are listening on the device's input; swap and retry (harmless, both are 3.3 V). 2) The console is on a **different UART** or on the SoC's internal one, with the header you found wired to something else. 3) The bootloader is **configured silent** (`silent=1`, or a `bootdelay=-1`), or the console is disabled in the environment.\n\n**(b)** Put a **logic analyser** on the line and decode: the narrowest pulse is one bit, so baud = 1/pulse width. No analyser: try 115200, 57600, 38400, 9600 in that order — a wrong baud usually produces garbage rather than nothing, which is itself a clue that you have the right pin.\n\n**(c)** Hold a key down **before** power-on, or send a continuous stream of characters from the moment power is applied. Many bootloaders only accept an interrupt if a character arrives during the delay, and the delay starts immediately. If the delay is zero, look for a recovery mode (a button, a specific GPIO strap) or a way to corrupt the environment so it drops to a prompt.\n\n**(d)** First, check whether the password is stored in the environment (read it out over a second console, a debug header, or by dumping flash with a clip). Second, look for a **recovery mode** the vendor left in (TFTP boot, a hidden command, an unsigned initramfs). Failing both, this is where a flash read-out and a firmware analysis turn into the answer — and where a glitch to skip the check becomes relevant.",
    refs: ["coreboot", "ost2"],
  },

  // ---------------------------------------------------------------- side channel
  {
    id: "hw-sc-cpa",
    course: "sidechannel",
    lesson: "sc-01",
    kind: "worked",
    level: "core",
    title: "How many traces, and why the answer is a square",
    prompt:
      "A CPA attack correlates a leakage model against measured traces. Per-trace SNR is 0.05.\n\n**(a)** Roughly how many traces until the correct key byte separates from the noise?\n**(b)** The measurement is 6 dB noisier. What happens to the trace count?\n**(c)** Traces are misaligned by a few samples. What happens, and what fixes it?\n**(d)** Why does the attack get easier with more traces even though the SNR per trace never changes?",
    hint: "The correlation's standard deviation falls as 1/√N, so to see a correlation of ρ you need N of order 1/ρ². 6 dB of noise is a factor of 2 in amplitude.",
    solution:
      "**(a)** You need N such that the noise on the correlation estimate, about 1/√N, drops below the true correlation. With SNR 0.05 the true correlation is small, roughly 0.1, so N ≈ 1/0.01 = **100 traces** in theory and **1 000–10 000** in practice once alignment, model error and the other 255 wrong keys are competing. The square is the important part: halving the noise costs 4× the traces.\n\n**(b)** 6 dB of extra noise doubles the noise amplitude, so the correlation halves, and N goes up by **4×**.\n\n**(c)** Misalignment smears the leakage across samples: each trace's peak lands in a different place, so the average flattens and the correlation collapses. Fixes: a **hardware trigger** (a GPIO edge on the crypto call), **resampling to a common clock**, or **software alignment** by cross-correlating each trace to a reference before summing.\n\n**(d)** The correlation is a statistical estimate; with more samples the estimate converges to the true value while the noise on the estimate shrinks as 1/√N. The attacker is not making the leak bigger, they are averaging away everything that is not the leak — the same √N that helps you average a scope trace.",
    refs: ["chipwhisperer", "ost2"],
  },
  {
    id: "hw-sc-hw",
    course: "sidechannel",
    lesson: "sc-02",
    kind: "practice",
    level: "core",
    title: "The Hamming weight model and why the S-box leaks",
    prompt:
      "A microcontroller writes an 8-bit value to a register; the power draw depends on how many bits change.\n\n**(a)** Why is Hamming weight a reasonable model for a bus write?\n**(b)** The S-box output is 0x00 in one trace and 0xFF in another. Which draws more, and why is that a problem?\n**(c)** What does masking change, and what does it not change?\n**(d)** What is the cheapest countermeasure that is not masking?",
    hint: "Each bit that flips charges a capacitance; more bits set or toggling means more charge. Masking splits every value into shares.",
    solution:
      "**(a)** Each line is a capacitance that must be charged or discharged, and the total charge is roughly proportional to the **number of bits that change** in that cycle. Hamming weight approximates the transitions well enough that a correlation with the right key stands out of the noise.\n\n**(b)** 0xFF has eight bits set (eight lines driven high) and 0x00 has none, so 0xFF draws measurably more in a Hamming-weight model. That is the leak: the S-box output is a function of the key and the plaintext, so guessing a key byte gives you a predicted weight, and the correlation picks the right guess. AES is not broken, the **implementation** is broadcasting its intermediate values on the power pin.\n\n**(c)** Masking splits every sensitive value into two shares whose XOR is the real value, and randomises each share every execution, so the leakage of a single point no longer correlates with anything predictable. It does **not** remove the leak in higher-order statistics (two-point correlation recovers it), and it does not protect against glitching. It costs roughly 2–3× the time and area.\n\n**(d)** **Randomise the timing**: insert random delays so traces do not align, which destroys the averaging the attack depends on. It is cheap, it is not a proof, and it is exactly what an attacker defeats with better alignment.",
    refs: ["chipwhisperer", "nist_aes"],
  },

  // ---------------------------------------------------------------- faults
  {
    id: "hw-fi-clock",
    course: "faults",
    lesson: "fi-01",
    kind: "practice",
    level: "hard",
    title: "Shortening one clock period",
    prompt:
      "A clock glitcher inserts one shortened period into an otherwise clean clock.\n\n**(a)** What does a shortened period violate, and what does the CPU do?\n**(b)** Why does the effect depend on where in the instruction the glitch lands?\n**(c)** What two parameters do you sweep, and what does the sweep look like?\n**(d)** How would you make the target resist this?",
    hint: "A shortened clock gives the logic less time than its worst-case path. The result is not a crash but a wrong result in a register.",
    solution:
      "**(a)** It violates **setup time** on the longest path, so a register captures a value that has not settled — the CPU does not crash, it **executes a different instruction or skips one**. A skipped branch is a skipped security check, which is the entire attack.\n\n**(b)** The glitch only affects the instruction that is in flight at that moment. Land it on a `cmp`/`bne` pair and the branch resolves the wrong way; land it on an arithmetic instruction and you get a corrupted register that may or may not matter. This is why the attack needs a trigger aligned to the crypto call or the password comparison.\n\n**(c)** **Offset** (where in the clock train the glitch lands) and **width** (how much the period is shortened). The sweep is a two-dimensional map of 'no effect / crash / success', and the success region is usually a small island — which is why it takes thousands of attempts and why a target with a random delay moves the island each time.\n\n**(d)** Clock monitors that compare the period to a reference and reset on violation, a PLL with a lock check, redundant execution of the sensitive comparison, and physically: keep the clock internal so it cannot be driven from outside.",
    refs: ["ost2", "chipwhisperer"],
  },
  {
    id: "hw-fi-vcc",
    course: "faults",
    lesson: "fi-02",
    kind: "practice",
    level: "core",
    title: "Drooping the rail without resetting the chip",
    prompt:
      "A voltage glitcher pulls the core rail down for a few hundred nanoseconds.\n\n**(a)** What is the difference between a glitch that causes a reset and one that causes a fault?\n**(b)** Why does the brown-out detector matter?\n**(c)** What does a crowbar circuit do, and why is it fast?\n**(d)** What happens to the fault rate as you widen the pulse?",
    hint: "A reset comes from the BOR or the CPU's own exception; a fault comes from the core running below its minimum voltage while the reset stays released.",
    solution:
      "**(a)** Both are the same physical event at different depths. A shallow, short droop makes some paths fail setup and the core produces a wrong result — **a fault**. A deep or long droop trips the **brown-out detector**, which holds the core in reset and the device reboots. The attacker's whole job is to stay in the window between 'too small to matter' and 'reset'.\n\n**(b)** It is the defence, and it is why the attack sweeps depth and duration: any combination that trips it is discarded. A part with a BOR threshold well above its minimum operating voltage is much harder to glitch than one with a wide unspecified gap.\n\n**(c)** It **shorts the rail to ground** through a transistor for the duration of the pulse — much faster than a series regulator can respond, because it is not asking the regulator to do anything, it is pulling charge out. The speed is limited by the transistor and the loop inductance, which is why the glitcher's ground must be short and the target's decoupling is the enemy.\n\n**(d)** The window widens, so the success rate goes up — and so does the reset rate. Every glitch campaign is a search for the region where success is high and resets are low, and a good target has no such region.",
    refs: ["ost2", "chipwhisperer"],
  },

  // ---------------------------------------------------------------- signals course
  {
    id: "hw-sig-window",
    course: "signals",
    lesson: "sig-02",
    kind: "practice",
    level: "core",
    title: "Choose a window, lose something",
    prompt:
      "You need to see a 1 mV signal 60 dB below a 1 V carrier in an FFT.\n\n**(a)** With no window, how far down are the sidelobes of a rectangular window, and is that enough?\n**(b)** What does a Hann window buy, and what does it cost in resolution?\n**(c)** What is coherent gain and why must you correct for it?\n**(d)** When is a rectangular window the right answer?",
    hint: "Rectangular sidelobes fall off slowly (−13 dB first sidelobe); Hann trades main-lobe width for 31 dB more suppression.",
    solution:
      "**(a)** The rectangular window's first sidelobe is only **−13 dB**, and the skirt falls at 6 dB per octave. At 60 dB down you are far out on that skirt, so the carrier's leakage buries your 1 mV signal completely. Not enough.\n\n**(b)** Hann's first sidelobe is **−31 dB** and falls at 18 dB per octave, which puts the carrier's skirt below −60 dB within a few bins — the signal becomes visible. The cost is a **main lobe twice as wide**, so two tones closer than about 2 bins merge into one, and amplitude accuracy needs the coherent-gain correction.\n\n**(c)** The window reduces the total energy in the record, so a full-scale sine no longer reads full scale. For Hann the correction is **×2** (about 6 dB). Skip it and every amplitude you report is 6 dB low — a mistake that looks like a gain error in the analogue front end.\n\n**(d)** When the capture is an **integer number of cycles** of the signal (synchronous sampling). Then the tone sits exactly on a bin, there is no leakage to suppress, and the rectangular window gives the narrowest main lobe and exact amplitudes. It is free and it is the best choice whenever you control the source.",
    refs: ["ocw6003", "sigrok"],
  },
  {
    id: "hw-sig-probe",
    course: "signals",
    lesson: "sig-03",
    kind: "practice",
    level: "core",
    title: "50 ohms or 1 megohm, and the ground lead",
    prompt:
      "A scope channel can be set to 1 MΩ or 50 Ω.\n\n**(a)** Which do you use to look at a 3.3 V logic line, and why?\n**(b)** Which for a 50 Ω source driving a transmission line?\n**(c)** What does 50 Ω coupling do to a signal that is not 50 Ω source-impedance?\n**(d)** A probe's ground lead is 15 cm. Why does a fast edge ring, and what is the fix?",
    hint: "1 MΩ is a high-impedance load, 50 Ω is a termination. The ground lead is an inductor.",
    solution:
      "**(a)** **1 MΩ.** A 3.3 V logic line is not designed to drive 50 Ω; the 50 Ω setting would load it with 66 mA and possibly stop the circuit working, or at least change what you are measuring.\n\n**(b)** **50 Ω**, which terminates the line properly (Γ = 0), gives you the flattest response and the full bandwidth of the scope. With 1 MΩ you get a reflection off the scope input and ringing that is not in the source.\n\n**(c)** It loads the source: a 1 kΩ source driving 50 Ω loses 95% of its amplitude and is no longer the circuit it was. It also draws current the source may not be able to supply, which is why the 50 Ω setting is usually only offered on 1 V/div or lower.\n\n**(d)** 15 cm of wire is about 150 nH, and with 15 pF of tip capacitance that resonates around **3.4 MHz** — well inside the bandwidth of a 100 MHz scope, so a fast edge excites it and you see ringing that belongs to the probe. Fix: a **spring-tip ground** (2 mm, so inductance drops by ~75×), or a coaxial probe tip. Same principle as the decoupling capacitor: the problem is never the component, it is the loop.",
    refs: ["aoe", "sigrok"],
  },

  // ---------------------------------------------------------------- cfw
  {
    id: "hw-cfw-boot",
    course: "cfw",
    lesson: "cfw-01",
    kind: "worked",
    level: "core",
    title: "Build the chain of trust, then find its weakest link",
    prompt:
      "A secure boot chain is ROM → bootloader → application.\n\n**(a)** Where must the root public key live, and why not in flash?\n**(b)** What does the ROM verify, and what does it not verify?\n**(c)** What is a rollback counter for?\n**(d)** The application is signed, but the bootloader passes it a device tree it never checks. What is the consequence?",
    hint: "Trust has to start somewhere immutable. Each stage verifies the next, and nothing verifies data a later stage trusts.",
    solution:
      "**(a)** In **ROM or one-time-programmable fuses**, as a hash of the public key. If the key sits in flash, an attacker who can write flash replaces the key and then signs their own firmware — the chain of trust anchors to the attacker. ROM cannot be rewritten, so the hash in ROM is the root.\n\n**(b)** The ROM verifies the **bootloader's signature** against the key hash, and (usually) that the image is for this device and not a downgrade. It does **not** verify anything the bootloader later loads — that is the bootloader's job, and the security of the whole system is the security of the weakest stage.\n\n**(c)** To refuse an **older, validly signed** image. Without it, an attacker replays a signed image with a known vulnerability — the signature is genuine, so signature checking alone accepts it. The counter is monotonic (fuses or a counter register), incremented on update, and compared on boot.\n\n**(d)** The chain of trust now ends at the application's first instruction, but the application **trusts the device tree** — memory ranges, console, which drivers to load. An attacker who can modify the device tree gets code execution in the application's context without touching the signature. Every input a trusted stage consumes has to be verified by that stage, not assumed.\n\nThis is why real designs verify a manifest that covers all the pieces, not just the executable.",
    refs: ["coreboot", "ost2"],
  },
  {
    id: "hw-cfw-downgrade",
    course: "cfw",
    lesson: "cfw-02",
    kind: "practice",
    level: "hard",
    title: "The update that is signed and still wrong",
    prompt:
      "A device accepts any image with a valid signature over (version, payload).\n\n**(a)** What attack does that allow?\n**(b)** Why does a version field inside the signed data not stop it by itself?\n**(c)** Where must the counter live for the check to be meaningful?\n**(d)** Power is lost while the counter is being updated. What must be true?",
    hint: "An attacker replays an old signed image. The device has to remember the highest version it has ever accepted.",
    solution:
      "**(a)** **Rollback / downgrade**: take a genuine, signed v1.0 image with a known vulnerability, feed it to a device running v2.0. The signature verifies, the version field says 1.0, and unless the device compares that against something it remembers, it installs and boots.\n\n**(b)** Because the version is just a number in the payload: it proves the vendor signed v1.0, not that v1.0 is acceptable **now**. The device needs state — the highest version ever seen — and that state must not be rollback-able either.\n\n**(c)** In **monotonic storage**: OTP fuses, a hardware counter, or a protected region the application cannot write. If the counter lives in the same flash as the firmware, an attacker who can write flash resets the counter and the check is theatre.\n\n**(d)** The update must be **atomic and fail-safe**: either the counter increments completely or it does not change, and the new firmware must not be marked valid until the counter is committed. The usual order is: write and verify the new image, commit the counter, then flip the boot slot — and on power loss, boot the old slot and retry, because a half-incremented counter that reads as a lower value is a downgrade window.",
    refs: ["ost2", "coreboot"],
  },

  // ---------------------------------------------------------------- ctf craft
  {
    id: "hw-ctf-binwalk",
    course: "ctfcraft",
    lesson: "ctf-01",
    kind: "practice",
    level: "core",
    title: "Carving a filesystem out of a firmware blob",
    prompt:
      "A 16 MB flash dump starts with a header and shows three regions of high entropy separated by low-entropy gaps.\n\n**(a)** What do the entropy spikes mean, and what do the gaps mean?\n**(b)** How do you find the start of a SquashFS image?\n**(c)** Give the two commands that extract and mount it.\n**(d)** The filesystem extracts but every file is a symlink to nothing. What is the likely cause?",
    hint: "Compressed data is high entropy; headers, padding and tables are low. SquashFS starts with the magic 'hsqs'.",
    solution:
      "**(a)** High entropy means **compressed or encrypted** data — a SquashFS, a compressed kernel, a JFFS2 with compressed nodes. Low entropy means headers, padding, partition tables or uncompressed code. The pattern is the partition map, and it tells you where to cut.\n\n**(b)** Search for the magic: `binwalk` reports the offset, or `grep -abo $'hsqs' dump.bin` finds it directly (little-endian SquashFS). The magic is the first four bytes of the superblock, so the offset is exact.\n\n**(c)**\n```bash\ndd if=dump.bin of=root.sqsh bs=1 skip=1048576\nunsquashfs -d out root.sqsh\n```\n\n**(d)** The files are **absolute symlinks** into the build host's paths, or the extraction was done without preserving the squashfs root — or you extracted only part of the image and the target of the link lives in another partition. Check the link target with `ls -l`: if it points at `/usr/lib/...` and your `out/` has no `/usr`, you need the whole image, not a slice of it.",
    refs: ["ost2", "coreboot"],
  },
  {
    id: "hw-ctf-trace",
    course: "ctfcraft",
    lesson: "ctf-02",
    kind: "worked",
    level: "core",
    title: "Read a SPI capture and find the read command",
    prompt:
      "A logic analyser captured CS, SCLK, MOSI and MISO during a boot.\n\n**(a)** What do you look at first, and why?\n**(b)** The first byte on MOSI is 0x03. What is it?\n**(c)** The next three bytes are 00 00 10. What does the flash return, and from where?\n**(d)** The capture is 8 MB but only the first 4 KB is interesting. What do you do?",
    hint: "SPI is mode 0 here: sample MOSI on the rising edge, CS low for the whole frame. 0x03 is the standard read command.",
    solution:
      "**(a)** **CS**, because it defines the frames: every falling edge starts a transaction and every rising edge ends it, so it segments the bitstream into bytes. Without CS you cannot tell where a command begins, and a stream of bits is unreadable.\n\n**(b)** **0x03 — Read Data**, the standard SPI NOR read: one command byte, then a 24-bit address, then the device clocks out data on MISO for as long as CS stays low and the clock keeps running.\n\n**(c)** The address is **0x000010** (24 bits, 0x00 0x00 0x10), and the flash returns the bytes stored there — the first 16 bytes of whatever lives at offset 0x10, which on a boot flash is usually the start of the bootloader or a header table. Decode it with a SPI decoder and export the MISO bytes; the result is a binary you can `xxd`.\n\n**(d)** **Decimate the capture** (keep every Nth sample) or re-capture with a trigger on the CS edge at the point of interest. Analysing 8 MB at 100 MS/s will exhaust the tool; a trigger on the address you care about gives you the 4 KB you need. This is the practical skill in trace work: narrowing the capture before you decode it.",
    refs: ["sigrok", "kernel_spi"],
  },

  // ---------------------------------------------------------------- surface
  {
    id: "hw-srf-recon",
    course: "surface",
    lesson: "srf-01",
    kind: "practice",
    level: "core",
    title: "From an FCC ID to a UART header",
    prompt:
      "A device has an FCC ID printed on the label and four unlabelled pads near the SoC.\n\n**(a)** What can you get from the FCC ID, and where?\n**(b)** How do you identify ground on the four pads?\n**(c)** How do you find the UART transmit pad without a scope?\n**(d)** What do you check before connecting an adapter?",
    hint: "FCC filings include internal photographs and sometimes schematics. Continuity to a known ground is the first measurement.",
    solution:
      "**(a)** The FCC's equipment authorisation database has the **internal photographs**, the test report, and often the block diagram and schematic. Internal photos frequently show the silkscreen, the test pads and sometimes a labelled header — read them before you touch a probe.\n\n**(b)** **Continuity to ground**: a multimeter in diode/continuity mode from each pad to a known ground (a shield can, a USB shell, a mounting hole). The one that beeps is ground, and it is also the pad you will clip your probe to.\n\n**(c)** Look for a pad that sits at a **steady ~3.3 V** (or 1.8 V) with a pull-up and shows activity at boot — a cheap LED-and-resistor or a multimeter's frequency mode will show a burst. With a scope or logic analyser, the pad that carries data **during boot** and then goes quiet is TX. RX is the pad that idles high and shows nothing until you send.\n\n**(d)** The **rail voltage**: measure the idle level on the TX pad and make sure your adapter is set to that (3.3 V, 1.8 V) — a 5 V adapter on a 1.8 V SoC damages it. Also check you are on the right pads: swapping TX and RX is harmless, but shorting a pad to ground is not.",
    refs: ["ost2", "coreboot"],
  },
  {
    id: "hw-srf-schematic",
    course: "surface",
    lesson: "srf-02",
    kind: "practice",
    level: "core",
    title: "Reading a net off the board, not the drawing",
    prompt:
      "You have no schematic. A pad near the flash reads 0 V and a resistor next to it measures 10 kΩ to a 3.3 V rail.\n\n**(a)** What is the resistor doing?\n**(b)** How do you confirm which pin of the flash the pad goes to?\n**(c)** The flash is an SOIC-8 with a clip available. What is the risk of reading it in circuit?\n**(d)** The SoC also drives that bus. Why does that matter?",
    hint: "10 kΩ to a rail is a pull-up. Continuity from the pad to a flash pin tells you the net.",
    solution:
      "**(a)** It is a **pull-up**: it holds the line at 3.3 V when nothing drives it, and it is the reason the pad reads 0 V only when a device is actively pulling it low. That tells you the line is open-drain or shared, not a push-pull output.\n\n**(b)** **Continuity** from the pad to each flash pin (power off, or with the clip off). One pin will beep; that is the net. Cross-check against the flash datasheet's pinout — pin 1 is marked by a dot, and CS is usually pin 1 on an SOIC-8 NOR.\n\n**(c)** In-circuit reads work, but the **SoC is also connected** to the bus. If the SoC is powered and driving, your clip and the SoC fight over the lines and the read is corrupt or the SoC crashes. The safe method is to hold the SoC in reset while you read, or to read with the board unpowered if the clip is powered from the programmer and the SoC's pins tolerate it.\n\n**(d)** Because the SoC may be executing from that flash at the same time: any read you do while it runs is at best unreliable and at worst makes the SoC execute garbage from a partially addressed bus. Hold reset, or power the flash from the clip and check that the SoC's rail is not being back-fed.",
    refs: ["kernel_spi_nor", "ost2"],
  },
];