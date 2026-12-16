// What to read with each lesson. Every course and subject has a primary text;
// lessons where a specific chapter is the right one override it. References are
// at topic level rather than invented page numbers: a chapter title is checkable,
// a page number is not.

const AOE = ["The Art of Electronics, 3rd ed.", null, "https://artofelectronics.net/"];
const DDC = ["Harris & Harris, Digital Design and Computer Architecture", null, null];
const PRE = ["Practical Reverse Engineering (Dang, Gazet, Bachaalany)", null, null];
const SDM = ["Intel Software Developer's Manual", null, "https://www.intel.com/sdm"];
const ARM = ["Armv7-M Architecture Reference Manual", null, null];
const CRYPTO = ["Serious Cryptography (Aumasson)", null, null];
const BONEH = ["A Graduate Course in Applied Cryptography (Boneh & Shoup)", null, "https://toc.cryptobook.us/"];
const MANGARD = ["Power Analysis Attacks (Mangard, Oswald & Popp)", null, null];
const HHH = ["The Hardware Hacking Handbook (Woudenberg & O'Flynn)", null, null];
const DSP = ["The Scientist and Engineer's Guide to DSP (Smith)", null, "https://www.dspguide.com/"];
const SP800 = ["NIST SP 800-115, Technical Guide to Information Security Testing", null, "https://csrc.nist.gov/pubs/sp/800/115/final"];
const CTFGUIDE = ["CTF Field Guide (Trail of Bits)", null, "https://trailofbits.github.io/ctf/"];
const KNR = ["The C Programming Language (Kernighan & Ritchie)", null, null];
const CSAPP = ["Computer Systems: A Programmer's Perspective", null, null];
const SEDRA = ["Microelectronic Circuits (Sedra & Smith)", null, null];
const FEEDBACK = ["Debugging: The 9 Indispensable Rules (Agans)", null, null];
const SRE = ["Site Reliability Engineering (Google)", null, "https://sre.google/sre-book/table-of-contents/"];
const MISSING = ["The Missing Semester of Your CS Education (MIT)", null, "https://missing.csail.mit.edu/"];
const PROGIT = ["Pro Git", null, "https://git-scm.com/book/en/v2"];
const OWASPLLM = ["OWASP Top 10 for LLM Applications", null, "https://owasp.org/www-project-top-10-for-large-language-model-applications/"];
const AIRMF = ["NIST AI Risk Management Framework", null, "https://www.nist.gov/itl/ai-risk-management-framework"];
const FEED = ["Feynman Lectures on Physics", null, "https://www.feynmanlectures.caltech.edu/"];
const CW = ["ChipWhisperer documentation", null, "https://chipwhisperer.readthedocs.io/"];
const BEJ = ["Beej's Guide to C Programming", null, "https://beej.us/guide/bgc/"];
const SZE = ["Sze & Lee, Semiconductor Devices: Physics and Technology", null, null];
const TAYLOR = ["Taylor, An Introduction to Error Analysis", null, null];
const OTT = ["Ott, Noise Reduction Techniques in Electronic Systems", null, null];
const JOHNSON = ["Johnson & Graham, High-Speed Digital Design", null, null];
const RESUME = ["The Tech Resume Inside Out (Orosz)", null, null];
const CTCI = ["Cracking the Coding Interview (McDowell)", null, null];
const ASKAMGR = ["Ask a Manager (Green)", null, "https://www.askamanager.org/"];
const OSGUIDE = ["GitHub, Open Source Guides", null, "https://opensource.guide/"];
const ATTAWAY = ["MATLAB: A Practical Introduction to Programming and Problem Solving (Attaway)", null, null];
const SIMULINK = ["MathWorks Simulink documentation — model-based design", null, "https://www.mathworks.com/help/simulink/"];
const FUSION = ["Autodesk Fusion help — modelling, drawings and tolerances", null, null];
const CHU = ["FPGA Prototyping by Verilog Examples (Chu)", null, null];
const GHIDRA = ["The Ghidra Book (Eagle & Nance)", null, null];
const PMA = ["Practical Malware Analysis (Sikorski & Honig)", null, null];
const OPENOCD = ["OpenOCD user's guide, and the GDB remote protocol", null, "https://openocd.org/doc/html/index.html"];
const SIGROK = ["sigrok / PulseView protocol decoder documentation", null, "https://sigrok.org/wiki/Main_Page"];
const MCKINNEY = ["Python for Data Analysis (McKinney)", null, "https://wesmckinney.com/book/"];
const WIRESHARK = ["Wireshark User's Guide", null, "https://www.wireshark.org/docs/wsug_html_chunked/"];
const VERSTEEG = ["Versteeg & Malalasekera, An Introduction to Computational Fluid Dynamics", null, null];
const TECHWRITING = ["Google, Technical Writing course", null, "https://developers.google.com/tech-writing"];
const COREBOOT = ["coreboot documentation — boot flow and stages", null, "https://doc.coreboot.org/"];
const OP1 = ["OpenStax University Physics Vol. 1 (free)", null, "https://openstax.org/details/books/university-physics-volume-1"];
const OP2 = ["OpenStax University Physics Vol. 2 (free)", null, "https://openstax.org/details/books/university-physics-volume-2"];
const OP3 = ["OpenStax University Physics Vol. 3 (free)", null, "https://openstax.org/details/books/university-physics-volume-3"];

