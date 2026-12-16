// The course the academy is supplemental to. Each week names the chapter a
// student is actually being examined on, and the lessons here that cover it.
// A week is "done" when every lesson it points at is marked complete.

export const TEXTBOOKS = {
  nilsson: { title: "Electric Circuits", author: "Nilsson & Riedel", short: "Nilsson" },
  sedra: { title: "Microelectronic Circuits", author: "Sedra & Smith", short: "Sedra" },
  horowitz: { title: "The Art of Electronics", author: "Horowitz & Hill", short: "AoE" },
  oppenheim: { title: "Signals and Systems", author: "Oppenheim & Willsky", short: "Oppenheim" },
  rabaey: { title: "Digital Integrated Circuits", author: "Rabaey et al.", short: "Rabaey" },
  stewart: { title: "Calculus", author: "Stewart", short: "Stewart" },
};

export const TERMS = [
  {
    id: "term-1",
    title: "Term 1 · Circuits and signals",
    blurb: "The first two courses of an EE degree: DC and transient circuit analysis, then the frequency domain.",
    weeks: [
      {
        id: "w1",
        week: 1,
        topic: "Charge, voltage, current and ground",
        note: "Be able to say what a node voltage means, and why ground is a choice rather than a fact.",
        reading: [
          { book: "nilsson", chapter: "Ch. 1–2" },
          { book: "horowitz", chapter: "1.1–1.3" },
        ],
        lessons: [
          { subjectId: "electrical", lessonId: "charge-voltage-current" },
          { subjectId: "physics", lessonId: "units-dimensions" },
        ],
      },
      {
        id: "w2",
        week: 2,
        topic: "Ohm's law, power and the resistor",
        note: "Sign convention for power, and why a resistor's rating is about watts, not ohms.",
        reading: [
          { book: "nilsson", chapter: "Ch. 2" },
          { book: "horowitz", chapter: "1.2" },
        ],
        lessons: [
          { subjectId: "electrical", lessonId: "resistance-power" },
          { subjectId: "physics", lessonId: "uncertainty" },
        ],
        set: "nilsson-01",
      },
      {
        id: "w3",
        week: 3,
        topic: "Series, parallel, KVL and KCL",
        note: "Nodal analysis on a circuit you have never seen, without redrawing it.",
        reading: [
          { book: "nilsson", chapter: "Ch. 3–4" },
          { book: "horowitz", chapter: "1.4" },
        ],
        lessons: [{ subjectId: "electrical", lessonId: "networks-kirchhoff" }],
      },
      {
        id: "w4",
        week: 4,
        topic: "Thévenin, loading and the sagging divider",
        note: "Predict a divider's output before you build it, and explain the gap when it misses.",
        reading: [
          { book: "nilsson", chapter: "Ch. 4" },
          { book: "horowitz", chapter: "1.4" },
        ],
        lessons: [{ subjectId: "electrical", lessonId: "thevenin-loading" }],
        set: "nilsson-02",
      },
      {
        id: "w5",
        week: 5,
        topic: "Capacitors and RC time constants",
        note: "Solve a first-order transient by inspection: τ, the endpoints, and nothing else.",
        reading: [
          { book: "nilsson", chapter: "Ch. 6" },
          { book: "horowitz", chapter: "1.4.3" },
        ],
        lessons: [
          { subjectId: "electrical", lessonId: "capacitance" },
          { subjectId: "physics", lessonId: "capacitance" },
        ],
        set: "horowitz-01",
      },
      {
        id: "w6",
        week: 6,
        topic: "Inductors, di/dt and ground bounce",
        note: "Why breaking an inductor's current is the fastest way to destroy a transistor.",
        reading: [
          { book: "nilsson", chapter: "Ch. 6" },
          { book: "horowitz", chapter: "1.5" },
        ],
        lessons: [
          { subjectId: "electrical", lessonId: "inductance" },
          { subjectId: "physics", lessonId: "inductance" },
        ],
      },
      {
        id: "w7",
        week: 7,
        topic: "AC, impedance and resonance",
        note: "Read a phasor diagram, and say what a circuit does at resonance without algebra.",
        reading: [
          { book: "nilsson", chapter: "Ch. 9" },
          { book: "horowitz", chapter: "1.7" },
        ],
        lessons: [{ subjectId: "electrical", lessonId: "ac-impedance" }],
      },
      {
        id: "w8",
        week: 8,
        topic: "Complex numbers and phasors",
        note: "The maths the whole frequency domain stands on.",
        reading: [{ book: "stewart", chapter: "Ch. 8, appendix H" }],
        lessons: [{ subjectId: "math", lessonId: "trig-complex" }],
      },
    ],
  },
  {
    id: "term-2",
    title: "Term 2 · Devices, silicon and digital",
    blurb: "Electronics proper: the diode, the transistor, and the digital gate built from them.",
    weeks: [
      {
        id: "w9",
        week: 9,
        topic: "Diodes, clamps and ESD",
        note: "Model a diode as 0.7 V and be right about most of the circuit most of the time.",
        reading: [{ book: "sedra", chapter: "Ch. 3–4" }],
        lessons: [{ subjectId: "electrical", lessonId: "diodes-esd" }],
        set: "sedra-01",
      },
      {
        id: "w10",
        week: 10,
        topic: "MOSFETs and BJTs as switches",
        note: "Choose a part by R_DS(on), gate charge and thermal path, not by the datasheet headline.",
        reading: [{ book: "sedra", chapter: "Ch. 5" }],
        lessons: [{ subjectId: "electrical", lessonId: "transistors" }],
      },
      {
        id: "w11",
        week: 11,
        topic: "Op-amps, comparators and feedback",
        note: "Spot the two rules that solve every ideal op-amp circuit, and where they stop applying.",
        reading: [
          { book: "sedra", chapter: "Ch. 2" },
          { book: "horowitz", chapter: "4.1–4.4" },
        ],
        lessons: [{ subjectId: "electrical", lessonId: "opamps" }],
      },
      {
        id: "w12",
        week: 12,
        topic: "Bands, doping and carriers",
        note: "Explain conduction without saying 'electrons flow' and stopping there.",
        reading: [{ book: "sedra", chapter: "Ch. 3.1–3.3" }],
        lessons: [{ subjectId: "devices", lessonId: "bands-doping" }],
      },
      {
        id: "w13",
        week: 13,
        topic: "The PN junction",
        note: "Derive the diode equation's shape, and the 60 mV per decade you will use forever.",
        reading: [{ book: "sedra", chapter: "Ch. 3.4–3.6" }],
        lessons: [{ subjectId: "devices", lessonId: "pn-junction" }],
      },
      {
        id: "w14",
        week: 14,
        topic: "The MOSFET, physically",
        note: "Threshold, channel, saturation: what the square-law model is hiding.",
        reading: [{ book: "sedra", chapter: "Ch. 5.1–5.3" }],
        lessons: [{ subjectId: "devices", lessonId: "mosfet-physics" }],
      },
      {
        id: "w15",
        week: 15,
        topic: "CMOS power, and why power leaks data",
        note: "Separate dynamic, short-circuit and leakage current, and say which one your attack uses.",
        reading: [{ book: "rabaey", chapter: "Ch. 1–3" }],
        lessons: [{ subjectId: "devices", lessonId: "cmos-power-leakage" }],
        set: "rabaey-01",
      },
      {
        id: "w16",
        week: 16,
        topic: "Setup, hold and metastability",
        note: "Compute a timing budget, and know why a synchroniser cannot be fully solved.",
        reading: [{ book: "rabaey", chapter: "Ch. 7" }],
        lessons: [{ subjectId: "timing", lessonId: "setup-hold-metastability" }],
      },
    ],
  },
  {
    id: "term-3",
    title: "Term 3 · Measurement, embedded and security",
    blurb: "Where the degree meets the bench: sampling, noise, layout, and what a probe can and cannot tell you.",
    weeks: [
      {
        id: "w17",
        week: 17,
        topic: "Sampling and quantisation",
        note: "Pick a sample rate and a bit depth from the signal, not from the parts bin.",
        reading: [{ book: "oppenheim", chapter: "Ch. 7" }],
        lessons: [{ subjectId: "signals", lessonId: "sampling-quantization" }],
        set: "oppenheim-01",
      },
      {
        id: "w18",
        week: 18,
        topic: "Aliasing and anti-aliasing",
        note: "Predict exactly where an interferer lands after sampling, then check it on a scope.",
        reading: [{ book: "oppenheim", chapter: "Ch. 7.1–7.3" }],
        lessons: [{ subjectId: "signals", lessonId: "aliasing" }],
      },
      {
        id: "w19",
        week: 19,
        topic: "The DFT and FFT",
        note: "Windows, bins and leakage: why your spectrum is smeared and how to fix it.",
        reading: [{ book: "oppenheim", chapter: "Ch. 9" }],
        lessons: [{ subjectId: "signals", lessonId: "fourier-dft" }],
      },
      {
        id: "w20",
        week: 20,
        topic: "Convolution and impulse response",
        note: "Convolve two short sequences by hand, and explain why a filter's impulse response is its identity.",
        reading: [{ book: "oppenheim", chapter: "Ch. 2" }],
        lessons: [{ subjectId: "signals", lessonId: "convolution" }],
      },
      {
        id: "w21",
        week: 21,
        topic: "Noise, SNR and averaging",
        note: "Know when averaging buys you bits and when it just buys you time.",
        reading: [{ book: "oppenheim", chapter: "Ch. 6, 10" }],
        lessons: [{ subjectId: "signals", lessonId: "noise-averaging" }],
      },
      {
        id: "w22",
        week: 22,
        topic: "Probes, grounds and honest measurement",
        note: "Every measurement is a circuit. Say what yours loads, and by how much.",
        reading: [
          { book: "horowitz", chapter: "Ch. 12, appendix A" },
          { book: "nilsson", chapter: "Ch. 4" },
        ],
        lessons: [{ subjectId: "electrical", lessonId: "measurement-probing" }],
      },
      {
        id: "w23",
        week: 23,
        topic: "Layout, coupling and EMC",
        note: "Find the loop that radiates, and the one that receives.",
        reading: [{ book: "horowitz", chapter: "Ch. 12.6" }],
        lessons: [{ subjectId: "electrical", lessonId: "pcb-emc" }],
      },
      {
        id: "w24",
        week: 24,
        topic: "Memory cells and data remanence",
        note: "Why erasing a key does not erase it, and what that means for a real product.",
        reading: [{ book: "rabaey", chapter: "Ch. 12" }],
        lessons: [{ subjectId: "devices", lessonId: "memory-cells" }],
      },
    ],
  },
];

export const SYLLABUS_WEEKS = TERMS.flatMap((term) => term.weeks.map((w) => ({ ...w, termId: term.id, termTitle: term.title })));

export const SYLLABUS_STATS = {
  terms: TERMS.length,
  weeks: SYLLABUS_WEEKS.length,
  lessons: SYLLABUS_WEEKS.reduce((n, w) => n + w.lessons.length, 0),
  books: Object.keys(TEXTBOOKS).length,
};

export function weekById(id) {
  return SYLLABUS_WEEKS.find((w) => w.id === id) || null;
}