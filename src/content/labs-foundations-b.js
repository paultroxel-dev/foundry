// The second half of the Foundations bench: log scales, sampling, phase,
// fixed-point arithmetic, uncertainty and entropy.
export const LABS_FOUNDATIONS_B = [
  {
    id: "decibels",
    title: "Decibels, Ratios and Log Scales",
    category: "foundations",
    subject: "signals",
    simulator: "filter",
    difficulty: "Intro",
    minutes: 13,
    blurb: "Why a gain of a thousand is 60 dB and why a cascade of stages simply adds.",
    brief: `A decibel is a logarithm wearing a factor of twenty. Power ratios use 10 log10, amplitude ratios use 20 log10, and the two agree only because power goes as the square of amplitude. Once you hold that in your head, the numbers stop being arbitrary: 6 dB is a factor of two in voltage, 20 dB is ten, 60 dB is a thousand.

The bench is a filter with a gain stage. Sweep it and read the response in decibels, then convert the interesting points back to ratios and check them by hand.

The reason this matters on a bench rather than in a maths class is dynamic range. A current trace that spans nanoamps to amps is unreadable as a linear plot and obvious as a log one, and the same is true of a spectrum analyser screen.`,
    objectives: [
      "Convert a voltage ratio to dB and back",
      "Add the gains of cascaded stages instead of multiplying ratios",
      "Explain why a logarithmic axis is the only way to see a wide dynamic range",
    ],
    steps: [
      "Convert a voltage ratio of 0.5 to dB, then check it on the response curve.",
      "Convert -20 dB back to a voltage ratio.",
      "Cascade two stages of -3 dB and state the total.",
      "Convert a power ratio of 10 to dB and compare with the amplitude answer.",
      "Explain why a spectrum analyser uses a log axis for amplitude.",
    ],
    config: { r: 10000, c: 1e-7 },
  },
  {
    id: "sampling-nyquist",
    title: "Sampling, Aliasing and Nyquist",
    category: "foundations",
    subject: "signals",
    simulator: "scope",
    difficulty: "Core",
    minutes: 15,
    blurb: "Sample a signal too slowly and a high frequency comes back wearing a low one.",
    brief: `A sampler does not record a waveform, it records a sequence of numbers, and every sequence is consistent with infinitely many waveforms. Aliasing is the name of that ambiguity: a 7 kHz tone sampled at 10 kS/s produces exactly the same numbers as a 3 kHz tone, and no amount of processing afterwards can tell them apart.

The bench samples a sine at a rate you choose and draws both the true waveform and the reconstructed one. Below twice the signal frequency the two separate, and the reconstructed trace is not an artefact of the display, it is what your firmware would see.

The practical rule is not "sample at twice the frequency", it is "sample well above it and put an analogue filter in front", because a digital filter runs after the damage is done.`,
    objectives: [
      "State the Nyquist limit and identify when a signal violates it",
      "Compute the alias frequency produced by undersampling",
      "Explain why the anti-alias filter must be analogue",
    ],
    steps: [
      "Sample a 1 kHz sine at 10 kS/s and note that the reconstruction matches.",
      "Drop the rate to 1.5 kS/s and read the frequency the samples suggest.",
      "Find the alias of a 7 kHz tone sampled at 10 kS/s.",
      "State the sample rate needed to see the shape of a 20 MHz clock edge.",
      "Explain why an anti-alias filter has to sit before the sampler.",
    ],
    config: {},
  },
  {
    id: "frequency-phase",
    title: "Period, Frequency and Phase",
    category: "foundations",
    subject: "signals",
    simulator: "scope",
    difficulty: "Intro",
    minutes: 12,
    blurb: "Read a period off a graticule, convert it to a frequency, and measure the gap between two traces.",
    brief: `Frequency and period are reciprocals, and phase is that reciprocal measured as a fraction of a cycle. Everything else in this lab is unit conversion, which is precisely why it is worth doing on an instrument: the mistakes are all arithmetic, and arithmetic mistakes are invisible until a timing budget fails.

The bench gives you two traces on a scope with cursors. Set the timebase, place the cursors, read the numbers. Then convert: a period of 20 microseconds is 50 kHz, a quarter period at 1 kHz is 250 microseconds, and 90 degrees is a quarter period by definition.

Timing budgets are where this pays off. Setup and hold are phase relationships, and a clock skew that is fine at 1 MHz is fatal at 100 MHz because the same nanoseconds are a larger fraction of the period.`,
    objectives: [
      "Convert between period and frequency without hesitation",
      "Measure a phase difference in degrees and in time",
      "Explain why a fixed skew becomes a larger phase error at higher frequency",
    ],
    steps: [
      "Read a period of 20 µs and compute the frequency.",
      "Compute the period of a 2.4 GHz carrier.",
      "Measure the gap between two traces a quarter period apart and state the phase in degrees.",
      "Convert 90 degrees at 1 kHz into a time.",
      "Explain why phase margin shrinks as a clock gets faster.",
    ],
    config: {},
  },
  {
    id: "fixed-point",
    title: "Fixed-Point and Scaling",
    category: "foundations",
    subject: "programming",
    simulator: "cpu",
    difficulty: "Core",
    minutes: 15,
    blurb: "Represent 1.5 in eight bits, multiply it, and watch a shift decide the answer.",
    brief: `A fixed-point number is an integer with an agreed decimal point, and the agreement is the whole type. Q4.4 means four integer bits and four fractional bits, so the stored value 24 is read as 1.5. Multiply two Q4.4 numbers and you get Q8.8 in a sixteen-bit register: the arithmetic is correct, the scaling is wrong, and a shift puts it right.

The bench steps a small machine and shows the raw register next to the interpreted value. Do the multiply, look at the register, then shift and look again. Nothing about this is mysterious once you have seen the shift.

The two failure modes are worth naming. Wrap-around turns a large positive command into a large negative one, which on a motor is worse than a stall. Saturation clamps and stays sane. Choose deliberately, per variable, and write it down.`,
    objectives: [
      "Encode and decode a value in a named fixed-point format",
      "Explain why a multiply needs a shift and how much",
      "Choose between saturation and wrap-around for a control output",
    ],
    steps: [
      "Write 1.5 in Q4.4 and confirm the register value.",
      "Multiply 1.5 by 2.0 in Q4.4 and read the raw result before shifting.",
      "Convert 0.1 to Q1.15 and state the representation error.",
      "Choose saturation or wrap for a motor command and justify it.",
      "Explain why a fixed-point multiply needs a shift but an add does not.",
    ],
    config: {},
  },
  {
    id: "uncertainty",
    title: "Uncertainty and Error Propagation",
    category: "foundations",
    subject: "math",
    simulator: "scope",
    difficulty: "Core",
    minutes: 14,
    blurb: "Every reading is a range. Learn to write the range down and to know when it doubles.",
    brief: `A meter that reads 3.30 V at one percent accuracy has told you that the voltage is between 3.267 and 3.333 volts. That is the measurement. The number on the display is a convenient summary of it, and treating it as exact is how a calibration drifts out of spec without anyone noticing.

The bench gives you an instrument with a settable accuracy and a noisy source. Take readings, compute the range, then average many samples and watch the uncertainty on the mean fall as the square root of the count.

Two rules carry most of the weight. Absolute errors add when you subtract two similar quantities, which is why a small difference of large numbers is the worst measurement you can make. And averaging helps only against random noise, never against a gain error, because a consistent bias averages to itself.`,
    objectives: [
      "Write a reading as a value with an uncertainty",
      "Compute the resolution of an ADC and compare it with accuracy",
      "Explain when averaging improves a measurement and when it does not",
    ],
    steps: [
      "Read 3.30 V on a 1 percent instrument and write the range.",
      "Subtract two 1 percent readings that are close together and note the relative error.",
      "Average 16 samples of the same noisy reading and state the improvement.",
      "Compute the resolution of a 12-bit ADC on a 3.3 V reference.",
      "Explain why a 4.5-digit meter cannot resolve a 1 mV change at 30 V.",
    ],
    config: {},
  },
  {
    id: "entropy-keyspace",
    title: "Entropy, Keyspace and Search Time",
    category: "foundations",
    subject: "math",
    simulator: "sidechannel",
    difficulty: "Core",
    minutes: 15,
    blurb: "Count the keys, convert to time, and see where the line between feasible and not sits.",
    brief: `Entropy is a count of possibilities expressed in bits, and keyspace is the same thing without the logarithm. A 40-bit key has 2^40 possibilities, which is a trillion, which at a billion guesses per second is about eighteen minutes. A 128-bit key is not thirty-two times that, it is 2^88 times that.

The bench is a search with a clock. Choose a key length, choose a guess rate, and read how long the exhaustive search takes. Then compare a random key with a passphrase, where the entropy comes from the size of the word list rather than the size of the alphabet.

The number to carry away is not a specific time, it is the shape: every bit you add doubles the work, and every bit you lose halves the key. That is why a truncated key is a finding and a long key with a bad generator is still a finding.`,
    objectives: [
      "Compute a keyspace from a key length",
      "Convert a keyspace and a guess rate into a search time",
      "Explain why entropy depends on how a value was generated, not on how long it is",
    ],
    steps: [
      "Compute the keyspace of a 40-bit key and convert it to a search time at 1e9 guesses per second.",
      "Compare that with a 56-bit key and state the ratio.",
      "Compute the entropy of a six-character lowercase password.",
      "Compute the entropy of four words chosen from a 7776-word list.",
      "Explain why a 128-bit key is adequate and a 40-bit key is not.",
    ],
    config: {},
  },
];