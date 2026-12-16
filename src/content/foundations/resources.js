// Where to go after a lesson: lectures that are worth an hour, free textbooks
// with the right chapter, and problem sets you can actually work through.
// Videos are YouTube links the VideoEmbed card turns into a play card.

const v = (title, source, url, note) => ({ kind: "video", title, source, url, note });
const a = (title, source, url, note) => ({ kind: "article", title, source, url, note });
const t = (title, source, url, note) => ({ kind: "textbook", title, source, url, note });
const p = (title, source, url, note) => ({ kind: "problems", title, source, url, note });
const c = (title, source, url, note) => ({ kind: "course", title, source, url, note });

export const LESSON_RESOURCES = {
  // mathematics
  "bases-and-twos-complement": [
    v("Representing numbers and letters with binary", "Crash Course Computer Science", "https://www.youtube.com/watch?v=1GSjbWt0c9M", "Nine minutes that make hex feel obvious, including why two's complement works."),
    a("Integer representation", "CS:APP, ch. 2", "http://csapp.cs.cmu.edu/3e/labs.html", "The chapter that makes signed/unsigned conversion a mechanical procedure instead of a guess."),
  ],
  "boolean-sets-logic": [
    v("Boolean logic and logic gates", "Neso Academy", "https://www.youtube.com/@nesoacademy", "A short, dense playlist: truth tables, K-maps, gate realisations."),
    t("Combinational logic design", "Harris & Harris, ch. 2", null, "The K-map and don't-care treatment used in the labs here."),
  ],
  "trig-complex": [
    v("Vectors, what even are they?", "3Blue1Brown", "https://www.youtube.com/watch?v=fNk_zzaMoSs", "Complex numbers as rotations, which is the mental model impedance needs."),
    t("AC circuits and reactance", "All About Circuits, Vol. II, ch. 3–5", "https://www.allaboutcircuits.com/textbook/alternating-current/", "Worked phasor arithmetic with numbers in it."),
  ],
  "calculus-differential": [
    v("The essence of calculus", "3Blue1Brown", "https://www.youtube.com/watch?v=WUvTyaaNkzM", "Derivatives as sensitivity, animated. Watch before the chapter, not after."),
    a("Derivatives — full notes with worked examples", "Paul's Online Math Notes", "https://tutorial.math.lamar.edu/Classes/CalcI/DerivativeIntro.aspx", "Every rule you need, each followed by six solved problems."),
  ],
  "calculus-integral": [
    p("Integration problem sets with solutions", "MIT 18.01SC", "https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/", "Problem sets 1–7, with solutions. Do three a week and this stops being abstract."),
    t("Integration and applications", "OpenStax Calculus Volume 1, ch. 5–6", "https://openstax.org/details/books/calculus-volume-1", "Free, and the exercises have answers."),
  ],
  "linear-algebra": [
    v("Vectors | Chapter 1, Essence of linear algebra", "3Blue1Brown", "https://www.youtube.com/watch?v=fNk_zzaMoSs", "Start the series here; the whole playlist is the intuition a CPA script assumes."),
    v("Eigenvectors and eigenvalues", "3Blue1Brown", "https://www.youtube.com/watch?v=PFDu9oVAE-g", "Why PCA finds the directions where traces vary."),
    c("MIT 18.06 Linear Algebra", "Gilbert Strang", "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/", "Lectures, problem sets and exams. The reference course."),
  ],
  probability: [
    v("Bayes theorem, the geometry of changing beliefs", "3Blue1Brown", "https://www.youtube.com/watch?v=HZGCoVF3YvM", "The best fifteen minutes on what a key guess update actually is."),
    a("Seeing Theory — probability, visually", "Brown University", "https://seeing-theory.brown.edu/", "Interactive distributions and CLT; click the sliders."),
    p("Statistics and probability exercises", "Khan Academy", "https://www.khanacademy.org/math/statistics-probability", "Endless graded practice with hints."),
  ],
  "statistics-inference": [
    t("Estimation, confidence intervals, hypothesis testing", "OpenStax Introductory Statistics 2e, ch. 8–9", "https://openstax.org/details/books/introductory-statistics-2e", "Free textbook with exercises at the end of every section."),
    a("Correlation and least squares", "Setosa", "https://setosa.io/ev/", "Drag the points and watch r change."),
  ],
  "modular-arithmetic": [
    a("What is modular arithmetic?", "Khan Academy", "https://www.khanacademy.org/computing/computer-science/cryptography/modarithmetic/a/what-is-modular-arithmetic", "Short, with exercises, before you read any RSA code."),
    t("Crypto101 — a free book on cryptography", "lvh", "https://www.crypto101.io/", "Chapter 3 covers RSA and modular arithmetic without hand-waving."),
  ],
  "information-entropy": [
    a("Entropy, guessing entropy and leakage", "Crypto101, ch. 2", "https://www.crypto101.io/", "Bits of uncertainty explained for engineers."),
    t("NIST FIPS 197 — the AES specification", "NIST", "https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.197-upd1.pdf", "Read the S-box and key schedule once; it makes every side-channel lesson concrete."),
  ],
  "algebra-logarithms": [
    a("Logarithm functions and equations", "Paul's Online Math Notes", "https://tutorial.math.lamar.edu/Classes/Alg/LogFcns.aspx", "The decibel rules, with worked examples."),
  ],

  // programming
  "source-to-binary": [
    c("CS50x — from source to executable", "Harvard", "https://cs50.harvard.edu/x/", "Week 1–2 and the shorts on compilation are exactly this lesson."),
    a("Compiling and linking, step by step", "Beej's Guide to C", "https://beej.us/guide/bgc/", "What the preprocessor, compiler, assembler and linker each actually do."),
  ],
  "types-and-overflow": [
    a("Integer representations and conversions", "CS:APP, ch. 2", null, "The signed/unsigned rules and why they bite."),
    p("The bomb lab and attack lab", "CS:APP labs", "http://csapp.cs.cmu.edu/3e/labs.html", "Overflow and memory bugs as graded exercises."),
  ],
  "pointers-and-arrays": [
    t("Pointers and arrays", "Kernighan & Ritchie, ch. 5", null, "Still the clearest explanation written."),
    a("Pointer arithmetic", "Beej's Guide to C", "https://beej.us/guide/bgc/", "The scaling rules, with examples."),
  ],
  "memory-layout": [
    v("Stack and heap, what actually happens", "Computerphile", "https://www.youtube.com/@Computerphile", "Short videos on stack frames and memory layout."),
    a("Machine-level representation of programs", "CS:APP, ch. 3", null, "Stack frames, calling conventions, and where the return address sits."),
  ],
  "structs-endianness": [
    a("Structure layout and padding", "Beej's Guide to C", "https://beej.us/guide/bgc/", "Why sizeof is not the sum of the fields."),
  ],
  "reading-assembly": [
    a("Compiler Explorer — write C, read the assembly", "Godbolt", "https://godbolt.org/", "The single best tool for this lesson: type C, see the instructions, change the flags."),
    p("Attack lab — read and exploit real assembly", "CS:APP labs", "http://csapp.cs.cmu.edu/3e/labs.html", "You cannot fake understanding here."),
  ],
  "debuggers": [
    a("GDB documentation", "GNU", "https://sourceware.org/gdb/documentation/", "Reference, not a tutorial — but the command list is the point."),
    a("OpenSecurityTraining2 — debugging and reversing", "OST2", "https://ost2.fyi/", "Free courses that use GDB on real binaries."),
  ],
  "python-analysis": [
    c("Python for Everybody", "Dr. Chuck", "https://www.py4e.com/", "If numpy is your first Python, start here."),
    a("ChipWhisperer analysis tutorials", "NewAE", "https://chipwhisperer.readthedocs.io/", "The CPA scripts you will actually run, annotated."),
  ],
  "embedded-c": [
    a("Volatile and memory-mapped I/O", "Beej's Guide to C", "https://beej.us/guide/bgc/", "What volatile guarantees and what it does not."),
  ],

  // electrical
  "charge-voltage-current": [
    c("MIT 6.002 Circuits and Electronics", "Anant Agarwal", "https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/", "Lectures 1–4 cover exactly this, with problem sets."),
    t("Basic concepts of electricity", "All About Circuits, Vol. I, ch. 1–2", "https://www.allaboutcircuits.com/textbook/direct-current/", "Free, and every section ends with review questions."),
  ],
  "resistance-power": [
    a("Voltage divider circuits", "All About Circuits, Vol. I, ch. 6", "https://www.allaboutcircuits.com/textbook/direct-current/chpt-6/voltage-divider-circuits/", "Includes loaded dividers and the Thevenin shortcut."),
    a("Falstad circuit simulator", "Paul Falstad", "https://www.falstad.com/circuit/", "Build the divider, move the load, watch the voltage sag."),
  ],
  "networks-kirchhoff": [
    p("6.002 problem sets on resistive networks", "MIT OCW", "https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/", "Problem sets 1–3, with solutions."),
    a("Kirchhoff's voltage and current laws", "All About Circuits, Vol. I, ch. 6", "https://www.allaboutcircuits.com/textbook/direct-current/chpt-6/", "The table method, which is how you should solve these by hand."),
  ],
  "thevenin-loading": [
    a("Thevenin's theorem with worked examples", "All About Circuits", "https://www.allaboutcircuits.com/textbook/direct-current/", "The equivalent-circuit method, step by step."),
    t("Loading and equivalent circuits", "Horowitz & Hill, The Art of Electronics, ch. 1", null, "The single most useful chapter in electronics."),
  ],
  capacitance: [
    v("Capacitors and RC time constants", "Neso Academy", "https://www.youtube.com/@nesoacademy", "Short lectures on transients, with numerical examples."),
    t("Electric fields and capacitance", "OpenStax University Physics Vol. 2, ch. 8", "https://openstax.org/details/books/university-physics-volume-2", "The physics behind ½CV², with exercises."),
  ],
  inductance: [
    t("Inductance and RL transients", "OpenStax University Physics Vol. 2, ch. 14", "https://openstax.org/details/books/university-physics-volume-2", "Where L·dI/dt comes from."),
    a("Why relays need flyback diodes", "All About Circuits, Vol. I", "https://www.allaboutcircuits.com/textbook/direct-current/", "The practical consequence of interrupting current through a coil."),
  ],
  "ac-impedance": [
    c("MIT 6.002 — impedance and frequency response", "MIT OCW", "https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/", "Lectures 14–19."),
    a("Reactance and impedance", "All About Circuits, Vol. II, ch. 3–5", "https://www.allaboutcircuits.com/textbook/alternating-current/", "Phasors with arithmetic shown."),
  ],
  "diodes-esd": [
    t("Diodes and applications", "Sedra & Smith, ch. 4", null, "Clamps, rectifiers and the temperature coefficient."),
    a("Semiconductor devices", "All About Circuits, Vol. III", "https://www.allaboutcircuits.com/textbook/semiconductors/", "Free, with review questions."),
  ],
  transistors: [
    a("MOSFETs and CMOS", "All About Circuits, Vol. III, ch. 5", "https://www.allaboutcircuits.com/textbook/semiconductors/", "From the physics to the switch."),
    t("Transistors", "Horowitz & Hill, ch. 2–3", null, "Where the switching model in this lesson comes from."),
  ],
  opamps: [
    a("Op Amps for Everyone", "Texas Instruments", "https://www.ti.com/lit/an/slod006b/slod006b.pdf", "Free 460-page handbook: every configuration, with design equations."),
    t("Operational amplifiers", "Sedra & Smith, ch. 2", null, "Gain, bandwidth and the non-idealities."),
  ],
  "measurement-probing": [
    a("Oscilloscope probe fundamentals", "Tektronix", "https://www.tek.com/en/documents/whitepaper/oscilloscope-probes", "Loading, compensation and what a 10× probe does to your circuit."),
    a("Falstad — see the loading happen", "Paul Falstad", "https://www.falstad.com/circuit/", "Add a 1 MΩ resistor across a divider and watch the midpoint move."),
  ],
  "pcb-emc": [
    a("PCB layout and grounding", "All About Circuits, Vol. IV", "https://www.allaboutcircuits.com/textbook/digital/", "Return paths and why they cause most EMC failures."),
    t("High-speed digital design", "Johnson & Graham", null, "The reference for everything in this lesson."),
  ],

  // signals
  "time-vs-frequency": [
    v("But what is the Fourier Transform? A visual introduction", "3Blue1Brown", "https://www.youtube.com/watch?v=spUNpyF58BY", "The single best visual explanation of what a spectrum is."),
    c("MIT 6.003 Signals and Systems", "Dennis Freeman", "https://ocw.mit.edu/courses/6-003-signals-and-systems-fall-2011/", "Lectures, problem sets and exams — the real course."),
  ],
  "sampling-quantization": [
    t("Sampling and quantization", "Oppenheim & Schafer, ch. 4", null, "The sampling theorem and quantization noise, properly."),
    a("The Scientist and Engineer's Guide to DSP", "Steven Smith", "https://www.dspguide.com/", "Free book; chapters 2–3 on ADC and quantization."),
  ],
  aliasing: [
    a("Sampling, aliasing and the Nyquist theorem", "All About Circuits, Vol. IV", "https://www.allaboutcircuits.com/textbook/digital/", "The fold diagram, worked out."),
    c("MIT 6.003 — sampling lectures", "MIT OCW", "https://ocw.mit.edu/courses/6-003-signals-and-systems-fall-2011/", "Lectures 15–18."),
  ],
  convolution: [
    v("Convolution, visually", "3Blue1Brown", "https://www.youtube.com/@3blue1brown", "The flip-and-slide picture, animated."),
    a("Convolution — interactive", "Setosa", "https://setosa.io/ev/", "Drag the signals and watch the output build."),
    t("Convolution", "Oppenheim & Schafer, ch. 2", null, "Discrete convolution as the response to an impulse."),
  ],
  "fourier-dft": [
    v("But what is a Fourier series? From heat flow to drawing with circles", "3Blue1Brown", "https://www.youtube.com/watch?v=r6sGWTCMz2k", "Why harmonics reconstruct a square wave, and what Gibbs looks like."),
    a("The DFT, chapter by chapter", "The Scientist and Engineer's Guide to DSP", "https://www.dspguide.com/", "Free; chapter 8 is the DFT with no hand-waving."),
  ],
  filters: [
    c("MIT 6.002 — frequency response and filters", "MIT OCW", "https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/", "The analogue half; 6.003 covers the discrete half."),
    a("Filter circuits", "All About Circuits, Vol. II, ch. 8", "https://www.allaboutcircuits.com/textbook/alternating-current/", "RC, RL and RLC responses with plots."),
  ],
  correlation: [
    a("Correlation and CPA", "ChipWhisperer docs", "https://chipwhisperer.readthedocs.io/", "The exact statistic this app's lab computes, explained by its authors."),
    t("Correlation and regression", "OpenStax Introductory Statistics 2e, ch. 12", "https://openstax.org/details/books/introductory-statistics-2e", "The textbook treatment, with exercises."),
  ],
  "noise-averaging": [
    a("Averaging and noise", "ChipWhisperer docs", "https://chipwhisperer.readthedocs.io/", "Why alignment comes before averaging."),
    t("Noise", "Horowitz & Hill, ch. 8", null, "Shot, thermal and 1/f noise, and what averaging can and cannot fix."),
  ],

  // devices
  "bands-doping": [
    t("Semiconductor physics", "Sedra & Smith, ch. 3", null, "Bands, doping and carrier concentration."),
    a("Semiconductors", "All About Circuits, Vol. III, ch. 2", "https://www.allaboutcircuits.com/textbook/semiconductors/", "Free, and it starts from atoms."),
  ],
  "pn-junction": [
    a("Diodes and the depletion region", "All About Circuits, Vol. III, ch. 3", "https://www.allaboutcircuits.com/textbook/semiconductors/", "The V-I curve and its temperature coefficient."),
  ],
  "mosfet-physics": [
    t("MOS transistors", "Sedra & Smith, ch. 5", null, "Threshold, Rds(on), and why it rises with temperature."),
    a("MOSFETs", "All About Circuits, Vol. III, ch. 5", "https://www.allaboutcircuits.com/textbook/semiconductors/", "The switching model and the datasheet parameters."),
  ],
  "cmos-power-leakage": [
    t("Low-power CMOS", "Horowitz & Hill, ch. 14", null, "Dynamic and static power, and where the numbers come from."),
    a("Power in CMOS", "All About Circuits, Vol. IV", "https://www.allaboutcircuits.com/textbook/digital/", "CV²f derived from first principles."),
  ],
  thermal: [
    a("Thermal design and θJA", "Texas Instruments application notes", "https://www.ti.com/lit/an/slod006b/slod006b.pdf", "The thermal resistance chain, with worked examples."),
  ],
  "memory-cells": [
    a("Flash and EEPROM endurance", "All About Circuits, Vol. III", "https://www.allaboutcircuits.com/textbook/semiconductors/", "How a floating gate stores a bit and how it wears out."),
    c("OST2 — firmware and hardware security", "OpenSecurityTraining2", "https://ost2.fyi/", "Free courses that cover flash extraction and fault attacks."),
  ],

  // timing
  "clocks-oscillators": [
    t("Clocking and timing", "Harris & Harris, ch. 3", null, "Crystals, PLLs, and where the ppm budget goes."),
    c("MIT 6.004 Computation Structures", "MIT OCW", "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/", "Clocks, timing and pipelines from gates up."),
  ],
  "setup-hold-metastability": [
    a("Metastability and clock domain crossing", "Clifford Cummings, SNUG papers", "https://www.sunburst-design.com/papers/", "The classic papers on synchronisers, free to download."),
    c("MIT 6.004 — timing and sequential logic", "MIT OCW", "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/", "Setup and hold derived, not asserted."),
  ],
  "bus-timing": [
    a("I2C-bus specification and user manual", "NXP UM10204", "https://www.nxp.com/docs/en/user-guide/UM10204.pdf", "The rise-time table and pull-up limits, from the source."),
    a("SPI, I2C and UART compared", "All About Circuits, Vol. IV", "https://www.allaboutcircuits.com/textbook/digital/", "Timing diagrams for all three."),
  ],
  "reset-and-boot": [
    a("Voltage supervisors and reset ICs", "Texas Instruments", "https://www.ti.com/lit/an/slod006b/slod006b.pdf", "Why an RC reset fails and what a supervisor does instead."),
    c("OST2 — boot and firmware security", "OpenSecurityTraining2", "https://ost2.fyi/", "Boot chains, secure boot and where resets are attacked."),
  ],
  "power-sequencing": [
    a("Power sequencing and inrush", "Texas Instruments", "https://www.ti.com/lit/an/slod006b/slod006b.pdf", "Sequencing order, and what happens when you get it wrong."),
  ],
};