// The primary text for a course or a foundation subject. Shown on every lesson
// that has no chapter-level assignment of its own.
export const COURSE_READINGS = {
  circuits: [[AOE[0], "the chapters on loading, transients, impedance and power", AOE[2]], [SEDRA[0], "the sections on small-signal models and frequency response"]],
  firmware: [[PRE[0], "the chapters on firmware and code recovery"], [SDM[0], "the instruction set reference for the architecture you are reading", SDM[2]]],
  logic: [[DDC[0], "the chapters on combinational and sequential logic"]],
  buses: [[AOE[0], "the digital interface chapters, then the bus specification itself", AOE[2]]],
  crypto: [[CRYPTO[0], "the chapters on block ciphers, modes and randomness"], [BONEH[0], "the corresponding chapter when you want the proof", BONEH[2]]],
  sidechannel: [[MANGARD[0], "the chapters on leakage models, CPA and countermeasures"], [CW[0], "the acquisition and analysis tutorials", CW[2]]],
  faults: [[MANGARD[0], "the fault-injection chapter"], [HHH[0], "the fault injection case studies"]],
  signals: [[DSP[0], "the chapters on convolution, the DFT and averaging", DSP[2]]],
  surface: [[HHH[0], "the chapters on interfaces, boot and memory extraction"], [SP800[0], "the assessment methodology", SP800[2]]],
  debug: [[ARM[0], "the debug architecture chapter"], [SDM[0], "the debug and trace sections", SDM[2]]],
  cfw: [[KNR[0], "the chapters on pointers, structures and declarations"], [CSAPP[0], "the chapter on machine-level representation of programs"]],
  ctfcraft: [[CTFGUIDE[0], "the whole guide, once, before your first event", CTFGUIDE[2]]],
  ai: [[OWASPLLM[0], "the injection and excessive-agency entries", OWASPLLM[2]], [AIRMF[0], "the risk framing, for the vocabulary", AIRMF[2]]],
  software: [[PROGIT[0], "chapters 2, 3 and 6", PROGIT[2]], [MISSING[0], "the shell, scripting and debugging lectures", MISSING[2]]],
  career: [[SRE[0], "the chapters on blame-free postmortems and ownership", SRE[2]]],

  // Foundations subjects
  math: [[AOE[0], "the math appendices, then whichever lesson below applies", AOE[2]]],
  physics: [[FEED[0], "the volume that covers the phenomenon you are reading about", FEED[2]]],
  electrical: [[AOE[0], "the corresponding chapter, which is always more concrete than a textbook", AOE[2]], [SEDRA[0], "the exercises, which is where the intuition lands"]],
  programming: [[KNR[0], "the chapter that matches the lesson"], [BEJ[0], "the reference you will actually keep open", BEJ[2]]],
  devices: [[AOE[0], "the device chapters"], [FEED[0], "the semiconductor volume", FEED[2]]],
  timing: [[DDC[0], "the clocking and timing chapters"]],
};

