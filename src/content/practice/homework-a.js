// Homework set one: foundations. Every subject gets a second pass at the
// problems the lessons introduce, with the arithmetic carried all the way so
// you can check your own answer line by line.

export const PROBLEMS_HW_A = [
  // ---------------------------------------------------------------- mathematics
  {
    id: "math-hw-log-chain",
    subject: "math",
    lesson: "algebra-logarithms",
    kind: "practice",
    level: "core",
    title: "Four logarithms you will actually use at the bench",
    prompt:
      "**(a)** Write 1/32 as a power of two.\n**(b)** Convert an amplitude ratio of 0.05 to decibels.\n**(c)** What is the theoretical signal-to-noise ratio of a perfect 12-bit ADC?\n**(d)** Solve 2^(3x) = 5 for x.",
    hint: "A ratio in dB is 20·log10(ratio) for amplitude. For (c) use SNR = 6.02N + 1.76 dB. For (d) take log2 of both sides.",
    solution:
      "**(a)** 1/32 = 2^(−5). One shift down per halving: 32, 16, 8, 4, 2, 1 is five halvings.\n\n**(b)** 0.05 = 5 × 10⁻², so 20·log10(5) + 20·log10(10⁻²) = 13.98 − 40 = **−26.0 dB**. A 20× smaller amplitude is 26 dB down, not 20: dB counts factors of ten, and 20× is not two decades.\n\n**(c)** 6.02 × 12 + 1.76 = 72.24 + 1.76 = **74.0 dB**. That is the ideal number, with a full-scale sine and perfect quantisation; a real 12-bit converter measures 68–71 dB, which is why datasheets quote ENOB instead.\n\n**(d)** log2(5) = ln 5 / ln 2 = 1.6094 / 0.6931 = 2.3219, so 3x = 2.3219 and x = **0.774**. Sanity check: 2^2.32 ≈ 5.",
    refs: ["lamar_alg", "openstax_alg"],
  },
  {
    id: "math-hw-twos-comp",
    subject: "math",
    lesson: "bases-and-twos-complement",
    kind: "practice",
    level: "intro",
    title: "0x9C, sign extension, and the one number that cannot be negated",
    prompt:
      "**(a)** What is the range of an 8-bit two's complement integer?\n**(b)** Interpret 0x9C as unsigned and as signed.\n**(c)** Sign-extend 0x9C to 16 bits.\n**(d)** Negate −128 in 8 bits. What happens, and what does C do about it?",
    hint: "For (b), if the top bit is set the value is 256 minus the raw byte. For (c), copy the top bit into every new bit.",
    solution:
      "**(a)** −2⁷ to 2⁷ − 1, i.e. **−128 to 127**. One more negative value than positive, because zero takes one of the 256 codes.\n\n**(b)** Unsigned: 0x9C = 156. Signed: top bit set, so 156 − 256 = **−100**. Same eight bits, two readings.\n\n**(c)** 0x9C → **0xFF9C**. The top bit is 1, so the extension bits are all 1. Extending with zeros instead gives 0x009C = +156, a bug that turns a small negative temperature into a large positive one.\n\n**(d)** The negation of x is (~x + 1). For 0x80: ~0x80 = 0x7F, +1 = **0x80** — the same value. −128 has no positive counterpart in 8 bits, so `-(-128)` cannot be represented. In C, negating INT8_MIN is undefined behaviour; in practice it stays −128 and any comparison built on `abs(x)` misbehaves.",
    refs: ["csapp2"],
  },
  {
    id: "math-hw-float",
    subject: "math",
    lesson: "numbers",
    kind: "worked",
    level: "hard",
    title: "Why 0.1 is not 0.1, and why adding a microsecond to a gigasecond does nothing",
    prompt:
      "**(a)** Write 0.1 in binary. Is it exactly representable in single precision?\n**(b)** A counter holds 1e9 as a 32-bit float. You add 1e−6 to it. What is the result, and why?\n**(c)** Name two ways to accumulate a million small values without losing them.",
    hint: "0.1 = 1/10, and 10 is not a power of two, so the binary expansion repeats. For (b), find the gap between neighbouring floats near 1e9.",
    solution:
      "**(a)** 0.1 = 0.0001100110011…₂, the pattern 1100 repeating forever. It is **not** exact in binary. Rounded to single precision it is 0x3DCCCCCD ≈ 0.10000000149011612, an error of about 1.5 × 10⁻⁹. That is the source of `0.1 + 0.2 != 0.3`.\n\n**(b)** 1e9 lies between 2²⁹ (5.37 × 10⁸) and 2³⁰, so the exponent is 29 and the gap between neighbours is 2^(29−23) = **64**. Adding 1e−6 rounds to the nearest representable value, which is 1e9 itself: the result is **1e9, unchanged**. The addition is not slow or approximate, it is a no-op. Any timestamp built by adding microseconds to a float breaks exactly here, around 17 minutes of uptime.\n\n**(c)** Keep the small terms in a separate accumulator and add it to the large total only when it grows past a threshold (the classic two-accumulator trick), use Kahan or Neumaier summation, or use integers in the smallest unit (nanoseconds in a 64-bit int) so no rounding happens at all.",
    refs: ["csapp2"],
  },
  {
    id: "math-hw-complex",
    subject: "math",
    lesson: "trig-complex",
    kind: "practice",
    level: "core",
    title: "Multiply, divide, and read the phase of an impedance",
    prompt:
      "**(a)** Compute (3 + 4j)(1 − 2j).\n**(b)** Give the magnitude and phase of 3 + 4j.\n**(c)** Compute 1/(3 + 4j).\n**(d)** An impedance is 3 + 4j Ω at 1 kHz. What are R, X, and the current if you apply 5 V RMS?",
    hint: "Multiply out with j² = −1. To divide, multiply top and bottom by the conjugate. Magnitude is the hypotenuse, phase is arctan(imag/real).",
    solution:
      "**(a)** 3 − 6j + 4j − 8j² = 3 − 2j + 8 = **11 − 2j**.\n\n**(b)** |z| = √(9 + 16) = **5**, phase = arctan(4/3) = **53.1°**.\n\n**(c)** Multiply by the conjugate: (3 − 4j)/((3 + 4j)(3 − 4j)) = (3 − 4j)/25 = **0.12 − 0.16j** S.\n\n**(d)** R = 3 Ω, X = 4 Ω inductive (positive reactance). |z| = 5 Ω, so I = 5/5 = **1 A RMS**, lagging the voltage by 53.1°. Note what happened: the current is not V/R, it is V/|z|. Every AC answer has to state the phase or it is half an answer.",
    refs: ["aac_ac", "ocw6003"],
  },
  {
    id: "math-hw-max-power",
    subject: "math",
    lesson: "calculus-differential",
    kind: "worked",
    level: "core",
    title: "Maximum power transfer, by differentiation",
    prompt:
      "A source of V volts and internal resistance Rs drives a load R. The power in the load is P(R) = V²R/(R + Rs)².\n\n**(a)** Differentiate and find the R that maximises P.\n**(b)** With V = 3.3 V and Rs = 50 Ω, what is that power?\n**(c)** What efficiency does it represent, and why is that acceptable for a signal but never for a power supply?",
    hint: "Use the quotient rule on R/(R + Rs)², or differentiate ln P and set it to zero — the second is faster.",
    solution:
      "**(a)** Take the log: ln P = ln V² + ln R − 2 ln(R + Rs). Differentiate: 1/R − 2/(R + Rs) = 0 → R + Rs = 2R → **R = Rs**.\n\n**(b)** P = 3.3² × 50/(100)² = 10.89 × 50/10 000 = **54.5 mW**.\n\n**(c)** At R = Rs the load and the source resistance each dissipate the same power, so the efficiency is **50%**. For a sensor or an antenna that is exactly right: you are matching to get maximum signal into the receiver, and wasting half of it does not matter because there is so little. For a power supply it is terrible: half the energy becomes heat in the source. That is why a bench supply has Rs of milliohms, not 50 Ω, and why a 50 Ω load on a supply is a short.",
    refs: ["lamar_calc", "aac_dc"],
  },
  {
    id: "math-hw-energy-int",
    subject: "math",
    lesson: "calculus-integral",
    kind: "practice",
    level: "core",
    title: "The integral that says half your energy is always lost",
    prompt:
      "A 10 µF capacitor is charged from 3.3 V through a 1 kΩ resistor.\n\n**(a)** How much energy ends up in the capacitor?\n**(b)** How much did the source deliver?\n**(c)** Where did the rest go, and does changing the resistor help?\n**(d)** How long until the capacitor reaches 0.7 × 3.3 V?",
    hint: "Stored energy is ½CV². The source delivers Q·V, where Q = CV is the total charge that passed through it. τ = RC.",
    solution:
      "**(a)** ½CV² = 0.5 × 10 × 10⁻⁶ × 3.3² = **54.5 µJ**.\n\n**(b)** Q = CV = 33 µC, and every coulomb crossed the full 3.3 V: E = QV = 33 µC × 3.3 V = **109 µJ**.\n\n**(c)** **54.5 µJ, exactly half, went into the resistor** — independent of R. A smaller resistor charges faster but burns the same total energy, only at a higher peak power. The only way to avoid the loss is to charge with an inductor or a switched capacitor, which is what a buck converter does.\n\n**(d)** τ = 1 kΩ × 10 µF = 10 ms. V(t) = 3.3(1 − e^(−t/τ)) = 2.31 → 1 − e^(−t/τ) = 0.7 → t = −τ ln(0.3) = 10 ms × 1.204 = **12 ms**.",
    refs: ["lamar_calc", "aac_dc"],
  },
  {
    id: "math-hw-eigen",
    subject: "math",
    lesson: "linear-algebra",
    kind: "practice",
    level: "core",
    title: "Eigenvalues of the matrix that shows up in every two-node circuit",
    prompt:
      "A = [[2, 1], [1, 2]].\n\n**(a)** Compute the trace and the determinant.\n**(b)** Find both eigenvalues from them.\n**(c)** Find the eigenvectors.\n**(d)** Multiply A by [1, 1] and by [1, −1]. What do you notice, and why does it matter for a symmetric matrix?",
    hint: "For a 2×2, λ² − tr(A)λ + det(A) = 0. Eigenvectors of a symmetric matrix are orthogonal.",
    solution:
      "**(a)** trace = 2 + 2 = **4**, determinant = 4 − 1 = **3**.\n\n**(b)** λ² − 4λ + 3 = 0 → (λ − 3)(λ − 1) = 0 → **λ = 3 and λ = 1**. The eigenvalues sum to the trace and multiply to the determinant, which is the fastest check you have.\n\n**(c)** For λ = 3: (2−3)x + y = 0 → y = x → **[1, 1]**. For λ = 1: x + y = 0 → **[1, −1]**.\n\n**(d)** A·[1,1] = [3,3] = 3·[1,1]; A·[1,−1] = [1,−1] = 1·[1,−1]. The matrix does nothing to those directions except scale them. Because the eigenvectors are orthogonal, you can rotate into that basis, scale each axis independently, and rotate back — which is exactly why symmetric matrices (stiffness, conductance, covariance) are so tractable, and why a circuit with symmetric coupling decouples into two independent modes.",
    refs: ["ocw1806", "lamar_la"],
  },
  {
    id: "math-hw-bayes",
    subject: "math",
    lesson: "probability",
    kind: "worked",
    level: "core",
    title: "The 99% accurate test that is wrong five times out of six",
    prompt:
      "A fault-detection test flags a device as defective. 1% of devices really are defective. The test catches 99% of defective devices and correctly clears 95% of good ones.\n\n**(a)** Fill in the four counts for 10 000 devices.\n**(b)** Given a positive result, what is the probability the device is actually defective?\n**(c)** What happens to that number if the defect rate falls to 0.1%?",
    hint: "Build the table from the population first, then divide the true positives by all positives.",
    solution:
      "**(a)** Out of 10 000: 100 defective, 9 900 good.\n- True positives: 99% of 100 = **99**\n- False negatives: **1**\n- False positives: 5% of 9 900 = **495**\n- True negatives: **9 405**\n\n**(b)** P(defective | positive) = 99 / (99 + 495) = 99/594 = **0.167**, about **17%**. Five out of six positives are false alarms, even though the test is 99% sensitive — because there are 99 times more good devices to be wrong about.\n\n**(c)** At 0.1%: 10 defective, 9 990 good → TP = 9.9, FP = 499.5 → P = 9.9/509.4 = **1.9%**. The base rate collapsed by 10× and the posterior collapsed by 9×. This is the arithmetic behind every over-trusted scanner, and why a positive result is a reason to look closer, never a conclusion.",
    refs: ["openstax_stats", "seeing"],
  },
  {
    id: "math-hw-modular",
    subject: "math",
    lesson: "modular-arithmetic",
    kind: "practice",
    level: "core",
    title: "Modular exponentiation by hand, and the CRT shortcut",
    prompt:
      "**(a)** Compute 7^128 mod 13.\n**(b)** Compute 3^100 mod 7.\n**(c)** A 2048-bit RSA private operation costs about 4× a single 1024-bit one. If you split the modulus with the Chinese Remainder Theorem, roughly what speedup do you get, and why?",
    hint: "Fermat: a^(p−1) ≡ 1 mod p for prime p and a not divisible by p. So reduce the exponent mod (p−1) first. For (c) compare n² to two (n/2)² operations.",
    solution:
      "**(a)** 13 is prime and 7 is not a multiple of it, so 7¹² ≡ 1. 128 mod 12 = 8, so 7^128 ≡ 7⁸. Square up: 7² = 49 ≡ 10; 7⁴ ≡ 100 ≡ 9; 7⁸ ≡ 81 ≡ **3**.\n\n**(b)** 3⁶ ≡ 1 mod 7 (Fermat), 100 mod 6 = 4, so 3^100 ≡ 3⁴ = 81 ≡ **4**.\n\n**(c)** Work scales as the square of the operand size, so one 2048-bit exponentiation is 4× a 1024-bit one. CRT splits it into two 1024-bit exponentiations: 2 × 1 = 2 units instead of 4, a **~4× speedup** (about 3.5× in practice after the recombination step). The same square-law argument is why a 4096-bit key is not twice as slow as 2048 but roughly four times.",
    refs: ["crypto101"],
  },
  {
    id: "math-hw-entropy",
    subject: "math",
    lesson: "information-entropy",
    kind: "practice",
    level: "core",
    title: "Password entropy, and why min-entropy is the number that matters",
    prompt:
      "**(a)** An 8-character password is drawn uniformly from lowercase letters and digits (36 symbols). How many bits of entropy?\n**(b)** A source emits a 1 bit that is 1 with probability 0.9. What is its Shannon entropy, and its min-entropy?\n**(c)** A key generator is seeded from that biased source. Which of the two numbers should you quote, and why?",
    hint: "H = log2(36⁸). Shannon entropy is −Σp log2 p; min-entropy is −log2(max p).",
    solution:
      "**(a)** 36⁸ = 2.82 × 10¹², and log2 of that is 8 × log2(36) = 8 × 5.17 = **41.4 bits**. That is why an 8-character password is weak: a GPU tests billions of guesses per second.\n\n**(b)** Shannon: −0.9 log2 0.9 − 0.1 log2 0.1 = 0.1368 + 0.3322 = **0.469 bits per symbol**. Min-entropy: −log2(0.9) = **0.152 bits**.\n\n**(c)** Quote the **min-entropy**, 0.152 bits. Shannon entropy is an average over the distribution; min-entropy is what an attacker who always guesses the most likely outcome gets on the first try. A source that outputs 1 ninety percent of the time is worth 0.15 bits per sample to that attacker, no matter how the average looks. NIST's SP 800-90B exists because quoting Shannon entropy for a physical noise source is how weak keys get certified as strong.",
    refs: ["nist_entropy", "crypto101"],
  },

  // ---------------------------------------------------------------- programming
  {
    id: "prog-hw-overflow",
    subject: "programming",
    lesson: "types-and-overflow",
    kind: "practice",
    level: "core",
    title: "Three overflows and one comparison that can never be true",
    prompt:
      "**(a)** `int8_t x = 127; x++;` — what is x, and is it defined behaviour?\n**(b)** `uint8_t y = 200; y += 100;` — what is y?\n**(c)** `size_t len = 6; if (len - 8 > 0) ...` — is the body entered?\n**(d)** Write the safe form of (c).",
    hint: "Signed overflow is undefined in C; unsigned wraps modulo 2ⁿ. For (c), the subtraction happens in unsigned arithmetic before the comparison.",
    solution:
      "**(a)** **−128** on every real compiler, but the standard calls it **undefined behaviour**: the compiler is allowed to assume it never happens and may delete the check you wrote around it. If you need wrapping, cast to `uint8_t` first.\n\n**(b)** 200 + 100 = 300, wrapped modulo 256 = **44**. Unsigned wrap is well defined and is the basis of every checksum and hash.\n\n**(c)** `len - 8` is 6 − 8 in 64-bit unsigned, which is 2⁶⁴ − 2, a huge number. It is greater than zero, so **yes, the body runs**. This is the exact shape of the real-world length-underflow bugs.\n\n**(d)**\n```c\nif (len < 8) return -1;\nif (len - 8 > limit) return -1;\n```\nCheck the raw value before any arithmetic, and check the upper bound after the subtraction so the comparison is against a meaningful number.",
    refs: ["csapp2", "beej"],
  },
  {
    id: "prog-hw-pointer",
    subject: "programming",
    lesson: "pointers-and-arrays",
    kind: "worked",
    level: "core",
    title: "Pointer arithmetic scales by the type, and that is the whole bug",
    prompt:
      "`uint32_t buf[64];` and `uint8_t *b = (uint8_t *)buf;`\n\n**(a)** `buf + 1` advances how many bytes? `b + 1`?\n**(b)** Write the byte offset of `buf[10]` both ways.\n**(c)** A driver does `memcpy(dst, src, count)` where `count` is a number of 32-bit words. What happens, and what is the one-line fix?\n**(d)** `sizeof(buf)` and `sizeof(b)` — give both.",
    hint: "The compiler multiplies pointer arithmetic by sizeof(*pointer). memcpy's count is in bytes.",
    solution:
      "**(a)** `buf + 1` advances **4 bytes** (one uint32_t); `b + 1` advances **1 byte**. Same address arithmetic, different scale.\n\n**(b)** 10 elements × 4 = **40 bytes**, so `buf + 10` and `b + 40` are the same address.\n\n**(c)** `memcpy` copies **count bytes, not words**, so you copy a quarter of the data and leave three quarters of the destination untouched — a bug that reads as 'the first few entries are right and the rest are stale'. Fix: `memcpy(dst, src, count * sizeof(uint32_t))`, or better, make the parameter type carry the unit (`uint32_t *dst, const uint32_t *src, size_t words` and do the multiply in one place).\n\n**(d)** `sizeof(buf)` = 64 × 4 = **256**; `sizeof(b)` = **8** on a 64-bit target, because `b` is a pointer. This is why `sizeof` inside a function that took an array parameter gives the pointer size, and why the array must be passed with its length.",
    refs: ["krc", "beej"],
  },
  {
    id: "prog-hw-stack",
    subject: "programming",
    lesson: "memory-layout",
    kind: "practice",
    level: "hard",
    title: "How far is the return address from the buffer?",
    prompt:
      "A function declares `char name[16];` and fills it with `read(fd, name, 200);`.\n\n**(a)** Roughly how many bytes of input does it take to reach the saved return address?\n**(b)** Name three things that change that number.\n**(c)** With NX enabled, what does an attacker do instead of jumping to shellcode?\n**(d)** What single compiler option would have stopped the write?",
    hint: "Between the buffer and the return address sit the saved frame pointer and any padding or canary. 16 is a lower bound, not the answer.",
    solution:
      "**(a)** At least **16 bytes to fill the buffer, then 4–8 for the saved frame pointer, then 4–8 for the return address**, so typically **24–32 bytes** — plus 4–8 more if a stack canary is present.\n\n**(b)** The ABI and pointer size, alignment padding the compiler inserted, the presence of a stack canary or shadow stack, and optimisation level (which can reorder or elide the buffer entirely). This is why exploit offsets are found by experiment, not by counting in your head.\n\n**(c)** **ret2libc or ROP**: overwrite the return address with the address of an existing function (`system`, or a `pop rdi; ret` gadget followed by a pointer to `/bin/sh`), reusing code already mapped executable.\n\n**(d)** Compiling with `-fstack-protector-strong` puts a canary in front of the return address and calls `__stack_chk_fail` on corruption. It detects the write but does not prevent it — the actual fix is to bound the read: `read(fd, name, sizeof(name) - 1)` and terminate the string.",
    refs: ["csapp3", "csapp_labs"],
  },
  {
    id: "prog-hw-endian",
    subject: "programming",
    lesson: "structs-endianness",
    kind: "practice",
    level: "core",
    title: "Struct padding, byte order, and a header you cannot parse",
    prompt:
      "```c\nstruct hdr {\n  uint8_t  magic;\n  uint32_t length;\n  uint16_t flags;\n};\n```\n\n**(a)** Give the offsets of the three fields and `sizeof(struct hdr)` on a 32-bit-aligned target.\n**(b)** `uint32_t v = 0x11223344` — how do the four bytes appear in memory on little-endian?\n**(c)** A device sends this struct over the wire. Why does `memcpy(&h, buf, sizeof h)` work on your machine but fail on a big-endian one?\n**(d)** What does `__attribute__((packed))` cost on a Cortex-M0?",
    hint: "Each member starts at a multiple of its own alignment. The wire format has no padding.",
    solution:
      "**(a)** `magic` at **0**, three bytes of padding, `length` at **4**, `flags` at **8**, two bytes of tail padding to keep the struct's alignment at 4 → **sizeof = 12**.\n\n**(b)** Little-endian stores the least significant byte first: **44 33 22 11**.\n\n**(c)** The padding bytes are uninitialised garbage, and the multi-byte fields are in host order. On a big-endian machine every field longer than a byte is byte-reversed, so `length` reads as 0x44332211. Wire formats are defined byte by byte; parse them with explicit shifts (`buf[0] | buf[1] << 8 | ...`) or a serialiser, never with a struct cast.\n\n**(d)** Packing removes the padding, so `length` sits at offset 1. On Cortex-M0 (ARMv6-M) unaligned 32-bit loads are not supported in hardware and fault; the compiler has to emit byte-wise loads and shifts for every access, which is both slower and larger. Packed structs are fine for describing a wire layout and bad for the struct you actually run on.",
    refs: ["csapp2", "krc"],
  },
  {
    id: "prog-hw-bits",
    subject: "programming",
    lesson: "bit-manipulation",
    kind: "practice",
    level: "core",
    title: "Popcount, rotate, extract, sign-extend",
    prompt:
      "**(a)** How many bits are set in 0xB6?\n**(b)** Rotate 0x81 left by 3. How does that differ from shifting left by 3?\n**(c)** Extract bits 7:4 of 0xA5.\n**(d)** Sign-extend the 5-bit field 0b11100 to 8 bits.",
    hint: "Write the byte in binary first. For (d), the top bit of the field is the sign; OR in the ones above it when it is set.",
    solution:
      "**(a)** 0xB6 = 1011 0110 → **five** bits (1, 1, 0, 1, 1, 0, 1, 0 — count the ones: 5).\n\n**(b)** 0x81 = 1000 0001. Rotate left 3: the top three bits wrap around to the bottom → **0x0C** (0000 1100). Shift left 3 gives 0x08 (0000 1000), because the bits that left the top are lost. Rotation is what you want in a hash or a CRC, where losing bits loses information.\n\n**(c)** `(0xA5 >> 4) & 0x0F` = 0x0A. Always mask after shifting: without the mask the high bits of the original byte come along.\n\n**(d)** The field is 0b11100, top bit 1, so it is negative. Sign-extend: fill bits 7:5 with ones → 0b11111100 = **0xFC = −4**. The arithmetic is `(x << 3) >> 3` on a signed type, or `(x | ~0x1F) & 0xFF` explicitly — the second form does not rely on the compiler's shift behaviour.",
    refs: ["harris_kmap", "csapp2"],
  },
  {
    id: "prog-hw-volatile",
    subject: "programming",
    lesson: "embedded-c",
    kind: "practice",
    level: "core",
    title: "The flag the compiler deleted",
    prompt:
      "```c\nstatic int ready = 0;\nvoid UART_ISR(void) { ready = 1; }\nvoid wait_ready(void) { while (!ready) { } }\n```\n\n**(a)** At `-O2` this loops forever. Explain why.\n**(b)** What does adding `volatile` fix, and what does it not fix?\n**(c)** The MCU is 8-bit and the main loop does `ticks++` on a 32-bit counter the ISR also increments. What goes wrong?\n**(d)** Give the fix for (c).",
    hint: "The compiler may cache a variable in a register if nothing in the loop can change it. Volatile says 're-read it', it does not make anything atomic.",
    solution:
      "**(a)** Nothing inside the loop writes `ready`, and the compiler cannot see the ISR, so it hoists the load out of the loop and tests a register that never changes. The loop becomes `while (1) { }` — a correct optimisation of a program with no visible side effects.\n\n**(b)** `volatile` forces a real load on every iteration, so the loop sees the ISR's write. It does **not** make the access atomic, does not order it against other memory, and does not help a DMA buffer that the CPU must not cache — that needs a barrier (`__DMB()`) after the volatile read.\n\n**(c)** A 32-bit increment compiles to load, add, store. If the ISR fires between the load and the store, its increment is overwritten: **lost ticks**, and the counter drifts slowly. It fails roughly once in thousands of interrupts, which is why it survives testing.\n\n**(d)** Either make the critical section atomic — disable the interrupt around the read-modify-write, or use `__disable_irq()`/`__enable_irq()` — or use a type the hardware can update atomically (a 16-bit counter on an 8-bit part still needs care), or an atomic increment from `stdatomic.h` where the compiler supports it.",
    refs: ["beej", "csapp3"],
  },
  {
    id: "prog-hw-asm",
    subject: "programming",
    lesson: "reading-assembly",
    kind: "worked",
    level: "core",
    title: "Two loops, one answer",
    prompt:
      "x86-64:\n```\nmov eax, 0\nmov ecx, 10\n.L1: add eax, ecx\n     dec ecx\n     jnz .L1\n```\nARM Thumb:\n```\nmovs r0, #0\nmovs r1, #10\n.L2: adds r0, r0, r1\n     subs r1, r1, #1\n     bne .L2\n```\n\n**(a)** What does eax/r0 hold at the end?\n**(b)** Rewrite both in C.\n**(c)** What changes if the loop runs to 1000 instead of 10, and why does that matter on a microcontroller?",
    hint: "Trace the first two iterations. The loop counts down and stops when the counter hits zero.",
    solution:
      "**(a)** 10 + 9 + 8 + … + 1 = **55**.\n\n**(b)**\n```c\nint sum = 0;\nfor (int i = 10; i > 0; i--) sum += i;\n```\nBoth listings are the same program: x86 uses `dec`/`jnz` (flags from the decrement), ARM uses `subs`/`bne` (the s suffix sets the flags).\n\n**(c)** The result becomes 500 500, but the instruction count grows linearly — 1000 iterations, about 3000 instructions. On a Cortex-M0 at 48 MHz that is roughly 60 µs; not a problem here, but the same shape inside an interrupt handler at 10 kHz would consume 60% of the CPU. The lesson is that a loop's cost is visible in the assembly, and that is where you go looking when a handler overruns its deadline. Closed form (`n(n+1)/2`) is three instructions.",
    refs: ["csapp3", "krc"],
  },

  // ---------------------------------------------------------------- electrical
  {
    id: "elec-hw-divider",
    subject: "electrical",
    lesson: "networks-kirchhoff",
    kind: "practice",
    level: "core",
    title: "The divider that reads 5% low",
    prompt:
      "A 12 V rail is divided by 10 kΩ over 10 kΩ to feed an ADC input with 100 kΩ of input resistance.\n\n**(a)** What is the open-circuit divider output?\n**(b)** What does the ADC actually see?\n**(c)** Express the error as a percentage and as an ADC count on a 12-bit, 3.3 V reference.\n**(d)** Give two fixes and their cost.",
    hint: "The ADC input resistance is in parallel with the lower leg. Recompute the divider with R2 || 100k.",
    solution:
      "**(a)** 12 × 10k/20k = **6.00 V**.\n\n**(b)** R2 || 100k = (10 × 100)/110 = 9.09 kΩ. V = 12 × 9.09/(10 + 9.09) = 12 × 0.476 = **5.71 V**.\n\n**(c)** Error = (5.71 − 6.00)/6.00 = **−4.8%**. On a 12-bit converter with a 3.3 V reference, one count is 0.806 mV, and 0.29 V of error is about **360 counts** — a whole 8.5 bits of resolution thrown away.\n\n**(d)** Scale the divider down so the loading is negligible (1 kΩ/1 kΩ draws 6 mA continuously, which is fine on a bench supply and unacceptable on a battery), or buffer it with an op-amp follower (one part, microamps, and the divider can stay high). A third option is to calibrate the reading in software, which works until the ADC's input resistance drifts with temperature.",
    refs: ["aac_dc", "ocw6002"],
  },
  {
    id: "elec-hw-thevenin",
    subject: "electrical",
    lesson: "thevenin-loading",
    kind: "worked",
    level: "core",
    title: "Thevenin says this divider cannot drive anything",
    prompt:
      "3.3 V divided by 10 kΩ over 20 kΩ.\n\n**(a)** Find Vth and Rth.\n**(b)** The load needs 1 mA. What happens?\n**(c)** What load current can you draw before the output sags 10%?\n**(d)** Why is Thevenin the right tool here and Kirchhoff the slow one?",
    hint: "Vth is the open-circuit output; Rth is the divider's resistance with the source shorted (R1 || R2).",
    solution:
      "**(a)** Vth = 3.3 × 20/30 = **2.20 V**. With the source shorted, R1 || R2 = (10 × 20)/30 = **6.67 kΩ**.\n\n**(b)** 1 mA through 6.67 kΩ drops 6.67 V — more than the source has. The output collapses to near zero; the model has told you the answer without any circuit solving.\n\n**(c)** 10% of 2.2 V is 220 mV, so I = 0.22/6.67k = **33 µA**. That is the entire budget: this divider can feed a CMOS input and nothing else.\n\n**(d)** Thevenin reduces the whole network to two numbers, so every 'can this drive that' question becomes a single division. Kirchhoff would give the same answer after setting up and solving a system — correct, but you would not see the 33 µA until the end. Do the reduction first, solve second.",
    refs: ["aac_dc", "aoe"],
  },
  {
    id: "elec-hw-rc",
    subject: "electrical",
    lesson: "capacitance",
    kind: "practice",
    level: "core",
    title: "RC timing: an I2C edge and a reset delay",
    prompt:
      "**(a)** An I2C bus has 4.7 kΩ pull-ups and 200 pF of bus capacitance. What is the rise time to 70% of VDD?\n**(b)** Fast mode allows 300 ns. Does it pass?\n**(c)** What pull-up value would give exactly 300 ns?\n**(d)** A reset circuit is 100 kΩ and 1 µF. How long until it crosses 0.7 × VDD?",
    hint: "τ = RC; t = −τ ln(1 − fraction). For 70%, ln(0.3) = −1.204, so t ≈ 1.2τ.",
    solution:
      "**(a)** τ = 4.7 kΩ × 200 pF = 0.94 µs. t = −τ ln(0.3) = 0.94 × 1.204 = **1.13 µs**.\n\n**(b)** **No** — 1.13 µs against a 300 ns limit. The bus will not meet fast-mode timing; a scope will show rounded edges and the master may sample a low as a high.\n\n**(c)** R = t/(0.8473 C) = 300 ns/(0.8473 × 200 pF) = **1.77 kΩ**, so 1.8 kΩ is the standard choice. The cost is 1.8 mA per line when held low, which is why 1.8 kΩ is only used on short buses with few devices.\n\n**(d)** τ = 100 kΩ × 1 µF = 100 ms, t = 1.204 × 100 ms = **120 ms**. Slow enough to be a real reset, which is why the datasheet asks for a supervisor chip instead of an RC when the threshold is not well defined.",
    refs: ["aac_dc", "nxp_i2c"],
  },
  {
    id: "elec-hw-inductor",
    subject: "electrical",
    lesson: "inductance",
    kind: "practice",
    level: "hard",
    title: "The relay that kills the transistor",
    prompt:
      "A 50 mH relay coil draws 100 mA from a 5 V rail, switched by a transistor with no freewheel diode. The switch opens in 1 µs.\n\n**(a)** What voltage appears across the coil?\n**(b)** How much energy is in the coil?\n**(c)** What is the transistor's collector rating, and what happens?\n**(d)** Add the diode: what is the new peak, and what is the new problem?",
    hint: "V = L·di/dt. Energy is ½LI². The diode clamps the coil to one diode drop.",
    solution:
      "**(a)** V = L di/dt = 0.05 H × 0.1 A / 1 µs = **5 000 V**. The coil is an inductor: it will keep the current flowing, and it raises whatever voltage it needs to do it.\n\n**(b)** ½LI² = 0.5 × 0.05 × 0.01 = **250 µJ**. Small energy, enormous voltage — a static shock has more energy and still destroys a gate oxide.\n\n**(c)** The transistor is typically rated 40–60 V. It **avalanches** on the first turn-off: the junction breaks down, the energy dumps into a few cubic micrometres of silicon, and the part fails short (coil stuck on) or open. Sometimes it survives a hundred operations and fails on the hundred-and-first, which is the worst kind of bug.\n\n**(d)** A diode across the coil clamps the peak to **−0.7 V** relative to the rail. The new problem is time: the current now decays through the coil's own resistance, τ = L/R_coil, which for a 50 mH, 50 Ω coil is **1 ms** — a relay that releases slowly, and a diode that must survive 100 mA continuously for that millisecond. A zener plus diode is faster and clamps higher; that trade is the whole design.",
    refs: ["aac_ac", "aoe"],
  },
  {
    id: "elec-hw-mosfet",
    subject: "electrical",
    lesson: "transistors",
    kind: "practice",
    level: "core",
    title: "Switching loss in a low-side MOSFET",
    prompt:
      "A MOSFET with Rds(on) = 50 mΩ carries 2 A. Gate charge is 10 nC, driven at 3.3 V, switching at 100 kHz.\n\n**(a)** Conduction loss?\n**(b)** Gate drive loss?\n**(c)** Which dominates, and what changes at 1 MHz?\n**(d)** The junction-to-ambient is 60 °C/W in a 50 °C enclosure. Is it safe?",
    hint: "P_cond = I²R. P_gate = Q·V·f. Junction temperature is Ta + P·θJA.",
    solution:
      "**(a)** I²R = 4 × 0.05 = **0.20 W**.\n\n**(b)** Q·V·f = 10 nC × 3.3 V × 100 kHz = **3.3 mW**.\n\n**(c)** Conduction dominates by 60× at 100 kHz. At 1 MHz the gate loss is 33 mW — still smaller, but now you also have to count switching (crossover) loss, which grows with frequency and depends on how fast the gate actually moves; that term is usually the one that heats a converter at high frequency.\n\n**(d)** Tj = 50 + 0.203 × 60 = 50 + 12.2 = **62 °C**, comfortably inside a 125 °C limit. But note the margin was bought with a 50 mΩ part: a 200 mΩ part in the same socket gives 0.8 W and 98 °C. The datasheet's Rds(on) is also quoted at 25 °C and rises by 50% or more at 100 °C, so re-run the sum with the hot value.",
    refs: ["aac_semi", "aoe"],
  },
  {
    id: "elec-hw-opamp",
    subject: "electrical",
    lesson: "opamps",
    kind: "worked",
    level: "core",
    title: "Gain 11, but what bandwidth do you actually get?",
    prompt:
      "A non-inverting amplifier uses Rf = 100 kΩ and Rg = 10 kΩ. The op-amp has 1 MHz gain-bandwidth and 0.5 V/µs slew rate. Output swing is 3.3 V peak-to-peak.\n\n**(a)** What is the DC gain?\n**(b)** What is the closed-loop bandwidth?\n**(c)** What is the full-power bandwidth set by slew rate?\n**(d)** Which limit wins for a 1 V peak sine?",
    hint: "Gain = 1 + Rf/Rg. Closed-loop BW = GBW/gain. Slew limit: SR ≥ 2πfVp.",
    solution:
      "**(a)** 1 + 100/10 = **11** (20.8 dB).\n\n**(b)** 1 MHz / 11 = **90.9 kHz**.\n\n**(c)** f = SR/(2πVp). With Vp = 1.65 V: 0.5 × 10⁶/(2π × 1.65) = **48.2 kHz**.\n\n**(d)** The **slew-rate** limit, at 48 kHz. Below that the output is a clean sine; above it the output becomes a triangle, then a mess, and no amount of gain adjustment helps. This is the classic surprise: the small-signal bandwidth says 90 kHz, the sine looks fine on a signal generator until about 50 kHz, and the datasheet never says 'this is where your sine becomes a triangle'.\n\nFor a 1 V peak (Vp = 0.5 V), the slew limit rises to 159 kHz and the GBW limit wins at 90.9 kHz. The lesson: compute both, take the smaller.",
    refs: ["sedra", "ti_opamps"],
  },
  {
    id: "elec-hw-probe",
    subject: "electrical",
    lesson: "measurement-probing",
    kind: "practice",
    level: "core",
    title: "The probe changes the circuit it measures",
    prompt:
      "A 10× probe is 10 MΩ in parallel with 15 pF. The scope input is 1 MΩ in parallel with 20 pF.\n\n**(a)** What does the circuit see when you touch the probe to a 1 MΩ node?\n**(b)** The ground lead is 10 cm of wire, about 100 nH. With 15 pF, what is the resonant frequency?\n**(c)** Why does that produce ringing on a fast edge, and what is the fix?",
    hint: "The probe and scope loads are in parallel with the node. Resonance: f = 1/(2π√(LC)).",
    solution:
      "**(a)** 10 MΩ || 1 MΩ ≈ **0.91 MΩ**, plus 35 pF of capacitance to ground. On a 1 MΩ node that is a 9% DC error, and at 10 MHz the 35 pF is 455 Ω — the probe is loading the circuit far more than its '10 MΩ' label suggests.\n\n**(b)** f = 1/(2π√(100 nH × 15 pF)) = 1/(2π × 38.7 ns) ≈ **4.1 MHz**.\n\n**(c)** Every fast edge excites that resonance, and you see 4 MHz ringing that is not in the circuit — it is in your measurement. The fix is a spring-tip ground (a few millimetres, so the inductance drops by 20×), a shorter ground clip, or a proper coaxial probe tip. Rule of thumb: the ground lead should be shorter than 1/10 of the fastest edge's electrical length.",
    refs: ["aoe", "sigrok"],
  },

  // ---------------------------------------------------------------- signals
  {
    id: "sig-hw-nyquist",
    subject: "signals",
    lesson: "sampling-quantization",
    kind: "practice",
    level: "core",
    title: "Sample rate, bit depth, and the number nobody quotes",
    prompt:
      "**(a)** What is the minimum sample rate for a 20 MHz signal?\n**(b)** What is the ideal SNR of an 8-bit converter?\n**(c)** A converter measures 60 dB. What is its ENOB?\n**(d)** Why is 'sample at 2× the highest frequency' bad advice in practice?",
    hint: "Nyquist is 2×, but the practical number is 5–10×. ENOB = (SNR − 1.76)/6.02.",
    solution:
      "**(a)** 2 × 20 MHz = **40 MS/s** — the absolute minimum, with an ideal brick-wall anti-alias filter that does not exist.\n\n**(b)** 6.02 × 8 + 1.76 = **49.9 dB**.\n\n**(c)** (60 − 1.76)/6.02 = **9.7 bits**. A 12-bit part that measures 60 dB is really a 9.7-bit part, and the missing 2.3 bits are INL, noise and reference error.\n\n**(d)** Because at exactly 2×, the anti-alias filter has to go from pass to total rejection between the signal and fs/2 — an infinite slope. Real filters need a transition band, so you oversample: 5× gives a decade of room, 10× gives two. The other reason is timing resolution: with 40 MS/s you get one sample every 25 ns, which is not enough to see where an edge actually is.",
    refs: ["ocw6003", "aac_digital"],
  },
  {
    id: "sig-hw-alias",
    subject: "signals",
    lesson: "aliasing",
    kind: "worked",
    level: "core",
    title: "Where the 1.2 kHz tone lands",
    prompt:
      "**(a)** A 1.2 kHz sine is sampled at 1 kHz. What frequency do you reconstruct?\n**(b)** An 8 kHz tone is sampled at 10 kHz. What do you see?\n**(c)** A 60 Hz hum is sampled at 50 Hz. What do you see, and why does it matter for a lock-in measurement?",
    hint: "Fold the frequency back into 0..fs/2 by subtracting multiples of fs until it fits.",
    solution:
      "**(a)** 1200 − 1000 = **200 Hz**. The samples of a 1.2 kHz sine at 1 kHz are identical to those of a 200 Hz sine; the information is gone, and no filter afterwards recovers it.\n\n**(b)** 8000 is above fs/2 = 5000, so fold: 10000 − 8000 = **2 kHz**. You see a 2 kHz tone that does not exist in the circuit.\n\n**(c)** 60 Hz sampled at 50 Hz folds to |60 − 50| = **10 Hz**. Your lock-in measures a slow 10 Hz wobble and reports it as signal, while the actual interference is 60 Hz. This is exactly how a powerline harmonic sneaks through an averaging scheme: if the sample rate is not synchronous with the interference, averaging does not cancel it, it translates it.",
    refs: ["ocw6003", "aac_digital"],
  },
  {
    id: "sig-hw-conv",
    subject: "signals",
    lesson: "convolution",
    kind: "practice",
    level: "core",
    title: "Convolve a pulse with a pulse, and two sequences by hand",
    prompt:
      "**(a)** A rectangular pulse of width T and height A is convolved with itself. What is the shape and the peak?\n**(b)** Convolve the discrete sequences {1, 2, 3} and {1, 1}.\n**(c)** What is x convolved with a single unit impulse?\n**(d)** Why does (a) explain the trapezoid on a scope when a fast edge passes through a slow amplifier?",
    hint: "The convolution of two boxes is a triangle of width 2T. Discrete convolution: flip, shift, multiply, sum.",
    solution:
      "**(a)** A **triangle**, width 2T, peak **A²T** at the centre. The area of the result is the product of the areas, which is the check.\n\n**(b)** Output length is 3 + 2 − 1 = 4: {1, 3, 5, 3}. (1×1, 1×1+2×1, 2×1+3×1, 3×1.)\n\n**(c)** **x, unchanged.** The impulse is the identity of convolution — which is why the impulse response characterises a linear system completely.\n\n**(d)** A finite-bandwidth amplifier has a finite impulse response; convolving a fast edge (a step) with that response gives a rounded edge, and convolving a pulse with it gives a trapezoid whose flat top shrinks as the pulse narrows. When the pulse is shorter than the rise time, the top disappears entirely and you measure the amplifier, not the signal.",
    refs: ["ocw6003", "setosa"],
  },
  {
    id: "sig-hw-dft",
    subject: "signals",
    lesson: "fourier-dft",
    kind: "practice",
    level: "core",
    title: "Bin width, leakage, and the amplitude you report",
    prompt:
      "A 1024-point DFT runs at 1 MS/s.\n\n**(a)** What is the bin width?\n**(b)** A 100 kHz tone falls exactly on a bin. How do you get its amplitude from X[k]?\n**(c)** A 100.5 kHz tone does not. What do you see, and what fixes it?\n**(d)** What does a Hann window cost you?",
    hint: "Bin width is fs/N. For a real sine at a bin centre, amplitude = 2|X[k]|/N.",
    solution:
      "**(a)** 1 MS/s ÷ 1024 = **976.6 Hz** per bin.\n\n**(b)** Amplitude = **2|X[k]|/N** for a real signal, because the energy is split between the positive and negative frequencies. Forget the factor of 2 and every reading is 6 dB low.\n\n**(c)** The energy spreads across neighbouring bins — **spectral leakage** — so the peak reads low and the skirt looks like noise. Fix: use a window, or make the capture an integer number of cycles (synchronous sampling), which is exact and free if you control the source.\n\n**(d)** Amplitude accuracy: a Hann window needs a coherent-gain correction (×2 for a sine at a bin centre) and doubles the width of the main lobe, so two tones 2 kHz apart merge into one. It buys 30 dB or more of sidelobe suppression — the trade is resolution for dynamic range, and it is the same trade as every filter.",
    refs: ["ocw6003", "sigrok"],
  },
  {
    id: "sig-hw-filter",
    subject: "signals",
    lesson: "filters",
    kind: "practice",
    level: "core",
    title: "How many poles to get 60 dB?",
    prompt:
      "An RC low-pass uses 1 kΩ and 100 nF.\n\n**(a)** What is the cutoff?\n**(b)** How much does it attenuate at 10× the cutoff?\n**(c)** How many such stages for 60 dB at that point?\n**(d)** What happens to the cutoff when you cascade them unbuffered?",
    hint: "fc = 1/(2πRC). One pole gives −20 dB per decade. Cascading unbuffered stages changes the time constant.",
    solution:
      "**(a)** 1/(2π × 1 kΩ × 100 nF) = 1/(6.283 × 10⁻⁴) = **1.59 kHz**.\n\n**(b)** One decade above cutoff, one pole gives **−20 dB**.\n\n**(c)** 60/20 = **3 poles**. Real filters are not exactly the asymptotic line (a 3-pole Butterworth is about −57 dB there), so design for 4 if the 60 dB is a requirement rather than a target.\n\n**(d)** Each stage loads the previous one: the first sees R + R of the next, so the cutoff moves down and the response is no longer the product of three identical sections. Buffer between stages, or use a proper active filter topology where the op-amp isolates them — otherwise your calculated cutoff is wrong by a factor of two or three.",
    refs: ["aac_ac", "ocw6003"],
  },
  {
    id: "sig-hw-average",
    subject: "signals",
    lesson: "noise-averaging",
    kind: "worked",
    level: "core",
    title: "From 0 dB to 20 dB, and the trap that stops you",
    prompt:
      "A single trace has SNR = 0 dB. You average N traces that are aligned and identical except for the noise.\n\n**(a)** How many averages for 20 dB?\n**(b)** For 40 dB?\n**(c)** Averaging is stopped by a drift of 1 ns per trace. What does that do, and what is the fix?\n**(d)** Does averaging help a fixed DC offset or a deterministic clock feedthrough?",
    hint: "Averaging reduces random noise by √N. Doubling the averages adds 3 dB.",
    solution:
      "**(a)** You need 20 dB = a factor of 10 in amplitude, so √N = 10 → **N = 100**.\n\n**(b)** 40 dB is a factor of 100 → **N = 10 000**. Every 3 dB costs a doubling, so the last 20 dB costs 100× the first 20.\n\n**(c)** Misalignment smears the signal across bins: the average of a feature that moves is a blur, and the noise reduction stalls or reverses. Fix: trigger on a stable reference (a GPIO edge, a clock), resample on a common timebase, or align in software by cross-correlation before summing.\n\n**(d)** **No.** Averaging removes what is different between traces and keeps what is the same. A DC offset and a clock harmonic are identical every time, so they average to themselves — and they are usually bigger than the signal you want. Averaging is only ever the answer for uncorrelated noise.",
    refs: ["chipwhisperer", "ocw6003"],
  },

  // ---------------------------------------------------------------- devices
  {
    id: "dev-hw-diode",
    subject: "devices",
    lesson: "pn-junction",
    kind: "practice",
    level: "core",
    title: "60 millivolts per decade",
    prompt:
      "A silicon diode drops 0.70 V at 1 mA.\n\n**(a)** What does it drop at 10 mA?\n**(b)** At 100 µA?\n**(c)** What is the power in the diode at 10 mA?\n**(d)** What happens to the drop when the junction heats by 40 °C?",
    hint: "The diode equation gives about 60 mV per decade of current at room temperature, and −2 mV/°C.",
    solution:
      "**(a)** One decade up: 0.70 + 0.060 = **0.76 V**.\n\n**(b)** Two decades down: 0.70 − 0.12 = **0.58 V**.\n\n**(c)** 0.76 V × 10 mA = **7.6 mW** in a tiny junction. That is why a diode used as a shunt reference drifts: it is heating itself.\n\n**(d)** −2 mV/°C × 40 = **−80 mV**, so about 0.68 V. This is the temperature coefficient that makes a plain diode a poor voltage reference and a good temperature sensor. It also explains thermal runaway in paralleled diodes: the one that gets hotter conducts more and gets hotter still, unless each has its own resistor.",
    refs: ["aac_semi", "sedra_diode"],
  },
  {
    id: "dev-hw-mosfet-region",
    subject: "devices",
    lesson: "mosfet-physics",
    kind: "worked",
    level: "core",
    title: "Triode or saturation? The one comparison that decides it",
    prompt:
      "An NMOS has Vth = 1 V and k = 1 mA/V². Vgs = 3 V.\n\n**(a)** What is the overdrive Vov?\n**(b)** At Vds = 0.2 V, which region is it in, and what is Id?\n**(c)** At Vds = 2 V?\n**(d)** Why does a MOSFET in saturation behave like a current source, and what ruins that in a real part?",
    hint: "Compare Vds to Vov. Triode: Id = k(Vov·Vds − Vds²/2). Saturation: Id = k·Vov²/2.",
    solution:
      "**(a)** Vov = 3 − 1 = **2 V**.\n\n**(b)** Vds = 0.2 < Vov = 2, so **triode** (linear). Id = 1 mA/V² × (2 × 0.2 − 0.2²/2) = 1 × (0.4 − 0.02) = **0.38 mA**.\n\n**(c)** Vds = 2 = Vov, so it is at the **edge of saturation**; above that, Id = 1 × 2²/2 = **2 mA** and stays there as Vds rises.\n\n**(d)** In saturation the channel is pinched off, so the drain voltage no longer controls the current — the gate does. That is a current source. Real parts ruin it three ways: channel-length modulation (Id rises with Vds, giving a finite output resistance), subthreshold conduction, and temperature, which drops Vth about 2 mV/°C so the current rises as it heats. A MOSFET current source needs feedback, not hope.",
    refs: ["aac_semi", "sedra"],
  },
  {
    id: "dev-hw-cmos-power",
    subject: "devices",
    lesson: "cmos-power-leakage",
    kind: "practice",
    level: "core",
    title: "Dynamic versus static, and where the crossover is",
    prompt:
      "A core runs at 1.8 V, 100 MHz, with 10 nF of switched capacitance and an activity factor of 0.1. Leakage is 50 µA.\n\n**(a)** Dynamic power?\n**(b)** Static power?\n**(c)** At what frequency do they become equal?\n**(d)** What does a 20 °C rise in temperature do?",
    hint: "P_dyn = αCV²f. Static is V × I_leak. Leakage roughly doubles every 10 °C.",
    solution:
      "**(a)** 0.1 × 10 nF × 1.8² × 100 MHz = 0.1 × 10⁻⁸ × 3.24 × 10⁸ = **32.4 mW**.\n\n**(b)** 1.8 V × 50 µA = **90 µW**.\n\n**(c)** Set αCV²f = 90 µW → f = 90 µW/(0.1 × 10 nF × 3.24) = 90 × 10⁻⁶/3.24 × 10⁻⁹ = **27.8 kHz**. Below that, the chip burns more sitting still than working — which is the entire reason sleep modes exist and why a battery device that idles at 100 MHz still dies in weeks.\n\n**(d)** Leakage doubles twice, about **4×**, to 360 µW. At high temperature a modern process can leak more than it computes, and the loop is positive: hotter → leakier → hotter. That is thermal runaway, and it is why high-temperature parts specify a maximum ambient rather than a typical.",
    refs: ["aac_digital", "aoe_hot"],
  },
  {
    id: "dev-hw-flash",
    subject: "devices",
    lesson: "memory-cells",
    kind: "practice",
    level: "core",
    title: "Endurance arithmetic for a flash log",
    prompt:
      "A NOR flash has 100 000 erase cycles per sector and 64 sectors of 4 KB.\n\n**(a)** A firmware writes 1 KB of settings once a minute, always to the same sector. How long until the sector is worn out?\n**(b)** How does wear leveling change it?\n**(c)** What does a power loss in the middle of an erase leave behind, and how do you survive it?\n**(d)** Why can a flash cell not be overwritten in place?",
    hint: "Count erases, not writes. Flash erase is per sector; programming can only clear bits.",
    solution:
      "**(a)** One erase per write (you must erase before reprogramming), once a minute → 100 000 minutes = **69 days**. The device is dead in ten weeks, and nothing in the datasheet said 'minutes'.\n**(b)** Spread the same writes across 64 sectors: **64 × 69 days ≈ 12 years**. With a log-structured layout (append records, erase the oldest sector when full) you also get power-loss safety, because the newest record is always in an unwritten area.\n**(c)** An interrupted erase leaves the sector in an indeterminate state — some cells erased, some not. Survive it with a journal: write a record with a CRC, treat an invalid CRC as absent, and only erase a sector after its live records have been copied elsewhere. Never erase a sector that holds the only copy of anything.\n**(d)** Programming can only change a 1 to a 0. Restoring a 0 to a 1 requires the erase operation, which acts on a whole sector at once. That asymmetry is the origin of every flash filesystem design.",
    refs: ["kernel_spi_nor", "aac_digital"],
  },

  // ---------------------------------------------------------------- timing
  {
    id: "tim-hw-setup",
    subject: "timing",
    lesson: "setup-hold-metastability",
    kind: "worked",
    level: "hard",
    title: "Build the timing budget, then check hold",
    prompt:
      "A register-to-register path has: clock-to-output 2 ns, combinational logic 4 ns (max) and 1 ns (min), setup 1.5 ns, hold 0.8 ns, and 0.5 ns of clock skew (capture clock arrives later).\n\n**(a)** What is the minimum clock period?\n**(b)** What is the maximum clock frequency?\n**(c)** Does it meet hold?\n**(d)** What does the skew have to do with metastability?",
    hint: "Setup: Tclk ≥ tco + tlogic(max) + tsetup + skew. Hold: tco + tlogic(min) ≥ thold + skew.",
    solution:
      "**(a)** Tclk ≥ 2 + 4 + 1.5 + 0.5 = **8 ns**.\n\n**(b)** 1/8 ns = **125 MHz**. Note that the 1 ns minimum logic delay played no part: setup is a longest-path question.\n\n**(c)** Hold: 2 + 1 = 3 ns against 0.8 + 0.5 = 1.3 ns → **3 ≥ 1.3, it passes** with 1.7 ns of margin. Hold is a shortest-path question, so the minimum delay matters and the maximum does not. If it failed, no clock frequency would fix it.\n\n**(d)** Skew changes how much time the capturing register has after the clock edge. If the capture clock arrives early (negative skew) the data may still be moving when the flop samples it, and the flop can go metastable — its output hovers between 0 and 1 for longer than a clock period and different downstream gates see different values. A synchroniser (two flops in series) does not prevent that, it gives the metastability a full clock period to resolve, which reduces the failure probability to something you can compute an MTBF for.",
    refs: ["harris", "ocw6004"],
  },
  {
    id: "tim-hw-i2c",
    subject: "timing",
    lesson: "bus-timing",
    kind: "practice",
    level: "core",
    title: "Pull-up sizing against the rise-time limit",
    prompt:
      "An I2C bus has 200 pF of capacitance and needs a 300 ns rise time (fast mode).\n\n**(a)** What is the largest pull-up you can use?\n**(b)** What is the smallest, given a 3 mA sink at 0.4 V VOL?\n**(c)** Is 4.7 kΩ in range?\n**(d)** Two devices both start transmitting a 0 at the same moment. What happens?",
    hint: "R_max = t_r/(0.8473 C). R_min = (VDD − VOL)/I_sink.",
    solution:
      "**(a)** R = 300 ns/(0.8473 × 200 pF) = **1.77 kΩ** maximum.\n\n**(b)** (3.3 − 0.4)/3 mA = **967 Ω** minimum.\n\n**(c)** **No.** 4.7 kΩ gives a rise time of 4.7k × 0.8473 × 200p = 796 ns, well over the 300 ns limit. It will often work on a short bench bus and fail on a long one, or at temperature, or with one more device added — the classic intermittent I2C.\n\n**(d)** **Nothing bad**: that is arbitration. Both see the bus low when they expected it high, both back off without corrupting the frame, and the one that drove a 1 loses and retries. It works because I2C is open-drain with a wired-AND bus, and it is why two masters can share a bus at all.",
    refs: ["nxp_i2c"],
  },
  {
    id: "tim-hw-boot",
    subject: "timing",
    lesson: "power-sequencing",
    kind: "practice",
    level: "core",
    title: "The board that boots nine times out of ten",
    prompt:
      "A SoC has a 1.2 V core, a 3.3 V IO rail and a 24 MHz crystal. The rails come up within 1 ms of each other, in either order.\n\n**(a)** What goes wrong when IO rises before core?\n**(b)** What must be true before reset is released?\n**(c)** Why does the failure rate depend on temperature?\n**(d)** Give two fixes.",
    hint: "An input driven above its own supply forward-biases the ESD diodes. Reset must outlast the slowest rail and the oscillator start-up.",
    solution:
      "**(a)** The IO pin sits at 3.3 V while the core rail is 0 V, so current flows through the input's ESD diode into the core rail: the core is **back-powered** through its protection network. That can latch up the die (a parasitic SCR that shorts the rail until power is removed) or simply bring the core up at a voltage where the logic is indeterminate and the boot ROM reads garbage.\n\n**(b)** All rails in tolerance, the crystal oscillating and stable (typically 1–10 ms for a 24 MHz part, longer cold), and the core's PLL locked if the boot clock comes from it. Reset must be held until all of that is true, not just until the rails are up.\n\n**(c)** Oscillator start-up time and PLL lock time both stretch as temperature falls, and the reset supervisor's threshold drifts. A board that boots at 25 °C can fail at 0 °C because reset releases before the clock is running.\n\n**(d)** Sequence the rails with a supervisor that holds reset until all of them are good and the clock is stable, and add a power-good delay with margin. In software, do not trust the first instruction after reset to mean the clocks are ready: poll the PLL lock bit instead of assuming.",
    refs: ["aoe", "coreboot"],
  },

  // ---------------------------------------------------------------- physics
  {
    id: "phys-hw-uncertainty",
    subject: "physics",
    lesson: "uncertainty",
    kind: "practice",
    level: "core",
    title: "Two 1% errors make a 1.41% answer",
    prompt:
      "Resistance is measured as R = V/I, with V = 1.00 V ± 0.01 V and I = 2.00 mA ± 0.02 mA.\n\n**(a)** Give R with its uncertainty.\n**(b)** What is the relative uncertainty, and how does it compare with adding the two errors?\n**(c)** If you average 9 independent readings, by how much does the uncertainty shrink?\n**(d)** The meter's own accuracy is 0.5% of reading. Does that change the answer?",
    hint: "For a quotient, relative uncertainties add in quadrature. Averaging N readings reduces random uncertainty by √N, but not a systematic one.",
    solution:
      "**(a)** R = 1.00/0.002 = **500 Ω**. Relative: 1% from V, 1% from I, combined in quadrature √(0.01² + 0.01²) = **1.41%** → 500 Ω ± **7 Ω**.\n\n**(b)** 1.41%, not 2%. Adding linearly (worst case) gives 2% and is what you should use when you need a guaranteed bound; quadrature is the right combination for independent random errors and is what a lab report means by uncertainty.\n\n**(c)** Random part only: √9 = 3, so 1.41%/3 ≈ **0.47%**. The reading gets better because the noise averages out.\n\n**(d)** **Yes, and it dominates.** A 0.5% systematic error does not average down at all: nine readings still have it. Your final answer is 0.5% (meter) combined with 0.47% (averaged noise) ≈ 0.69%. This is the single most common lab mistake — averaging to make a systematic error look small.",
    refs: ["openstax_phys1", "hyperphysics"],
  },
  {
    id: "phys-hw-decoupling",
    subject: "physics",
    lesson: "energy-power",
    kind: "worked",
    level: "core",
    title: "Why the decoupling capacitor has to be next to the pin",
    prompt:
      "A chip draws a 10 ns current pulse of 0.5 A at 1.2 V. A 100 nF capacitor sits 3 cm away, connected by a trace with 3 nH of inductance.\n\n**(a)** What dV/dt does the capacitor have to supply, and how much does 100 nF droop in 10 ns?\n**(b)** What is the impedance of 3 nH at the equivalent frequency (about 1/(2π × 10 ns) ≈ 16 MHz)?\n**(c)** Which dominates, and what does that mean for placement?\n**(d)** How much energy is in the capacitor at 1.2 V?",
    hint: "I = C dV/dt, so dV = I·dt/C. Impedance of an inductor is 2πfL.",
    solution:
      "**(a)** dV = I·dt/C = 0.5 × 10 × 10⁻⁹/100 × 10⁻⁹ = **50 mV**. That is acceptable on a 1.2 V rail.\n\n**(b)** Z = 2π × 16 MHz × 3 nH = **0.30 Ω**. At 0.5 A that is **150 mV** of drop across the inductance alone, three times the capacitor's own droop.\n\n**(c)** The **trace inductance** dominates. The capacitor is not the problem; the wire to it is. This is why a decoupling cap 3 cm away is nearly useless at these speeds, why the 100 nF goes within a millimetre of the pin, and why the bulk capacitor further away handles only the slower envelope.\n\n**(d)** ½CV² = 0.5 × 100 nF × 1.44 = **72 nJ** — enough for about 120 of those pulses, so a single pulse never empties it. The failure is never the energy, it is the inductance and the loop area.",
    refs: ["aoe", "openstax_phys2"],
  },
  {
    id: "phys-hw-tline",
    subject: "physics",
    lesson: "transmission-lines",
    kind: "practice",
    level: "hard",
    title: "When a wire stops being a wire",
    prompt:
      "A signal has a 1 ns rise time and travels on FR4, where the propagation delay is about 6 ns per metre.\n\n**(a)** How long is the edge, physically?\n**(b)** At what trace length does it start behaving as a transmission line?\n**(c)** A 10 cm stub is left unterminated. What reflection coefficient does its open end present, and what do you see?\n**(d)** The far end is terminated in 50 Ω on a 50 Ω line. What is Γ?",
    hint: "The edge occupies (t_r)/(delay per metre) of board. Treat a trace as a line when its length approaches 1/6 of that.",
    solution:
      "**(a)** 1 ns × 6 ns/m = 0.167 m of board, about **17 cm**.\n\n**(b)** Around a sixth of that, so **3 cm**. Below it, the reflection arrives while the edge is still rising and blends into it; above it, the reflection is a separate event you can see.\n\n**(c)** Γ = (ZL − Z0)/(ZL + Z0) with ZL = ∞ → **+1**: the entire wave reflects in phase, doubling the voltage at the open end. On a scope you see overshoot to nearly 2× the drive, then ringing at the stub's resonant frequency. A 10 cm stub on a 1 ns edge is exactly the case where a clock line rings and an input sees 2.4 V on a 1.8 V rail.\n\n**(d)** Γ = (50 − 50)/(50 + 50) = **0**: no reflection, which is the whole point of a terminated line.",
    refs: ["openstax_phys2", "aoe"],
  },
  {
    id: "phys-hw-shot",
    subject: "physics",
    lesson: "shot-noise",
    kind: "practice",
    level: "core",
    title: "Shot noise in a microamp",
    prompt:
      "A current of 1 µA flows across a junction, measured with a 1 MHz bandwidth.\n\n**(a)** What is the shot-noise current?\n**(b)** What is the signal-to-noise ratio in dB?\n**(c)** How does it scale if you halve the bandwidth?\n**(d)** Compare it with the thermal noise of a 1 kΩ resistor at 300 K in the same bandwidth.",
    hint: "In = √(2qIB) with q = 1.6 × 10⁻¹⁹ C. Thermal noise: Vn = √(4kTRB).",
    solution:
      "**(a)** In = √(2 × 1.6 × 10⁻¹⁹ × 1 × 10⁻⁶ × 1 × 10⁶) = √(3.2 × 10⁻¹⁹) = **5.7 × 10⁻¹⁰ A**, about 0.57 nA.\n\n**(b)** 1 µA against 0.57 nA is a ratio of 1755, which is 20 log10(1755) = **64.9 dB**.\n\n**(c)** Noise current scales as √B, so halving the bandwidth reduces it by √2 and the SNR improves by **1.5 dB**. Bandwidth is the cheapest SNR you will ever buy — and the reason a lock-in amplifier at 1 Hz beats a fast scope at 1 MHz.\n\n**(d)** Thermal noise of 1 kΩ: Vn = √(4 × 1.38 × 10⁻²³ × 300 × 1000 × 10⁶) = √(1.656 × 10⁻¹¹) = **4.07 µV RMS**, which as a current through 1 kΩ is 4.07 nA. So at 1 µA, thermal noise of even a 1 kΩ resistor is **7× larger** than the shot noise. Below about 10 µA, your measurement is thermal-limited, not shot-limited — which is why a transimpedance amplifier's feedback resistor, not the device, sets the noise floor.",
    refs: ["openstax_phys3", "chipwhisperer"],
  },
];