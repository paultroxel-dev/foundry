// Course quizzes for the nine courses that had none. Five questions each:
// recall for the facts, written answers for the arithmetic you should be able
// to do without a calculator.

export const COURSE_QUIZZES_B = [
  {
    id: "quiz-signals",
    title: "Signals: sampling to spectra",
    kind: "quiz",
    track: "Courses",
    course: "signals",
    accent: "azure",
    minutes: 8,
    blurb: "Nyquist and oversampling, RC time constants, aliasing and what a scope is actually showing you.",
    deeper: { label: "Open the signals course", href: "/courses/signals" },
    questions: [
      {
        id: "sq1",
        kind: "mc",
        prompt: "You capture a 1 MHz clock and need to see its edges. What sample rate is appropriate?",
        choices: [
          { id: "a", text: "2 MS/s, the Nyquist rate" },
          { id: "b", text: "At least 10 MS/s" },
          { id: "c", text: "1 MS/s, one sample per period" },
          { id: "d", text: "100 kS/s with averaging" },
        ],
        answer: "b",
        solution: "Nyquist reconstructs the fundamental only. Edges need oversampling, about 10× the clock.",
        remedial:
          "A square wave is odd harmonics. At 2 MS/s you keep the fundamental and lose the edges, which is exactly what a bus capture is for. Aim for 10× and check the decode, not the picture.",
      },
      {
        id: "sq2",
        kind: "written",
        prompt: "A 1 kΩ resistor and a 100 nF capacitor: corner frequency in hertz, to the nearest whole number?",
        accepted: ["1592", "1591", "1.59 khz", "1590"],
        solution: "fc = 1/(2πRC) = 1/(2π × 1e3 × 100e-9) ≈ 1592 Hz.",
        remedial: "fc = 1/(2πRC). τ = RC = 100 µs, and the corner sits where the response is down 3 dB, at 1/(2πτ).",
      },
      {
        id: "sq3",
        kind: "mc",
        prompt: "At 10 MS/s, a 6 MHz component appears where in the spectrum?",
        choices: [
          { id: "a", text: "6 MHz" },
          { id: "b", text: "4 MHz" },
          { id: "c", text: "16 MHz" },
          { id: "d", text: "It disappears" },
        ],
        answer: "b",
        solution: "Aliasing folds it: 10 − 6 = 4 MHz.",
        remedial:
          "Anything above half the sample rate folds about fs. A component you did not expect at 4 MHz may really be 6 MHz, so raise the rate before believing the frequency.",
      },
      {
        id: "sq4",
        kind: "written",
        prompt: "A 12-bit ADC has a 3.3 V reference. A reading of 2499 corresponds to what voltage, to three decimals?",
        accepted: ["2.014", "2.013", "2.01", "2.014v"],
        solution: "2499/4095 × 3.3 = 2.014 V.",
        remedial:
          "Code/2^n − 1 for the ADC transfer function. Using 4096 gives 2.013 V; both conventions exist, so state which one you used.",
      },
      {
        id: "sq5",
        kind: "mc",
        prompt: "A ground lead 10 cm long, sampling a 20 MHz signal. What do you see?",
        choices: [
          { id: "a", text: "The true waveform, slightly attenuated" },
          { id: "b", text: "Ringing and false edges from the lead's inductance" },
          { id: "c", text: "Nothing at all" },
          { id: "d", text: "Only the DC level" },
        ],
        answer: "b",
        solution: "A long ground lead adds inductance, so fast edges ring and the probe becomes an antenna.",
        remedial:
          "Use the shortest ground path available (the probe's spring tip), and remember the waveform is the probe plus the circuit, not the circuit alone.",
      },
    ],
  },
  {
    id: "quiz-circuits",
    title: "Circuits: dividers, diodes and drive",
    kind: "quiz",
    track: "Courses",
    course: "circuits",
    accent: "amber",
    minutes: 8,
    blurb: "Voltage dividers that behave, LED arithmetic, source impedance and the loading you forgot to model.",
    deeper: { label: "Open the circuits course", href: "/courses/circuits" },
    questions: [
      {
        id: "cq1",
        kind: "written",
        prompt: "3.3 V through a 10 kΩ / 12 kΩ divider (R1 top, R2 bottom). Output voltage, two decimals?",
        accepted: ["1.8", "1.80", "1.8v"],
        solution: "3.3 × 12/22 = 1.8 V.",
        remedial: "Vout = Vin × R2/(R1+R2). Pick the ratio first, then the absolute values for loading.",
      },
      {
        id: "cq2",
        kind: "mc",
        prompt: "Why can a 10 kΩ/12 kΩ divider fail on a fast ADC?",
        choices: [
          { id: "a", text: "The divider dissipates too much power" },
          { id: "b", text: "Source impedance is too high to charge the sample capacitor in time" },
          { id: "c", text: "The resistors are the wrong tolerance" },
          { id: "d", text: "The ADC needs a negative reference" },
        ],
        answer: "b",
        solution: "5.45 kΩ into 10 pF gives τ = 54 ns, far more than a short sampling window allows.",
        remedial:
          "Every divider has a source impedance (the two resistors in parallel). Compare τ with the ADC's sampling time before trusting the reading.",
      },
      {
        id: "cq3",
        kind: "mc",
        prompt: "A red LED with Vf = 1.8 V on 5 V through 220 Ω. Current?",
        choices: [
          { id: "a", text: "8.2 mA" },
          { id: "b", text: "14.5 mA" },
          { id: "c", text: "22.7 mA" },
          { id: "d", text: "5 mA" },
        ],
        answer: "b",
        solution: "(5 − 1.8)/220 = 14.5 mA.",
        remedial: "Subtract the forward drop first, then apply Ohm's law. The resistor sees the difference, not the rail.",
      },
      {
        id: "cq4",
        kind: "written",
        prompt: "What resistor gives 5 mA through that LED on a 3.3 V rail? Answer in ohms.",
        accepted: ["300", "300 ohm", "300ω"],
        solution: "(3.3 − 1.8)/0.005 = 300 Ω (330 Ω standard, giving 4.5 mA).",
        remedial: "R = (Vrail − Vf)/I. Round to the nearest standard value and state the current you actually get.",
      },
      {
        id: "cq5",
        kind: "mc",
        prompt: "A GPIO drives a MOSFET gate through 100 Ω. Why the resistor?",
        choices: [
          { id: "a", text: "To limit the peak gate current and damp ringing" },
          { id: "b", text: "To set the switching voltage" },
          { id: "c", text: "To protect the MOSFET from overcurrent" },
          { id: "d", text: "It is decorative" },
        ],
        answer: "a",
        solution: "The gate is a capacitor: the resistor sets the charge current and slows the edge, which damps ringing.",
        remedial:
          "Gate resistors trade switching speed for control of the di/dt and ringing that a fast edge creates. Slower edges are often the fix, not the problem.",
      },
    ],
  },
  {
    id: "quiz-cfw",
    title: "C for firmware",
    kind: "quiz",
    track: "Courses",
    course: "cfw",
    accent: "mint",
    minutes: 9,
    blurb: "Pointers, volatile, padding and undefined behaviour — the four things that turn firmware bugs into mysteries.",
    deeper: { label: "Open the C for firmware course", href: "/courses/cfw" },
    questions: [
      {
        id: "cfq1",
        kind: "mc",
        prompt: "A register pointer is declared `uint32_t *reg` with no volatile. What may the compiler do?",
        choices: [
          { id: "a", text: "Nothing, registers are always volatile" },
          { id: "b", text: "Cache the read, elide the write, or reorder it" },
          { id: "c", text: "Refuse to compile" },
          { id: "d", text: "Insert a memory barrier automatically" },
        ],
        answer: "b",
        solution: "Without volatile, a register access looks like dead code with no observable effect.",
        remedial:
          "volatile means 'may change outside the program'. It is for registers and ISR-shared flags, and it is not a substitute for a barrier or an atomic.",
      },
      {
        id: "cfq2",
        kind: "written",
        prompt: "On a 32-bit target, `struct { uint8_t a; uint32_t b; uint16_t c; }`. What is sizeof?",
        accepted: ["12", "12 bytes"],
        solution: "a at 0, 3 bytes pad, b at 4, c at 8, 2 bytes tail pad: 12 bytes.",
        remedial:
          "Members are aligned to their own size and the struct to its largest member. Reordering to b, c, a gives 8 bytes and saves a third of the space.",
      },
      {
        id: "cfq3",
        kind: "mc",
        prompt: "A 16-bit `head` index is read as two 8-bit loads on an 8-bit MCU. What can go wrong?",
        choices: [
          { id: "a", text: "Nothing, reads are atomic" },
          { id: "b", text: "A torn read if an interrupt changes it between the loads" },
          { id: "c", text: "The value is sign-extended" },
          { id: "d", text: "The compiler inserts a lock" },
        ],
        answer: "b",
        solution: "A non-atomic read across an interrupt can return a value that never existed.",
        remedial:
          "Any value wider than the bus is read in pieces. Read it in a critical section, keep it 8-bit and mask, or use a sequence counter.",
      },
      {
        id: "cfq4",
        kind: "mc",
        prompt: "Which is undefined behaviour the optimiser is allowed to exploit?",
        choices: [
          { id: "a", text: "Signed integer overflow" },
          { id: "b", text: "Unsigned integer wrap" },
          { id: "c", text: "Reading a volatile variable" },
          { id: "d", text: "Casting a pointer to void*" },
        ],
        answer: "a",
        solution: "Signed overflow is UB; unsigned wrap is defined and is the basis of hash and checksum code.",
        remedial:
          "UB is not 'gives a weird answer', it is 'the compiler may assume it never happens'. Use unsigned for wrapping arithmetic and `-fwrapv` only when you know why.",
      },
      {
        id: "cfq5",
        kind: "written",
        prompt: "A 16-slot ring buffer with head and tail only: how many bytes can it hold?",
        accepted: ["15", "15 bytes", "fifteen"],
        solution: "15. One slot keeps full distinguishable from empty.",
        remedial:
          "With only two indices, `head == tail` has to mean empty, so full must mean one slot short. Add a count and you recover the slot.",
      },
    ],
  },
  {
    id: "quiz-surface",
    title: "The hardware attack surface",
    kind: "quiz",
    track: "Courses",
    course: "surface",
    accent: "ember",
    minutes: 8,
    blurb: "Headers, buses, boot pins and the access you get before the firmware has a chance to defend itself.",
    deeper: { label: "Open the attack surface course", href: "/courses/surface" },
    questions: [
      {
        id: "sfq1",
        kind: "mc",
        prompt: "An unlabelled pad transmits a burst at boot, then goes quiet. What is it?",
        choices: [
          { id: "a", text: "RX" },
          { id: "b", text: "TX" },
          { id: "c", text: "Ground" },
          { id: "d", text: "A clock output" },
        ],
        answer: "b",
        solution: "A UART TX idles high and moves only when the device speaks.",
        remedial:
          "Identify by behaviour, not by silkscreen: continuity to ground, idle level, and which line moves during boot.",
      },
      {
        id: "sfq2",
        kind: "written",
        prompt: "An 8 MB SPI flash at 1 MHz. Dump time in seconds, to the nearest second?",
        accepted: ["67", "67 s", "67 seconds", "68"],
        solution: "67.1 Mbit ÷ 1 Mbit/s ≈ 67 s.",
        remedial: "8 MB is 67.1 Mbit. Time is bits divided by bit rate, and slower reads are safer reads.",
      },
      {
        id: "sfq3",
        kind: "mc",
        prompt: "What does reading the same flash twice and comparing hashes establish?",
        choices: [
          { id: "a", text: "That the firmware is unencrypted" },
          { id: "b", text: "That the transport was reliable" },
          { id: "c", text: "That the part is genuine" },
          { id: "d", text: "That the dump is complete" },
        ],
        answer: "b",
        solution: "Identical reads mean the clip and timing are sound. It says nothing about content.",
        remedial:
          "Two identical dumps rule out a marginal connection. A differing hash means fix the transport before you analyse the image.",
      },
      {
        id: "sfq4",
        kind: "mc",
        prompt: "Why hold reset while attaching a debug probe?",
        choices: [
          { id: "a", text: "To reduce power consumption" },
          { id: "b", text: "To halt before firmware can disable the port" },
          { id: "c", text: "To reset the probe's configuration" },
          { id: "d", text: "To protect the target from overvoltage" },
        ],
        answer: "b",
        solution: "Connect under reset, halt at the first instruction, then read.",
        remedial:
          "Firmware can fuse off or remap a debug port early. Attaching during reset gets you in before it runs; attaching after gives you what it chose to leave.",
      },
      {
        id: "sfq5",
        kind: "written",
        prompt: "In one or two words: what must you check before connecting an adapter to a 3.3 V pad?",
        accepted: ["logic level", "voltage", "its voltage", "the logic level", "3.3v"],
        solution: "Its logic level.",
        remedial:
          "RS-232 swings ±12 V and 5 V TTL can latch a 3.3 V part. Check the idle level and the adapter's logic level first.",
      },
    ],
  },
  {
    id: "quiz-sidechannel",
    title: "Side-channel analysis",
    kind: "quiz",
    track: "Courses",
    course: "sidechannel",
    accent: "violet",
    minutes: 10,
    blurb: "Leakage models, correlation, trace counts and the difference between a spike and a finding.",
    deeper: { label: "Open the side-channel course", href: "/courses/sidechannel" },
    questions: [
      {
        id: "scq1",
        kind: "mc",
        prompt: "A correlation attack targets a single byte of the AES key. Why not the whole key at once?",
        choices: [
          { id: "a", text: "The bus is 8 bits wide" },
          { id: "b", text: "Each key byte can be tested independently against the leakage" },
          { id: "c", text: "AES only uses one byte" },
          { id: "d", text: "Correlation cannot handle more than 256 values" },
        ],
        answer: "b",
        solution: "Divide and conquer: 256 hypotheses per byte, 16 bytes, each scored independently.",
        remedial:
          "CPA tests 256 guesses per byte against the measured traces. The correct byte correlates at the point in time where that operation happens.",
      },
      {
        id: "scq2",
        kind: "written",
        prompt: "Pure noise makes a spurious correlation wander around 1/sqrt(N). With 10 000 traces, what value is that, to three decimals?",
        accepted: ["0.01", ".01", "0.010"],
        solution: "1/sqrt(10000) = 0.01.",
        remedial:
          "Noise falls as 1/sqrt(N), so four times the traces halves the noise floor. That is why trace counts grow quadratically with margin.",
      },
      {
        id: "scq3",
        kind: "mc",
        prompt: "Which leakage model fits a software AES on a microcontroller most often?",
        choices: [
          { id: "a", text: "Hamming distance of the full state" },
          { id: "b", text: "Hamming weight of an 8-bit intermediate" },
          { id: "c", text: "The key's ASCII value" },
          { id: "d", text: "Clock frequency" },
        ],
        answer: "b",
        solution: "Switching current tracks the bits that move; for a byte written to the bus, Hamming weight of the S-box output.",
        remedial:
          "Start with Hamming weight of the S-box output. If the peak is weak, try Hamming distance between consecutive values, which models the bus transition rather than the value.",
      },
      {
        id: "scq4",
        kind: "mc",
        prompt: "You find a correlation peak at 0.08 with 5 000 traces. What is the correct next step?",
        choices: [
          { id: "a", text: "Report the key byte as recovered" },
          { id: "b", text: "Collect more traces and check the peak holds and sharpens" },
          { id: "c", text: "Increase the clock speed" },
          { id: "d", text: "Average the traces to remove the peak" },
        ],
        answer: "b",
        solution: "0.08 is close to the noise floor at that trace count. Confirm with more data.",
        remedial:
          "A finding is a peak that survives more traces and stays at the same time index. A peak that wanders or shrinks was noise.",
      },
      {
        id: "scq5",
        kind: "written",
        prompt: "What single control tells you whether your measurement setup leaks at all, without knowing the key?",
        accepted: ["tvla", "t-test", "a t-test", "leakage detection t-test", "fixed vs random test"],
        solution: "TVLA, the fixed-versus-random t-test.",
        remedial:
          "TVLA compares fixed-input and random-input groups. A t-statistic beyond ±4.5 says the setup leaks, before you attempt a key recovery.",
      },
    ],
  },
  {
    id: "quiz-faults",
    title: "Fault injection",
    kind: "quiz",
    track: "Courses",
    course: "faults",
    accent: "ember",
    minutes: 9,
    blurb: "Glitch width, campaign order, reproducibility and why one success is not a result.",
    deeper: { label: "Open the fault injection course", href: "/courses/faults" },
    questions: [
      {
        id: "fiq1",
        kind: "mc",
        prompt: "A target at 24 MHz. A 10 ns crowbar glitch is what fraction of a clock period?",
        choices: [
          { id: "a", text: "About 2%" },
          { id: "b", text: "About 24%" },
          { id: "c", text: "About 100%" },
          { id: "d", text: "About 240%" },
        ],
        answer: "b",
        solution: "Period is 41.7 ns, so 10 ns is 24% of a cycle.",
        remedial:
          "Width is always relative to the target's clock. Express the glitch as a fraction of a period so the numbers transfer to the next board.",
      },
      {
        id: "fiq2",
        kind: "written",
        prompt: "A 100 nF capacitor charged to 3.3 V. Stored energy in nanojoules?",
        accepted: ["545", "544", "545 nj", "540"],
        solution: "E = ½CV² = 0.5 × 100e-9 × 10.89 = 545 nJ.",
        remedial: "E = ½CV². Small capacitors close to the die give the fast, shallow dip that skips an instruction.",
      },
      {
        id: "fiq3",
        kind: "mc",
        prompt: "In a two-parameter sweep, which do you vary first?",
        choices: [
          { id: "a", text: "Offset, at a wide width" },
          { id: "b", text: "Width, at a fixed offset, coarse" },
          { id: "c", text: "Both at once, randomly" },
          { id: "d", text: "Voltage only" },
        ],
        answer: "b",
        solution: "Find a width that produces any behavioural change, then search offset at that width.",
        remedial:
          "Two-dimensional sweeps are hours long. Narrow one axis until something changes, then spend the search on the other.",
      },
      {
        id: "fiq4",
        kind: "mc",
        prompt: "A glitch appears to work once in 1 000 attempts. What makes it reportable?",
        choices: [
          { id: "a", text: "A screenshot of the one success" },
          { id: "b", text: "A pre-declared success count, the attempt numbers, and the failure mode" },
          { id: "c", text: "A higher supply voltage" },
          { id: "d", text: "Repeating it until it works twice" },
        ],
        answer: "b",
        solution: "Reproducibility with a stated rate and the observed non-success behaviour.",
        remedial:
          "A single success can be a reset or an artefact. Ten successes at a stated rate is an effect someone else can reproduce from your parameters.",
      },
      {
        id: "fiq5",
        kind: "written",
        prompt: "In one word: what must every fault campaign define before it starts?",
        accepted: ["success", "the success criterion", "criterion", "success criterion"],
        solution: "Success.",
        remedial:
          "If 'success' is not defined before the first pulse, every anomaly becomes a candidate finding and none of them can be measured.",
      },
    ],
  },
  {
    id: "quiz-ctfcraft",
    title: "CTF craft",
    kind: "quiz",
    track: "Courses",
    course: "ctfcraft",
    accent: "amber",
    minutes: 8,
    blurb: "Triage, points per minute, hint economics and the notes that make the next event easier.",
    deeper: { label: "Open the CTF craft course", href: "/courses/ctfcraft" },
    questions: [
      {
        id: "ctq1",
        kind: "mc",
        prompt: "Forty challenges, four hours. What is the first pass?",
        choices: [
          { id: "a", text: "Pick the highest points and start there" },
          { id: "b", text: "A one-minute triage of every challenge to rank them" },
          { id: "c", text: "Read every challenge fully, twice" },
          { id: "d", text: "Start with the easiest category" },
        ],
        answer: "b",
        solution: "A cheap triage pass ranks everything before you commit time.",
        remedial:
          "You cannot rank what you have not skimmed. One minute each costs 40 minutes and stops you sinking two hours into a dead end.",
      },
      {
        id: "ctq2",
        kind: "written",
        prompt: "A 500-point challenge loses 10% per hint. Two hints: what is it worth?",
        accepted: ["405", "405 points", "405pts"],
        solution: "500 × 0.9 × 0.9 = 405.",
        remedial: "Decay multiplies, not adds: two 10% cuts is 19%, not 20%.",
      },
      {
        id: "ctq3",
        kind: "mc",
        prompt: "Which hint is worth taking?",
        choices: [
          { id: "a", text: "One that gives the flag" },
          { id: "b", text: "One that names the technique you were missing" },
          { id: "c", text: "The last one available" },
          { id: "d", text: "None, ever" },
        ],
        answer: "b",
        solution: "A technique hint unblocks everything after it and teaches something transferable.",
        remedial:
          "You are buying understanding, not points. A hint that names the method is an investment; one that hands over the answer is a purchase.",
      },
      {
        id: "ctq4",
        kind: "mc",
        prompt: "Your solve rate is 250 points per 15 minutes. A 600-point challenge will take 90 minutes. Do you take it?",
        choices: [
          { id: "a", text: "Yes, it is worth the most points" },
          { id: "b", text: "No, 6.7 points per minute is below your 16.7 rate" },
          { id: "c", text: "Only if it looks fun" },
          { id: "d", text: "Yes, then abandon it after an hour" },
        ],
        answer: "b",
        solution: "Score is a rate problem: 600/90 = 6.7 points per minute against a 16.7 baseline.",
        remedial:
          "Compare points per minute, not points. The interesting challenge is usually the expensive one.",
      },
      {
        id: "ctq5",
        kind: "written",
        prompt: "One word for what you write down after every challenge, solved or not.",
        accepted: ["notes", "note", "writeup", "a note"],
        solution: "Notes.",
        remedial:
          "The technique and the thing that made you miss it. Without that note the same wall appears at the next event.",
      },
    ],
  },
  {
    id: "quiz-buses",
    title: "Board-level buses",
    kind: "quiz",
    track: "Courses",
    course: "buses",
    accent: "azure",
    minutes: 9,
    blurb: "UART, I2C and SPI framing, pull-ups, clock modes and what a decode tells you that a meter cannot.",
    deeper: { label: "Open the buses course", href: "/courses/buses" },
    questions: [
      {
        id: "bq1",
        kind: "mc",
        prompt: "An I2C bus sits at 3.3 V idle and both lines are open-drain. What is required?",
        choices: [
          { id: "a", text: "Series resistors on each line" },
          { id: "b", text: "Pull-up resistors to the rail" },
          { id: "c", text: "A separate clock driver" },
          { id: "d", text: "Nothing, the lines are driven both ways" },
        ],
        answer: "b",
        solution: "Open-drain devices can only pull low, so the rail must pull high.",
        remedial:
          "Open-drain is how multiple devices share a line without contention: pull low to assert, release to let the pull-up do the work.",
      },
      {
        id: "bq2",
        kind: "written",
        prompt: "A UART bit period measures 8.68 µs. Baud rate?",
        accepted: ["115200", "115,200", "115200 baud"],
        solution: "1/8.68 µs = 115 200 baud.",
        remedial: "Baud is 1/bit period. 115 200 gives 8.68 µs per bit, which is why that number is worth memorising.",
      },
      {
        id: "bq3",
        kind: "mc",
        prompt: "SPI mode 0 means:",
        choices: [
          { id: "a", text: "Clock idles high, sample on falling edge" },
          { id: "b", text: "Clock idles low, sample on rising edge" },
          { id: "c", text: "No clock at all" },
          { id: "d", text: "Data changes on both edges" },
        ],
        answer: "b",
        solution: "CPOL=0, CPHA=0: idle low, sample on the rising edge.",
        remedial:
          "Mode is two bits: polarity (idle level) and phase (which edge samples). A mode mismatch produces shifted, plausible-looking garbage.",
      },
      {
        id: "bq4",
        kind: "mc",
        prompt: "You read a JEDEC ID of `EF 40 18` from a serial flash. What is `EF`?",
        choices: [
          { id: "a", text: "The capacity code" },
          { id: "b", text: "The manufacturer, Winbond" },
          { id: "c", text: "A checksum" },
          { id: "d", text: "The command echo" },
        ],
        answer: "b",
        solution: "EF is Winbond's manufacturer ID; 4018 is the part code.",
        remedial:
          "JEDEC ID is manufacturer then device. Decode it, then confirm against the package markings and the datasheet's ID table.",
      },
      {
        id: "bq5",
        kind: "written",
        prompt: "One word for the line that frames an SPI transaction.",
        accepted: ["cs", "chip select", "ss", "nss", "csn"],
        solution: "CS, chip select (also SS or NSS).",
        remedial:
          "SPI has no addressing: CS is the address. A decode that ignores CS will merge two transactions into one.",
      },
    ],
  },
  {
    id: "quiz-debug",
    title: "Debug ports and trace",
    kind: "quiz",
    track: "Courses",
    course: "debug",
    accent: "mint",
    minutes: 9,
    blurb: "SWD, watchpoints, fault decoding and the difference between halting a system and observing it.",
    deeper: { label: "Open the debug course", href: "/courses/debug" },
    questions: [
      {
        id: "dbq1",
        kind: "mc",
        prompt: "Which two signals does SWD need, besides ground?",
        choices: [
          { id: "a", text: "TDI and TDO" },
          { id: "b", text: "SWDIO and SWCLK" },
          { id: "c", text: "TX and RX" },
          { id: "d", text: "TRST and TCK" },
        ],
        answer: "b",
        solution: "SWDIO is bidirectional data; SWCLK is the probe's clock.",
        remedial:
          "SWD is a two-wire reduction of JTAG. Because it is that simple, an exposed header is a complete compromise unless fused off.",
      },
      {
        id: "dbq2",
        kind: "mc",
        prompt: "A variable changes three times in 200 µs. Why does polling from `main` miss it?",
        choices: [
          { id: "a", text: "The variable is cached" },
          { id: "b", text: "The writes happen entirely between two polls" },
          { id: "c", text: "Polling is always optimised away" },
          { id: "d", text: "The interrupt has higher priority" },
        ],
        answer: "b",
        solution: "A poll is a sample; the value is back to normal before you look.",
        remedial:
          "Use a hardware watchpoint, or log to a RAM ring buffer. Polling shows the aftermath, not the event.",
      },
      {
        id: "dbq3",
        kind: "written",
        prompt: "A Cortex-M LR reads 0x08001B01. What is the real return address?",
        accepted: ["0x08001b00", "08001b00", "0x8001b00"],
        solution: "0x08001B00 — clear the Thumb bit.",
        remedial:
          "The low bit is the Thumb state, always 1 on Cortex-M. Mask it or your disassembly lands one byte off.",
      },
      {
        id: "dbq4",
        kind: "mc",
        prompt: "Which registers does the Cortex-M exception frame push on the stack?",
        choices: [
          { id: "a", text: "All 16 registers" },
          { id: "b", text: "r0-r3, r12, LR, PC, xPSR" },
          { id: "c", text: "r4-r11 only" },
          { id: "d", text: "PC and SP only" },
        ],
        answer: "b",
        solution: "Eight words: r0-r3, r12, LR, PC, xPSR.",
        remedial:
          "That frame is the fault context. The stacked PC is the instruction that faulted; the registers are the state at that instant.",
      },
      {
        id: "dbq5",
        kind: "written",
        prompt: "Name the register that records the cause of a Cortex-M fault, abbreviated.",
        accepted: ["cfsr", "scb->cfsr", "configurable fault status register"],
        solution: "CFSR, the Configurable Fault Status Register.",
        remedial:
          "CFSR splits into usage, bus and memory faults; HFSR covers the hard fault escalation, and BFAR/MMFAR hold the address when valid.",
      },
    ],
  },
  {
    id: "quiz-c",
    title: "C on the Metal: types, pointers and parsers",
    kind: "quiz",
    track: "Courses",
    course: "c",
    accent: "mint",
    minutes: 9,
    blurb:
      "Fixed-width types, pointer arithmetic, the TLV walk and the heap contract — the C II bridge in one pass.",
    deeper: { label: "Open the C on the Metal course", href: "/courses/c" },
    questions: [
      {
        id: "cq1",
        kind: "mc",
        prompt: "A struct contains a `uint8_t`, then a `uint32_t` on a typical 32-bit ABI. What is the offset of the `uint32_t`?",
        choices: [
          { id: "a", text: "1 - the fields are packed in declaration order" },
          { id: "b", text: "4 - natural alignment pads the uint8_t out to 4 bytes" },
          { id: "c", text: "2 - the compiler aligns to the next even offset" },
          { id: "d", text: "8 - every member starts on an 8-byte boundary" },
        ],
        answer: "b",
        solution:
          "A uint32_t wants 4-byte alignment, so the compiler inserts 3 padding bytes after the uint8_t and the uint32_t lands at offset 4. sizeof the struct is 8, not 5.",
        remedial:
          "Alignment: a member starts at an offset that is a multiple of its own size (up to the platform max). That padding is why you serialize field by field instead of memcpy-ing a struct to the wire — the wire format has no padding.",
      },
      {
        id: "cq2",
        kind: "written",
        prompt:
          "A TLV record starts with type 0x01, length 0x04, followed by 4 value bytes. It begins at offset 0x10 in a buffer. What offset does the NEXT record start at? Answer in hex with a 0x prefix.",
        accepted: ["0x16", "16", "0x16 "],
        solution: "The record is 2 header bytes + 4 value bytes = 6 bytes, so 0x10 + 6 = 0x16.",
        remedial:
          "A record's size is 2 + len: the two header bytes (type, length) plus the length's payload. Advancing by anything else is the off-by-one that walks off the buffer.",
      },
      {
        id: "cq3",
        kind: "mc",
        prompt: "A directory record claims 8 bytes of payload; its children parse cleanly but consume only 4. Under the exact-fill rule the verdict is:",
        choices: [
          { id: "a", text: "silence - the remaining 4 bytes are padding" },
          { id: "b", text: "a lie - the directory asserted a length the content did not back" },
          { id: "c", text: "clean - children that fit are enough" },
          { id: "d", text: "retry with a larger buffer" },
        ],
        answer: "b",
        solution:
          "The directory asserted a length claim; the content did not fill it. Exact-fill: eaten == len or it is a lie. (Contrast: a trailing stub at the TOP level of a flat stream is silence, because nothing claimed it.)",
        remedial:
          "One principle decides both: silence when no claim covers the bytes, a lie when a container's length claimed them and the bytes do not back it. Same bytes, different meaning, decided by the contract that brought you there.",
      },
      {
        id: "cq4",
        kind: "mc",
        prompt: "A recursive parser has no depth cap. What attack does that enable, and what is the fix?",
        choices: [
          { id: "a", text: "Buffer overflow in the heap; fix by growing the buffer" },
          { id: "b", text: "Stack exhaustion from attacker-controlled nesting depth; fix with a depth cap (MAX_DEPTH)" },
          { id: "c", text: "Format-string injection; fix with a sanitizer" },
          { id: "d", text: "Use-after-free; fix by zeroing pointers" },
        ],
        answer: "b",
        solution:
          "Nesting depth is attacker input: each level costs stack, so a deeply nested input exhausts it and crashes the parser before any length check finishes. A depth counter with a cap turns the crash into a clean reject. MCUboot's CVE-2026-16668 was exactly this class.",
        remedial:
          "Every recursion level pushes a frame. If an attacker controls how deep the input goes, they control how much stack you spend. Cap it — zcbor's skip path defaults to 8, OpenSSL to 30, protobuf to 100.",
      },
      {
        id: "cq5",
        kind: "written",
        prompt:
          "You call fopen() to read a firmware dump. Name the TWO checks that separate a careful file reader from a silent wrong answer.",
        accepted: ["check the return is not NULL", "check fread count", "check the return value is not null and count of items read"],
        solution:
          "fopen returns NULL on failure (missing, unreadable, a directory) - a branch, not a formality. And fread returns the number of items moved, which can be short (EOF or error), so compare the count to what you asked for (and check ferror).",
        remedial:
          "Every external resource in C is a branch: fopen NULL, short fread/fwrite, failing fclose (it flushes the buffer to disk and reports the error). Ignoring them gives a tool that confidently analyzes the wrong bytes - which is worse than crashing.",
      },
    ],
  },
];