// Where a specific chapter is the right one.
export const LESSON_READINGS = {
  // Circuits
  "cir-01": [[AOE[0], "§1.4–1.6, Thévenin and loading", AOE[2]]],
  "cir-02": [[AOE[0], "the RC and rise-time sections of the transients chapter", AOE[2]]],
  "cir-03": [[AOE[0], "the transmission-line and impedance sections", AOE[2]]],
  "cir-04": [[AOE[0], "the power-supply and grounding chapters", AOE[2]]],

  // Firmware
  "fw-01": [[PRE[0], "the firmware acquisition section"]],
  "fw-02": [[HHH[0], "the chapter on extracting firmware and reading its filesystems"]],
  "fw-03": [[SDM[0], "the calling-convention and stack-frame sections", SDM[2]]],
  "fw-04": [[CSAPP[0], "the chapter on program vulnerabilities"], [PRE[0], "the code-recovery chapter"]],
  "fw-05": [[PRE[0], "the dynamic-analysis section"]],

  // Logic
  "log-01": [[DDC[0], "the combinational logic chapter, including K-maps"]],
  "log-02": [[DDC[0], "the chapter on common combinational blocks"]],
  "log-03": [[DDC[0], "the sequential logic chapter, especially the timing section"]],
  "log-04": [[DDC[0], "the finite state machine chapter"]],

  // Buses
  "bus-01": [[AOE[0], "the SPI section, then the target's datasheet timing table", AOE[2]]],
  "bus-02": [[AOE[0], "the I2C section", AOE[2]]],
  "bus-03": [[AOE[0], "the UART and line-coding sections", AOE[2]]],
  "bus-04": [[HHH[0], "the chapter on identifying and sniffing an unknown interface"]],
  "bus-05": [[HHH[0], "the bus-attack case studies"]],

  // Crypto
  "crypto-01": [[CRYPTO[0], "the first chapter, on what cryptography does and does not do"]],
  "crypto-02": [[CRYPTO[0], "the block cipher and modes chapters"]],
  "crypto-03": [[CRYPTO[0], "the hash, MAC and authenticated-encryption chapters"]],
  "crypto-04": [[BONEH[0], "the RSA and padding chapters", BONEH[2]]],
  "crypto-05": [[CRYPTO[0], "the key-management chapter"]],
  "crypto-06": [[CRYPTO[0], "the randomness chapter"], [SP800[0], "the entropy-assessment appendix", SP800[2]]],
  "crypto-07": [[MANGARD[0], "the chapters on timing and power leakage in implementations"]],
  "crypto-08": [[CRYPTO[0], "the chapter on protocol failures rather than primitives"]],
  "crypto-09": [[BONEH[0], "the post-quantum chapter, for the migration constraints", BONEH[2]]],

  // Side channel
  "sc-01": [[MANGARD[0], "the leakage-model chapter"]],
  "sc-02": [[MANGARD[0], "the acquisition chapter"], [CW[0], "the capture tutorial for your target", CW[2]]],
  "sc-03": [[MANGARD[0], "the CPA chapter, worked through once by hand"]],
  "sc-04": [[MANGARD[0], "the template and profiling chapters"]],
  "sc-05": [[MANGARD[0], "the countermeasure chapter"], [SP800[0], "the validation methodology", SP800[2]]],

  // Faults
  "fi-01": [[HHH[0], "the chapter on glitching physics and setup"]],
  "fi-02": [[CW[0], "the glitch-hunting tutorial", CW[2]]],
  "fi-03": [[HHH[0], "the fault-model case studies"]],
  "fi-04": [[MANGARD[0], "the fault countermeasure sections"]],

  // Signals
  "sig-01": [[DSP[0], "the chapter on first-order systems", DSP[2]]],
  "sig-02": [[DSP[0], "the convolution chapter", DSP[2]]],
  "sig-03": [[DSP[0], "the DFT and FFT chapters", DSP[2]]],
  "sig-04": [[DSP[0], "the correlation chapter", DSP[2]]],
  "sig-05": [[DSP[0], "the noise and averaging chapters", DSP[2]]],

  // Surface
  "srf-01": [[HHH[0], "the threat-modelling chapter"]],
  "srf-02": [[HHH[0], "the chapter on debug interfaces"], [ARM[0], "the debug port chapter"]],
  "srf-03": [[HHH[0], "the boot-chain chapter"]],
  "srf-04": [[HHH[0], "the memory-extraction chapter"]],
  "srf-05": [[HHH[0], "the chapter mapping interfaces to physical attacks"]],

  // Debug
  "dbg-01": [[ARM[0], "the TAP state machine chapter"], [SDM[0], "the JTAG chapter", SDM[2]]],
  "dbg-02": [[ARM[0], "the boundary-scan chapter"]],
  "dbg-03": [[ARM[0], "the SWD chapter"]],
  "dbg-04": [[PRE[0], "the chapter on patching and instrumenting a live target"]],
  "dbg-05": [[ARM[0], "the trace chapter"], [SDM[0], "the trace sections", SDM[2]]],

  // Embedded C
  "cfw-01": [[CSAPP[0], "the chapter on the memory hierarchy and address spaces"]],
  "cfw-02": [[KNR[0], "chapter 5, pointers and arrays"]],
  "cfw-03": [[CSAPP[0], "the chapter on data representation, padding and endianness"]],
  "cfw-04": [[BEJ[0], "the volatile and memory-mapped I/O sections", BEJ[2]]],
  "cfw-05": [[CSAPP[0], "the chapter on undefined behaviour and exploitation"]],

  // CTF craft
  "ctf-01": [[CTFGUIDE[0], "the first-ten-minutes chapter", CTFGUIDE[2]]],
  "ctf-02": [[CTFGUIDE[0], "the hardware and firmware challenge chapter", CTFGUIDE[2]]],
  "ctf-03": [[CTFGUIDE[0], "the encoding and crypto chapter", CTFGUIDE[2]]],
  "ctf-04": [[CTFGUIDE[0], "the writeup chapter", CTFGUIDE[2]]],

  // AI on the bench
  "ai-01": [[OWASPLLM[0], "the model-risk entries, for what the tool is not", OWASPLLM[2]]],
  "ai-02": [[AIRMF[0], "the section on specifying intended use", AIRMF[2]]],
  "ai-03": [[OWASPLLM[0], "the sensitive-information-disclosure entry", OWASPLLM[2]]],
  "ai-04": [[MISSING[0], "the lecture on version control and review, which is the same discipline", MISSING[2]]],
  "ai-05": [[OWASPLLM[0], "the excessive-agency entry", OWASPLLM[2]]],
  "ai-06": [[HHH[0], "the workflow chapters, as the source of tasks worth automating"]],
  "ai-07": [[AIRMF[0], "the measure-and-manage functions", AIRMF[2]]],
  "ai-08": [[OWASPLLM[0], "the supply-chain entry, before you pick a model", OWASPLLM[2]]],
  "ai-09": [[AIRMF[0], "the section on human oversight", AIRMF[2]]],
  "ai-10": [[OWASPLLM[0], "the permission and agency entries", OWASPLLM[2]]],
  "ai-11": [[OWASPLLM[0], "the injection entry, which the harness is the answer to", OWASPLLM[2]]],
  "ai-12": [[AIRMF[0], "the evaluation and testing guidance", AIRMF[2]]],

  // Mathematics
  "bases-and-twos-complement": [[CSAPP[0], "the chapter on representing integers"]],
  "algebra-logarithms": [[AOE[0], "the math appendix on decibels and exponents", AOE[2]]],
  "boolean-sets-logic": [[DDC[0], "the boolean algebra chapter"]],
  "trig-complex": [[AOE[0], "the appendix on complex numbers and impedance", AOE[2]]],
  "calculus-differential": [[AOE[0], "the appendix on derivatives, then the capacitor section", AOE[2]]],
  "calculus-integral": [[AOE[0], "the appendix on integrals and the energy sections", AOE[2]]],
  "calculus-limits": [[AOE[0], "the appendix on series and the small-signal sections", AOE[2]]],
  "calculus-differential-equations": [[SEDRA[0], "the chapters on first- and second-order response"]],
  "calculus-multivariable": [[MANGARD[0], "the chapters on sensitivity and multi-parameter leakage models"]],
  "linear-algebra": [[DSP[0], "the chapter on linear systems and the dot product", DSP[2]]],
  "probability": [[MANGARD[0], "the statistics chapter, which is written for this exact problem"]],
  "statistics-inference": [[MANGARD[0], "the chapter on distinguishing a peak from noise"]],
  "modular-arithmetic": [[CRYPTO[0], "the chapter on RSA and modular arithmetic"]],
  "information-entropy": [[CRYPTO[0], "the chapter on entropy and key strength"]],

  // Electrical
  "charge-voltage-current": [[AOE[0], "§1.1–1.3, the first pages of the book", AOE[2]]],
  "resistance-power": [[AOE[0], "the resistors and power sections", AOE[2]]],
  "networks-kirchhoff": [[AOE[0], "the network-analysis sections", AOE[2]]],
  "thevenin-loading": [[AOE[0], "§1.4–1.6", AOE[2]]],
  "capacitance": [[AOE[0], "the capacitor and RC sections", AOE[2]]],
  "inductance": [[AOE[0], "the inductor and di/dt sections", AOE[2]]],
  "ac-impedance": [[AOE[0], "the impedance and resonance sections", AOE[2]]],
  "diodes-esd": [[AOE[0], "the diode and clamp sections", AOE[2]]],
  "transistors": [[AOE[0], "the transistor-as-switch sections", AOE[2]]],
  "opamps": [[SEDRA[0], "the op-amp and feedback chapters"]],
  "measurement-probing": [[AOE[0], "the chapter on measurement and grounding", AOE[2]]],
  "pcb-emc": [[AOE[0], "the layout and grounding chapters", AOE[2]]],

  // Programming
  "source-to-binary": [[CSAPP[0], "the chapter on compiling and linking"]],
  "types-and-overflow": [[KNR[0], "chapter 2, types and conversions"]],
  "pointers-and-arrays": [[KNR[0], "chapter 5, pointers and arrays"]],
  "memory-layout": [[CSAPP[0], "the chapter on process memory layout"]],
  "structs-endianness": [[KNR[0], "chapter 6, structures"]],
  "bit-manipulation": [[KNR[0], "chapter 2, bitwise operators"]],
  "embedded-c": [[BEJ[0], "the sections on volatile and memory-mapped access", BEJ[2]]],
  "reading-assembly": [[CSAPP[0], "the chapter on assembly"], [SDM[0], "the instruction reference for your target", SDM[2]]],
  "debuggers": [[FEEDBACK[0], "the rules, then the chapter on debuggers"]],
  "python-analysis": [[MISSING[0], "the lecture on scripting and data wrangling", MISSING[2]]],
  "shell-toolchain": [[MISSING[0], "the shell and command-line lectures", MISSING[2]]],

  // The career course
  "cw-01": [[RESUME[0], "the chapters on the summary, the bullet and how much detail to give"]],
  "cw-02": [[RESUME[0], "the annotated resume chapter, read beside your own"]],
  "cw-03": [[RESUME[0], "the chapter on applicant tracking systems and keywords"]],
  "cw-04": [[OSGUIDE[0], "the guide on starting a project someone else can read", OSGUIDE[2]]],
  "cw-05": [[PROGIT[0], "chapter 2, Git basics, as the record a reviewer actually reads", PROGIT[2]], [OSGUIDE[0], "the guide to a readable public project", OSGUIDE[2]]],
  "cw-06": [[ASKAMGR[0], "the columns on approaching people you do not know", ASKAMGR[2]]],
  "cw-07": [[CTCI[0], "the chapter on the interview process, then the behavioural questions"]],
  "cw-08": [[ASKAMGR[0], "the columns on the first months and on managing upward", ASKAMGR[2]], [SRE[0], "the chapters on ownership and blame-free postmortems", SRE[2]]],

  // The tool course
  "sw-01": [[MISSING[0], "the shell and command-line lectures", MISSING[2]]],
  "sw-02": [[PROGIT[0], "chapters 2 and 3, then the branching chapter", PROGIT[2]]],
  "sw-03": [[ATTAWAY[0], "the chapters on matrices and vectorisation"]],
  "sw-04": [[SIMULINK[0], "the getting-started guides on models and simulation", SIMULINK[2]]],
  "sw-05": [[SEDRA[0], "the SPICE simulation sections that follow each chapter"]],
  "sw-06": [[AOE[0], "the construction chapter, on layout, grounding and assembly", AOE[2]]],
  "sw-07": [[FUSION[0], "the tutorials on modelling, drawings and tolerances"]],
  "sw-08": [[DDC[0], "the hardware description language chapters"], [CHU[0], "the chapters on synthesis and state machines"]],
  "sw-09": [[GHIDRA[0], "the chapters on loading a binary, the decompiler and renaming"], [PRE[0], "the code-recovery chapter"]],
  "sw-10": [[PMA[0], "the chapters on disassembly and IDA"]],
  "sw-11": [[OPENOCD[0], "the configuration and GDB sections", OPENOCD[2]], [ARM[0], "the debug architecture chapter"]],
  "sw-12": [[SIGROK[0], "the protocol decoder documentation for the bus you are sniffing", SIGROK[2]]],
  "sw-13": [[MCKINNEY[0], "the chapters on pandas and on reading binary data", MCKINNEY[2]]],
  "sw-14": [[WIRESHARK[0], "the chapters on capture, filters and following a stream", WIRESHARK[2]]],
  "sw-15": [[VERSTEEG[0], "the chapters on the finite volume method, and the ones on what it cannot do"]],
  "sw-16": [[TECHWRITING[0], "the whole course, which is about four hours", TECHWRITING[2]]],

  // Devices
  "bands-doping": [[SZE[0], "the energy-band and carrier-concentration chapters"]],
  "pn-junction": [[SEDRA[0], "the diode chapter"]],
  "mosfet-physics": [[SEDRA[0], "the MOS field-effect transistor chapter"]],
  "cmos-power-leakage": [[AOE[0], "the logic-family chapter, on static and dynamic power", AOE[2]], [HHH[0], "the chapter on power analysis and what leakage reveals"]],
  "thermal": [[AOE[0], "the thermal and reliability sections", AOE[2]], [SZE[0], "the chapter on device reliability"]],
  "memory-cells": [[HHH[0], "the chapter on memory extraction and data remanence"], [SDM[0], "the flash and non-volatile memory sections", SDM[2]]],

  // Physics
  "units-dimensions": [[OP1[0], "ch. 1, Units and Measurement", OP1[2]]],
  "uncertainty": [[TAYLOR[0], "the first chapters, on uncertainty and propagation of error"], [OP1[0], "the section on significant figures", OP1[2]]],
  "resolution-noise": [[DSP[0], "the chapter on signal and noise", DSP[2]], [OTT[0], "the chapter on intrinsic noise"]],
  "forces-torque": [[OP1[0], "the chapters on static equilibrium and torque", OP1[2]]],
  "energy-power": [[OP1[0], "the work, energy and power chapters", OP1[2]]],
  "momentum-shock": [[OP1[0], "the linear momentum and collisions chapter", OP1[2]]],
  "heat-temperature": [[OP2[0], "the temperature and heat chapter", OP2[2]]],
  "thermal-resistance": [[AOE[0], "the thermal chapter", AOE[2]], [OP2[0], "the heat transfer chapter", OP2[2]]],
  "thermal-effects": [[HHH[0], "the case studies on temperature and environmental attacks"], [FEED[0], "the thermodynamics lectures, for why temperature moves a threshold", FEED[2]]],
  "field-potential": [[OP2[0], "the electric charges, fields and potential chapters", OP2[2]]],
  "faraday-loops": [[OP2[0], "the electromagnetic induction chapter", OP2[2]], [HHH[0], "the chapter on near-field probes"]],
  "transmission-lines": [[AOE[0], "the transmission-line and impedance sections", AOE[2]], [JOHNSON[0], "the chapters on transmission lines and reflections"]],
  "waves-basics": [[OP1[0], "the waves chapter", OP1[2]]],
  "reflection-refraction": [[OP3[0], "the geometric optics chapter", OP3[2]]],
  "antennas-probes": [[OP2[0], "the electromagnetic waves chapter", OP2[2]], [HHH[0], "the chapter on probes and near-field measurement"]],
  "lattice-bands": [[SZE[0], "the energy-band chapter"], [FEED[0], "the lectures on solids", FEED[2]]],
  "doping-carriers": [[SZE[0], "the carrier transport chapter"]],
  "mosfet": [[SEDRA[0], "the MOS field-effect transistor chapter"]],
  "photons": [[OP3[0], "the photons and matter waves chapter", OP3[2]]],
  "thermal-noise": [[OTT[0], "the chapter on intrinsic noise"], [DSP[0], "the chapter on signal and noise", DSP[2]]],
  "shot-noise": [[OTT[0], "the chapter on noise sources"], [DSP[0], "the chapter on signal and noise", DSP[2]]],

  // Signals
  "time-vs-frequency": [[DSP[0], "the chapters on the frequency domain", DSP[2]]],
  "sampling-quantization": [[DSP[0], "ch. 3, ADC and DAC", DSP[2]]],
  "aliasing": [[DSP[0], "the sampling theorem section of ch. 3", DSP[2]]],
  "convolution": [[DSP[0], "ch. 6, Convolution", DSP[2]]],
  "fourier-dft": [[DSP[0], "ch. 8, The Discrete Fourier Transform", DSP[2]]],
  "filters": [[DSP[0], "ch. 14–16, the filter chapters", DSP[2]]],
  "correlation": [[DSP[0], "the correlation sections of the convolution chapters", DSP[2]]],
  "noise-averaging": [[DSP[0], "ch. 2, Signal and Noise", DSP[2]]],

  // Digital timing
  "clocks-oscillators": [[DDC[0], "the clocking chapter"]],
  "setup-hold-metastability": [[DDC[0], "the timing chapter, especially the metastability section"]],
  "bus-timing": [[DDC[0], "the bus and memory timing sections"], [SDM[0], "the bus timing sections", SDM[2]]],
  "reset-and-boot": [[COREBOOT[0], "the boot flow and stage documentation", COREBOOT[2]], [HHH[0], "the boot-chain chapter"]],
  "power-sequencing": [[AOE[0], "the power-supply chapter", AOE[2]], [SDM[0], "the power sequencing requirements", SDM[2]]],
};

/**
 * The reading assigned to a lesson: the specific chapter when there is one,
 * otherwise the primary text for its course or subject.
 */
export function readingFor({ lessonId, courseId, subjectId } = {}) {
  const specific = lessonId ? LESSON_READINGS[lessonId] : null;
  if (specific) return { items: specific, scope: "lesson" };
  const fallback = COURSE_READINGS[courseId || subjectId];
  if (fallback) return { items: fallback, scope: "course" };
  return null;
}