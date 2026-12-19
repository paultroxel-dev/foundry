// Real, external teaching videos. Nothing here is generated: every entry is a
// lecture or explainer made by someone else, credited by channel and title.
// The images below are still ours; the video is not.

const CATEGORY_IMAGE = {
  foundations:
    "/images/base44-mirror/6b20e5720d7addc818362508/0aceacdab23f3c2657103630b1327fb8_generated_image.png",
  logic:
    "/images/base44-mirror/6b20e5720d7addc818362508/9af58bd83d70561420473c18e5befcfc_generated_image.png",
  circuits:
    "/images/base44-mirror/6b20e5720d7addc818362508/ce116c3919cdbb5ab2b4c9bd4cab16a4_generated_image.png",
  firmware:
    "/images/base44-mirror/6b20e5720d7addc818362508/9401f6419958f1d61ddaf812c61492e6_generated_image.png",
  hardware:
    "/images/base44-mirror/6b20e5720d7addc818362508/e5ec5442eb9ee62a3eb312c21508f53e_generated_image.png",
  sidechannel:
    "/images/base44-mirror/6b20e5720d7addc818362508/0b3088620a2e1355b40414fb8e97a13a_generated_image.png",
  crypto:
    "/images/base44-mirror/6b20e5720d7addc818362508/bcc712338b7f4636f31be9c61d6aa72c_generated_image.png",
};

const LAB_IMAGE = {
  "uart-race":
    "/images/base44-mirror/6b20e5720d7addc818362508/e08218150add7fc050aec7261b87e86e_generated_image.png",
  "jtag-discovery":
    "/images/base44-mirror/6b20e5720d7addc818362508/60601a70d4563a68dacb233dee0e1030_generated_image.png",
  "heap-spray":
    "/images/base44-mirror/6b20e5720d7addc818362508/1b34dcd4e68169f0fe402ab6a507876e_generated_image.png",
  "wiring-canvas":
    "/images/base44-mirror/6b20e5720d7addc818362508/d7d4c75a3d01777440fad1c9b8aa0f1c_generated_image.png",
  "scope-playground":
    "/images/base44-mirror/6b20e5720d7addc818362508/ce116c3919cdbb5ab2b4c9bd4cab16a4_generated_image.png",
};

// Bench photography: what the setup physically looks like, and what the
// equipment looks like in the hand. Every lab shows two of these next to its
// wiring, because a diagram tells you the topology and a photograph tells you
// which way the connector actually goes on.
const SETUP_PHOTO = {
  solder: {
    src: "/images/base44-mirror/6b20e5720d7addc818362508/2e382be85d733c8cb3f3149cfc2645ae_generated_image.png",
    caption: "a single header pin, iron on the pad and the lead, solder fed in behind the tip",
  },
  clip: {
    src: "/images/base44-mirror/6b20e5720d7addc818362508/e4b686836a981d06998b2335d721733a_generated_image.png",
    caption: "an SOIC-8 clip seated on the flash, pin 1 dot on the left, ribbon leaving the top",
  },
  header: {
    src: "/images/base44-mirror/6b20e5720d7addc818362508/94818c65f2f60376ecbaa2821f08ce82_generated_image.png",
    caption: "one jumper seated at a time, pin by pin, never a whole row at once",
  },
  bench: {
    src: "/images/base44-mirror/6b20e5720d7addc818362508/c295d90e8877ece552ce632b4938c205_generated_image.png",
    caption: "the bench itself: target, capture board, scope probes and a meter",
  },
};

const LAB_PHOTOS = {
  foundations: ["header", "bench"],
  logic: ["header", "bench"],
  circuits: ["bench", "header"],
  firmware: ["clip", "bench"],
  hardware: ["clip", "solder"],
  sidechannel: ["bench", "header"],
};

const PHOTO_OVERRIDES = {
  "i2c-eeprom-dump": ["clip", "solder"],
  "jtag-discovery": ["header", "bench"],
  "flash-dump": ["clip", "solder"],
  "swd-halt": ["header", "bench"],
  "scope-playground": ["bench", "header"],
  "wiring-canvas": ["header", "bench"],
};

