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
};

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