// Practice problems for the main curriculum courses. Same shape as the
// Foundations sets so one component renders both.

export const COURSE_PROBLEMS = [
  {
    id: "course-logic-kmap",
    course: "logic",
    lesson: "log-02",
    kind: "worked",
    level: "intro",
    title: "Minimise a 3-variable function",
    prompt:
      "F(A,B,C) = Σm(1,3,5,7), with don't-cares at Σd(0,2).\n\n**(a)** Write the truth table rows that matter.\n**(b)** Minimise with a K-map.\n**(c)** How many gates does the minimal form need?\n**(d)** What would the don't-cares have cost you if you had ignored them?",
    hint: "Minterms 1,3,5,7 all have C = 1. The don't-cares at 0 and 2 can be grouped with the C = 0 terms.",
    solution:
      "**(a)** The four minterms are 001, 011, 101, 111 — every row where C = 1 and (A,B) is 00, 01, 10 or 11.\n\n**(b)** They form one group of four covering the whole C = 1 half of the map: **F = C**. The don't-cares are not needed at all.\n\n**(c)** **Zero gates.** It is a wire from the C input. That is the point of minimising: the function was always just C, and a naive sum-of-products would have been four 3-input AND terms into a 4-input OR.\n\n**(d)** Nothing here, because the answer collapsed to one literal. In general, don't-cares let you merge groups you could not otherwise merge, and treating them as 0 can leave a term that costs an extra gate — or, on a shared bus, a term that asserts when it should not.",
    refs: ["harris_kmap", "aac_digital"],
  },
  {
    id: "course-logic-fsm",
    course: "logic",
    lesson: "log-03",
    kind: "practice",
    level: "core",
    title: "Design a 1011 sequence detector",
    prompt:
      "Detect the pattern 1011 on a serial input, overlapping allowed.\n\n**(a)** How many states do you need?\n**(b)** Give the state meanings and the transition table.\n**(c)** Where does the overlap matter?\n**(d)** How would you implement it in one line of Verilog?",
    hint: "States track how much of the pattern is currently matched: none, '1', '10', '101'.",
    solution:
      "**(a)** **Four** states, one per prefix length: S0 (nothing), S1 (1), S2 (10), S3 (101).\n\n**(b)**\n```\nS0: in 0 -> S0, in 1 -> S1\nS1: in 0 -> S2, in 1 -> S1     (a second 1 restarts the prefix at length 1)\nS2: in 0 -> S0, in 1 -> S3\nS3: in 0 -> S2, in 1 -> S4 (match)\nS4: in 0 -> S2, in 1 -> S1\n```\nS4 is a fifth state only if you want a registered output; with a Moore output you can assert on entering S3 with in = 1, keeping four states.\n\n**(c)** The input `101011` contains the pattern ending at the final two bits, using the trailing `1` of the first attempt as the start of the second. Non-overlapping detectors drop that match, and the two designs differ by one transition — the usual source of a bug that only shows up on a specific bit pattern.\n\n**(d)**\n```verilog\nalways @(posedge clk) if (rst) state <= S0; else state <= next_state;\nassign match = (state == S3) && din;\n```",
    refs: ["harris", "ocw6004"],
  },
  {
    id: "course-logic-glitch",
    course: "logic",
    lesson: "log-04",
    kind: "practice",
    level: "hard",
    title: "A glitch you did not simulate",
    prompt:
      "F = A·B̄ + A·C, implemented as two AND gates into an OR. B and C are both 1, and A changes 0→1 while B changes 1→0 at the same instant.\n\n**(a)** Does the Boolean function change?\n**(b)** What can appear at the output, and why?\n**(c)** How do you fix it in logic, and how do you fix it in a capture?\n**(d)** Why does this matter more for a clock or a reset than for a data input?",
    hint: "Real gates have different delays. A hazard appears when two paths to the output change in opposite directions.",
    solution:
      "**(a)** Before: A=0 so F=0. After: A=1, B=0 → F = 1·1 + 1·1 = 1. The function does change, 0→1, monotonically.\n\n**(b)** The two product terms have different path delays, so for a few hundred picoseconds neither is true — F dips back to 0 before settling at 1. That is a **static-1 hazard**, and it is invisible in a truth table because the truth table has no time axis.\n\n**(c)** In logic, add the consensus term that covers the transition: F = A·B̄ + A·C + B̄·C. In a capture, do not trust a single sample on a combinational net — trigger on the stable state and look at the analogue shape, or filter the glitch out with a synchroniser.\n\n**(d)** A data input that glitches is sampled at a clock edge and usually settles in time. A clock or reset that glitches *is* the event: one 500 ps spike on a reset line reboots the device, and one on a clock line adds a phantom state transition. Any asynchronous control generated from combinational logic needs a synchroniser or a filter.",
    refs: ["harris_kmap", "aac_digital"],
  },
  {
    id: "course-firmware-offset",
    course: "fwre",
    lesson: "fw-03",
    kind: "worked",
    level: "core",
    title: "Find the offset from a crash",
    prompt:
      "A function has `char buf[64];` and the crash dump shows the saved return address overwritten with `AAAA` (0x41414141).\n\n**(a)** How many bytes of input reach the return address on a 32-bit ARM with no stack protector?\n**(b)** Why is the answer not 64?\n**(c)** The target address is `0x00008731`. How do you write it, and why that order?\n**(d)** What does the compiler flag that changes this?",
    hint: "There is often saved-register padding between the buffer and the return address. The offset is measured, not guessed.",
    solution:
      "**(a)** **68 bytes** to reach it, so the return address begins at offset 68. `buf` is 64 bytes, plus one 4-byte saved register the prologue pushed.\n\n**(b)** Because the frame layout is not the source code. The compiler may push callee-saved registers, align the frame, and place the buffer at a particular offset. You measure with a cyclic pattern: send 100 bytes of a de Bruijn sequence, read the overwritten value from the crash, and look it up.\n\n**(c)** Little-endian, low byte first: `\\x31\\x87\\x00\\x00` — 31 87 00 00. Getting the order wrong sends execution to `0x31870000`, which is the classic \"it crashes at a plausible address\" symptom.\n\n**(d)** `-fstack-protector-strong` inserts a canary before the saved return address, so the overflow corrupts the canary first and `__stack_chk_fail` aborts before the return. It does not stop the overwrite; it detects it.",
    refs: ["csapp3", "ost2"],
  },
  {
    id: "course-firmware-stack",
    course: "fwre",
    lesson: "fw-04",
    kind: "practice",
    level: "core",
    title: "Read a stack frame",
    prompt:
      "A 32-bit ARM frame from low to high address: `buf[32]`, `int len`, saved `r4`, saved `lr`.\n\n**(a)** What are the offsets of each from the start of `buf`?\n**(b)** An attacker writes 40 bytes. What is corrupted?\n**(c)** What is the first thing to go wrong, in execution order?\n**(d)** How would a canary change the outcome?",
    hint: "The buffer is filled upward; each subsequent word sits 4 bytes further from the start.",
    solution:
      "**(a)** `buf` at 0–31; `len` at 32; saved `r4` at 36; saved `lr` at 40. The frame is 44 bytes plus alignment.\n\n**(b)** 40 bytes fills `buf` (32), `len` (4) and `r4` (4). The return address is **not** reached — but `len` now holds `0x41414141`.\n\n**(c)** Not the return. The next loop bound check or `memcpy` length that uses `len` reads a huge value, and the second copy overflows the buffer properly. The corruption of a length variable is often more dangerous than the return address, because it hands the attacker a second, larger primitive.\n\n**(d)** A canary placed at 32 (before `len`) turns this into an abort at function exit — after the second copy has already happened, which is why stack protectors are detection, not prevention. Ordering the frame so buffers sit *last* (gcc's `-fstack-reuse` and struct layout choices) is the stronger fix.",
    refs: ["csapp3", "ost2"],
  },
  {
    id: "course-firmware-heap",
    course: "fwre",
    lesson: "fw-05",
    kind: "practice",
    level: "hard",
    title: "A heap chunk in front of you",
    prompt:
      "A 32-bit allocator stores a chunk header as `size | flags` before each block, with 8-byte alignment.\n\n**(a)** You `malloc(20)`. What chunk size is allocated, and what does the header hold?\n**(b)** You free it and free a second chunk. Where do the `fd`/`bk` pointers land?\n**(c)** What does overwriting `fd` of a freed chunk give an attacker?\n**(d)** What is the modern mitigation?",
    hint: "Round up to alignment and add the header. Freed chunks store their free-list links in the payload space.",
    solution:
      "**(a)** 20 bytes rounds to 24 for alignment, plus 8 for the header → a **32-byte chunk**, header `0x00000021` (size 0x20 with the in-use flag set in the low bit).\n\n**(b)** Into the first 8 bytes of the freed payload — the space the user thought they owned. That is the essence of heap exploitation: after `free`, the data you can still reach through a dangling pointer is allocator metadata.\n\n**(c)** Arbitrary write. On the next allocation the allocator unlinks that chunk and writes a pointer into `fd->bk`, so a controlled `fd` gives a write of an attacker-chosen value to an attacker-chosen address — historically straight into a function pointer or GOT entry.\n\n**(d)** Pointer mangling and safe-linking (the link is XORed with the chunk address shifted), plus tcache double-free detection, allocation size checks and randomised layouts. They raise the cost; they do not remove the class, which is why \"use after free\" keeps appearing in firmware advisories.",
    refs: ["csapp3", "ost2"],
  },
  {
    id: "course-buses-spi",
    course: "buses",
    lesson: "bus-03",
    kind: "worked",
    level: "core",
    title: "Decode an SPI transaction from a capture",
    prompt:
      "CPOL = 0, CPHA = 0, MSB first. CS goes low, and the master sends `0x9F` followed by one dummy byte. The slave returns `EF 40 18`.\n\n**(a)** On which clock edge is data sampled?\n**(b)** What command is `0x9F` for a typical SPI flash?\n**(c)** What do the three returned bytes tell you?\n**(d)** How would CPHA = 1 change what you see?",
    hint: "CPOL 0 means the clock idles low; CPHA 0 means sample on the first (rising) edge.",
    solution:
      "**(a)** The **rising** edge — the first edge after CS asserts. Data changes on the falling edge, so the receiver always sees stable data at the sample point.\n\n**(b)** **JEDEC ID read.** A flash part answers with manufacturer, memory type and capacity.\n\n**(c)** `EF` = Winbond, `40` = SPI NOR family, `18` = 16 Mbit (2 MB). From three bytes you now know the chip, its family and its size — which is why this is the first command in every flash dump.\n\n**(d)** With CPHA = 1 the roles swap: data changes on the rising edge and is sampled on the falling one. Decoding the same bytes with the wrong CPHA gives a bit-shifted, plausible-looking mess — the most common mistake in bus analysis, and the reason to try all four modes before believing a decode.",
    refs: ["harris", "ost2"],
  },
  {
    id: "course-buses-i2c",
    course: "buses",
    lesson: "bus-02",
    kind: "practice",
    level: "core",
    title: "Addresses, R/W and an ACK that never comes",
    prompt:
      "A 7-bit device address is 0x50.\n\n**(a)** What byte is put on the bus for a write? For a read?\n**(b)** Where does the ACK come from, and what does a NACK on the address byte mean?\n**(c)** You see the address byte ACKed but every data byte NACKed. What is the likely cause?\n**(d)** The bus has 30 cm of ribbon cable and fails above 100 kHz. Why?",
    hint: "The 8th bit is the R/W flag. ACK is driven by the receiver, low.",
    solution:
      "**(a)** Write: `0x50 << 1 = 0xA0`. Read: `0xA1`. The low bit is the direction.\n\n**(b)** The **receiver** pulls SDA low for the ninth clock. A NACK on the address byte means no device claimed it: wrong address, device not powered, wrong bus, or a stuck line.\n\n**(c)** The address matched, so something is there. Data NACKs usually mean a register or offset that does not exist, an EEPROM that is still writing its last page (it NACKs until internal write completes), or clock stretching the master does not honour.\n\n**(d)** Ribbon cable adds roughly 50 pF per metre plus poor ground return: at 30 cm the bus capacitance and the ground inductance make edges slow and ringing severe. I2C's open-drain pull-ups cannot drive that. Shorten it, lower the clock, or move to a differential bus — I2C is an intra-board bus by design.",
    refs: ["nxp_i2c", "harris"],
  },
  {
    id: "course-buses-uart",
    course: "buses",
    lesson: "bus-04",
    kind: "practice",
    level: "core",
    title: "Baud, frames and a decoder that shows garbage",
    prompt:
      "115,200 baud, 8N1, 3.3 V idle high.\n\n**(a)** What is one bit time?\n**(b)** How long is a full 10-bit frame, and what is the maximum frame rate?\n**(c)** You capture `0x00` repeatedly at the right baud rate. What is the likely wiring fault?\n**(d)** The decoder works at 9,600 but not at 115,200. What changed?",
    hint: "Bit time = 1/baud. 8N1 = 1 start + 8 data + 1 stop.",
    solution:
      "**(a)** 1/115,200 ≈ **8.68 µs** per bit.\n\n**(b)** 10 bits ≈ **86.8 µs**, so at most about 11,500 frames per second (8.68 kbit/s of payload, since 2 of every 10 bits are framing).\n\n**(c)** A constant 0x00 means the line is being read as permanently low: swapped TX/RX, a missing ground, or a driver holding the line. Check idle first — it must sit at 3.3 V. If it idles at 0 V, you are looking at the wrong pin or an inverted signal.\n\n**(d)** At 9,600 a bit is 104 µs and a 20 ppm clock error is nothing. At 115,200 the same relative error is the same fraction, so baud accuracy is not the difference; **sampling and rise time** are. A slow edge or a long ground lead that is fine at 9.6k smears the start bit at 115k, and the receiver syncs on a false edge. Probe with a short ground and check the eye.",
    refs: ["harris", "aac_digital"],
  },
  {
    id: "course-sc-hamming",
    course: "sidechannel",
    lesson: "sc-02",
    kind: "worked",
    level: "intro",
    title: "Compute the leakage model by hand",
    prompt:
      "AES S-box output for input 0x00 is 0x63.\n\n**(a)** What is the Hamming weight of 0x63?\n**(b)** The Hamming distance from 0x00 to 0x63?\n**(c)** Why is Hamming weight used as a leakage model at all?\n**(d)** The correct key gives HW 4 and a wrong key gives HW 4. What does that tell you about single-trace attacks?",
    hint: "Count the 1 bits. Hamming distance counts the bits that differ.",
    solution:
      "**(a)** 0x63 = 0110 0011 → **4** bits set.\n\n**(b)** Same thing here, because the previous value was 0x00: **4**.\n\n**(c)** CMOS switching current is roughly proportional to the number of bits that change state, and Hamming weight is a cheap proxy for it. It is not exact — a real device leaks per-bit, with different amplitudes — but it correlates well enough that a CPA peak appears at the right key. Better models (Hamming distance on the register, per-bit leakage) give higher peaks and need fewer traces.\n\n**(d)** A single trace cannot distinguish them: the model says the same thing about both. The attack works across **many** traces, because the wrong key's model correlates with nothing in particular while the right key's model tracks the measured amplitude trace by trace. That is exactly why the answer is statistical, and why 4,000 traces beat 40.",
    refs: ["chipwhisperer", "nist_aes"],
  },
  {
    id: "course-sc-correlation",
    course: "sidechannel",
    lesson: "sc-03",
    kind: "practice",
    level: "hard",
    title: "Correlate two five-point series by hand",
    prompt:
      "Model m = [1, 2, 3, 4, 5]. Measurement y = [2, 4, 5, 9, 10].\n\n**(a)** Compute the Pearson correlation.\n**(b)** What does the number mean physically?\n**(c)** A second sample column gives r = 0.93 with the same model. Which do you believe, and what do you check?\n**(d)** What does r = 0.93 at a sample where nothing happens tell you?",
    hint: "r = Σ(m−m̄)(y−ȳ) / √(Σ(m−m̄)²·Σ(y−ȳ)²).",
    solution:
      "**(a)** m̄ = 3, ȳ = 6. Deviations: m = [−2,−1,0,1,2], y = [−4,−2,−1,3,4].\nΣ(m−m̄)(y−ȳ) = 8 + 2 + 0 + 3 + 8 = **21**\nΣ(m−m̄)² = 4+1+0+1+4 = **10**; Σ(y−ȳ)² = 16+4+1+9+16 = **46**\nr = 21/√(10×46) = 21/21.45 = **0.979**.\n\n**(b)** The model and the measurement move together almost linearly — 96% of the variance in y is explained by a straight line in m. For a leakage model that is a strong candidate.\n\n**(c)** With only five points, r = 0.93 is not very impressive: five samples give a lot of freedom. You check the peak against the wrong-key distribution and against trace count. A peak that appears at 50 traces and stays at 5,000 is real; one that wanders is not.\n\n**(d)** That the model correlates with something unrelated to the key — a clock edge, a memory access pattern, a supply droop. Correlation is not causation, and a high r at a sample with no algorithmic activity means your model is picking up a nuisance variable, not the secret.",
    refs: ["chipwhisperer", "openstax_stats"],
  },
  {
    id: "course-sc-align",
    course: "sidechannel",
    lesson: "sc-04",
    kind: "practice",
    level: "core",
    title: "Misalignment kills the peak",
    prompt:
      "Your traces are misaligned by ±3 samples because the trigger jitters.\n\n**(a)** What happens to the average of 100 traces?\n**(b)** What happens to the CPA peak?\n**(c)** How do you fix it without changing the hardware?\n**(d)** Why is alignment more valuable than more traces?",
    hint: "Averaging shifted copies of a spike gives a wider, lower bump. Correlation needs the samples to line up.",
    solution:
      "**(a)** The spike is smeared across seven samples: its peak amplitude drops by roughly the ratio of the spike width to the jitter spread, so a 3-sample spike jittered ±3 lands about 3× lower and 3× wider.\n\n**(b)** The same smearing applies to the leakage: correlation is computed per sample, so a leakage sample that moves between traces correlates with a model that assumes a fixed position — the peak collapses toward zero and never grows with more traces.\n\n**(c)** Software resynchronisation: pick a reference trace, cross-correlate every trace against it, and shift each by the lag of the peak. Sub-sample alignment (interpolation or upsampling) is worth the extra step when the leakage is only a few samples wide. Alternatively trigger on a more precise event, or sum a window of samples instead of one.\n\n**(d)** Misalignment is a *deterministic* error and it destroys signal linearly; more traces only average away *random* noise as √N. Fixing alignment can turn 20,000 futile traces into 2,000 successful ones, which is why every serious tool offers it.",
    refs: ["chipwhisperer", "ocw6003"],
  },
  {
    id: "course-circuits-divider-load",
    course: "circuits",
    lesson: "cir-02",
    kind: "worked",
    level: "core",
    title: "A divider with a load attached",
    prompt:
      "12 V across R1 = 10 kΩ and R2 = 4.7 kΩ, with a 10 kΩ load across R2.\n\n**(a)** What is the unloaded output?\n**(b)** What is it with the load?\n**(c)** What is the Thevenin resistance seen by the load?\n**(d)** How much current does the divider draw, and why does that matter?",
    hint: "Loaded divider: Vout = Vin·(R2∥RL)/(R1 + R2∥RL).",
    solution:
      "**(a)** 12 × 4.7/14.7 = **3.84 V**.\n\n**(b)** R2∥RL = (4.7 × 10)/(14.7) = **3.20 kΩ**. Vout = 12 × 3.20/(10 + 3.20) = 12 × 0.242 = **2.91 V**. The load pulled it down 0.93 V — a 24% error from a \"3.84 V\" design.\n\n**(c)** Rth = R1∥R2 = (10 × 4.7)/14.7 = **3.20 kΩ** — the same number, because the load and Rth form a second divider. Load regulation is just Rth against the load.\n\n**(d)** 12/14.7 kΩ = **0.82 mA** continuously, about 10 mW. On a battery product that is often unacceptable, which is why dividers get sized up (higher resistance) and then buffered, or replaced by a switched reference.",
    refs: ["aac_dc", "ocw6002"],
  },
  {
    id: "course-circuits-transient",
    course: "circuits",
    lesson: "cir-03",
    kind: "practice",
    level: "core",
    title: "When does the RC cross the logic threshold?",
    prompt:
      "A 5 V step through R = 10 kΩ into C = 10 nF drives a gate whose threshold is 2.0 V.\n\n**(a)** What is τ?\n**(b)** When does the node cross 2.0 V?\n**(c)** The gate's threshold is specified 1.5–2.5 V. How much does the delay vary?\n**(d)** What does a series resistor on a bus do to a fast edge?",
    hint: "V(t) = 5(1 − e^(−t/τ)). Solve 2 = 5(1 − e^(−t/τ)).",
    solution:
      "**(a)** τ = 10 kΩ × 10 nF = **100 µs**.\n\n**(b)** 1 − e^(−t/τ) = 0.4 → e^(−t/τ) = 0.6 → t = −τ·ln(0.6) = 0.51τ = **51 µs**.\n\n**(c)** At 1.5 V: t = −τ·ln(0.7) = 0.357τ = 36 µs. At 2.5 V: 0.693τ = 69 µs. So the delay varies **36–69 µs**, a 2× spread, purely from part-to-part threshold variation. This is why RC timing is fine for a reset and hopeless for a protocol clock.\n\n**(d)** It slows the edge and, on a bus, that means more time in the linear region where both transistors conduct — higher current, more noise, more EMI. Series resistors are for damping ringing (they match the driver to the line), not for general-purpose \"protection\". Size them against the line impedance, not by habit.",
    refs: ["aac_ac", "ocw6002"],
  },
  {
    id: "course-circuits-bode",
    course: "circuits",
    lesson: "cir-04",
    kind: "practice",
    level: "core",
    title: "Read a Bode plot you made yourself",
    prompt:
      "An RC low-pass with R = 1 kΩ, C = 1 µF.\n\n**(a)** What is fc?\n**(b)** What is the attenuation at 10 kHz, in dB?\n**(c)** What is the phase at fc?\n**(d)** Two of these in series — is fc still the same?",
    hint: "fc = 1/(2πRC). A single pole falls 20 dB/decade and gives −45° at the corner.",
    solution:
      "**(a)** fc = 1/(2π × 1000 × 1×10⁻⁶) = **159 Hz**.\n\n**(b)** f/fc = 62.8; |H| = 1/√(1 + 62.8²) ≈ 0.0159 → **−36 dB**. One decade above the corner is −20 dB, so 10 kHz (two decades) should be about −40 dB; the exact value is −36 dB because you are not yet fully asymptotic.\n\n**(c)** **−45°** at the corner, tending to −90° far above it. Phase is the delay you see on a scope: at fc, the output lags by an eighth of a cycle.\n\n**(d)** No. Cascading two identical RC sections gives −6 dB at the point where each was −3 dB, and the combined corner moves up by a factor of √(√2 − 1) ≈ 0.64 — about 102 Hz. Buffering between them (an op-amp) restores the first-order behaviour; without a buffer, the second stage loads the first and the maths stops being two independent poles.",
    refs: ["aac_ac", "ocw6002"],
  },

  // ------------------------------------------------------------- linuxcli
  {
    id: "course-linuxcli-layers",
    course: "linuxcli",
    lesson: "cli-01",
    kind: "worked",
    level: "intro",
    title: "Name the layers",
    prompt:
      "Your FPGA board reboots into a text-only emergency console.\n\n**(a)** Which layer is missing compared to your normal GNOME session: the shell, the terminal emulator, or the kernel?\n**(b)** Name the shell builtin that tells you whether `cd` is a builtin or a program.\n**(c)** Why can you replace bash with zsh without touching the kernel?\n**(d)** On your bench, which device is playing the role of the *console* when you probe a target's UART pins?",
    hint: "The emergency console drops the graphical layer; the serial adapter on the target speaks to whatever reads it.",
    solution:
      "**(a)** The terminal emulator. The kernel and a shell (sh) are both still running — that is exactly why the machine is still operable.\n\n**(b)** `type cd` reports \"cd is a shell builtin\". `which cd` finds nothing, which is the same answer from the other direction.\n\n**(c)** Because the shell is an ordinary userland program. It talks to the kernel through the same syscalls as any process; swapping it swaps userspace, not the system.\n\n**(d)** The Tigard. A UART bridge attached to the target's console pins *is* the console: when the target panics, its last words arrive over that wire.",
    refs: ["tlcl", "man_pages_cli"],
  },
  {
    id: "course-linuxcli-mansections",
    course: "linuxcli",
    lesson: "cli-01",
    kind: "practice",
    level: "intro",
    title: "Sections of the manual",
    prompt:
      "**(a)** What is the difference between `man 1 passwd` and `man 5 passwd`?\n**(b)** Which manual section documents `/dev` special files, and why does a bench worker care?\n**(c)** You do not know the command name. What is the search move?",
    hint: "Section numbers separate commands (1), system calls (2), library calls (3), special files (4), file formats (5), games (6), misc (7), admin (8).",
    solution:
      "**(a)** Section 1 documents the *command* passwd (change your password); section 5 documents the */etc/passwd file format* — what fields a user entry carries. Auditing a target's /etc/passwd is section-5 knowledge.\n\n**(b)** Section 4. It tells you what `/dev/ttyUSB0` and friends are supposed to be, which is the first check when a flashing tool claims the device is missing.\n\n**(c)** `man -k keyword` (equivalently `apropos`) searches the one-line descriptions. Search first, read second.",
    refs: ["man_pages_cli", "tlcl"],
  },
  {
    id: "course-linuxcli-permissions",
    course: "linuxcli",
    lesson: "cli-02",
    kind: "worked",
    level: "core",
    title: "Read a mode line cold",
    prompt:
      "A credential file shows:\n\n```\n-rw-r----- 1 paul paul 59 Dec 15 23:31 foundry.token\n```\n\n**(a)** Give the octal mode.\n**(b)** What does `chmod 600` change, concretely?\n**(c)** With umask 022, a new file is created with which mode, and why is that *wrong* for a secret?\n**(d)** Why can a directory be listable (`r`) but not enterable (`x`)?",
    hint: "Each triple encodes in octal: r=4, w=2, x=1. umask subtracts; defaults are 666 for files.",
    solution:
      "**(a)** 640: rw-(6) for owner, r--(4) for group, ---(0) for others.\n\n**(b)** It removes group-read: the group column becomes ---. Owner keeps rw-, others keep nothing. The file becomes private to you alone — the minimum standard for keys and tokens (Foundry doctrine: chmod 600, verified, never assumed).\n\n**(c)** 666 minus 022 = 644, meaning *world-readable*. Any other local user (or any process that becomes one) can read a 644 secret — that is why the doctrine is explicit rather than relying on defaults.\n\n**(d)** r on a directory grants listing names; x grants traversal (entering, accessing entries by path). Without x you can watch the door but never walk through it.",
    refs: ["tlcl", "man_pages_cli"],
  },
  {
    id: "course-linuxcli-devtree",
    course: "linuxcli",
    lesson: "cli-02",
    kind: "practice",
    level: "core",
    title: "Your Tigard is a file",
    prompt:
      "You plug a USB-UART adapter in and a flash tool says \"no device found\".\n\n**(a)** Give the one-command check for whether the kernel enumerated the device.\n**(b)** What does the leading `c` in `crw-rw----` mean, and how does that differ from a regular file?\n**(c)** The mode shows `rw-rw----` with group `dialout`. What does membership in dialout grant, and what is the safe way to get it?\n**(d)** Where would you look for the udev rule that created the access?",
    hint: "Device files live in /dev and are described by manual section 4.",
    solution:
      "**(a)** `ls -l /dev/ttyUSB*` (or `dmesg | tail` for the kernel's own account of what arrived). Absent device file = enumeration failed; present file = the tool's permission or path expectation is the problem.\n\n**(b)** A character device: the file is a doorway to a driver delivering byte streams, not storage. Reading it reads the device; there is no seek.\n\n**(c)** Read-write access to serial devices. The safe way is `usermod -aG dialout $USER` plus a re-login — membership, not chmod 666 on the device node. Group-based grants keep an audit trail.\n\n**(d)** Under /etc/udev/rules.d/ — udev assigns the group when the device appears, which is also a supply-chain-adjacent audit point: whoever writes udev rules decides what your ports grant.",
    refs: ["man_pages_cli", "tlcl"],
  },
  {
    id: "course-linuxcli-streams",
    course: "linuxcli",
    lesson: "cli-03",
    kind: "practice",
    level: "core",
    title: "Where does the error text go?",
    prompt:
      "You run `./capture.sh > trace.log 2>&1` and later `./capture.sh 2>&1 > trace.log`.\n\n**(a)** In the first form, where do stdout and stderr each end up?\n**(b)** In the second form, why does error text still reach the terminal?\n**(c)** A teammate's log looks perfectly clean but the run failed. What single most likely mistake does that indicate?\n**(d)** Rewrite the first command so the merged output is visible live *and* saved.",
    hint: "Redirections apply left to right, and 2>&1 points stderr at wherever stdout points at that moment.",
    solution:
      "**(a)** Both in trace.log: stdout is redirected first, then stderr follows it.\n\n**(b)** 2>&1 fires while stdout still points at the terminal — stderr merges into the *screen* — and only afterwards does stdout move to the file. Order is the whole trick.\n\n**(c)** Errors were never captured: stderr went to the terminal and vanished on scroll. Clean logs on a failed run are a signature of forgotten 2> — never interpret a tidy log as a green light.\n\n**(d)** `./capture.sh 2>&1 | tee trace.log` — tee watches and saves simultaneously, the standard capture-workflow move.",
    refs: ["tlcl", "man_pages_cli"],
  },
  {
    id: "course-linuxcli-gate",
    course: "linuxcli",
    lesson: "cli-03",
    kind: "worked",
    level: "core",
    title: "The gate that did not halt",
    prompt:
      "A pipeline from a real project (names changed, wound real):\n\n```\npython3 check.py && git commit -m \"validated\" && git push\n```\n\n`check.py` printed `ASSERTION FAILED` — yet the commit and push executed anyway.\n\n**(a)** Name the two ways a Python script can exit 0 after an assertion fails.\n**(b)** Why does the && chain not protect you here?\n**(c)** Give the two structural fixes that make the gate honest.\n**(d)** What is the audit move *after* you notice the breach, before any repair?",
    hint: "The chain trusts exit codes; something between the assertion and the process boundary ate the failure.",
    solution:
      "**(a)** The assertion ran inside a `try/except` that swallowed the exception, or the script called `sys.exit()` / fell off the end without propagating the nonzero code. Either way the process exits 0 and the chain hears \"success\".\n\n**(b)** `&&` only checks the exit code of the *immediately preceding process*. If the failing condition never reaches the exit code, the contract is broken and the shell proceeds — it did exactly what it was told.\n\n**(c)** Make the gate its own chain link, exiting nonzero itself (assertions uncaught, `sys.exit(1)` paths real); in scripted pipelines add `set -o pipefail` and treat gate failure as fatal. Never bury a gate inside a wrapper that can eat its status.\n\n**(d)** Verify the committed tree directly — `git show` / `git diff` against what you believe shipped — because a chain that \"mostly worked\" cannot testify about its own output. This exact rule is Foundry's gate-execution doctrine.",
    refs: ["tlcl", "man_pages_cli"],
  },
  {
    id: "course-c-tlv-walk",
    course: "c",
    lesson: "c-12",
    kind: "worked",
    level: "core",
    title: "Walk a TLV buffer to the last byte",
    prompt:
      "A 22-byte buffer holds four back-to-back TLV records (type, length, then that many value bytes):\n\n| offset | type | len |\n|---|---|---|\n| 0 | 0x01 | 0x02 |\n| 4 | 0x02 | 0x01 |\n| 7 | 0x10 | 0x09 |\n| 18 | 0x01 | 0x01 |\n\n**(a)** What offset does the fourth record start at?\n**(b)** How many bytes does the third record occupy?\n**(c)** There is one byte left after the fourth record. Is that an error, silence, or a lie?\n**(d)** If the third record's length byte were 0x0F instead of 0x09, what does the walk report at offset 7?",
    hint: "Each record advances i by 2 + len. The bounds test is i + 2 + len > n; a stub is fewer than 2 bytes left at the top level.",
    solution:
      "**(a)** 18 — rec1 is 2+2 = 4 bytes (0→4), rec2 is 2+1 = 3 (4→7), rec3 is 2+9 = 11 (7→18).\n\n**(b)** 11 bytes: the 2-byte header plus the 9-byte payload. The next record starts at 7+11 = 18, which matches the table.\n\n**(c)** **Silence.** One byte can't hold a 2-byte header, so the loop ends: a trailing stub at the top level is not covered by any length claim, so it is padding, not an assertion. (A stub INSIDE a directory's claimed payload would be a lie — the directory's length claimed those bytes.)\n\n**(d)** **A lie at offset 7.** With len = 0x0F the record claims 2+15 = 17 bytes, so 7+17 = 24 > 22: the bounds check `i + 2 + len > n` trips on the record at offset 7 and the walk stops there. No record after it is trusted — a single length lie mis-frames everything behind it.",
    refs: ["krc", "beej"],
  },
  {
    id: "course-c-depth-cap",
    course: "c",
    lesson: "c-13",
    kind: "practice",
    level: "core",
    title: "What MAX_DEPTH=8 actually buys you",
    prompt:
      "A recursive manifest parser has MAX_DEPTH 8. On this target each recursion level costs 48 bytes of stack, and the task stack is 32 KiB (32,768 bytes).\n\n**(a)** How much stack can the recursion spend with the cap in place?\n**(b)** Without the cap, an attacker sends a 64 KiB (65,536-byte) nested input. A chain of nested directories costs 2 bytes per level (the header). How many levels can they nest, and how much stack does that cost?\n**(c)** At 48 bytes per level, how many levels would exhaust the 32 KiB stack?\n**(d)** Is 8 the \"true\" limit? Justify the choice in one sentence.",
    hint: "Per level: 48 bytes. Level count from the buffer: 65,536 / 2. Stack = levels × 48. Compare with 32,768.",
    solution:
      "**(a)** 8 × 48 = **384 bytes** — about 1.2% of the 32 KiB stack. Predictable, bounded, and independent of the input.\n\n**(b)** 65,536 / 2 = **32,768 levels**; stack = 32,768 × 48 = **1,572,864 bytes ≈ 1.5 MiB** — roughly 48× the whole task stack. The parser crashes before any length check completes: that is stack exhaustion, and MCUboot's CVE-2026-16668 was exactly this class in its serial-recovery parser.\n\n**(c)** 32,768 / 48 = 682.67, so **683 levels** exhausts the stack (682 fit, with 32 bytes to spare). The cap of 8 leaves a 85× margin on frames alone — before counting the rest of the call chain.\n\n**(d)** No — the \"true\" limit is stack size ÷ frame size, which varies per target and per build. 8 is a **policy choice** with company: zcbor's skip path defaults to 8, OpenSSL caps ASN.1 at 30, Bouncy Castle 64, protobuf 100. Pick a cap that binds the input well below what the stack affords, and document why.",
    refs: ["csapp2", "krc"],
  },
  {
    id: "course-c-ownership",
    course: "c",
    lesson: "c-14",
    kind: "practice",
    level: "hard",
    title: "Who frees what when the third child fails",
    prompt:
      "A directory's children are built into a sibling list. The dir has three children. Child 1 is fully built (one node). Child 2's subtree build fails after it has already malloc'd two nodes. Child 3 is never reached.\n\n**(a)** Who frees child 2's two nodes, and when?\n**(b)** Who frees child 1's node, and when?\n**(c)** What happens to the directory node itself?\n**(d)** Why does \"each builder frees what it created on failure\" make a double-free impossible here?",
    hint: "Ownership is a baton: passed up only on success, destroyed in place on failure. Each builder knows only what IT allocated.",
    solution:
      "**(a)** Child 2's own builder: it walks its partial subtree and frees the two nodes it malloc'd before returning NULL. It never returns them to the parent.\n\n**(b)** The builder that was assembling the sibling list — it owns child 1's node (it linked it into its list). On receiving NULL from child 2 it frees the siblings it has built so far, which includes child 1, then frees the directory node it allocated and returns NULL.\n\n**(c)** The same sibling-list builder (the directory's builder) frees it — it is the one that `calloc`'d the dir node, so it owns it on every path, success or failure.\n\n**(d)** Because no node is ever reachable from two owners: a builder frees only what it allocated and only after it has decided that path failed; on success it hands ownership upward and never touches the node again. Child 2's builder can't free child 1's node (it never held it), and the parent can't free child 2's nodes (it never received them — NULL came back, not pointers). The cleanup path and the success path each free every node exactly once.",
    refs: ["csapp3", "krc"],
  },
];