/** Two bench photographs for a lab: the detail, then the whole setup. */
export function labSetupPhotos(lab) {
  const keys = PHOTO_OVERRIDES[lab?.id] || LAB_PHOTOS[lab?.category] || ["bench", "header"];
  return keys.map((k) => ({ key: k, ...SETUP_PHOTO[k] }));
}

export const BENCH_IMAGE =
  "/images/base44-mirror/6b20e5720d7addc818362508/a93729184e010d6bece0c60fe1445da6_generated_image.png";

const V = (channel, title, url) => ({ channel, title, url });

export const EDU_VIDEO = {
  benEater: V(
    "Ben Eater",
    "8-bit computer update — the series introduction",
    "https://www.youtube.com/watch?v=HyznrdDSSGM&list=PLowKtXNTBypGqImE405J2565dvjafglHU"
  ),
  cpu: V("In One Lesson", "How a CPU Works", "https://www.youtube.com/watch?v=cNN_tTXABUA"),
  mit6002: V(
    "MIT OpenCourseWare",
    "6.002 — Circuits and Electronics, lecture 1",
    "https://www.youtube.com/watch?v=AfQxyVuLeCs&list=PL9F74AFA03AA06A11"
  ),
  scope: V(
    "GreatScott!",
    "Everything you need to know when buying or using an oscilloscope",
    "https://www.youtube.com/watch?v=d58GzhXKKG8"
  ),
  serial: V(
    "Electronoobs",
    "Serial communications explained: UART, I2C and SPI",
    "https://www.youtube.com/watch?v=IyGwvGzrqp8"
  ),
  spi: V("Rohde & Schwarz", "Understanding SPI", "https://www.youtube.com/watch?v=0nVNwozXsIc"),
  logic2: V(
    "Saleae",
    "Logic 2 tutorial — decoding SPI",
    "https://www.youtube.com/watch?v=Ak9R4yxQPhs"
  ),
  uartFirmware: V(
    "Technically Unsure",
    "Mastering UART: extracting firmware on unknown boards",
    "https://www.youtube.com/watch?v=s8s3gvZPc0c"
  ),
  jtag: V(
    "Hardware Hacking Tutorial",
    "How to find the JTAG interface",
    "https://www.youtube.com/watch?v=_FSM_10JXsM"
  ),
  embedded: V(
    "Quantum Leaps",
    "Modern Embedded Systems Programming, lesson 1",
    "https://www.youtube.com/watch?v=hnj-7XwTYRI&list=PLPW8O6W-1chwyTzI3BHwBLbGQoPFxPAPM"
  ),
  bareMetal: V("Low Byte Productions", "STM32 bare metal development, series 0",
    "https://www.youtube.com/watch?v=uQQsDWLRDuI&list=PLVfOnriB1RjU524hNBqlumqmajQyfqNuf"
  ),
  liveoverflow: V(
    "LiveOverflow",
    "Developing an intuition for binary exploitation",
    "https://www.youtube.com/watch?v=akCce7vSSfw"
  ),
  defconHardware: V(
    "DEF CON 27",
    "Intro to hardware hacking",
    "https://www.youtube.com/watch?v=HuCbr2588-w"
  ),
  rpiGlitch: V("Colin O'Flynn (NewAE)", "Voltage glitching a Raspberry Pi 3 B+ with ChipWhisperer-Lite",
    "https://www.youtube.com/watch?v=dVkCNiM0PL8"
  ),
  cwOverview: V("Colin O'Flynn (NewAE)", "ChipWhisperer: a two-minute overview",
    "https://www.youtube.com/watch?v=Ya7UsmJTpd8"
  ),
  breakingAes: V("LiveOverflow", "Breaking AES with ChipWhisperer",
    "https://www.youtube.com/watch?v=FktI4qSjzaE"
  ),
  picoGlitcher: V(
    "SySS",
    "Voltage glitching with the Pico Glitcher and Findus",
    "https://www.youtube.com/watch?v=3To4tyzmRsg"
  ),
  gitGithub: V(
    "freeCodeCamp.org",
    "Git and GitHub for beginners — crash course",
    "https://www.youtube.com/watch?v=RGOj5yH7evk"
  ),
  llmIntro: V(
    "Andrej Karpathy",
    "Intro to Large Language Models",
    "https://www.youtube.com/watch?v=zjkBMFhNj_g"
  ),
  promptEng: V(
    "OpenAI",
    "Prompt engineering guide: techniques and best practices",
    "https://platform.openai.com/docs/guides/prompt-engineering"
  ),
};

