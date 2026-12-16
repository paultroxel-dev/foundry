import { EXTRA_GAMES } from "./games-extra";

// The arcade: eight games across the main subject areas, then a second set of
// sixteen covering fault injection and the foundations the later courses lean
// on. Each game is a small model of a real failure or design problem: you change
// parameters, the model answers, and the answer is the lesson.
const BASE_GAMES = [
  {
    id: "logic-forge",
    title: "Logic Forge",
    area: "logic",
    areaLabel: "Logic & Digital",
    accent: "mint",
    difficulty: "Intro",
    minutes: 12,
    blurb: "Build a gate network that matches a target truth table before the gate budget runs out.",
    brief:
      "You are given eight truth-table rows and a gate budget. Wire two-input gates from the three inputs, pick which signal is the output, and verify. Every gate you add costs points, so a correct circuit that is also minimal scores highest.",
    rules: [
      "Gates are two-input: AND, OR, XOR, NAND, NOR.",
      "Any earlier signal can feed a later gate — inputs or another gate's output.",
      "Verify compares all eight rows. A mismatch costs a life.",
      "Points: 100 per solved round, plus 25 for every gate you did not need.",
    ],
    objectives: [
      "Derive a truth table from a written function",
      "Recognise parity, majority and exactly-one shapes",
      "Minimise gate count under a budget",
    ],
    debrief:
      "A truth table is the specification; gates are one implementation of it. The habit worth keeping is verifying all rows rather than the three you thought of.",
  },
  {
    id: "divider-duel",
    title: "Divider Duel",
    area: "circuits",
    areaLabel: "Analog & Circuits",
    accent: "azure",
    difficulty: "Core",
    minutes: 10,
    blurb: "Hit a target voltage with two resistors, and find out what the load does to your arithmetic.",
    brief:
      "A resistive divider is the first analogue circuit everyone builds and the first one everyone gets wrong, because the load sits in parallel with the bottom resistor. Pick R1 and R2 from E12 values and watch the loaded output move away from the unloaded calculation.",
    rules: [
      "Vout = Vin × (R2‖Rl) / (R1 + (R2‖Rl)) — the load is part of the divider.",
      "Tolerance is given per round; the error is measured against the target.",
      "Some rounds cap the total current draw, so a stiff divider is not allowed.",
      "Points fall as the error grows, and a failed round costs a life.",
    ],
    objectives: [
      "Compute a loaded divider rather than an unloaded one",
      "Read the trade between accuracy, current and power",
      "Pick standard E12 values that stay inside tolerance",
    ],
    debrief:
      "Every divider is a loaded divider. The value of a low-impedance divider is accuracy; the cost is current and heat, and that trade is the whole design.",
  },
  {
    id: "aliasing-arena",
    title: "Aliasing Arena",
    area: "signals",
    areaLabel: "Signals & Sampling",
    accent: "violet",
    difficulty: "Core",
    minutes: 12,
    blurb: "Choose a sample rate and an anti-alias cutoff so nothing folds into the band you care about.",
    brief:
      "You have a handful of tones, a protected band, and two controls: how fast you sample and where the anti-alias filter cuts. Every tone above Nyquist folds somewhere, and the filter is what decides whether it arrives loud enough to matter.",
    rules: [
      "A tone above fs/2 folds to |f − fs·round(f/fs)|.",
      "A tone above the cutoff is attenuated at 40 dB per octave.",
      "An alias landing in the protected band above −48 dB is a failure.",
      "Filtering out the tone you wanted is also a failure. Lower sample rates score higher.",
    ],
    objectives: [
      "Predict where a tone lands after sampling",
      "Use the anti-alias filter instead of brute-forcing the sample rate",
      "Explain why an undersampled high tone becomes an in-band signal",
    ],
    debrief:
      "Aliasing is not noise, it is a real signal at the wrong frequency, and once it is sampled nothing downstream can tell the difference. The filter is the only place the decision is reversible.",
  },
  {
    id: "heap-siege",
    title: "Heap Siege",
    area: "firmware",
    areaLabel: "Firmware & Memory",
    accent: "amber",
    difficulty: "Advanced",
    minutes: 15,
    blurb: "Place allocations so a single overflow lands on the target pointer without tripping a header.",
    brief:
      "Twelve heap cells, first-fit allocation, headers in front of every chunk. Your job is to arrange allocations so that a buffer ends exactly where an overflow reaches the target cell — and every header you cross aborts the process.",
    rules: [
      "Every chunk costs one header cell plus its payload cells.",
      "Allocation is first fit: the lowest run of free cells that fits.",
      "An overflow writes forward from the end of a chunk.",
      "Crossing a header corrupts the heap and ends the attempt. Actions are limited.",
    ],
    objectives: [
      "Reason about placement under first fit",
      "Land a write on a specific cell without touching a header",
      "See why fragmentation changes what a bug is reachable from",
    ],
    debrief:
      "Heap exploitation is placement before it is payload. The same overflow is harmless or fatal depending on what the allocator put next to the buffer.",
  },
  {
    id: "bus-whisperer",
    title: "Bus Whisperer",
    area: "hardware",
    areaLabel: "Buses & Protocols",
    accent: "mint",
    difficulty: "Core",
    minutes: 12,
    blurb: "Recover the bytes from a bit capture by finding the sampling edge, the bit order and the offset.",
    brief:
      "A logic analyser gives you a line of bits and nothing else: no clock polarity, no bit order, no idea where the frame starts. Set the sampling edge, the order and the offset until the decoded bytes match the transaction you were told to find.",
    rules: [
      "Sampling on the leading edge shifts the capture by one bit against the trailing edge.",
      "Bit order decides whether each byte is assembled MSB-first or LSB-first.",
      "Offset drops leading bits — real captures start mid-frame.",
      "Each failed verification costs a life; a clean decode scores the round.",
    ],
    objectives: [
      "Understand why CPHA shifts the sample point by a bit",
      "Decode a frame by hand from levels and edges",
      "Recognise a capture that starts mid-frame",
    ],
    debrief:
      "A bus is a timing contract. If the decode looks like noise, the settings are wrong before the hardware is: try the other edge, then the other order, then move the start.",
  },
  {
    id: "trace-hunter",
    title: "Trace Hunter",
    area: "sidechannel",
    areaLabel: "Side-Channel",
    accent: "violet",
    difficulty: "Advanced",
    minutes: 14,
    blurb: "Collect power traces, watch the correlation rise on the right key byte, and commit before you waste traces.",
    brief:
      "One AES key byte is hiding behind a noisy measurement. Each collection adds traces; each trace raises the correlation of the correct guess and, more slowly, the noise on every wrong one. You choose when the signal is clear enough to commit.",
    rules: [
      "Correlation is computed between the Hamming weight of a stand-in S-box output and the measured sample.",
      "Collecting more traces sharpens every guess, including the wrong ones.",
      "Commit to one of the six leading candidates. A wrong commit costs a life.",
      "Points fall as you spend traces: the skill is stopping at the right moment.",
    ],
    objectives: [
      "Read a correlation ranking rather than a single number",
      "Decide when a side-channel signal is resolved",
      "See how noise trades against measurement count",
    ],
    debrief:
      "A side-channel attack is a statistics problem with a deadline. The question is never whether correlation exists, it is whether it is separable from the noise on the traces you can afford.",
  },
  {
    id: "nonce-necropolis",
    title: "Nonce Necropolis",
    area: "crypto",
    areaLabel: "Cryptography",
    accent: "ember",
    difficulty: "Advanced",
    minutes: 15,
    blurb: "Audit a device design, watch six attacks land, and fix the design without breaking the constraints.",
    brief:
      "You inherit a device protocol: a cipher mode, a nonce source, a key derivation, a tag comparison and a boot RNG. Run the audit to see which attacks succeed against it, then change the design until nothing lands — while the round's constraints take away the easy options.",
    rules: [
      "Every audit runs all six attacks against the current design.",
      "Each change to the design costs points; each audit costs points.",
      "Some options are unavailable in later rounds: no secure storage, no clock.",
      "Block all six within the audit budget to clear the round.",
    ],
    objectives: [
      "Map a design choice to the attack it enables",
      "Read an audit as evidence rather than opinion",
      "Fix a protocol under a real constraint instead of an ideal one",
    ],
    debrief:
      "None of these failures is a broken cipher. Every one is a design decision that made a valid primitive useless, which is where almost all real crypto failures live.",
  },
  {
    id: "token-siege",
    title: "Token Siege",
    area: "ai",
    areaLabel: "AI & Automation",
    accent: "azure",
    difficulty: "Core",
    minutes: 12,
    blurb: "Answer from the right section inside a token budget, and compact the context before it costs you the answer.",
    brief:
      "A question, a corpus of four sections, and a hard token budget. Search tells you where to look, reading costs context, and a quote-check is the only thing that turns a plausible answer into a verified one. Answer from the wrong section and the fluent wrong answer is what ships.",
    rules: [
      "Search costs tokens and narrows the section.",
      "Reading a section adds its text to the context.",
      "Above 8,000 tokens of context the answer degrades — compact it or lose accuracy.",
      "Answering without a quote-check scores nothing. Leftover budget is worth points.",
    ],
    objectives: [
      "Spend a token budget deliberately",
      "Verify a claim against the source it came from",
      "Recognise context pressure before it changes the answer",
    ],
    debrief:
      "The cost of an answer is not the answer, it is everything you had to read to trust it. Budget for the verification, not just the retrieval.",
  },
];

export const GAMES = [...BASE_GAMES, ...EXTRA_GAMES];

export function getGame(id) {
  return GAMES.find((g) => g.id === id) || null;
}

export const GAME_AREAS = [...new Set(GAMES.map((g) => g.area))].map((area) => ({
  id: area,
  label: GAMES.find((g) => g.area === area).areaLabel,
}));