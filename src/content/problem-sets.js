// Chapter problem sets. Every problem is written the way it is examined: a
// statement, a hint you can take, a full worked solution with the arithmetic,
// and the trap that costs marks. LaTeX is rendered by MathText.

export const PROBLEM_SETS = [
  {
    id: "nilsson-01",
    book: "nilsson",
    chapter: "Ch. 1–2",
    title: "Power, energy and the sign convention",
    level: "first year",
    problems: [
      {
        id: "n01-1",
        prompt: "A \\(12\\ \\mathrm{V}\\) source drives \\(250\\ \\mathrm{mA}\\) through a resistor. How much power does the resistor dissipate, and how much energy does it convert in \\(30\\ \\mathrm{s}\\)?",
        hint: "Power is the product of voltage across the element and current through it. Energy is power times time.",
        steps: [
          "\\(P = VI = 12 \\times 0.25 = 3\\ \\mathrm{W}\\)",
          "\\(E = Pt = 3 \\times 30 = 90\\ \\mathrm{J}\\)",
          "Check the rating: a 3 W dissipation needs at least a 5 W part, not a 0.25 W through-hole resistor.",
        ],
        answer: "\\(P = 3\\ \\mathrm{W}\\), \\(E = 90\\ \\mathrm{J}\\).",
        trap: "Using the source's voltage with the resistor's current is fine here only because they are in series. Across any other element, measure the voltage across that element.",
      },
      {
        id: "n01-2",
        prompt: "A \\(12\\ \\mathrm{V}\\) rail feeds a divider of \\(R_1 = 10\\ \\mathrm{k\\Omega}\\) from the rail and \\(R_2 = 4.7\\ \\mathrm{k\\Omega}\\) to ground. What is the output unloaded, and what is it with a \\(10\\ \\mathrm{k\\Omega}\\) load to ground?",
        hint: "Unloaded, the divider rule applies. Loaded, the load sits in parallel with R2.",
        steps: [
          "Unloaded: \\(V_o = 12 \\cdot \\frac{4.7}{10 + 4.7} = 3.84\\ \\mathrm{V}\\)",
          "Loaded: \\(R_2 \\parallel R_L = \\frac{4.7 \\times 10}{4.7 + 10} = 3.20\\ \\mathrm{k\\Omega}\\)",
          "\\(V_o = 12 \\cdot \\frac{3.20}{10 + 3.20} = 2.91\\ \\mathrm{V}\\)",
        ],
        answer: "\\(3.84\\ \\mathrm{V}\\) unloaded, \\(2.91\\ \\mathrm{V}\\) with the \\(10\\ \\mathrm{k\\Omega}\\) load, a \\(24\\ \\% \\) sag.",
        trap: "The divider rule is only valid with nothing downstream drawing current. If the sag matters, buffer it or lower both resistors and accept the standing current.",
      },
      {
        id: "n01-3",
        prompt: "A \\(5\\ \\mathrm{V}\\) source drives \\(1\\ \\mathrm{k\\Omega}\\) and \\(2\\ \\mathrm{k\\Omega}\\) in series. Show that the power delivered by the source equals the power dissipated in the resistors.",
        hint: "Find the current once, then use \\(P = I^2R\\) on each resistor.",
        steps: [
          "\\(I = \\frac{5}{3000} = 1.667\\ \\mathrm{mA}\\)",
          "Source: \\(P = 5 \\times 1.667\\ \\mathrm{mA} = 8.33\\ \\mathrm{mW}\\)",
          "Resistors: \\(I^2(1000) = 2.78\\ \\mathrm{mW}\\), \\(I^2(2000) = 5.56\\ \\mathrm{mW}\\)",
          "\\(2.78 + 5.56 = 8.33\\ \\mathrm{mW}\\) — the balance holds.",
        ],
        answer: "\\(8.33\\ \\mathrm{mW}\\) in, \\(8.33\\ \\mathrm{mW}\\) out.",
        trap: "Power balance is the fastest self-check on any DC problem. If it does not close, an arithmetic sign or a parallel combination is wrong.",
      },
    ],
  },
  {
    id: "nilsson-02",
    book: "nilsson",
    chapter: "Ch. 4",
    title: "Thévenin, loading and maximum power",
    level: "first year",
    problems: [
      {
        id: "n02-1",
        prompt: "A \\(12\\ \\mathrm{V}\\) source has \\(6\\ \\mathrm{k\\Omega}\\) in series and \\(3\\ \\mathrm{k\\Omega}\\) to ground, with the load across the \\(3\\ \\mathrm{k\\Omega}\\). Find the Thévenin equivalent seen by the load.",
        hint: "Open-circuit voltage at the output, then kill the source and look back into the terminals.",
        steps: [
          "\\(V_{oc} = 12 \\cdot \\frac{3}{6 + 3} = 4\\ \\mathrm{V}\\)",
          "Kill the source (short it): the \\(6\\ \\mathrm{k\\Omega}\\) is now in parallel with the \\(3\\ \\mathrm{k\\Omega}\\)",
          "\\(R_{th} = \\frac{6 \\times 3}{6 + 3} = 2\\ \\mathrm{k\\Omega}\\)",
        ],
        answer: "\\(V_{th} = 4\\ \\mathrm{V}\\), \\(R_{th} = 2\\ \\mathrm{k\\Omega}\\).",
        trap: "A voltage source is killed by shorting it, a current source by opening it. Getting that backwards is the single most common exam error here.",
      },
      {
        id: "n02-2",
        prompt: "For that equivalent, what load resistance extracts maximum power, and how much power is it?",
        hint: "Match the load to the source resistance.",
        steps: [
          "\\(R_L = R_{th} = 2\\ \\mathrm{k\\Omega}\\)",
          "\\(P_{max} = \\frac{V_{th}^2}{4R_{th}} = \\frac{16}{8000} = 2\\ \\mathrm{mW}\\)",
        ],
        answer: "\\(R_L = 2\\ \\mathrm{k\\Omega}\\), \\(P = 2\\ \\mathrm{mW}\\).",
        trap: "Maximum power is not maximum efficiency: at match, half the power is burned in the source resistance. A power supply is designed for low output impedance, never for matching.",
      },
      {
        id: "n02-3",
        prompt: "With \\(R_L = 2\\ \\mathrm{k\\Omega}\\) across that equivalent, what is the output voltage, and what fraction of the open-circuit value is it?",
        hint: "The load and the source resistance form a divider.",
        steps: [
          "\\(V_o = 4 \\cdot \\frac{2}{2 + 2} = 2\\ \\mathrm{V}\\)",
          "That is half of \\(V_{oc}\\), which is the signature of a matched load.",
        ],
        answer: "\\(2\\ \\mathrm{V}\\), exactly half of open circuit.",
        trap: "Seeing an output at half the expected value is diagnostic: either the load matches the source, or something is shorting the node. Check which before rebuilding.",
      },
    ],
  },
  {
    id: "horowitz-01",
    book: "horowitz",
    chapter: "Ch. 1",
    title: "RC, impedance and what the probe adds",
    level: "first year",
    problems: [
      {
        id: "h01-1",
        prompt: "A first-order RC low-pass has \\(R = 1\\ \\mathrm{k\\Omega}\\) and \\(C = 100\\ \\mathrm{nF}\\). Find the cutoff frequency and the attenuation at \\(10\\ \\mathrm{kHz}\\).",
        hint: "Cutoff is where the two impedances are equal. Beyond it, the response falls as \\(1/f\\).",
        steps: [
          "\\(f_c = \\frac{1}{2\\pi RC} = \\frac{1}{2\\pi \\cdot 10^3 \\cdot 10^{-7}} = 1.59\\ \\mathrm{kHz}\\)",
          "\\(|H| = \\frac{1}{\\sqrt{1 + (f/f_c)^2}} = \\frac{1}{\\sqrt{1 + 6.28^2}} = 0.157\\)",
          "\\(20\\log_{10}(0.157) = -16.1\\ \\mathrm{dB}\\)",
        ],
        answer: "\\(f_c = 1.59\\ \\mathrm{kHz}\\); about \\(-16\\ \\mathrm{dB}\\) at \\(10\\ \\mathrm{kHz}\\).",
        trap: "A decade above cutoff is \\(-20\\ \\mathrm{dB}\\) only in the limit. At \\(6.3\\times\\) cutoff you are \\(4\\ \\mathrm{dB}\\) short of the asymptote.",
      },
      {
        id: "h01-2",
        prompt: "How long does the same network take to settle within \\(1\\ \\%\\) of its final value after a step?",
        hint: "One time constant gets you to 63 %; settlement is logarithmic.",
        steps: [
          "\\(\\tau = RC = 100\\ \\mu\\mathrm{s}\\)",
          "\\(e^{-t/\\tau} = 0.01 \\Rightarrow t = \\tau \\ln 100 = 4.6\\tau\\)",
          "\\(t = 460\\ \\mu\\mathrm{s}\\)",
        ],
        answer: "About \\(460\\ \\mu\\mathrm{s}\\), or \\(4.6\\tau\\).",
        trap: "\"Settled in five time constants\" is 99.3 %. For a 16-bit measurement that is not settled at all — work the number for the resolution you actually need.",
      },
      {
        id: "h01-3",
        prompt: "A \\(10\\ \\mathrm{M\\Omega}\\) probe with \\(15\\ \\mathrm{pF}\\) of tip capacitance measures a node with \\(100\\ \\mathrm{k\\Omega}\\) of source resistance. What DC error does it introduce, and what bandwidth does the capacitance limit you to?",
        hint: "DC is a plain divider; the capacitance forms an RC with the source resistance.",
        steps: [
          "DC: \\(\\frac{10\\ \\mathrm{M}}{10\\ \\mathrm{M} + 100\\ \\mathrm{k}} = 0.990\\) — a \\(1\\ \\% \\) low reading.",
          "\\(f = \\frac{1}{2\\pi \\cdot 10^5 \\cdot 15 \\times 10^{-12}} \\approx 106\\ \\mathrm{kHz}\\)",
        ],
        answer: "\\(1\\ \\% \\) low at DC, and the probe's own capacitance rolls you off near \\(106\\ \\mathrm{kHz}\\).",
        trap: "The \\(1\\ \\%\\) is the error people notice. The bandwidth limit is the one that turns a fast edge into a smooth curve and makes you blame the circuit.",
      },
    ],
  },
  {
    id: "oppenheim-01",
    book: "oppenheim",
    chapter: "Ch. 7",
    title: "Sampling, aliasing and the converter",
    level: "second year",
    problems: [
      {
        id: "o01-1",
        prompt: "A \\(12\\) bit ADC has a \\(3.3\\ \\mathrm{V}\\) reference. What is one LSB, and what is the ideal quantisation SNR?",
        hint: "\\(V_{ref}/2^n\\), and the familiar \\(6.02n + 1.76\\) rule.",
        steps: [
          "\\(\\mathrm{LSB} = \\frac{3.3}{4096} = 806\\ \\mu\\mathrm{V}\\)",
          "\\(\\mathrm{SNR} = 6.02 \\times 12 + 1.76 = 74\\ \\mathrm{dB}\\)",
        ],
        answer: "\\(806\\ \\mu\\mathrm{V}\\) per count, \\(74\\ \\mathrm{dB}\\) ideal SNR.",
        trap: "That SNR is quantisation only. Real parts give up 1–3 bits to noise, which is what ENOB measures — a 12-bit converter rarely delivers 12 effective bits.",
      },
      {
        id: "o01-2",
        prompt: "You sample at \\(8\\ \\mathrm{kS/s}\\). A \\(1\\ \\mathrm{kHz}\\) signal is present, and so is an interferer at \\(9\\ \\mathrm{kHz}\\). Where does the interferer appear?",
        hint: "Fold anything above Nyquist back around multiples of the sample rate.",
        steps: [
          "Nyquist is \\(4\\ \\mathrm{kHz}\\), so \\(9\\ \\mathrm{kHz}\\) aliases.",
          "\\(9 - 8 = 1\\ \\mathrm{kHz}\\) — folded about the sample rate.",
          "It lands exactly on the signal, so no filter after the converter can separate them.",
        ],
        answer: "At \\(1\\ \\mathrm{kHz}\\), directly on top of the wanted signal.",
        trap: "An aliased interferer is indistinguishable from a real tone. The only fix is an analogue filter before the converter, which is why anti-alias filters are specified in the parts list, not in software.",
      },
      {
        id: "o01-3",
        prompt: "Convolve a \\(T\\)-wide rectangular pulse of unit height with itself. What is the shape, the width, and the peak?",
        hint: "The result's width is the sum of the widths, and the peak is the area of the smaller one.",
        steps: [
          "The overlap of two \\(T\\)-wide pulses grows linearly, peaks, then falls linearly: a triangle.",
          "Width: \\(2T\\). Peak: the overlap when they coincide, area \\(= T\\).",
          "\\(y(t)\\) is a triangle of base \\(2T\\) and height \\(T\\), i.e. a scaled \\(\\Lambda\\).",
        ],
        answer: "A triangle, base \\(2T\\), height \\(T\\).",
        trap: "Convolution is not pointwise multiplication. The width always grows, which is why cascading two filters widens a pulse rather than preserving it.",
      },
    ],
  },
  {
    id: "sedra-01",
    book: "sedra",
    chapter: "Ch. 3–5",
    title: "Diodes, references and switches",
    level: "second year",
    problems: [
      {
        id: "s01-1",
        prompt: "A \\(5\\ \\mathrm{V}\\) source feeds \\(1\\ \\mathrm{k\\Omega}\\) into a silicon diode to ground. Find the diode current and the voltage across it.",
        hint: "Model the forward diode as a fixed \\(0.7\\ \\mathrm{V}\\) drop and solve the resistor.",
        steps: [
          "\\(V_R = 5 - 0.7 = 4.3\\ \\mathrm{V}\\)",
          "\\(I = \\frac{4.3}{1000} = 4.3\\ \\mathrm{mA}\\)",
        ],
        answer: "\\(V_D \\approx 0.7\\ \\mathrm{V}\\), \\(I \\approx 4.3\\ \\mathrm{mA}\\).",
        trap: "At \\(4.3\\ \\mathrm{mA}\\) the true drop is nearer \\(0.65\\ \\mathrm{V}\\), not \\(0.7\\). The fixed-drop model is a convenience; the exponential is the device.",
      },
      {
        id: "s01-2",
        prompt: "A \\(12\\ \\mathrm{V}\\) rail feeds \\(1\\ \\mathrm{k\\Omega}\\) into a \\(5.1\\ \\mathrm{V}\\) zener, with a \\(2\\ \\mathrm{k\\Omega}\\) load across it. Find the zener current and its dissipation.",
        hint: "The zener holds its node; the series resistor drops the difference. The load takes what it needs.",
        steps: [
          "\\(I_R = \\frac{12 - 5.1}{1000} = 6.9\\ \\mathrm{mA}\\)",
          "\\(I_L = \\frac{5.1}{2000} = 2.55\\ \\mathrm{mA}\\)",
          "\\(I_Z = 6.9 - 2.55 = 4.35\\ \\mathrm{mA}\\), \\(P_Z = 5.1 \\times 4.35\\ \\mathrm{mA} = 22\\ \\mathrm{mW}\\)",
        ],
        answer: "\\(I_Z = 4.35\\ \\mathrm{mA}\\), \\(P_Z = 22\\ \\mathrm{mW}\\).",
        trap: "Check the other corner: with the load removed, the zener takes the whole \\(6.9\\ \\mathrm{mA}\\) and \\(35\\ \\mathrm{mW}\\). Size for that case, not the nominal one.",
      },
      {
        id: "s01-3",
        prompt: "A low-side N-MOSFET with \\(R_{DS(on)} = 50\\ \\mathrm{m\\Omega}\\) switches \\(2\\ \\mathrm{A}\\) from a \\(3.3\\ \\mathrm{V}\\) gate drive. Find the conduction loss and the drain-source drop.",
        hint: "In triode the device is a resistor.",
        steps: [
          "\\(V_{DS} = IR = 2 \\times 0.05 = 100\\ \\mathrm{mV}\\)",
          "\\(P = I^2R = 4 \\times 0.05 = 0.2\\ \\mathrm{W}\\)",
        ],
        answer: "\\(100\\ \\mathrm{mV}\\) across it, \\(0.2\\ \\mathrm{W}\\) dissipated.",
        trap: "\\(R_{DS(on)}\\) is quoted at one gate voltage and one temperature. At \\(3.3\\ \\mathrm{V}\) drive and \\(100\\ ^\\circ\\mathrm{C}\\) it can be double the headline number.",
      },
    ],
  },
  {
    id: "rabaey-01",
    book: "rabaey",
    chapter: "Ch. 1–3",
    title: "Delay, dynamic power and leakage",
    level: "third year",
    problems: [
      {
        id: "r01-1",
        prompt: "A node with \\(20\\ \\mathrm{pF}\\) of capacitance swings \\(1.8\\ \\mathrm{V}\\) at \\(100\\ \\mathrm{MHz}\\) with an activity factor of \\(0.2\\). Find the dynamic power.",
        hint: "\\(P = \\alpha C V^2 f\\).",
        steps: [
          "\\(P = 0.2 \\times 20 \\times 10^{-12} \\times 1.8^2 \\times 10^{8}\\)",
          "\\(= 0.2 \\times 20 \\times 3.24 \\times 10^{-4} = 1.30\\ \\mathrm{mW}\\)",
        ],
        answer: "\\(1.30\\ \\mathrm{mW}\\).",
        trap: "Voltage is squared and frequency is linear. Halving the supply quarters dynamic power; halving the clock only halves it.",
      },
      {
        id: "r01-2",
        prompt: "The same block leaks \\(10\\ \\mu\\mathrm{A}\\) from \\(1.8\\ \\mathrm{V}\\) continuously. How much energy does it waste in a year?",
        hint: "Leakage does not care about the clock.",
        steps: [
          "\\(P = 1.8 \\times 10\\ \\mu\\mathrm{A} = 18\\ \\mu\\mathrm{W}\\)",
          "\\(E = 18\\ \\mu\\mathrm{W} \\times 8760\\ \\mathrm{h} = 158\\ \\mathrm{mWh}\\)",
        ],
        answer: "\\(18\\ \\mu\\mathrm{W}\\), or \\(158\\ \\mathrm{mWh}\\) a year.",
        trap: "On a coin cell that is the whole budget. This is why duty-cycling beats a faster clock in every battery-powered design.",
      },
      {
        id: "r01-3",
        prompt: "A wire is modelled as three identical RC sections, each \\(R\\) and \\(C\\). Find the Elmore delay to the far end.",
        hint: "Each capacitor sees the resistance between it and the source, all the way back.",
        steps: [
          "\\(\\tau = R_1C_1 + (R_1+R_2)C_2 + (R_1+R_2+R_3)C_3\\)",
          "\\(= RC + 2RC + 3RC = 6RC\\)",
        ],
        answer: "\\(\\tau = 6RC\\).",
        trap: "Delay grows with the square of length, not linearly: doubling the sections more than doubles the delay. That is why long lines get buffers.",
      },
    ],
  },
];

export const PROBLEM_SET_STATS = {
  sets: PROBLEM_SETS.length,
  problems: PROBLEM_SETS.reduce((n, s) => n + s.problems.length, 0),
};

export function getProblemSet(id) {
  return PROBLEM_SETS.find((s) => s.id === id) || null;
}