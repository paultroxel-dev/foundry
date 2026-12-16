// Practice for the six courses that had none: signals, C for firmware, the
// attack surface, fault injection, CTF craft and debug. One worked example to
// teach the method and one to attempt, per course, each attached to a lesson.

export const PROBLEMS_COURSES_B = [
  {
    id: "course-sig-sample-rate",
    course: "signals",
    lesson: "sig-01",
    kind: "worked",
    level: "core",
    title: "Choosing a sample rate for a 1 MHz bus",
    prompt:
      "You are capturing an SPI bus clocked at 1 MHz with a 12-bit logic analyser.\n\n**(a)** What is the minimum rate that satisfies Nyquist, and why is that not enough for a bus?\n**(b)** You follow the 10× rule. How many samples does a 2-second capture hold?\n**(c)** How large is that capture in megabytes, at 1 byte per sample?\n**(d)** At 10 MS/s, where does a 6 MHz harmonic appear?",
    hint: "Nyquist gives the floor. (d) folds the frequency about the sample rate: fs − f.",
    solution:
      "**(a)** Nyquist needs **2 MS/s** for a 1 MHz square wave. That reconstructs the fundamental and nothing else — a square wave is odd harmonics, so you lose the edges, which is exactly what you are capturing a bus to see. You need enough oversampling to resolve edge position, hence 10×.\n\n**(b)** 10 MS/s × 2 s = **20 million samples**.\n\n**(c)** 20 MB at one byte per sample. A 16-channel analyser packs channels into bits, so a real tool is smaller, but the arithmetic is why long captures are a storage decision, not a free one.\n\n**(d)** 10 − 6 = **4 MHz**. Aliasing folds it down, so a 4 MHz component in your decode may not exist at 4 MHz — it may be the 6 MHz harmonic. Raise the sample rate before you trust a frequency you did not expect.",
    refs: ["aac_ac", "sigrok"],
  },
  {
    id: "course-sig-rc",
    course: "signals",
    lesson: "sig-03",
    kind: "practice",
    level: "core",
    title: "An RC filter as a glitch catcher",
    prompt:
      "A 1 kΩ resistor and a 100 nF capacitor form a low-pass filter on a reset line.\n\n**(a)** What is the corner frequency?\n**(b)** What is the time constant, and how long to settle within 1%?\n**(c)** A 20 ns spike couples onto the line. Does it reach the reset pin?\n**(d)** A legitimate reset is held low for 10 µs. Does the pin see it?",
    hint: "fc = 1/(2πRC), τ = RC, and settling is about 5τ for 1%.",
    solution:
      "**(a)** fc = 1/(2π × 1 kΩ × 100 nF) = **1.59 kHz**.\n\n**(b)** τ = RC = 1 kΩ × 100 nF = **100 µs**; 5τ = **500 µs** to within 1%.\n\n**(c)** **No.** A 20 ns pulse is four orders of magnitude shorter than the time constant, so the capacitor charges by roughly 20 ns / 100 µs = 0.02% of the step. The spike is swallowed.\n\n**(d)** **Yes, but slowly.** 10 µs is still short of τ, so the pin sees a shallow dip rather than a clean low. That is the trade you are making: the same filter that kills the spike also blunts the signal you want. Size the filter against the shortest legitimate pulse, not the longest spike.",
    refs: ["aac_ac", "sedra"],
  },
  {
    id: "course-cir-divider",
    course: "circuits",
    lesson: "cir-02",
    kind: "worked",
    level: "core",
    title: "Dividing 3.3 V down to a 1.8 V ADC input",
    prompt:
      "A 3.3 V sensor output must reach an ADC whose input range is 1.8 V and whose sample capacitor is 10 pF, sampled for 1.5 cycles of a 14 MHz ADC clock.\n\n**(a)** Pick R1 (top) and R2 (bottom) so that 3.3 V maps to exactly 1.8 V.\n**(b)** What is the source impedance the ADC sees?\n**(c)** How long does the sample capacitor take to settle to 0.5 LSB of a 12-bit converter?\n**(d)** Does the sampling window cover it? What do you change?",
    hint: "3.3 × R2/(R1+R2) = 1.8. Source impedance is the two in parallel; settling is about 9τ for 0.5 LSB.",
    solution:
      "**(a)** R2/(R1+R2) = 1.8/3.3 = 0.5454. With **R1 = 10 kΩ and R2 = 12 kΩ**: 3.3 × 12/22 = **1.8 V** exactly.\n\n**(b)** 10 kΩ ∥ 12 kΩ = **5.45 kΩ**.\n\n**(c)** τ = 5.45 kΩ × 10 pF = **54.5 ns**. To 0.5 LSB (1 part in 8192, about 9τ): **≈ 490 ns**.\n\n**(d)** The window is 1.5/14 MHz = **107 ns**. That is 2τ, so the sample is short by roughly 12% of full scale. Fix it in one of three ways: lower the divider to 1 kΩ/1.2 kΩ (τ = 5.4 ns, but 1.6 mA of standing current), add a unity-gain buffer, or extend the sampling time in the ADC configuration. A divider sized only by voltage is a divider that lies on fast converters.",
    refs: ["aac_dc", "sedra"],
  },
  {
    id: "course-cir-led",
    course: "circuits",
    lesson: "cir-03",
    kind: "practice",
    level: "intro",
    title: "Resistor for a status LED on two rails",
    prompt:
      "A red LED has Vf = 1.8 V and a 220 Ω series resistor.\n\n**(a)** Current and resistor dissipation at 5 V?\n**(b)** Current and dissipation at 3.3 V?\n**(c)** What resistor gives 5 mA at 3.3 V?\n**(d)** Why does the LED brightness differ between the two boards, and what does that tell you about a fault report?",
    hint: "I = (Vrail − Vf)/R, and P = I²R.",
    solution:
      "**(a)** I = (5 − 1.8)/220 = **14.5 mA**; P = I²R = 0.0145² × 220 = **46 mW**. A 1/8 W resistor is fine.\n\n**(b)** I = (3.3 − 1.8)/220 = **6.8 mA**; P = **10 mW**.\n\n**(c)** R = (3.3 − 1.8)/0.005 = **300 Ω** (330 Ω standard, giving 4.5 mA).\n\n**(d)** Brightness is roughly proportional to current, so the 3.3 V board is about half as bright — normal, not a fault. The useful lesson: \"the LED looks dim\" is not a defect report. Ask for the rail voltage and the resistor value, and the current follows in one line. On a 5 V board, a 220 Ω resistor on a 1.8 V LED is also a hint that someone copied a 3.3 V design without redoing the arithmetic.",
    refs: ["aac_semi", "aoe"],
  },
  {
    id: "course-cfw-padding",
    course: "cfw",
    lesson: "cfw-02",
    kind: "worked",
    level: "core",
    title: "What a struct actually costs in flash",
    prompt:
      "On a 32-bit ARM target:\n\n```c\nstruct rec {\n    uint8_t  a;\n    uint32_t b;\n    uint16_t c;\n};\n```\n\n**(a)** What are the offsets of a, b and c, and what is `sizeof(struct rec)`?\n**(b)** How much of that is padding?\n**(c)** Reorder the fields for the smallest size.\n**(d)** You are storing 50 000 of these in flash. What do the two layouts cost, and is `__attribute__((packed))` the right answer?",
    hint: "Each member is aligned to its own size. sizeof must be a multiple of the largest alignment.",
    solution:
      "**(a)** a at **0**, three bytes of padding, b at **4**, c at **8**, then two bytes of tail padding so the size is a multiple of 4: **sizeof = 12**.\n\n**(b)** 3 + 2 = **5 bytes of padding** in a 12-byte struct.\n\n**(c)** `uint32_t b; uint16_t c; uint8_t a;` gives 4 + 2 + 1 = 7, padded to **8 bytes**. A 33% saving from moving three lines.\n\n**(d)** 50 000 × 12 = **600 kB** versus **400 kB** — a 200 kB difference, which is often the difference between fitting and not. **Packed is usually the wrong answer here**: on Cortex-M0/M0+ and on many M3+ accesses through a pointer, an unaligned 32-bit load either faults or is emulated slowly. Reorder the fields, and reserve `packed` for structures you memcpy in and out of a wire format, never for one you access in place.",
    refs: ["csapp2", "krc"],
  },
  {
    id: "course-cfw-ring",
    course: "cfw",
    lesson: "cfw-04",
    kind: "practice",
    level: "advanced",
    title: "The ring buffer that loses one slot",
    prompt:
      "A UART receive buffer is `uint8_t buf[16]` with `uint8_t head, tail;`, where the producer advances head and the consumer advances tail.\n\n**(a)** Write the test for empty and for full using only head and tail.\n**(b)** How many bytes can the buffer hold as written, and why not 16?\n**(c)** The producer runs in an ISR. What breaks if `head` is a `uint16_t` on an 8-bit part?\n**(d)** Give one change that recovers the lost slot.",
    hint: "The classic test is `head == tail` for empty; the full case has to be distinguishable from it.",
    solution:
      "**(a)** Empty: `head == tail`. Full: `(head + 1) & 15 == tail`.\n\n**(b)** **15 bytes.** One slot is spent to keep full distinguishable from empty; without it, a buffer holding 16 items looks identical to an empty one.\n\n**(c)** The 16-bit head is read with two 8-bit loads. An interrupt between them can change the high byte, so the consumer sees a head that was never true — a torn read. Either read it inside a critical section, keep it 8-bit and mask, or use a sequence counter. This is the same class of bug as a 64-bit counter on a 32-bit MCU.\n\n**(d)** Keep a `count` alongside the indices: empty is `count == 0`, full is `count == 16`, and all 16 slots are usable. Costs one byte and one more atomic update.",
    refs: ["krc", "beej"],
  },
  {
    id: "course-srf-uart",
    course: "surface",
    lesson: "srf-02",
    kind: "worked",
    level: "intro",
    title: "Identifying a UART from a meter",
    prompt:
      "Four unlabelled pads on a board. One is continuous with ground. The other three idle at 3.3 V, and one of them shows a burst of activity at boot.\n\n**(a)** Which line is TX, and how do you know before attaching anything?\n**(b)** The shortest high pulse in the burst measures 8.68 µs. What baud rate is that?\n**(c)** Why is 0x55 the byte you want the device to send while you calibrate?\n**(d)** What must you never connect directly, and why?",
    hint: "A UART idles high and the bit period is 1/baud. 0x55 alternates every bit.",
    solution:
      "**(a)** The pad that **transmits at boot** is TX. A line that only moves during startup and then goes quiet is the device talking; the other idle-high pad is RX, which stays silent because nothing is sending to it.\n\n**(b)** 1/8.68 µs = 115 200 baud — the standard rate whose bit period is 8.68 µs.\n\n**(c)** 0x55 is `01010101`: a square wave at half the baud rate. Every bit edge lands where you expect, so a wrong baud shows up immediately as a stretched or compressed pattern, and you can measure the bit period directly from the trace.\n\n**(d)** A **5 V or RS-232 level driver** straight onto a 3.3 V pad. RS-232 swings ±12 V and destroys the pin; a 5 V TTL adapter can latch up the part. Check the idle level and the adapter's logic level first, and use a series resistor as insurance.",
    refs: ["nxp_i2c", "sigrok"],
  },
  {
    id: "course-srf-dump",
    course: "surface",
    lesson: "srf-04",
    kind: "practice",
    level: "core",
    title: "How long an SPI flash dump takes",
    prompt:
      "An 8 MB SPI NOR flash is read with the standard read command at 1 MHz, then again at 12 MHz.\n\n**(a)** How many bits is the whole device?\n**(b)** Time to dump at 1 MHz, ignoring command overhead?\n**(c)** Time at 12 MHz?\n**(d)** You dump twice and compare hashes. What are you checking, and why is that cheaper than debugging a bad image later?",
    hint: "8 MB = 8 × 2²⁰ bytes, and each byte is 8 bits.",
    solution:
      "**(a)** 8 × 1 048 576 × 8 = **67.1 Mbit**.\n\n**(b)** 67.1 Mbit ÷ 1 Mbit/s ≈ **67 s**. Long enough that a marginal clip shows up as a corrupted dump partway through.\n\n**(c)** ≈ **5.6 s**. Fast reads are more sensitive to signal integrity, so verify with a slower re-read if the hash differs.\n\n**(d)** You are checking that the dump is **self-consistent**: two identical reads mean the transport is reliable, and a differing hash means the clip, the clock rate or the power is marginal. That is a two-minute check. Debugging a bootloader that does not run because three bytes were wrong costs an afternoon and sends you looking in the wrong layer entirely.",
    refs: ["kernel_spi_nor", "nxp_i2c"],
  },
  {
    id: "course-fi-glitch",
    course: "faults",
    lesson: "fi-03",
    kind: "worked",
    level: "advanced",
    title: "Sizing a crowbar glitch and the search space",
    prompt:
      "A target runs at 24 MHz. You crowbar VCC with a MOSFET across a 100 nF local decoupling capacitor at 3.3 V.\n\n**(a)** What is the clock period, and how wide is a 10 ns glitch relative to it?\n**(b)** How much energy is stored in the capacitor at 3.3 V?\n**(c)** You sweep width in 200 steps and offset in 500 steps, one attempt every 0.5 s. How long is one full sweep?\n**(d)** What do you change first when nothing faults?",
    hint: "E = ½CV². Sweep time is width steps × offset steps × seconds per attempt.",
    solution:
      "**(a)** Period = 1/24 MHz = **41.7 ns**. A 10 ns glitch is **24% of a clock cycle** — wide enough to straddle an edge and skip an instruction, which is the whole point.\n\n**(b)** E = ½ × 100 nF × 3.3² = **545 nJ**. Small, which is why the effect depends on the capacitor being close to the die and the MOSFET being fast.\n\n**(c)** 200 × 500 = 100 000 attempts × 0.5 s = **13.9 hours**. That is the honest cost of a two-dimensional sweep, and why you narrow with one dimension first.\n\n**(d)** **Position or width**, not offset. Sweep width at a fixed offset with a coarse step until you see any change in behaviour, then sweep offset at the width that produced it. Also check the reset is not simply browning out: if every attempt resets the part, the glitch is too strong and you are measuring your own power supply, not the target.",
    refs: ["chipwhisperer", "ost2"],
  },
  {
    id: "course-fi-repro",
    course: "faults",
    lesson: "fi-02",
    kind: "practice",
    level: "core",
    title: "How many attempts prove a fault",
    prompt:
      "A glitch appears to succeed about once in 50 attempts.\n\n**(a)** How many successes do you expect in 1 000 attempts?\n**(b)** You see 3 successes in the first 100. What must you do before reporting it?\n**(c)** Why is 10 successes a better claim than 1?\n**(d)** What else must be recorded with the success count?",
    hint: "Expected count is rate × attempts. Reproducibility is the claim, not the anecdote.",
    solution:
      "**(a)** 1 000 × 1/50 = **20 successes**.\n\n**(b)** **Keep going to a pre-declared count** (say 10 successes) and record the attempt number of each. Three early successes are consistent with a 3% rate or with a 0.5% rate plus luck; you cannot tell from 100 attempts.\n\n**(c)** A single success is an anecdote that may be a power glitch, a reset, or a measurement artefact. Ten successes at a stated rate is a **reproducible effect** another engineer can repeat from your parameters — that is the difference between a finding and a story.\n**(d)** Parameters (width, offset, voltage), the target build hash, the number of attempts, the definition of success, and the failure mode observed when it does not succeed. Without the failure mode, nobody can tell whether you found a fault or a reboot.",
    refs: ["chipwhisperer", "nist_entropy"],
  },
  {
    id: "course-ctf-triage",
    course: "ctfcraft",
    lesson: "ctf-01",
    kind: "worked",
    level: "core",
    title: "Budgeting four hours across 40 challenges",
    prompt:
      "A 4-hour hardware CTF has 40 challenges worth 100 to 600 points. You work alone.\n\n**(a)** How long is the event in minutes, and what does a 1-minute triage pass on every challenge cost?\n**(b)** With 15 minutes per solve, how many challenges fit in the remaining time?\n**(c)** Your average solve is worth 250 points. What is your expected score?\n**(d)** A 600-point challenge looks solvable in 90 minutes. Do you take it, and how do you decide?",
    hint: "Compare points per minute, and remember that a triage pass exists to rank, not to solve.",
    solution:
      "**(a)** 240 minutes. Triage: 40 × 1 = **40 minutes**, leaving **200 minutes**.\n\n**(b)** 200 ÷ 15 = **13 solves** (rounded down), plus whatever the triage pass already solved.\n\n**(c)** 13 × 250 = **3 250 points**.\n\n**(d)** 600 points in 90 minutes is **6.7 points per minute**; your baseline is 250/15 = **16.7 points per minute**. So no — unless the 600-point challenge is also a skill you are fast at, or the 250-point pool is exhausted. The trap is that the hard challenge is more interesting. Score is a rate problem, and the clock does not care what is interesting.",
    refs: ["ost2", "crypto101"],
  },
  {
    id: "course-ctf-hints",
    course: "ctfcraft",
    lesson: "ctf-03",
    kind: "practice",
    level: "intro",
    title: "What a hint actually costs",
    prompt:
      "A 500-point challenge decays 10% per hint used. Two hints are available, and each hint costs you about 12 minutes of reading and thinking.\n\n**(a)** What is the challenge worth after two hints?\n**(b)** You value your time at 15 minutes per 200 points. Is taking both hints worth it?\n**(c)** When is a hint clearly correct?\n**(d)** What should you write down when you take one?",
    hint: "Decay is applied to the points, and the time cost is separate.",
    solution:
      "**(a)** 500 × 0.9 × 0.9 = **405 points**.\n\n**(b)** You gave up 95 points to save about 24 minutes. At your stated rate, 24 minutes is worth roughly 320 points, so **yes, clearly worth it** — the hint is cheaper than the time.\n**(c)** When you are stuck on a *concept* rather than a step: a hint that names the technique unblocks everything after it, while a hint that gives the answer teaches nothing. Also when the alternative is sitting idle for the rest of the event.\n**(d)** The technique, in your own words, and the thing that made you miss it. That note is what turns a hint into a skill; without it the same wall appears at the next event.",
    refs: ["ost2", "crypto101"],
  },
  {
    id: "course-dbg-watchpoint",
    course: "debug",
    lesson: "dbg-02",
    kind: "worked",
    level: "core",
    title: "Why polling missed the write",
    prompt:
      "A variable is written three times inside 200 µs during an interrupt. You poll it from a `while` loop in `main` and never see the change.\n\n**(a)** Why does polling miss it?\n**(b)** What catches every write, and how many of them can a Cortex-M typically have?\n**(c)** The value is in flash and you set a breakpoint on the write. What happens?\n**(d)** What do you use instead, and what do you lose?",
    hint: "A poll is a sample; a watchpoint is a comparator in the silicon.",
    solution:
      "**(a)** Polling samples the variable at whatever rate the loop runs. Three writes inside 200 µs can all happen between two reads, and the value is back to what you expect by the time you look. You are not observing the write, you are observing the aftermath.\n\n**(b)** A **hardware watchpoint** (data breakpoint) — the debug unit compares the address on every bus cycle. A Cortex-M3/M4 typically has **2** watchpoint comparators and 4-6 instruction breakpoints; an M0+ has fewer.\n\n**(c)** A breakpoint on a flash address works only if the debugger can program a patch point (a `BKPT` instruction), and that needs the flash to be writable at debug time. If the code is in a protected or read-only region, the breakpoint silently does nothing — the classic \"my breakpoint never hits\" cause.\n\n**(d)** Use the **watchpoint**, or log to a RAM ring buffer and read it out afterwards. You lose timing realism: halting at the write freezes the system, so a timing-sensitive bug may disappear. For those, the ring buffer is the only honest tool.",
    refs: ["arm_adi", "csapp3"],
  },
  {
    id: "course-dbg-fault",
    course: "debug",
    lesson: "dbg-04",
    kind: "practice",
    level: "advanced",
    title: "Reading a HardFault from three registers",
    prompt:
      "A Cortex-M target halts in HardFault. The dump shows `PC = 0x08001A2C`, `LR = 0x08001B01`, `SP = 0x20001FF0`.\n\n**(a)** What does the low bit of LR tell you?\n**(b)** What is on the stack at SP when the fault occurred?\n**(c)** `PC` points into flash and the code there looks valid. What are the other two likely causes?\n**(d)** What do you record so the next person can reproduce it?",
    hint: "The low bit of LR is the Thumb bit, not part of the address. The fault frame holds r0-r3, r12, LR, PC, xPSR.",
    solution:
      "**(a)** The low bit is the **Thumb state bit**, always 1 on Cortex-M. The real return address is `0x08001B00`. Read it as `LR & ~1`, or your disassembly lands one byte off and shows nonsense.\n\n**(b)** The exception frame pushed by hardware: **r0, r1, r2, r3, r12, LR, PC, xPSR** — eight words, in that order, at SP. That stacked PC is the instruction that faulted; the register values are the state at the moment of the fault, which is exactly what you need.\n\n**(c)** Two other causes that leave valid code at PC: an **invalid function pointer** that happened to land in valid flash (so the PC looks fine but the call was never meant to happen), and a **stack overflow** where the exception frame was written over something that mattered. Check the stack pointer against the linker's stack limit, and check the call chain against the expected one.\n**(d)** The stacked registers, the fault status registers (CFSR, HFSR, BFAR/MMFAR when valid), the build hash, and the exact sequence of inputs. A fault report without the CFSR is a screenshot, not a diagnosis.",
    refs: ["arm_adi", "csapp3"],
  },
];