export const HOME_VIDEO = EDU_VIDEO.benEater;

const CATEGORY_VIDEO = {
  foundations: EDU_VIDEO.benEater,
  logic: EDU_VIDEO.benEater,
  circuits: EDU_VIDEO.scope,
  firmware: EDU_VIDEO.embedded,
  hardware: EDU_VIDEO.jtag,
  sidechannel: EDU_VIDEO.rpiGlitch,
};

const LAB_VIDEO = {
  "uart-race": EDU_VIDEO.serial,
  "wiring-canvas": EDU_VIDEO.spi,
  "gate-bench": EDU_VIDEO.cpu,
  "jtag-discovery": EDU_VIDEO.jtag,
  "heap-spray": EDU_VIDEO.liveoverflow,
  "scope-playground": EDU_VIDEO.scope,
};

const SOP_VIDEO = {
  probe: EDU_VIDEO.scope,
  debug: EDU_VIDEO.jtag,
  memory: EDU_VIDEO.liveoverflow,
  bench: EDU_VIDEO.serial,
  fault: EDU_VIDEO.rpiGlitch,
};

const COURSE_VIDEO = {
  logic: EDU_VIDEO.benEater,
  circuits: EDU_VIDEO.mit6002,
  signals: EDU_VIDEO.scope,
  firmware: EDU_VIDEO.embedded,
  cfw: EDU_VIDEO.bareMetal,
  surface: EDU_VIDEO.defconHardware,
  sidechannel: EDU_VIDEO.cwOverview,
  faults: EDU_VIDEO.rpiGlitch,
  ctfcraft: EDU_VIDEO.liveoverflow,
  buses: EDU_VIDEO.serial,
  debug: EDU_VIDEO.jtag,
  ai: EDU_VIDEO.llmIntro,
};

const ENTRY_VIDEO = {
  Foundations: EDU_VIDEO.cpu,
  Silicon: EDU_VIDEO.mit6002,
  Firmware: EDU_VIDEO.embedded,
  Buses: EDU_VIDEO.serial,
  Attack: EDU_VIDEO.defconHardware,
  Defence: EDU_VIDEO.defconHardware,
  Bench: EDU_VIDEO.scope,
};

const CTF_VIDEO = {
  crypto: EDU_VIDEO.breakingAes,
  hardware: EDU_VIDEO.defconHardware,
  memory: EDU_VIDEO.liveoverflow,
  firmware: EDU_VIDEO.embedded,
  fault: EDU_VIDEO.rpiGlitch,
};

const PAGE_VIDEO = {
  home: EDU_VIDEO.benEater,
  learn: EDU_VIDEO.benEater,
  labs: EDU_VIDEO.jtag,
  sops: EDU_VIDEO.logic2,
  drills: EDU_VIDEO.liveoverflow,
  encyclopedia: EDU_VIDEO.scope,
  ctf: EDU_VIDEO.defconHardware,
};

export function labImage(lab) {
  if (!lab) return CATEGORY_IMAGE.hardware;
  return LAB_IMAGE[lab.id] || CATEGORY_IMAGE[lab.category] || CATEGORY_IMAGE.hardware;
}

export function pageVideo(key) {
  return PAGE_VIDEO[key] || EDU_VIDEO.benEater;
}

export function labVideo(lab) {
  if (!lab) return EDU_VIDEO.jtag;
  if (typeof lab === "string") return LAB_VIDEO[lab] || EDU_VIDEO.jtag;
  return LAB_VIDEO[lab.id] || CATEGORY_VIDEO[lab.category] || EDU_VIDEO.jtag;
}

export function sopVideo(sop) {
  if (!sop) return EDU_VIDEO.scope;
  return SOP_VIDEO[sop.category] || EDU_VIDEO.scope;
}

