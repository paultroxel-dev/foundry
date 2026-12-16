// Worked examples and practice problems: mathematics, programming, electrical.
// Every item has a hint, a full solution with the arithmetic shown, and a
// pointer to a textbook chapter or a free problem set.

export const PROBLEMS_A = [
  // ---------------------------------------------------------------- mathematics
  {
    id: "math-uaf-length",
    subject: "math",
    lesson: "bases-and-twos-complement",
    kind: "worked",
    level: "core",
    title: "The 6-byte file that asks for 4 GiB",
    prompt:
      "A bootloader reads a 32-bit length field from an image header, then calls `memcpy(dst, payload, len - 8)` because the payload starts after an 8-byte header. The only check is `if (len > FILE_MAX) reject();`.\n\n**(a)** The file is 6 bytes long. What is `len - 8` in 32-bit unsigned arithmetic, in decimal and hex?\n**(b)** Why does adding `if (len < 8) return -1;` have to happen before the subtraction?\n**(c)** The field is declared `int32_t len` instead. Does that fix it?",
    hint:
      "In an unsigned type, subtraction cannot go negative; it wraps to the top of the range. Then think about what `memcpy`'s third parameter is.",
    solution:
      "**(a)** 6 − 8 = −2, which in 32-bit unsigned is 2^32 − 2 = **4,294,967,294**, hex **0xFFFFFFFE**. `memcpy` receives a size of about 4 GiB and reads whatever follows the 6-byte payload in memory, straight into `dst`.\n\n**(b)** The subtraction is evaluated first, so a later comparison sees the already-wrapped value. `len - 8 > FILE_MAX` is a perfectly ordinary check that passes when `len` is 6, because 4,294,967,294 is a legitimate unsigned number. The guard must test the raw `len` before any arithmetic touches it:\n\n```c\nif (len < 8 || len > FILE_MAX) return -1;\nmemcpy(dst, payload, len - 8);\n```\n\n**(c)** No. A signed `int32_t` gives `6 - 8 = -2`, which is correct, but the third argument of `memcpy` is `size_t` (unsigned), so the `-2` is converted at the call: back to 4,294,967,294. The bug moves from the arithmetic to the implicit conversion, which is why the width **and** the signedness of every value in the expression matter.",
    refs: ["csapp2"],
  },
  {
    id: "math-decibels-chain",
    subject: "math",
    lesson: "algebra-logarithms",
    kind: "practice",
    level: "core",
    title: "An 80 dB signal through a probe and a cable",
    prompt:
      "A chip switches a 2 V carrier. The leakage you care about sits 80 dB below it. Your probe divides by 10, and the cable adds 3 dB of loss.\n\n**(a)** What is the leakage amplitude at the chip?\n**(b)** What reaches the scope?\n**(c)** The scope's noise floor is 200 µV RMS. Averaging N traces reduces noise by √N. How many averages until the noise is half the signal?",
    hint:
      "−80 dB relative to a carrier is a factor of 10^(−80/20) in amplitude. 3 dB of loss is a factor of 10^(−3/20) ≈ 0.707 in amplitude.",
    solution:
      "**(a)** Amplitude ratio = 10^(−80/20) = 10^(−4) = 1/10,000. So 2 V × 10⁻⁴ = **200 µV**.\n\n**(b)** Probe: ÷10 → 20 µV. Cable: ×0.707 → **14.1 µV**. The interesting event is now a seventh of the scope's own noise.\n\n**(c)** You need noise ≈ 7 µV (half of 14.1 µV), so a reduction of 200/7 ≈ 28.6×. Since noise falls as √N: N ≈ 28.6² ≈ **820 averages**, so capture about 1,000.\n\nThat is the entire economics of side-channel work: every dB of front-end loss costs you 10× more traces, because N scales with the square of the noise-to-signal ratio.",
    refs: ["lamar_alg", "ocw6002"],
  },
  {
    id: "math-mask-bug",
    subject: "math",
    lesson: "boolean-sets-logic",
    kind: "practice",
    level: "intro",
    title: "Register bits: set, clear, extract, and one precedence bug",
    prompt:
      "A control register `CTRL` has bit 2 = enable, bit 3 = reset, and bits 7:4 = a clock divider.\n\n**(a)** Write the C to set enable and clear reset, touching no other bit.\n**(b)** Write the C to set the divider to 5 without disturbing the rest.\n**(c)** Explain precisely what `if (CTRL & 0x04 == 0)` does, and fix it.\n**(d)** Rewrite `if (!(a && b))` using De Morgan.",
    hint: "Set with |=, clear with &= ~, replace a field by clearing its mask then ORing in a shifted value.",
    solution:
      "**(a)**\n```c\nCTRL |=  (1u << 2);   // enable\nCTRL &= ~(1u << 3);   // clear reset\n```\n\n**(b)** Clear the four-bit field, then OR in the value shifted to its position:\n```c\nCTRL = (CTRL & ~(0xFu << 4)) | (5u << 4);\n```\n`5 << 4` is 0x50, so the field ends up holding 0101.\n\n**(c)** `==` binds tighter than `&`, so it parses as `CTRL & (0x04 == 0)` → `CTRL & 0` → always false. The body never runs, and a compiler will often warn about it (`-Wparentheses`). Fix: `if ((CTRL & 0x04) == 0)`.\n\n**(d)** `!(a && b)` is `!a || !b`. Applied to a mask this is exactly why `~MASK` works: \"not all of these bits\" is \"at least one of them is clear\".",
    refs: ["harris_kmap", "aac_digital"],
  },
  {
    id: "math-impedance-rc",
    subject: "math",
    lesson: "trig-complex",
    kind: "worked",
    level: "core",
    title: "Series R–C impedance at two frequencies",
    prompt:
      "A 1 kΩ resistor in series with a 100 nF capacitor is driven by a 1 V RMS sine at 1 kHz.\n\n**(a)** What is the capacitive reactance?\n**(b)** What is |Z|?\n**(c)** What is the phase angle of the current relative to the voltage?\n**(d)** What current flows?\n**(e)** Repeat (a)–(c) at 100 kHz and explain the difference in one sentence.",
    hint: "X_C = 1/(2πfC). For series R–C, Z = R − jX_C, so |Z| = √(R² + X_C²) and the angle is −atan(X_C/R).",
    solution:
      "**(a)** X_C = 1/(2π · 1000 · 100×10⁻⁹) = 1/(6.283×10⁻⁴) ≈ **1592 Ω**.\n\n**(b)** |Z| = √(1000² + 1592²) = √(1.0×10⁶ + 2.53×10⁶) = √3.53×10⁶ ≈ **1880 Ω**.\n\n**(c)** θ = −atan(1592/1000) = −atan(1.592) ≈ **−57.9°**. The current leads the voltage by 57.9°, which is what \"capacitive\" means.\n\n**(d)** I = 1 V / 1880 Ω ≈ **0.53 mA** RMS.\n\n**(e)** At 100 kHz, X_C = 159 Ω. |Z| = √(10⁶ + 2.5×10⁴) ≈ 1012 Ω, θ ≈ −9°. The capacitor has become almost a wire, so the pair behaves like a 1 kΩ resistor. That is the whole of \"a capacitor passes high frequencies\", and it is why a 100 nF coupling cap chosen at 1 kHz is a dead short at 100 MHz.",
    refs: ["aac_ac", "ocw6002"],
  },
  {
    id: "math-edge-current",
    subject: "math",
    lesson: "calculus-differential",
    kind: "worked",
    level: "core",
    title: "What a 2 ns edge really costs",
    prompt:
      "A 100 pF load is driven from 0 V to 3.3 V in 2 ns.\n\n**(a)** What is the average current during the edge?\n**(b)** What is the peak current if the edge is a straight ramp?\n**(c)** What happens if the same load is driven in 10 ns?\n**(d)** A 10 mH relay coil carrying 100 mA has its current interrupted in 100 ns. What voltage does L·dI/dt predict?",
    hint: "I = C·dV/dt. For (d), dI/dt = 100 mA / 100 ns = 10⁶ A/s.",
    solution:
      "**(a)** I = C·dV/dt = 100×10⁻¹² × 3.3 / 2×10⁻⁹ = **165 mA**.\n\n**(b)** The same 165 mA: a linear ramp has a constant slope, so the current is a flat pulse, not a spike. Real edges are not linear, and the peak in the middle of a real edge is usually higher.\n\n**(c)** 100×10⁻¹² × 3.3 / 10×10⁻⁹ = **33 mA**. Five times slower edge, five times less current. This is the entire argument for slowing GPIO edges when you have an EMC problem.\n\n**(d)** V = L·dI/dt = 10×10⁻³ × (0.1 / 100×10⁻⁹) = 10×10⁻³ × 10⁶ = **10 kV**. The prediction is unphysical because the switch arcs and the coil's own capacitance takes over, but the lesson is real: any interruption of current through an inductance produces a voltage limited only by what is there to clamp it. That is why relays get flyback diodes and why probing a coil can destroy a scope front end.",
    refs: ["lamar_calc", "aoe"],
  },
  {
    id: "math-decoupling-word",
    subject: "math",
    lesson: "calculus-integral",
    kind: "practice",
    level: "core",
    title: "A 1 A pulse, 100 µF, and 20 µs",
    prompt:
      "A 3.3 V rail has 100 µF of bulk decoupling. A load pulls a 1 A pulse for 20 µs, and the regulator cannot respond during that time.\n\n**(a)** How much charge moves?\n**(b)** How far does the rail droop?\n**(c)** How much energy is stored in the capacitor at 3.3 V?\n**(d)** A trace has 400 µV RMS of noise and you need 25 µV to see the signal. How many traces must you average?",
    hint: "Q = I·t, ΔV = Q/C, E = ½CV², and noise falls as √N.",
    solution:
      "**(a)** Q = I·t = 1 A × 20×10⁻⁶ s = **20 µC**.\n\n**(b)** ΔV = Q/C = 20×10⁻⁶ / 100×10⁻⁶ = **0.2 V**. A 3.3 V rail dropping to 3.1 V for 20 µs will brown out a flash write or reset a part with a tight UVLO.\n\n**(c)** E = ½CV² = 0.5 × 100×10⁻⁶ × 3.3² = 0.5 × 100×10⁻⁶ × 10.89 ≈ **545 µJ**.\n\n**(d)** 400/25 = 16, so N = 16² = **256 traces**. Note this only works if the traces are time-aligned; averaging misaligned traces smears the signal and never converges.",
    refs: ["openstax_calc1", "ocw6002"],
  },
  {
    id: "math-least-squares-fit",
    subject: "math",
    lesson: "linear-algebra",
    kind: "practice",
    level: "hard",
    title: "Fit a leakage model to three points",
    prompt:
      "You model leakage as proportional to Hamming weight. Three captures give measured peaks of **0.11, 0.19, 0.31** for weights **1, 2, 3**.\n\n**(a)** Fit y = a·w + b by least squares.\n**(b)** What would the model predict for weight 4?\n**(c)** What does the residual tell you about whether this model is right?",
    hint: "For a single predictor: a = Σ(w−w̄)(y−ȳ) / Σ(w−w̄)², then b = ȳ − a·w̄.",
    solution:
      "**(a)** w̄ = 2, ȳ = (0.11 + 0.19 + 0.31)/3 = 0.2033.\n\nΣ(w−w̄)(y−ȳ) = (−1)(−0.0933) + (0)(−0.0133) + (1)(0.1067) = 0.0933 + 0 + 0.1067 = **0.2**\nΣ(w−w̄)² = 1 + 0 + 1 = **2**\n\na = 0.2/2 = **0.1**; b = 0.2033 − 0.1·2 = **0.0033**.\nSo **y ≈ 0.1·w + 0.003**.\n\n**(b)** y(4) = 0.1·4 + 0.003 = **0.403**.\n\n**(c)** The residuals are +0.0067, −0.0133, +0.0067 — a few percent, and not growing with w. That is consistent with the model. If the residuals bent into a curve, the leakage would not be linear in weight, and you would try a different model (Hamming distance, or a bit-by-bit model) before blaming the noise.",
    refs: ["lamar_la", "ocw1806"],
  },
  {
    id: "math-traces-needed",
    subject: "math",
    lesson: "statistics-inference",
    kind: "worked",
    level: "hard",
    title: "How many traces for a correlation of 0.06",
    prompt:
      "You have 256 key guesses. The correct guess correlates at r = 0.06. Correlations computed from N traces of pure noise have a standard error of about 1/√N.\n\n**(a)** How many traces before 0.06 is four standard errors above zero?\n**(b)** You can average 4 aligned traces per capture. Does the number of *raw traces* change?\n**(c)** Why is \"the highest correlation wins\" not a valid rule?",
    hint: "Set 1/√N = r/4. For (b), averaging 4 traces cuts noise by √4 = 2.",
    solution:
      "**(a)** 1/√N = 0.06/4 = 0.015 → √N = 66.7 → N ≈ **4,400 traces**.\n\n**(b)** Averaging 4 traces cuts the noise by 2, which doubles the effective correlation to 0.12. Then 1/√N = 0.12/4 = 0.03 → N ≈ 1,100 **averaged** traces, i.e. 4,400 raw traces. The raw count is unchanged; what you bought is 4× fewer alignment, storage and analysis operations. Averaging reduces *variance per stored trace*, it does not create information.\n\n**(c)** With 256 guesses the maximum of 256 noise samples is around 2.5–3 standard errors even when nothing is there. \"Highest\" always exists. What you need is for the correct guess to be an **outlier** relative to the distribution of the 255 wrong ones, and for that outlier to grow as you add traces.",
    refs: ["openstax_stats", "chipwhisperer"],
  },
  {
    id: "math-rsa-toy",
    subject: "math",
    lesson: "modular-arithmetic",
    kind: "practice",
    level: "core",
    title: "A toy RSA key, by hand",
    prompt:
      "Take p = 61, q = 53, e = 17.\n\n**(a)** What are n and φ(n)?\n**(b)** Find d.\n**(c)** Encrypt m = 65.\n**(d)** A single faulty signature leaks the key: given a correct signature s and a faulty one s′, what one operation recovers a factor of n, and why?",
    hint: "φ = (p−1)(q−1). d is the inverse of e mod φ. For (d), think about what a faulty exponentiation produces modulo p but not modulo q.",
    solution:
      "**(a)** n = 61 × 53 = **3233**; φ(n) = 60 × 52 = **3120**.\n\n**(b)** 17d ≡ 1 (mod 3120). Since 17 × 2753 = 46,801 = 15 × 3120 + 1, **d = 2753**.\n\n**(c)** c = 65^17 mod 3233. Square-and-multiply gives **2790** (and 2790^2753 mod 3233 = 65, which is the check worth doing).\n\n**(d)** A glitch during the exponentiation corrupts one of the two half-computations, so s′ is wrong mod p but right mod q (or the reverse). Then s′^e − m ≡ 0 mod q but not mod p, so **gcd(s′^e − m, n)** returns the factor q. One wrong answer, one GCD, key gone — the reason RSA signatures are computed with a verification step and why fault injection targets signature code.",
    refs: ["crypto101", "nist_aes"],
  },
  {
    id: "math-entropy-word",
    subject: "math",
    lesson: "information-entropy",
    kind: "practice",
    level: "intro",
    title: "Diceware versus a six-digit PIN",
    prompt:
      "A passphrase is four words drawn uniformly from a 7,776-word list. A PIN is six digits.\n\n**(a)** How many bits of entropy does each have?\n**(b)** At 10¹⁰ guesses per second against a fast hash, how long does each last?\n**(c)** The passphrase is stored with a KDF that costs 100,000 iterations. Now how long?\n**(d)** What does that tell you about where to spend effort?",
    hint: "Bits = log2(number of equally likely options). Time = 2^bits / guesses per second.",
    solution:
      "**(a)** log2(7776) = 12.93 bits per word, so 4 words = **51.7 bits** (about 3.6×10¹⁵ combinations). A six-digit PIN is 10⁶ = **19.9 bits**.\n\n**(b)** Passphrase: 3.6×10¹⁵ / 10¹⁰ ≈ 3.6×10⁵ s ≈ **4.2 days**. PIN: 10⁶ / 10¹⁰ = 10⁻⁴ s.\n\n**(c)** The KDF divides the attacker's rate by 100,000: 3.6×10¹⁵ / 10⁵ ≈ 3.6×10¹⁰ s ≈ **1,140 years**.\n\n**(d)** The passphrase was already 10⁹ times harder than the PIN; the KDF multiplied that by another 10⁵. Length and uniformity buy orders of magnitude that a slow hash can only multiply, never substitute for — and neither helps if the secret leaks through a side channel instead of a guess.",
    refs: ["crypto101"],
  },

  // ---------------------------------------------------------------- programming
  {
    id: "prog-int-conversions",
    subject: "programming",
    lesson: "types-and-overflow",
    kind: "worked",
    level: "intro",
    title: "Four conversions that surprise people",
    prompt:
      "On a 32-bit `int` machine:\n\n**(a)** `int8_t v = 200;` — what is `v`?\n**(b)** `uint8_t u = 200; if (u < 0) ...` — does the branch run?\n**(c)** `int8_t w = -56; int x = w; unsigned y = w;` — values of x and y?\n**(d)** `abs(INT_MIN)` — what does it return, and why?",
    hint: "200 does not fit in a signed byte. Integer promotion widens to int and sign-extends. Two's complement has one more negative value than positive.",
    solution:
      "**(a)** 200 = 0xC8, whose top bit is set, so as `int8_t` it is **−56**. The assignment is implementation-defined conversion, not an error.\n\n**(b)** No. `u` is unsigned; `u < 0` is always false, and GCC/Clang warn with `-Wtype-limits`. Use `u == 0` for emptiness.\n\n**(c)** `x = −56` (sign extension: 0xFFFFFFC8). `y = 4294967240` — the same bits, read as unsigned. This is the bug where a negative error code becomes a huge buffer length.\n\n**(d)** It returns `INT_MIN` unchanged (and is undefined behaviour, because −INT_MIN is not representable). The range is asymmetric: −2,147,648 to 2,147,647. Code that does `if (abs(err) > limit)` can be bypassed with exactly one input.",
    refs: ["csapp2", "beej"],
  },
  {
    id: "prog-pointer-arithmetic",
    subject: "programming",
    lesson: "pointers-and-arrays",
    kind: "worked",
    level: "intro",
    title: "Pointer arithmetic in units of the element",
    prompt:
      "```c\nuint32_t a[8];\nuint32_t *p = a + 3;\n```\n\n**(a)** `p - a`?\n**(b)** `(char *)p - (char *)a`?\n**(c)** Which element does `*(p + 2)` read?\n**(d)** `sizeof(a) / sizeof(a[0])`?\n**(e)** What is `p[-1]`?",
    hint: "Pointer arithmetic scales by sizeof(*p). Casting to char* removes the scaling.",
    solution:
      "**(a)** **3** — the difference of two `uint32_t *` is a count of elements.\n\n**(b)** 3 × 4 = **12** bytes. Same address, different units; this is why a cast before subtracting changes the answer by a factor of the element size.\n\n**(c)** Index 3 + 2 = **a[5]**.\n\n**(d)** 32/4 = **8**. This is correct only inside the scope where `a` is an array; once `a` decays to a pointer in a function parameter, the expression silently returns 1.\n\n**(e)** **a[2]** — negative indices are legal as long as the result stays inside the object. `p[-1]` is defined; `a[-1]` is not, and it is the read that produces the interesting crash.",
    refs: ["krc", "csapp3"],
  },
  {
    id: "prog-struct-padding",
    subject: "programming",
    lesson: "structs-endianness",
    kind: "practice",
    level: "core",
    title: "Padding, offsets, and a byte order",
    prompt:
      "On 32-bit ARM with 4-byte alignment:\n\n```c\nstruct hdr { uint8_t tag; uint32_t len; uint16_t crc; };\n```\n\n**(a)** What are the offsets of each field and `sizeof(struct hdr)`?\n**(b)** A capture shows the first four bytes `78 56 34 12`. What is the 32-bit word in hex if the bus is little-endian, and if it is big-endian?\n**(c)** Why is `memcmp()` on a struct a bad idea?",
    hint: "Each field starts at a multiple of its own alignment. Little-endian stores the least significant byte first.",
    solution:
      "**(a)** tag at 0; three bytes of padding; len at 4; crc at 8; two bytes of tail padding so the struct's size is a multiple of 4. **sizeof = 12**, not 7. Reordering to `{uint32_t len; uint16_t crc; uint8_t tag;}` gives 8.\n\n**(b)** Little-endian: **0x12345678** (last byte is most significant). Big-endian: **0x78563412**. Same four bytes on the wire, two different numbers — which is exactly why a protocol spec must state its byte order and why `ntohl()` exists.\n\n**(c)** Padding bytes are never initialised, so two logically identical structs can differ in those bytes and compare unequal. Compare fields, or zero the struct with `memset` first and know that the padding still is not part of the ABI.",
    refs: ["csapp2", "beej"],
  },
  {
    id: "prog-bitfield-math",
    subject: "programming",
    lesson: "bit-manipulation",
    kind: "practice",
    level: "core",
    title: "Field packing and popcount",
    prompt:
      "A register has a 4-bit field at bits 7:4, currently holding 0x3, and bit 0 is a busy flag set to 1.\n\n**(a)** Write the C that sets the field to 0xA and leaves everything else alone.\n**(b)** What is the register value afterwards (all other bits zero)?\n**(c)** How many bits are set in 0xB6?\n**(d)** What does `x & (x - 1)` do, and where is that useful?",
    hint: "(a) mask, clear, shift, or. (d) try it on 0b10110000.",
    solution:
      "**(a)**\n```c\nREG = (REG & ~(0xFu << 4)) | (0xAu << 4);\n```\n\n**(b)** 0xA << 4 = 0xA0, plus the busy bit → **0xA1**.\n\n**(c)** 0xB6 = 1011 0110 → **5 bits** set (1+0+1+1+0+1+1+0).\n\n**(d)** It clears the lowest set bit: 0xB0 (1011 0000) → 0xA0 (1010 0000). Looping it counts set bits in as many iterations as there are ones, and `x & (x-1)) == 0` tests for a power of two. The related `x & -x` isolates the lowest set bit, which is how bitmaps and allocators find the first free slot.",
    refs: ["csapp2", "aac_digital"],
  },
  {
    id: "prog-read-asm",
    subject: "programming",
    lesson: "reading-assembly",
    kind: "worked",
    level: "hard",
    title: "Read a five-instruction function",
    prompt:
      "```asm\nldr  r0, [r1, #4]\nlsls r0, r0, #2\nadds r0, r0, r2\nldr  r0, [r0]\nbx   lr\n```\n\n`r1` is a pointer to a struct, `r2` is a byte offset from the caller. **(a)** What C expression is this? **(b)** Why the shift? **(c)** What goes wrong if the field at +4 is attacker-controlled?",
    hint: "The shift by 2 multiplies by 4, the size of a 32-bit element. `ldr r0,[r0]` then dereferences the computed address.",
    solution:
      "**(a)** Roughly:\n```c\nreturn *(uint32_t *)(*(uint32_t *)((char *)base + 4) + offset);\n```\nIt loads a base pointer from the struct, adds a caller-supplied offset, and dereferences it — an array or vtable lookup.\n\n**(b)** `lsls r0, r0, #2` scales an index by 4 so the byte offset lands on a 32-bit element boundary. Compilers emit this for `table[i]`; if the index is a byte offset already, the shift is a bug the compiler did not write.\n\n**(c)** The address is computed from data, with no bounds check in sight. A value at +4 that the attacker can influence turns the load into an arbitrary read, and if the loaded value is later called, an arbitrary call. When you see `ldr` after an `add` with a shifted register, look for the missing comparison.",
    refs: ["csapp3", "ost2"],
  },
  {
    id: "prog-cpa-script",
    subject: "programming",
    lesson: "python-analysis",
    kind: "practice",
    level: "hard",
    title: "Write the correlation loop, then judge the answer",
    prompt:
      "You have `traces` as an array of shape (N, S) and a leakage model `model` of shape (N,) for one key guess.\n\n**(a)** Write the numpy that correlates the model against every sample column at once.\n**(b)** The best correlation is 0.03 with N = 500. Is it real? Justify with a number.\n**(c)** What do you do next?",
    hint: "Centre both, then a matrix-vector product. The standard error of a correlation from noise is about 1/√N.",
    solution:
      "**(a)**\n```python\nm = model - model.mean()\nm = m / m.std()\nt = traces - traces.mean(axis=0)\nt = t / t.std(axis=0)\nr = (t * m[:, None]).mean(axis=0)      # one value per sample\nbest = int(np.argmax(np.abs(r)))\n```\n\n**(b)** Standard error ≈ 1/√500 ≈ **0.045**. A correlation of 0.03 is *below* one standard error, so it is indistinguishable from noise. Worse, you took the maximum over S samples, so the expected maximum of pure noise is several times 0.045 — around 0.15 for a few hundred samples.\n\n**(c)** Do not add a prettier plot. Add traces (correlation grows as √N), align them (misalignment destroys correlation faster than noise does), and check that the peak is an outlier against the 255 wrong-key peaks at the same sample. If it does not grow with N, it is not the key.",
    refs: ["chipwhisperer", "openstax_stats"],
  },
  {
    id: "prog-volatile",
    subject: "programming",
    lesson: "embedded-c",
    kind: "practice",
    level: "core",
    title: "Why the polling loop vanished",
    prompt:
      "```c\n#define STATUS (*(volatile uint32_t *)0x40000004)\nwhile (!(STATUS & 0x1)) { }\n```\n\n**(a)** What happens to the loop if `volatile` is removed and `-O2` is used?\n**(b)** Why is `volatile` not a substitute for a memory barrier when the register is shared with an interrupt?\n**(c)** A variable written in an ISR and read in `main` — what must be declared `volatile`, and what does that not protect you from?",
    hint: "Without volatile the compiler may hoist the load out of the loop. Volatile forces the access, not the ordering.",
    solution:
      "**(a)** The compiler is allowed to assume memory does not change on its own, so it loads `STATUS` once and, if the bit is clear, turns the loop into `for(;;);` — or deletes it entirely if the result is unused. The device never finishes booting and the debugger shows a hang that is not in your code.\n\n**(b)** `volatile` guarantees each access happens in program order relative to *other volatile accesses*; it does not stop the CPU or compiler reordering ordinary memory operations around it. On a multi-core part or with a DMA engine, use `atomic_thread_fence`, a barrier intrinsic, or the vendor's `__DSB()`.\n\n**(c)** The flag must be `volatile` (or `atomic`), because otherwise the read in `main` may be cached in a register forever. It still does not make a multi-byte structure consistent: an ISR updating a 32-bit index and a 64-bit timestamp can be caught halfway. Use a seqlock or disable the interrupt around the read.",
    refs: ["beej", "ost2"],
  },

  // ---------------------------------------------------------------- electrical
  {
    id: "elec-battery-life",
    subject: "electrical",
    lesson: "charge-voltage-current",
    kind: "worked",
    level: "intro",
    title: "How long a 2,000 mAh bank actually lasts",
    prompt:
      "A device draws 18 mA continuously and, every 100 ms, a 120 mA burst lasting 5 ms. The bank is 2,000 mAh at 3.7 V, and the boost converter is 85% efficient at 5 V out.\n\n**(a)** What is the average current at 3.7 V?\n**(b)** How long does the bank last?\n**(c)** How much charge does one burst move?",
    hint: "Average current = DC + burst × duty cycle. Convert mAh to coulombs if you want to check the units.",
    solution:
      "**(a)** Duty cycle = 5/100 = 0.05. Average = 18 mA + 120 mA × 0.05 = 18 + 6 = **24 mA** at the battery.\n\n**(b)** 2,000 mAh / 24 mA ≈ **83 hours**. Apply the converter: if the 24 mA figure is already measured at the battery, the 85% is inside it; if it is the load current at 5 V, divide by 0.85 first → 28 mA → 71 hours. Always state which side of the converter you measured.\n\n**(c)** Q = I·t = 0.120 A × 0.005 s = **600 µC** per burst, 10 bursts a second → 6 mC/s = 6 mA of average current, which is the same 6 mA the duty cycle gave. That cross-check is worth doing every time: charge per second *is* current.",
    refs: ["aac_dc"],
  },
  {
    id: "elec-divider-design",
    subject: "electrical",
    lesson: "resistance-power",
    kind: "worked",
    level: "core",
    title: "Design a 12 V to 3.3 V divider for an ADC",
    prompt:
      "You need to monitor a 12 V rail with a 3.3 V ADC whose input draws up to 10 µA. Target about 100 µA of divider current at 12 V.\n\n**(a)** Pick R1 (top) and R2 (bottom).\n**(b)** What is the divider's Thevenin resistance?\n**(c)** What error does the 10 µA of input current cause?\n**(d)** How much power does R1 dissipate?",
    hint: "R2 ≈ Vout/I. R1 ≈ (Vin − Vout)/I. Thevenin resistance of a divider is R1∥R2.",
    solution:
      "**(a)** R2 = 3.3 V / 100 µA = **33 kΩ**. R1 = (12 − 3.3)/100 µA = 87 kΩ → nearest E12 value **82 kΩ**. Check: Vout = 12 × 33/(82 + 33) = 12 × 0.287 = **3.44 V**. Slightly high for a 3.3 V ADC, so scale up: R2 = 27 kΩ, R1 = 82 kΩ gives 12 × 27/109 = **2.97 V**, safely inside range with headroom.\n\n**(b)** Rth = R1∥R2 = (82 × 27)/(82 + 27) = **20.3 kΩ**.\n\n**(c)** The 10 µA flows through Rth: ΔV = 10 µA × 20.3 kΩ = **203 mV**, about 7% of reading. That is why a divider feeding an ADC is either buffered with an op-amp or made much lower impedance (at the cost of standing current).\n\n**(d)** P = V²/R = (12 − 2.97)² / 82 kΩ = 81.6/82,000 ≈ **1 mW**. A 0402 resistor handles that easily; the design pressure here is accuracy and standing current, not heat.",
    refs: ["aac_dc", "ocw6002"],
  },
  {
    id: "elec-probe-loading",
    subject: "electrical",
    lesson: "thevenin-loading",
    kind: "worked",
    level: "core",
    title: "The probe that changed the circuit",
    prompt:
      "A 100 kΩ / 100 kΩ divider sits across 5 V. You measure the midpoint with a 1 MΩ scope input, then with a 10 MΩ probe.\n\n**(a)** What is the unloaded voltage?\n**(b)** What does each instrument read?\n**(c)** Express each as a percentage error.\n**(d)** What is the general rule?",
    hint: "Replace the divider with its Thevenin equivalent: Vth = 2.5 V, Rth = 50 kΩ. Then it is a divider between Rth and the meter.",
    solution:
      "**(a)** 5 × 100/200 = **2.5 V**.\n\n**(b)** Thevenin: Vth = 2.5 V, Rth = 50 kΩ.\n- 1 MΩ: 2.5 × 1/(1 + 0.05) = **2.381 V**\n- 10 MΩ: 2.5 × 1/(1 + 0.005) = **2.488 V**\n\n**(c)** −4.8% and −0.5%. The 1 MΩ meter reads 5% low, which is larger than most tolerances you were trying to measure.\n\n**(d)** An instrument is a resistor in parallel with your circuit. Keep the instrument's input impedance at least 100× the source resistance — 10 MΩ against 50 kΩ is 200×, hence the 0.5%. This is the same calculation that says a 10× probe loads a 50 Ω node badly, and the same one behind \"the circuit worked until I attached the logic analyser\".",
    refs: ["aoe", "ocw6002"],
  },
  {
    id: "elec-decoupling-value",
    subject: "electrical",
    lesson: "capacitance",
    kind: "practice",
    level: "core",
    title: "Size the decoupling cap from a current spike",
    prompt:
      "An MCU draws a 40 mA spike for 5 ns when a driver switches. The rail may droop by at most 20 mV.\n\n**(a)** What capacitance holds the droop to 20 mV?\n**(b)** Why does a 100 nF part in a 0402 package often do better than a 10 µF electrolytic here?\n**(c)** What does the answer change to if the spike lasts 5 µs instead?",
    hint: "ΔV = I·t/C, so C = I·t/ΔV. For (b), think about ESR and ESL.",
    solution:
      "**(a)** C = (0.040 × 5×10⁻⁹) / 0.020 = 2×10⁻⁷/0.02 = **10 nF**. Tiny, which is why a 100 nF is generous for this spike.\n\n**(b)** At 5 ns the impedance that matters is not capacitance but the loop: a 10 µF electrolytic has hundreds of nH of ESL and an ohm of ESR, so its impedance bottoms out around 100 kHz–1 MHz and *rises* above that. A 0402 ceramic has sub-nH ESL and a few mΩ ESR, so it is still a capacitor at 100 MHz. Bulk and bypass caps are not interchangeable; you need both, placed for different frequency ranges.\n\n**(c)** C = (0.040 × 5×10⁻⁶)/0.020 = **10 µF**. Long spikes are a charge problem (bulk), short spikes are an impedance problem (bypass). That single distinction decides which capacitor goes where.",
    refs: ["aoe", "aac_semi"],
  },
  {
    id: "elec-clamp-resistor",
    subject: "electrical",
    lesson: "diodes-esd",
    kind: "practice",
    level: "core",
    title: "A 12 V signal into a 3.3 V pin",
    prompt:
      "A 12 V industrial signal must feed a 3.3 V GPIO protected by a clamp diode that conducts at 3.6 V. You want at most 2 mA through the clamp.\n\n**(a)** What series resistor?\n**(b)** How much power does it dissipate at 12 V?\n**(c)** What happens at 24 V, and what do you do about it?\n**(d)** Why is the clamp diode's own leakage a problem at high temperature?",
    hint: "R = (Vin − Vclamp)/I. Remember the resistor sees the full voltage difference.",
    solution:
      "**(a)** R = (12 − 3.6)/2 mA = 8.4/0.002 = **4.2 kΩ** → use 4.3 kΩ. Current becomes 8.4/4300 = 1.95 mA.\n\n**(b)** P = V²/R = (12 − 3.6)²/4300 = 70.6/4300 ≈ **16 mW**. Fine in 0603.\n\n**(c)** At 24 V the current doubles to about 4.7 mA and the dissipation to 97 mW — still survivable for the resistor, but now check the diode's rating and the GPIO's absolute maximum. For anything industrial, use an optocoupler or a proper level shifter instead of a resistor and a hope.\n\n**(d)** Diode leakage roughly doubles every 10 °C. A clamp that leaks nanoamps at 25 °C can leak microamps at 85 °C, which fights the pull-up, corrupts a high-impedance node, and can even phantom-power the board through the protection diode. This is the mechanism behind \"it works cold and fails in the enclosure\".",
    refs: ["sedra_diode", "aac_semi"],
  },
  {
    id: "elec-opamp-gain",
    subject: "electrical",
    lesson: "opamps",
    kind: "worked",
    level: "core",
    title: "Gain 50 for a power trace, and the bandwidth you lost",
    prompt:
      "A shunt amplifier uses a non-inverting stage with Rf = 49.9 kΩ, Rg = 1 kΩ. The op-amp has 10 MHz gain–bandwidth product.\n\n**(a)** What is the closed-loop gain?\n**(b)** With a 20 mV input, what is the output?\n**(c)** What is the closed-loop bandwidth?\n**(d)** A 1 µs edge has content to about 350 kHz. Is this amplifier fast enough, and what would you change?",
    hint: "Non-inverting gain = 1 + Rf/Rg. Closed-loop bandwidth = GBW / gain.",
    solution:
      "**(a)** G = 1 + 49.9/1 = **50.9** (≈ 34 dB).\n\n**(b)** 20 mV × 50.9 = **1.02 V**.\n\n**(c)** BW = 10 MHz / 50.9 ≈ **196 kHz**. Gain and bandwidth trade exactly: the product is constant.\n\n**(d)** No. 350 kHz is above 196 kHz, so the edge is attenuated and the corner is smeared — you would be measuring your amplifier, not the target. Fixes in order of preference: a faster op-amp (100 MHz GBW gives 2 MHz closed loop), lower gain per stage (two stages of 7), or accept the bandwidth and only look at low-frequency leakage. The same arithmetic explains why a 10× probe on a 100 MHz scope is a 100 MHz probe while a 1× setting is a 6 MHz one.",
    refs: ["sedra", "ti_opamps"],
  },
  {
    id: "elec-rc-bandwidth",
    subject: "electrical",
    lesson: "ac-impedance",
    kind: "practice",
    level: "core",
    title: "A 100 pF load on a 1 kΩ source",
    prompt:
      "A 1 kΩ source resistance drives a 100 pF load (a probe, a cable, a gate).\n\n**(a)** What is the −3 dB corner?\n**(b)** What is the attenuation at 10 MHz in dB?\n**(c)** What rise time does that corner imply?\n**(d)** What happens to a 10 MHz square wave?",
    hint: "fc = 1/(2πRC). |H| = 1/√(1+(f/fc)²). Rise time ≈ 0.35/fc.",
    solution:
      "**(a)** fc = 1/(2π × 1000 × 100×10⁻¹²) = 1/(6.283×10⁻⁷) ≈ **1.59 MHz**.\n\n**(b)** f/fc = 6.29, |H| = 1/√(1 + 39.6) = 0.157 → 20·log10(0.157) = **−16 dB**.\n\n**(c)** tr ≈ 0.35/1.59 MHz ≈ **220 ns**.\n\n**(d)** A 10 MHz square wave has a 100 ns period, so a 220 ns rise time never gets there: what you see is a rounded triangle of roughly 0.16 amplitude with the harmonics gone. Nothing is wrong with the source; the 100 pF and the 1 kΩ have filtered it. Every \"the clock looks like a sine\" mystery is this calculation.",
    refs: ["aac_ac", "ocw6002"],
  },
  {
    id: "elec-scope-probe",
    subject: "electrical",
    lesson: "measurement-probing",
    kind: "practice",
    level: "hard",
    title: "Why a 10× probe needs a compensation capacitor",
    prompt:
      "A passive 10× probe is 9 MΩ in series with the scope's 1 MΩ, and presents about 15 pF at the tip. The scope input is 1 MΩ in parallel with 15 pF.\n\n**(a)** What is the DC division ratio, and why 9 MΩ?\n**(b)** At 10 MHz, what is the impedance of 15 pF?\n**(c)** Why does the probe have a trim capacitor, and what do you see when it is misadjusted?\n**(d)** What is the loading on a 1 kΩ node at 100 MHz?",
    hint: "At DC the capacitors do nothing, so it is a resistive divider. At high frequency the capacitive divider dominates.",
    solution:
      "**(a)** 1 MΩ/(9 MΩ + 1 MΩ) = **1/10**. The 9 MΩ is chosen so the total is 10 MΩ — a load the circuit can tolerate, and a round number to divide by.\n\n**(b)** X_C = 1/(2π × 10⁷ × 15×10⁻¹²) = 1/(9.42×10⁻⁴) ≈ **1.06 kΩ**. The capacitor is a far smaller impedance than the 1 MΩ resistor, so at RF the divider is set by capacitance, not resistance.\n\n**(c)** The trim capacitor across the 9 MΩ makes the *capacitive* ratio equal the resistive ratio (1:10) at every frequency. If it is too small the probe under-compensates and a square wave shows rounded corners; too large and it overshoots with a spike on each edge. You adjust it on the scope's 1 kHz calibration square until the top is flat — that is what the little screw is for.\n\n**(d)** 15 pF at 100 MHz is 106 Ω, which is in parallel with a 1 kΩ node: about 10% loading and a visible phase shift. This is why fast probing uses active probes with 1 pF or less, and why \"I probed it and the signal got worse\" is a measurement artefact, not a fault.",
    refs: ["aoe", "ocw6002"],
  },
];