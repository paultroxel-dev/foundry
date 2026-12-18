// Graded checkpoints: short question sets per course plus one bench exam.
// Every question has one defensible answer and an explanation, because the
// explanation is the part that teaches.

const Q = (q, options, answer, why) => ({ q, options, answer, why });

export const CHECKPOINTS = [
  {
    id: "signals",
    courseId: "signals",
    title: "Signals, Sampling & ODEs",
    pass: 0.7,
    questions: [
      Q(
        "A 10 kΩ resistor charges a 100 nF capacitor. What is the time constant?",
        ["100 µs", "1 ms", "10 ms", "100 ms"],
        1,
        "τ = RC = 10 000 × 100e-9 = 1 ms. One τ is 63 % of the way there, five is settled."
      ),
      Q(
        "A firmware loop steps an RC filter with forward Euler. It starts oscillating even though the circuit is fine. What is the cause?",
        [
          "The capacitor is the wrong value",
          "The step size exceeds twice the time constant",
          "The ADC is saturating",
          "Float precision is too low"
        ],
        1,
        "Forward Euler is conditionally stable: with dt/tau above 2 the update overshoots and diverges. The exponential form cannot blow up."
      ),
      Q(
        "You correlate 1000 power traces against a leakage guess. Roughly where does pure noise sit?",
        ["0.001", "0.03", "0.3", "0.6"],
        1,
        "The noise floor is about 1/sqrt(N) = 1/31.6 ≈ 0.03. A real peak has to rise above that, not above zero."
      ),
    ],
  },
  {
    id: "circuits",
    courseId: "circuits",
    title: "Circuit Analysis for Attackers",
    pass: 0.7,
    questions: [
      Q(
        "A 10x passive probe has 15 pF at the tip. Roughly what impedance does that capacitance present at 100 MHz?",
        ["10 MΩ", "10 kΩ", "106 Ω", "1 Ω"],
        2,
        "Xc = 1/(2πfC) ≈ 106 Ω at 100 MHz. The 10 MΩ only holds at DC, which is why fast measurements need low-capacitance probes."
      ),
      Q(
        "You measure a 1 MΩ node with a 10 MΩ probe. Roughly how much error does loading introduce?",
        ["0.1 %", "1 %", "9 %", "50 %"],
        2,
        "The probe sits in parallel: 10/11 of the open-circuit voltage, so about 9 % low. The 100x rule is what keeps this small."
      ),
      Q(
        "A scope has a 100 MHz bandwidth. What rise time does it impose on the measurement?",
        ["0.35 ns", "3.5 ns", "35 ns", "350 ns"],
        1,
        "tr ≈ 0.35/BW = 3.5 ns. Combine it with the signal's own rise time by root-sum-square, not by addition."
      ),
    ],
  },
  {
    id: "cfw",
    courseId: "cfw",
    title: "C for Firmware",
    pass: 0.7,
    questions: [
      Q(
        "A large global array initialised to zero costs image space how?",
        ["Full size in flash and RAM", "RAM only, no flash cost", "Flash only", "Neither"],
        1,
        "It lives in .bss: startup code clears it, so the image carries a size, not the bytes. Initialise it to non-zero and it moves to .data, which costs twice."
      ),
      Q(
        "Inside `void f(char buf[64])`, what is `sizeof(buf)`?",
        ["64", "The size of a pointer", "1", "Undefined"],
        1,
        "The parameter decays to a pointer, so sizeof gives 4 or 8. That is why length travels beside the pointer."
      ),
      Q(
        "Signed integer overflow in C is:",
        [
          "Defined to wrap",
          "Undefined behaviour, so the optimiser may assume it cannot happen",
          "A compile error",
          "Defined to saturate"
        ],
        1,
        "Only unsigned wraps by definition. Signed overflow lets the compiler delete the check you wrote against it, which is why length checks belong before the arithmetic."
      ),
    ],
  },
  {
    id: "logic",
    courseId: "logic",
    title: "Digital Logic",
    pass: 0.7,
    questions: [
      Q(
        "Two adjacent 1s in a Karnaugh map combine to remove:",
        ["One variable", "Two variables", "Nothing", "The whole term"],
        0,
        "A pair differs in exactly one variable, so that variable drops out. Quads drop two, octets three."
      ),
      Q(
        "A single-flop synchroniser is unreliable because:",
        [
          "It is too slow",
          "The first flop can go metastable and the second samples an unsettled value",
          "It needs a clock",
          "It inverts the signal"
        ],
        1,
        "Metastability resolves exponentially, so MTBF rises exponentially with settling time: more stages, far fewer failures."
      ),
      Q(
        "A static-1 hazard in a two-level implementation is removed by:",
        [
          "Adding a redundant consensus term",
          "Slowing the clock",
          "Adding a capacitor",
          "Removing the inverter"
        ],
        0,
        "The hazard exists because two product terms hand over with a gap. The consensus term covers the transition and costs one gate."
      ),
    ],
  },
  {
    id: "surface",
    courseId: "surface",
    title: "The Hardware Attack Surface",
    pass: 0.7,
    questions: [
      Q(
        "A JTAG TAP returns a 32-bit IDCODE. The least significant bit is:",
        ["Always 0", "Always 1", "The parity bit", "The chain length"],
        1,
        "The low bit is fixed at 1 in the IEEE 1149.1 IDCODE, which is how you tell a real device from an all-ones scan chain."
      ),
      Q(
        "Before desoldering a SPI flash, the cheapest identification is:",
        [
          "Reading the JEDEC ID and SFDP tables with a clip",
          "Chip-off and a socket reader",
          "Decapping",
          "Guessing from the silkscreen"
        ],
        0,
        "The JEDEC ID names manufacturer and device; SFDP describes geometry. Both are non-destructive and take seconds."
      ),
      Q(
        "Read protection on internal flash is best described as:",
        [
          "Encryption of the array",
          "A lock on the debug port, not on the array",
          "A physical fuse that destroys the die",
          "A signature over the image"
        ],
        1,
        "On most parts it blocks the debug interface while leaving the array readable to code that runs on the device. That is why the failure modes are so well documented."
      ),
    ],
  },
  {
    id: "firmware",
    courseId: "firmware",
    title: "Firmware Analysis",
    pass: 0.7,
    questions: [
      Q(
        "A region of an image has entropy near 8 bits per byte. That usually means:",
        [
          "Plain code",
          "Compressed or encrypted data",
          "Zero padding",
          "An ASCII table"
        ],
        1,
        "Uniform byte distribution is what compression and encryption both produce. Low entropy means structure you can read."
      ),
      Q(
        "Carving recovers files by:",
        [
          "Following filesystem metadata",
          "Searching for known headers and reconstructing to a terminator or length",
          "Decompiling",
          "Brute-forcing a password"
        ],
        1,
        "Carving ignores the filesystem and trusts the data's own signatures, which is why it works on damaged or unknown images."
      ),
      Q(
        "You have an ARM image and no symbols. The fastest way to find the entry point is:",
        [
          "The reset vector at the start of flash",
          "The largest string in the image",
          "The CRC at the end",
          "The debug section"
        ],
        0,
        "The vector table holds the initial stack pointer and reset handler. Everything else follows from there."
      ),
    ],
  },
  {
    id: "sidechannel",
    courseId: "sidechannel",
    title: "Side-Channel Analysis",
    pass: 0.7,
    questions: [
      Q(
        "What is the Hamming weight of 0x0F?",
        ["2", "4", "6", "8"],
        1,
        "Four bits set. Weight is a count, distance is a count of changed bits between two values."
      ),
      Q(
        "Your true leakage correlation is 0.02. Roughly how many traces until the noise floor sits at that level?",
        ["100", "600", "2500", "40 000"],
        2,
        "N ≈ 1/ρ² = 1/0.0004 = 2500. The floor is 1/sqrt(N), so halving it costs four times the traces."
      ),
      Q(
        "A template attack beats CPA mainly because:",
        [
          "It uses a longer key",
          "It uses the whole leakage shape, not one number per trace",
          "It needs no trigger",
          "It avoids the S-box"
        ],
        1,
        "Templates model the distribution of samples, so one to ten traces can be enough, provided you could profile an identical device."
      ),
    ],
  },
  {
    id: "faults",
    courseId: "faults",
    title: "Fault Injection",
    pass: 0.7,
    questions: [
      Q(
        "A voltage glitch causes a fault because:",
        [
          "It erases flash",
          "It removes the charge needed to hold a node through the next gate",
          "It changes the clock source",
          "It resets the debug port"
        ],
        1,
        "The supply collapses for tens of nanoseconds, so internal nodes lose margin and the race between charge and timing decides the outcome."
      ),
      Q(
        "The most useful single fault primitive in practice is:",
        [
          "Random corruption of RAM",
          "A skip of one specific comparison",
          "A full reset",
          "A clock stop"
        ],
        1,
        "Aimed faults are useful; random ones crash the target. The skill is landing one instruction, not causing one."
      ),
      Q(
        "A glitch window that succeeds 60 % of the time is:",
        [
          "Good enough for an exploit",
          "Unstable: characterise the edges and centre again",
          "A sign of a broken target",
          "Proof of a countermeasure"
        ],
        1,
        "Exploits need reliability. Repeat at the centre, map both edges, and treat instability as a measurement problem first."
      ),
    ],
  },
  {
    id: "ctfcraft",
    courseId: "ctfcraft",
    title: "CTF Craft",
    pass: 0.7,
    questions: [
      Q(
        "Which tell most reliably identifies Base64?",
        [
          "It contains only 0-9",
          "Mixed case plus + and /, length a multiple of four",
          "It starts with a magic byte",
          "It is always 32 bytes"
        ],
        1,
        "The alphabet and the padding are the signature. Decode, and if the output is still printable, decode again."
      ),
      Q(
        "ECB mode leaks which property?",
        [
          "The key length",
          "Equality of plaintext blocks",
          "The IV",
          "The nonce"
        ],
        1,
        "Identical plaintext blocks encrypt identically, so structure survives. That is why ECB is a teaching example, not a mode."
      ),
      Q(
        "The first move on any new challenge artefact is:",
        [
          "Open a decompiler",
          "Hash and identify it, then read strings",
          "Run it",
          "Search for the flag format"
        ],
        1,
        "Identity first: hash for reproducibility, file type, strings with lengths. A large share of challenges end there."
      ),
    ],
  },
  {
    id: "c",
    courseId: "c",
    title: "C on the Metal I (c-01..c-12)",
    pass: 0.7,
    questions: [
      Q(
        "A uint8_t field is followed by a uint32_t in a struct on a 32-bit ABI. The uint32_t starts at offset:",
        ["1", "2", "4", "8"],
        2,
        "Natural alignment pads the uint8_t out to a 4-byte boundary, so the uint32_t lands at offset 4. That padding is why wire formats are serialized field by field."
      ),
      Q(
        "A TLV record is type, length, then that many value bytes. Its total size on the wire is:",
        ["len", "len + 1", "2 + len", "4 + len"],
        2,
        "Two header bytes (type, length) plus the payload: 2 + len. Advancing by anything else walks off the buffer."
      ),
      Q(
        "A recursive parser with no depth cap is vulnerable to:",
        [
          "Heap buffer overflow",
          "Stack exhaustion from attacker-controlled nesting depth",
          "Format-string injection",
          "Use-after-free"
        ],
        1,
        "Each recursion level costs stack. If the attacker controls nesting depth, they control stack consumption. A depth counter with a MAX_DEPTH cap turns the crash into a clean reject."
      ),
      Q(
        "fread returns fewer items than you asked for. The correct reading is:",
        [
          "Normal - stdio buffers the rest",
          "End of file or a read error - the buffer is not fully filled, so check ferror and the count",
          "The file is corrupt",
          "Nothing - fread always fills the buffer on a valid file"
        ],
        1,
        "fread returns the number of items moved. A short count means EOF or error - your buffer holds fewer valid bytes than you assumed. Check the count and ferror before parsing."
      ),
      Q(
        'atoi(argv[1]) is called with the string "12x". The int it returns is:',
        ["12", "0", "120", "It sets errno and returns -1"],
        0,
        "atoi parses leading digits and stops at the first non-digit, so \"12x\" becomes 12. It also returns 0 for pure garbage, conflating that with a genuine zero. A digit scan rejects it before conversion."
      ),
    ],
  },
  {
    id: "c-ii",
    courseId: "c",
    title: "C on the Metal II (c-13..c-16)",
    pass: 0.7,
    questions: [
      Q(
        "A recursive walker returns status by return value. Where do the count and bytes-consumed go?",
        [
          "Also in the return value, packed into bits",
          "Through out-parameters (pointers) - one int cannot carry three truths",
          "Into global variables",
          "The caller re-derives them by re-walking"
        ],
        1,
        "Status, count, and consumed are three outputs. C returns one value, so the quantities leave through out-params - the same pointer machinery from the pointers lesson, aimed inward at the walker's own bookkeeping."
      ),
      Q(
        "A malloc'd tree node stores a boolean is_dir but discards the record type byte. What breaks?",
        [
          "Nothing - the type byte is redundant",
          "The materialized tree cannot answer which records are versions without the buffer it replaced",
          "The tree leaks memory",
          "The recursive free breaks"
        ],
        1,
        "Materialization must carry every fact the traversal will need. Drop the type and the buffer must stay alive to answer questions the tree cannot - the tree is then not a replacement, just a decoration."
      ),
      Q(
        "fwrite returns 3 when you wrote a 10-byte firmware image and fclose returns 0. What do you know?",
        [
          "The image is fine - fclose flushed the rest",
          "Only 3 bytes are on disk; the write was short and the file does not hold your data",
          "fwrite always returns 3 for binary data",
          "The file is fine because fclose succeeded"
        ],
        1,
        "A short count means a write error or full disk: the file on disk is not your data. fclose returning 0 only says its own flush of the 3 buffered bytes succeeded - it cannot resurrect the 7 that never arrived."
      ),
      Q(
        "Which input is correctly REJECTED by a strict 0-255 argument validator?",
        [
          "\"05\"",
          "\"-3\"",
          "\"200\"",
          "\"0\""
        ],
        1,
        "-3 carries a minus sign: strtoul would accept it and wrap to a huge positive value, so the digit scan rejects it before conversion. Pure digits 05, 200, and 0 are all valid byte values (05 is five, leading zeros are harmless)."
      ),
      Q(
        "printf(user_controlled_string) is dangerous because:",
        [
          "It is slow",
          "The format string is a contract the callee reads blind - %s and %n walk the attacker through your stack",
          "printf cannot handle arbitrary bytes",
          "It buffers output inefficiently"
        ],
        1,
        "The varargs callee reads arguments per the format, with no count and no type check. An attacker-supplied format reads (or with %n writes) beyond what was passed: the format-string vulnerability class, CWE-134."
      ),
    ],
  },
  {
    id: "calculus",
    courseId: "calculus",
    title: "Calculus (limits, differential, integral, multivariable)",
    pass: 0.7,
    questions: [
      Q(
        "d/dx of e^(−x·τ⁻¹) evaluates to:",
        [
          "e^(−x·τ⁻¹)",
          "−τ⁻¹·e^(−x·τ⁻¹) - chain rule, the decay constant rides along",
          "τ⁻¹·e^(−x·τ⁻¹)",
          "−x·τ⁻¹·e^(−x·τ⁻¹)"
        ],
        1,
        "The chain rule multiplies by the inner derivative (−1/τ): the slope is always negative and its magnitude decays with the value itself. That is why an RC curve falls at 63%-per-time-constant - the rate is proportional to the remaining gap."
      ),
      Q(
        "A rail dips when a chip draws current. The dip is best estimated as:",
        [
          "∫I dt",
          "I·dt over the event",
          "∫I·R dt",
          "ΔV = ∫I(t)/C dt - the integral of current over capacitance",
        ],
        2,
        "The capacitor equation I = C·dV/dt integrates to ΔV = (1/C)·∫I dt. The dip is the accumulated current demand divided by the local decoupling capacitance - which is why more C means less dip for the same demand."
      ),
      Q(
        "The RMS of a 3.3 V square wave (0 to 3.3 V, 50% duty) is:",
        [
          "1.65 V",
          "2.33 V",
          "3.3 V",
          "1.17 V"
        ],
        1,
        "RMS is the square root of the mean of the square: √(0.5·3.3²) ≈ 2.33 V. The average is 1.65 V, but heating follows the squares - a square wave heats like 2.33 V DC."
      ),
    ],
  },
  {
    id: "diffeq",
    courseId: "diffeq",
    title: "Differential Equations (first-order, RC/RL transients)",
    pass: 0.7,
    questions: [
      Q(
        "The solution to dy/dt = −y/τ, y(0) = y₀ is:",
        [
          "y = y₀·t/τ",
          "y = y₀·e^(−t/τ) - exponential decay with time constant τ",
          "y = y₀·(1 − e^(−t/τ))",
          "y = y₀ − t/τ"
        ],
        1,
        "Separate and integrate: dy/y = −dt/τ gives ln(y) = −t/τ + c, so y decays exponentially from y₀. τ is when 63.2% of the change has happened; 5τ is settled for engineering purposes. (The (1 − e^) form is the charging answer, not the decay answer.)"
      ),
      Q(
        "Forward Euler on dy/dt = −y/τ becomes unstable when:",
        [
          "dt > τ",
          "dt > 2τ - the step overshoots and the iteration diverges",
          "dt < τ/10",
          "It is always stable"
        ],
        1,
        "y[n+1] = y[n](1 − dt/τ): when dt/τ exceeds 2 the multiplier passes −1 and the solution alternates and grows. That is why the signals checkpoint asks the same question with the RC numbers plugged in - the simulator's oscillation is the integrator, not the circuit."
      ),
      Q(
        "An RL circuit with R = 10 Ω and L = 100 µH has a time constant of:",
        [
          "10 µs",
          "100 µs",
          "1 µs",
          "1 ms"
        ],
        0,
        "τ = L/R = 100µH/10Ω = 10 µs. The current reaches 63% of its final value in 10 µs. Swapping the R and L roles is the classic slip: resistance slows, inductance stores."
      ),
    ],
  },
  {
    id: "physics-em",
    courseId: "physics-em",
    title: "Physics EM (fields, capacitance, inductance, Faraday)",
    pass: 0.7,
    questions: [
      Q(
        "A charge sits at rest beside a loop of wire. What current flows in the loop?",
        [
          "None - dΦ/dt is zero, so no EMF is induced",
          "A brief pulse while the field establishes",
          "A steady current proportional to the field strength",
          "An alternating current at the charge's frequency"
        ],
        0,
        "Faraday's law needs changing flux. A static field threads the loop but induces nothing: no dΦ/dt, no EMF, no current. Motion is the ingredient - which is why the Lenz drill asks the same question with the magnet moving."
      ),
      Q(
        "A grounded operator with a 1 MΩ wrist strap approaches a charged bag of parts. Why does the bag keep its charge?",
        [
          "The strap is defective",
          "The strap controls the person, not the insulators - only ions or humidity remove charge from plastic",
          "The bag is shielded",
          "Charge flows to the bag from the operator"
        ],
        1,
        "The wrist strap is a current-limited path for the wearer's body charge. Insulators do not conduct, so no strap can drain them: ESD-safe handling moves parts on dissipative trays instead of ordinary plastic."
      ),
      Q(
        "A near-field probe positioned over a chip reads switching emissions. The probe is fundamentally:",
        [
          "An antenna measuring radiated power",
          "A small loop measuring dΦ/dt - the rate of change of magnetic flux, i.e. di/dt",
          "A voltage probe on the die",
          "A capacitive coupler to the ground plane"
        ],
        1,
        "A loop's output is proportional to the rate of flux change through it: it responds to di/dt and switching currents, including the data-dependent currents that make electromagnetic side channels possible. Its own inductance with the cable capacitance sets a resonance - a probe ringing at 300 MHz reports itself, not the target."
      ),
    ],
  },
  {
    id: "bench-exam",
    courseId: null,
    title: "Bench exam",
    pass: 0.8,
    blurb:
      "Twelve questions drawn across every course. Passing needs 80 %, which is roughly what a working bench engineer would score cold.",
    questions: [
      Q(
        "A scope probe with a long ground clip rings at 130 MHz on a clean edge. The ring is:",
        [
          "A property of the target circuit",
          "The probe's lead inductance resonating with its tip capacitance",
          "Power supply noise",
          "Aliasing"
        ],
        1,
        "10 nH per centimetre of lead with 15 pF puts the resonance near 130 MHz. Use the ground spring."
      ),
      Q(
        "A struct with uint8_t then uint32_t on a 32-bit target occupies:",
        ["5 bytes", "6 bytes", "8 bytes", "12 bytes"],
        2,
        "Three bytes of padding align the 32-bit member. Reorder largest first to get 5."
      ),
      Q(
        "The noise floor of a correlation attack falls as:",
        ["1/N", "1/sqrt(N)", "sqrt(N)", "log N"],
        1,
        "Standard deviation of the estimate falls as 1/sqrt(N), so separation improves linearly with traces."
      ),
      Q(
        "SPI flash read protection that blocks the debug port but leaves the array readable to on-chip code is:",
        [
          "Encryption",
          "A lock, not encryption",
          "A signature",
          "A secure element"
        ],
        1,
        "It raises cost rather than removing the attack, which is why key storage matters more than the lock bit."
      ),
      Q(
        "A 1 MB image where bytes 0x40000 to 0x80000 read as uniformly random most likely contains:",
        [
          "A string table",
          "A compressed or encrypted section",
          "Uninitialised flash",
          "A vector table"
        ],
        1,
        "High entropy means compression or encryption. Locate the boundary and look at what precedes it for a header."
      ),
      Q(
        "A UART capture shows clean framing at 115200 but garbage bytes. The most likely cause is:",
        [
          "Wrong baud rate",
          "Inverted logic level",
          "Wrong parity or stop bits",
          "Too little capacitance"
        ],
        2,
        "Framing survives but data does not: check parity, stop bits, and word order before doubting the rate."
      ),
      Q(
        "Forward Euler is stable only while:",
        ["dt < tau", "dt/tau < 2", "dt > 2*tau", "tau is constant"],
        1,
        "Beyond dt/tau = 2 the update overshoots and oscillates. The exponential form is unconditionally stable."
      ),
      Q(
        "An instruction skip that lands in the wrong place most often produces:",
        ["A shell", "A crash", "A key leak", "A silent success"],
        1,
        "Aimed faults are the whole game. That is why characterisation comes before exploitation."
      ),
      Q(
        "Masking protects against side-channel attack by:",
        [
          "Randomising timing",
          "Splitting every intermediate into individually random shares",
          "Lowering the clock",
          "Encrypting the bus"
        ],
        1,
        "No single wire carries the secret, so single-value leakage models find nothing. Hiding, by contrast, attacks the signal-to-noise ratio."
      ),
      Q(
        "The IEEE 1149.1 IDCODE tells you:",
        [
          "The flash size",
          "Manufacturer, part number, and that the chain is wired",
          "The boot mode",
          "The clock rate"
        ],
        1,
        "Low bit fixed at 1, manufacturer in bits 1-11, part number above. All ones means wiring, not protection."
      ),
      Q(
        "Signed overflow is dangerous because:",
        [
          "It is slow",
          "The compiler may assume it never happens and delete a check",
          "It traps at runtime",
          "It changes endianness"
        ],
        1,
        "Undefined behaviour lets the optimiser reason from the assumption. Check before the arithmetic, not after."
      ),
      Q(
        "A file carved from an unknown image is validated by:",
        [
          "Its filesystem entry",
          "Its own header, length field, and internal consistency",
          "The filename",
          "The CRC of the whole image"
        ],
        1,
        "Carving trusts the data, so validation has to come from the data: magic, declared length, and whether the tail makes sense."
      ),
    ],
  },
];

export function getCheckpoint(id) {
  return CHECKPOINTS.find((c) => c.id === id) || null;
}

export const CHECKPOINT_COUNT = CHECKPOINTS.length;