// Per-lesson lectures, keyed by lesson id. Every entry here was checked
// against YouTube's oEmbed endpoint (200 + matching channel/title) before it
// was written down; a missing id means "no lecture yet", not "use a random one".
// Seed: the Foundations track (logic, circuits, signals, cfw, linuxcli).
const LESSON_VIDEO = {
  // logic
  "log-01": V("The Organic Chemistry Tutor", "Introduction to Karnaugh Maps — Combinational Logic Circuits, Functions & Truth Tables", "https://www.youtube.com/watch?v=RO5alU6PpSU"),
  "log-02": V("element14 presents", "How Combinational Logic Devices Work — The Learning Circuit", "https://www.youtube.com/watch?v=gsmB7J72Tgc"),
  "log-03": V("nandland", "Setup, Hold, Propagation Delay, Timing Errors, Metastability in FPGA", "https://www.youtube.com/watch?v=2V41i4xVTZ8"),
  "log-04": V("ALL ABOUT ELECTRONICS", "Finite State Machine Explained — Mealy Machine and Moore Machine", "https://www.youtube.com/watch?v=kb-Ww8HaHuE"),

  // circuits
  "cir-01": V("CircuitBread", "Thevenin Equivalent Circuits — Basic Circuits", "https://www.youtube.com/watch?v=vT92Sdb1Q0g"),
  "cir-02": V("CircuitBread", "What Are First-Order Circuits? RC and RL Circuits Explained", "https://www.youtube.com/watch?v=DO3bH8eTLKs"),
  "cir-03": V("Eugene Khutoryansky", "Transmission Lines — Signal Transmission and Reflection", "https://www.youtube.com/watch?v=ozeYaikI11g"),
  "cir-04": V("Digital Logic & Programming", "EELE 461-561 Lecture — Ground Bounce", "https://www.youtube.com/watch?v=dflJjQs_43o"),

  // signals
  "sig-01": V("Khan Academy", "RC step response — intuition", "https://www.youtube.com/watch?v=zfqJRZyeGRE"),
  "sig-02": V("3Blue1Brown", "But what is a convolution?", "https://www.youtube.com/watch?v=KuXjwB4LzSA"),
  "sig-03": V("3Blue1Brown", "But what is the Fourier Transform? A visual introduction", "https://www.youtube.com/watch?v=spUNpyF58BY"),
  "sig-04": V("StatQuest with Josh Starmer", "Pearson's Correlation, Clearly Explained!!!", "https://www.youtube.com/watch?v=xZ_z8KWkhXE"),
  "sig-05": V("Keysight Labs", "How to Decrease Noise in your Signals", "https://www.youtube.com/watch?v=sWPRAKayC3g"),

  // cfw — C for firmware
  "cfw-01": V("Artful Bytes", "How Microcontroller Memory Works — Embedded System Project Series #16", "https://www.youtube.com/watch?v=hyIEUCIVhQQ"),
  "cfw-02": V("Return Zero", "sizeof and Arrays in C — Counting Elements and the Array Decay Trap", "https://www.youtube.com/watch?v=MhptO9lC2Gc"),
  "cfw-03": V("Jacob Sorber", "Struct packing: No, you're not going crazy.", "https://www.youtube.com/watch?v=grk4QUDveFw"),
  "cfw-04": V("VoidEmbedded", "Volatile in Embedded C — Why volatile is Critical in Embedded C", "https://www.youtube.com/watch?v=RFKnH7fszI0"),
  "cfw-05": V("HeapSmith", "Undefined Behavior: The Code Your Compiler Is Allowed to Delete", "https://www.youtube.com/watch?v=W8Zt0eCXALk"),

  // linuxcli
  "cli-01": V("freeCodeCamp.org", "The 50 Most Popular Linux & Terminal Commands — Full Course for Beginners", "https://www.youtube.com/watch?v=ZtqBQ68cfJc"),
  "cli-02": V("Travis Media", "Linux File Permissions in 5 Minutes", "https://www.youtube.com/watch?v=LnKoncbQBsM"),
  "cli-03": V("Gary Explains", "Linux Terminal Commands: Pipes and Redirection", "https://www.youtube.com/watch?v=oyc_6UfoW3w"),

  // --- C, firmware, buses, debug, surface, side-channel, faults, crypto,
  // --- CTF craft, AI, engineering software (verified via oEmbed) ---
  "c-01": V("EngMicroLectures", "Compiling, assembling, and linking", "https://www.youtube.com/watch?v=N2y6csonII4"),
  "c-02": V("The Embedded Logic Room", "C Programming: Understanding uint32_t (Fixed-Width Integer Guide)", "https://www.youtube.com/watch?v=IgE9qa7V-SQ"),
  "c-03": V("NextGen Technical Campus", "C Control Flow: if-else, switch, Loops & Jump Statements", "https://www.youtube.com/watch?v=FiVbrBfLjOQ"),
  "c-04": V("CS50", "Call Stacks - CS50 Shorts", "https://www.youtube.com/watch?v=aCPkszeKRa4"),
  "c-05": V("Avey Dev", "What is Array Decay?", "https://www.youtube.com/watch?v=1mdz3nlmN_M"),
  "c-06": V("Bro Code", "C pointers explained", "https://www.youtube.com/watch?v=DplxIq0mc_Y"),
  "c-07": V("HuwsTube", "Master Pointer Arithmetic In 10 Minutes", "https://www.youtube.com/watch?v=ocOFKb6V6XE"),
  "c-08": V("3 minutes master", "Bitfields in C — Bit-Field Conditions, Declaration, Example Program", "https://www.youtube.com/watch?v=WdMzboP7aeE"),
  "c-09": V("LearningLad", "Strings in C Programming Explained — Character Arrays, Null Character & String Terminator", "https://www.youtube.com/watch?v=fJW0FeE0Di8"),
  "c-10": V("Bro Code", "C bitwise operators", "https://www.youtube.com/watch?v=BGeOwlIGRGI"),
  "c-11": V("Bro Code", "Malloc in C is easy!", "https://www.youtube.com/watch?v=n_Se6bt8jM0"),
  "c-12": V("IDNTEQ", "EMV TLV and tags, byte by byte: BER-TLV, templates, value formats", "https://www.youtube.com/watch?v=lBvIxkzqE20"),
  "c-13": V("Neso Academy", "Recursion in C", "https://www.youtube.com/watch?v=kepBmgvWNDw"),
  "c-14": V("Jacob Sorber", "How to Implement a Tree in C", "https://www.youtube.com/watch?v=UbhlOk7vjVY"),
  "c-15": V("LearningLad", "fread and fwrite Explained with Arrays (Binary Files)", "https://www.youtube.com/watch?v=ed4j_RCuaiA"),
  "c-16": V("Portfolio Courses", "Command Line Arguments | C Programming Tutorial", "https://www.youtube.com/watch?v=wa2AfzyOff0"),
  "fw-01": V("Flashback Team", "Extracting Firmware from Embedded Devices (SPI NOR Flash)", "https://www.youtube.com/watch?v=nruUuDalNR0"),
  "fw-02": V("Fresh Forensics", "How Hackers Reverse Engineer Firmware (Binwalk Tutorial)", "https://www.youtube.com/watch?v=D2KEQH0dR-I"),
  "fw-03": V("Tony Gambacorta", "Introduction to Firmware Reversing", "https://www.youtube.com/watch?v=GIU4yJn2-2A"),
  "fw-04": V("BSides Boston", "Bug hunting in firmware and hardware at scale: Tools, tips & real vulnerabilities", "https://www.youtube.com/watch?v=Rd7Ao0zQI3A"),
  "fw-05": V("Make Me Hack", "#07 - How To Emulate Firmware With QEMU", "https://www.youtube.com/watch?v=3yP3QOT-h98"),
  "bus-01": V("Rohde & Schwarz", "Understanding SPI", "https://www.youtube.com/watch?v=0nVNwozXsIc"),
  "bus-02": V("Rohde & Schwarz", "Understanding I2C", "https://www.youtube.com/watch?v=CAvawEcxoPU"),
  "bus-03": V("Rohde & Schwarz", "Understanding UART", "https://www.youtube.com/watch?v=sTHckUyxwp8"),
  "bus-04": V("element14 presents", "Instrument Basics: Logic Analyzer - Workbench Wednesdays", "https://www.youtube.com/watch?v=u1DYs2I-_lU"),
  "bus-05": V("Crow - Cyber", "IoT hacking: P2 - SPI, I2C", "https://www.youtube.com/watch?v=C472HpYItl8"),
  "dbg-01": V("EEVblog", "EEVblog #499 - What is JTAG and Boundary Scan?", "https://www.youtube.com/watch?v=TlWlLeC5BUs"),
  "dbg-02": V("JTAGTUBE", "What is JTAG/boundary scan - how does it work", "https://www.youtube.com/watch?v=SiEfwPMKbtY"),
  "dbg-03": V("LiveOverflow", "Remote Debugging ARM Chip with SWD/JTAG - Hardware Wallet Research #3", "https://www.youtube.com/watch?v=EpA25bCHHtk"),
  "dbg-04": V("EXPLIoT", "IoT Hardware Hacking: Debug Hacks (JTAG and SWD)", "https://www.youtube.com/watch?v=EWpaGZwmRFA"),
  "dbg-05": V("Arm", "ARM Cortex-M Series - Debug and Trace", "https://www.youtube.com/watch?v=Mm-zBVhEnFc"),
  "srf-01": V("Black Hat", "Security is Easier Before PCB Assembly: Easy Threat Modeling for Hardware", "https://www.youtube.com/watch?v=W5p6zGpjdLY"),
  "srf-02": V("Make Me Hack", "#02 - How To Find The UART Interface - Hardware Hacking Tutorial", "https://www.youtube.com/watch?v=6_Q663YkyXE"),
  "srf-03": V("Tech Strong With Shobhit", "Secure Boot — The Chain of Trust from Power-On", "https://www.youtube.com/watch?v=mwuYNtCSlEY"),
  "srf-04": V("Matt Brown", "In-Circuit Firmware Extraction with the CH341A", "https://www.youtube.com/watch?v=6Z5aWu9tqmA"),
  "srf-05": V("DEFCONConference", "DEF CON 20 - Ang Cui - Embedded Device Firmware Vulnerability Hunting Using FRAK", "https://www.youtube.com/watch?v=EKy_f-etWy8"),
  "sc-01": V("Colin O'Flynn", "Introduction to Side-Channel Power Analysis (SCA, DPA)", "https://www.youtube.com/watch?v=OlX-p4AGhWs"),
  "sc-02": V("Colin O'Flynn", "ECED4406 - 0x500 Introduction to Side Channel Attacks", "https://www.youtube.com/watch?v=D1DNz5sNDgE"),
  "sc-03": V("NilayJ", "CPA: Correlation Power Analysis on STM32F4 dataset traces", "https://www.youtube.com/watch?v=d20Z1UNwsuE"),
  "sc-04": V("Side Channel Security", "Jonas and the Template of Doom — Leaking User Input with Cache Template Attacks", "https://www.youtube.com/watch?v=7wrE45jOTW4"),
  "sc-05": V("Side Channel Security", "Mask, Hide and Seek — Mitigating Power Analysis with Masking & Hiding", "https://www.youtube.com/watch?v=4jdYNO0jhSs"),
  "fi-01": V("Aseem Jakhar", "Laser, Glitches & Secret Keys - The Dark Art of Fault Injection", "https://www.youtube.com/watch?v=Xfp8oW32tw0"),
  "fi-02": V("Advanced Security Training", "Glitching and Fault Injection: Finding the Right Voltage", "https://www.youtube.com/watch?v=16UcoPLdXD4"),
  "fi-03": V("Security BSides London", "An Introduction To Fault-Injection For Exploiting Bug-Free Code In Embedded Systems", "https://www.youtube.com/watch?v=Ycn5qVvgfyE"),
  "fi-04": V("Hack In The Box", "Debunking Fault Injection Myths And Misconceptions", "https://www.youtube.com/watch?v=-aOGcUetoSY"),
  "crypto-01": V("Practical Networking", "Encryption - Symmetric Encryption vs Asymmetric Encryption", "https://www.youtube.com/watch?v=o_g-M7UBqI8"),
  "crypto-02": V("Computerphile", "Modes of Operation - Computerphile", "https://www.youtube.com/watch?v=Rk0NIQfEXBA"),
  "crypto-03": V("Practical Networking", "MAC / HMAC - Message Authentication Code", "https://www.youtube.com/watch?v=fzMIjWFYQl0"),
  "crypto-04": V("Spanning Tree", "Diffie-Hellman Key Exchange: How to Share a Secret", "https://www.youtube.com/watch?v=85oMrKd8afY"),
  "crypto-05": V("LearnCantrill", "What are hardware security modules (HSM), why we need them and how they work", "https://www.youtube.com/watch?v=szagwwSLbXo"),
  "crypto-06": V("Rick's Tech & Language Channel", "Hardware Random Number Generator", "https://www.youtube.com/watch?v=wjMchavBsAk"),
  "crypto-07": V("Joe Grand", "Side Channel Timing Attack Demonstration", "https://www.youtube.com/watch?v=2-zQp26nbY8"),
  "crypto-09": V("Encryption Consulting LLC", "Post-Quantum Cryptography Migration Planning Explained (Part 1)", "https://www.youtube.com/watch?v=UsCwetDZSC4"),
  "ctf-01": V("Mad Hat", "CTFs explained in 5 Minutes", "https://www.youtube.com/watch?v=nCMGIR8V-NE"),
  "ctf-02": V("LiveOverflow", "Identifying UART and main() in an AVR firmware (ft. Zeta Two) part 1 - rhme2", "https://www.youtube.com/watch?v=hyoPAOTrUMc"),
  "ctf-03": V("ISC2 New Jersey Chapter", "CTF Walkthrough: Base64 Cryptography Challenge", "https://www.youtube.com/watch?v=Q_G6AjMhJDE"),
  "ctf-04": V("comdeyOVERFLOW", "Introduction to CTFS Writeups", "https://www.youtube.com/watch?v=rONM4Z-m4aU"),
  "ai-01": V("3Blue1Brown", "Large Language Models explained briefly", "https://www.youtube.com/watch?v=LPZh9BOjkQs"),
  "ai-02": V("Microsoft Developer", "Stop Writing Prompts. Start Writing Specs.", "https://www.youtube.com/watch?v=Orr7qadkZD8"),
  "ai-03": V("IBM Technology", "What is Retrieval-Augmented Generation (RAG)?", "https://www.youtube.com/watch?v=T-D1OfcDW1M"),
  "ai-05": V("Jeff Su", "AI Agents, Clearly Explained", "https://www.youtube.com/watch?v=FwOTs4UxQS4"),
  "ai-07": V("IBM Technology", "Why Large Language Models Hallucinate", "https://www.youtube.com/watch?v=cfqtFvWOfg0"),
  "ai-09": V("Futurepedia", "Top 7 AI Agent Tools That Actually Work", "https://www.youtube.com/watch?v=_vLi76x43b0"),
  "ai-12": V("Stanford Online", "How to Evaluate AI Agents: Benchmark Design - CS329Z Lecture 12", "https://www.youtube.com/watch?v=_iVIugwpiUI"),
  "sw-01": V("RP Singh", "How to work with GCC | Compilation process and GCC", "https://www.youtube.com/watch?v=Qn-PrsAKcco"),
  "sw-02": V("ByteByteGo", "How Git Works: Explained in 4 Minutes", "https://www.youtube.com/watch?v=e9lnsKot_SQ"),
  "sw-03": V("MATLAB", "Working with Arrays in MATLAB", "https://www.youtube.com/watch?v=q8lUOI0uqTo"),
  "sw-04": V("MATLAB", "Getting Started with Simulink for Controls", "https://www.youtube.com/watch?v=bE179wgm164"),
  "sw-05": V("Aleksandar Haber PhD", "LTspice: Start With Circuit Simulation in LTspice - Tutorial", "https://www.youtube.com/watch?v=uKncjuXmm2o"),
  "sw-06": V("DigiKey", "KiCad 9.0 – Getting Started Part 6 - Laying Out Your First PCB", "https://www.youtube.com/watch?v=zdieFtrvjew"),
  "sw-07": V("The SE Lab's", "Design Your First PCB in Fusion 360", "https://www.youtube.com/watch?v=bCFXaa4sAhw"),
  "sw-08": V("Phil's Lab", "FPGA Design Tutorial (Verilog, Simulation, Implementation) - Phil's Lab #109", "https://www.youtube.com/watch?v=msXKWn24TN4"),

  // --- career, remaining software, AI, crypto-08 ---
  "cw-01": V("mayuko", "How to Write Your Best Resume for Software Engineering Jobs — Tips from an ex-FAANG recruiter", "https://www.youtube.com/watch?v=J5gy9iqjwXM"),
  "cw-02": V("Anthony Sistilli", "How to make a Dev resume that actually gets you hired", "https://www.youtube.com/watch?v=fD0E57QYSPk"),
  "cw-03": V("Indeed", "A Guide to Applicant Tracking Systems — Resume Tips", "https://www.youtube.com/watch?v=DksA_vF84JA"),
  "cw-04": V("Tamer Shaheen", "How to Create an Engineering Portfolio", "https://www.youtube.com/watch?v=n6vJL-m3QgU"),
  "cw-06": V("TEDx Talks", "An introvert's guide to networking — Rick Turoczy, TEDxPortland", "https://www.youtube.com/watch?v=Cj98mr_wUA0"),
  "cw-07": V("Tech With Tim", "7 Steps to Pass Technical Interviews — What I Actually Did", "https://www.youtube.com/watch?v=BH3y1V7KUKg"),
  "cw-08": V("Engineering Leadership", "How to Thrive in Your First 90 Days in a New Role as an Engineer", "https://www.youtube.com/watch?v=G2t8yc9HGv8"),
  "sw-09": V("stacksmashing", "Ghidra quickstart & tutorial: Solving a simple crackme", "https://www.youtube.com/watch?v=fTGTnrgjuGA"),
  "sw-10": V("MalwareAnalysisForHedgehogs", "IDA vs Binary Ninja vs Ghidra after 1.5 years using them", "https://www.youtube.com/watch?v=k2gzFV2-czc"),
  "sw-11": V("SystemDR", "Embedded RISC-V Debug with OpenOCD — Complete OpenOCD & GDB Tutorial", "https://www.youtube.com/watch?v=9K9V-IuGXT8"),
  "sw-12": V("Sayanee Basu", "Decoding UART, I2C and a non-standard signal with a Saleae logic analyzer", "https://www.youtube.com/watch?v=jocVpFqlpOo"),
  "sw-13": V("freeCodeCamp.org", "Automate with Python – Full Course for Beginners", "https://www.youtube.com/watch?v=PXMJ6FS7llk"),
  "sw-14": V("Anson Alexander", "Wireshark Tutorial for Beginners — Network Scanning Made Easy", "https://www.youtube.com/watch?v=qTaOZrDnMzQ"),
  "sw-15": V("The Efficient Engineer", "Understanding the Finite Element Method", "https://www.youtube.com/watch?v=GHjopp47vvQ"),
  "sw-16": V("Christian Lempa", "Writing technical documentation — tutorial with Confluence", "https://www.youtube.com/watch?v=d6Cs11AZqV4"),
  "ai-04": V("LaurieWired", "ghidraMCP: Now AI Can Reverse Malware", "https://www.youtube.com/watch?v=u2vQapLAW88"),
  "ai-06": V("Matt Brown", "Automating Hardware Hacking with Claude Code", "https://www.youtube.com/watch?v=Z5uBrFNiBlA"),
  "ai-08": V("Tech With Tim", "Learn Ollama in 15 Minutes — Run LLM Models Locally for FREE", "https://www.youtube.com/watch?v=UtSSMs6ObqY"),
  "ai-10": V("Coding with Preet", "AI Agent Security: Guardrails, Permissions, Prompt Injection", "https://www.youtube.com/watch?v=N1bUoSnIFPw"),
  "ai-11": V("Stanford Online", "How AI Agents Use Tools: Function Calling & MCP — CS329Z Lecture 4", "https://www.youtube.com/watch?v=s0S38lz6O7M"),
  "crypto-08": V("USENIX", "WOOT '26 — Practical Attacks on a Decentralized Secure Messenger Session", "https://www.youtube.com/watch?v=KQTbSC4vnzI"),
};;

/** The lecture attached to one lesson, or null when none has been seeded yet. */
export function lessonVideo(lessonId) {
  return LESSON_VIDEO[lessonId] || null;
}

export function courseVideo(course) {
  if (!course) return null;
  // An unmapped course has NO lecture — never fall back to someone else's
  // video. The old `|| EDU_VIDEO.benEater` fallback is what put a Ben Eater
  // 8-bit-computer clip on every lesson in courses without an entry.
  return COURSE_VIDEO[course.id] || CATEGORY_VIDEO[course.track] || null;
}

export function entryVideo(entry) {
  if (!entry) return EDU_VIDEO.cpu;
  return ENTRY_VIDEO[entry.category] || EDU_VIDEO.cpu;
}

export function ctfVideo(challenge) {
  if (!challenge) return EDU_VIDEO.liveoverflow;
  return CTF_VIDEO[challenge.category] || EDU_VIDEO.liveoverflow;
}