export const SUBJECT_TRACKS = {
  math: [
    c("MIT 18.06 Linear Algebra", "Gilbert Strang", "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/", "The complete course: lectures, problem sets, exams."),
    c("MIT 18.01SC Single Variable Calculus", "MIT OCW", "https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/", "Calculus with problem sets that have solutions."),
    a("Paul's Online Math Notes", "Lamar University", "https://tutorial.math.lamar.edu/", "Algebra through differential equations, each section with worked examples and practice."),
    p("Khan Academy statistics exercises", "Khan Academy", "https://www.khanacademy.org/math/statistics-probability", "Graded practice for the probability lessons."),
    a("Seeing Theory", "Brown University", "https://seeing-theory.brown.edu/", "Interactive probability and statistics."),
  ],
  programming: [
    c("CS50x", "Harvard", "https://cs50.harvard.edu/x/", "The best first course in C, memory and algorithms."),
    a("Beej's Guide to C Programming", "Brian Hall", "https://beej.us/guide/bgc/", "Free, practical, and assumes you will write embedded code."),
    p("CS:APP labs", "CMU", "http://csapp.cs.cmu.edu/3e/labs.html", "Bomb, attack, malloc — the exercises that make memory real."),
    a("Compiler Explorer", "Godbolt", "https://godbolt.org/", "Type C, read the assembly, change the optimisation level."),
    c("MIT 6.006 Introduction to Algorithms", "MIT OCW", "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/", "Complexity, sorting, hashing, graphs."),
  ],
  electrical: [
    c("MIT 6.002 Circuits and Electronics", "Anant Agarwal", "https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/", "The full undergraduate course, with labs and exams."),
    t("All About Circuits — free textbook, five volumes", "All About Circuits", "https://www.allaboutcircuits.com/textbook/", "DC, AC, semiconductors, digital and reference. Every section has review questions."),
    a("Falstad circuit simulator", "Paul Falstad", "https://www.falstad.com/circuit/", "Simulate anything from this subject in the browser."),
    t("The Art of Electronics", "Horowitz & Hill", null, "The bench reference. Chapters 1–3 cover most of this subject."),
    a("Op Amps for Everyone", "Texas Instruments", "https://www.ti.com/lit/an/slod006b/slod006b.pdf", "Free, and the only op-amp book most people need."),
  ],
  signals: [
    c("MIT 6.003 Signals and Systems", "Dennis Freeman", "https://ocw.mit.edu/courses/6-003-signals-and-systems-fall-2011/", "Lectures, problem sets, exams and solutions."),
    t("The Scientist and Engineer's Guide to DSP", "Steven Smith", "https://www.dspguide.com/", "Free book, written for people who measure things."),
    v("Fourier series, from heat flow to drawing with circles", "3Blue1Brown", "https://www.youtube.com/watch?v=r6sGWTCMz2k", "Intuition first, maths second."),
    v("But what is the Fourier Transform?", "3Blue1Brown", "https://www.youtube.com/watch?v=spUNpyF58BY", "What a spectrum actually is."),
  ],
  devices: [
    t("Microelectronic Circuits", "Sedra & Smith", null, "Chapters 3–5 cover the physics and the models."),
    t("All About Circuits, Vol. III — Semiconductors", "All About Circuits", "https://www.allaboutcircuits.com/textbook/semiconductors/", "Free, and it starts from the atom."),
    c("OST2 — hardware and firmware security", "OpenSecurityTraining2", "https://ost2.fyi/", "Free courses that connect device physics to attacks."),
  ],
  timing: [
    c("MIT 6.004 Computation Structures", "MIT OCW", "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/", "Gates to a pipelined processor, with timing derived."),
    t("Digital Design and Computer Architecture", "Harris & Harris", null, "Chapters 3–5: sequential logic, timing, clock domains."),
    a("Clock domain crossing papers", "Clifford Cummings", "https://www.sunburst-design.com/papers/", "The synchroniser papers every firmware engineer should read once."),
    a("I2C-bus specification", "NXP UM10204", "https://www.nxp.com/docs/en/user-guide/UM10204.pdf", "The timing tables this subject's problems use."),
  ],
  physics: [
    c("MIT 8.01SC Classical Mechanics", "MIT OCW", "https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/", "Mechanics with problem sets and exams, taught properly."),
    c("Khan Academy physics", "Khan Academy", "https://www.khanacademy.org/science/physics", "Short lectures and graded practice for every topic in this subject."),
    v("Physics lectures, worked problems", "The Organic Chemistry Tutor", "https://www.youtube.com/@TheOrganicChemistryTutor", "The channel most people actually learn this from: every formula, then numbers."),
    v("Short worked examples, topic by topic", "Mathispower4u", "https://www.youtube.com/@Mathispower4u", "Hundreds of five-minute problem walkthroughs."),
    v("Semiconductor physics playlist", "Neso Academy", "https://www.youtube.com/@nesoacademy", "Bands to devices, in order, with no hand-waving."),
    t("OpenStax University Physics, three volumes", "OpenStax", "https://openstax.org/details/books/university-physics-volume-1", "Free, with exercises and answers in every chapter."),
    a("The Feynman Lectures on Physics", "Caltech", "https://www.feynmanlectures.caltech.edu/", "Read the chapters on energy, fields and semiconductors for the intuition."),
    a("HyperPhysics", "Georgia State University", "http://hyperphysics.phy-astr.gsu.edu/hbase/hframe.html", "A concept map of the whole subject, two clicks from any formula."),
  ],
};