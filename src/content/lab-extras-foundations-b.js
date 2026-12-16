// Prelab theory and measurement tables for the second half of the Foundations
// bench: log scales, sampling, phase, fixed-point, uncertainty and entropy.
export const LAB_EXTRAS_FOUNDATIONS_B = {
  decibels: {
    diagram: "rc",
    prelab: `### A logarithm with a factor attached

A decibel is ten times the base-10 logarithm of a power ratio, or twenty times the logarithm of an amplitude ratio. The two forms exist because power goes as the square of amplitude, and squaring inside a logarithm is multiplying outside it: 20 log(x) = 10 log(x²).

Learn the landmarks and the arithmetic disappears. 3 dB is a factor of two in power, 6 dB is a factor of two in voltage, 10 dB is ten in power, 20 dB is ten in voltage, and 60 dB is a thousand. Cascaded stages add, because their ratios multiply.

### Why a log axis is not a convenience

Any measurement with a wide dynamic range is unreadable on a linear scale. A current trace spanning nanoamps to amps loses everything below the top decade in the same pixel row. A spectrum with a harmonic 60 dB down is invisible on a linear plot and obvious on a log one. The log axis is what makes the small signals exist on screen at all.

### A worked example

Two identical single-pole filters each -3 dB at their corner. At the corner, each passes half the power, so together they pass a quarter, which is -6 dB. In voltage terms each passes 0.707, and 0.707² = 0.5, which is the same answer from the other formula.

### Before you start

Convert 0.1, 0.5, 1, 2 and 10 to dB from memory. Five numbers that cover most of what you will meet.`,
    measurements: [
      { label: "Voltage ratio 0.5 in dB", unit: "dB" },
      { label: "-20 dB as a voltage ratio", unit: "x" },
      { label: "Two cascaded -3 dB stages", unit: "dB" },
      { label: "Power ratio 10 in dB", unit: "dB" },
      { label: "Voltage ratio 10 in dB", unit: "dB" },
      { label: "Ratio for +60 dB", unit: "x" },
    ],
  },

  "sampling-nyquist": {
    diagram: "scope",
    prelab: `### Sampling is multiplication by a comb

An ideal sampler multiplies the input by a train of impulses. In the frequency domain that multiplication becomes convolution, which replicates the signal's spectrum at every multiple of the sample rate. If those copies overlap, the high frequencies of one copy land on the low frequencies of the next, and the original is unrecoverable.

That overlap is aliasing, and the condition that avoids it is the Nyquist criterion: the signal must occupy less than half the sample rate. Exactly half is the boundary case, and nobody designs at the boundary, because a filter has a slope rather than a cliff.

### Fold-back arithmetic

A tone above half the sample rate appears at the distance from the nearest multiple of the sample rate. A 7 kHz tone at 10 kS/s lands at 10 - 7 = 3 kHz. A 12 kHz tone at 10 kS/s lands at 12 - 10 = 2 kHz. The apparent frequency is always below half the sample rate, which is why an alias is so convincing.

### A worked example

You are capturing a 1 kHz signal at 1.5 kS/s and the trace shows 500 Hz. Nothing is broken: 1500 - 1000 = 500. Raising the rate to 10 kS/s and re-capturing gives the true 1 kHz, which is the check that tells you the first capture was an alias rather than a real signal.

### Before you start

State the sample rate you would choose to capture a 100 kHz square wave and the analogue filter you would put in front of it.`,
    measurements: [
      { label: "Apparent frequency of 1 kHz at 1.5 kS/s", unit: "Hz" },
      { label: "Alias of 7 kHz at 10 kS/s", unit: "Hz" },
      { label: "Alias of 12 kHz at 10 kS/s", unit: "Hz" },
      { label: "Minimum rate for a 100 kHz signal", unit: "kS/s" },
      { label: "Practical rate to see a 20 MHz edge", unit: "MS/s" },
      { label: "Nyquist limit for a 10 kS/s capture", unit: "Hz" },
    ],
  },

  "frequency-phase": {
    diagram: "scope",
    prelab: `### One reciprocal and one fraction

Frequency is cycles per second, period is seconds per cycle, and the two are reciprocals. Everything else in this lab is a unit conversion, which is why the errors are arithmetic rather than conceptual and why they are invisible until a timing budget fails.

Phase is the same reciprocal expressed as a fraction of a cycle. A quarter period is 90 degrees, half is 180, and a phase in degrees converts to time by multiplying by the period and dividing by 360. A phase in time converts back the other way.

### Why timing budgets care

Setup and hold are phase relationships. A clock skew of one nanosecond is 0.36 degrees at 1 MHz and 36 degrees at 100 MHz, because the period shrank while the skew did not. That is why a design validated at a low clock can fail at a higher one with identical wiring and identical silicon.

### A worked example

A 20 µs period is 50 kHz. Two traces a quarter period apart at 1 kHz are 250 µs apart, which is 90 degrees. A 2.4 GHz carrier has a 417 ps period, so a 5 cm trace is a meaningful fraction of a wavelength and stops behaving like a wire.

### Before you start

Convert 1 kHz, 1 MHz and 1 GHz to periods. Then say what 1 ns of skew is in degrees at each.`,
    measurements: [
      { label: "Frequency for a 20 µs period", unit: "kHz" },
      { label: "Period of 2.4 GHz", unit: "ps" },
      { label: "Gap for 90 degrees at 1 kHz", unit: "µs" },
      { label: "Phase error of 1 ns skew at 100 MHz", unit: "deg" },
      { label: "Period of 1 MHz", unit: "µs" },
      { label: "Period of 1 GHz", unit: "ns" },
    ],
  },

  "fixed-point": {
    diagram: "cpu",
    prelab: `### An integer with an agreed point

Fixed-point is an integer plus a convention. Q4.4 means four integer bits and four fractional bits in a signed byte, so the scale is 2^4 = 16 and the stored 24 reads as 1.5. The range is -8 to +7.9375 and the resolution is 1/16.

The convention is the type. Two routines that disagree about the scale produce plausible garbage, which is why every fixed-point format in a codebase should be written in the variable name or in a comment beside it.

### Multiplication needs a shift, addition does not

Adding two Q4.4 values keeps the scale, so the result is already Q4.4. Multiplying them multiplies the scales, giving Q8.8 in sixteen bits, so the product has to be shifted right by four to come back. Forgetting the shift produces a value sixteen times too large, which looks like a gain bug rather than a format bug.

### A worked example

1.5 × 2.0 in Q4.4. The raw values are 24 and 32, the product is 768, and 768 >> 4 is 48, which reads as 3.0. The same multiply in Q1.15 with 0.1 encoded as 3277 gives 3277 × 65536 >> 15 = 6554, which reads as 0.20001: the representation error is visible.

### Before you start

Encode 0.5, 1.5 and 2.25 in Q4.4. Then decide, for a motor command, whether you want saturation or wrap.`,
    measurements: [
      { label: "Raw value of 1.5 in Q4.4", unit: "dec" },
      { label: "Raw product of 1.5 × 2.0 in Q4.4", unit: "dec" },
      { label: "Raw value of 0.1 in Q1.15", unit: "dec" },
      { label: "Resolution of Q4.4", unit: "1/16" },
      { label: "Shift needed after a Q4.4 multiply", unit: "bits" },
      { label: "Range of a signed Q4.4 byte", unit: "min..max" },
    ],
  },

  uncertainty: {
    diagram: "scope",
    prelab: `### A reading is a range

Every instrument has an accuracy specification, and the reading it displays is the centre of a range that specification defines. A 3.30 V reading at one percent is 3.30 ± 0.033 V. Writing the range down is not pedantry: it is the difference between knowing whether a 30 mV discrepancy is a fault or noise.

Resolution and accuracy are different properties. A 12-bit converter on a 3.3 V reference resolves 0.8 mV per step, but if the reference itself is one percent off, every step is shifted by 33 mV. The converter resolves finely and knows nothing.

### Propagation, in two rules

Absolute errors add when you add or subtract, so a difference of two large readings carries the sum of their errors and a small difference carries a huge relative error. Random errors fall as the square root of the sample count when averaged, while systematic errors do not fall at all, which is why calibration beats averaging.

### A worked example

Sixteen samples of a noisy 3.30 V reading with 10 mV of random noise average to within 2.5 mV of the mean. Add a 1 percent gain error and every sample is 33 mV high, so averaging sixteen of them gives a very precise wrong answer. Precision is repeatability; accuracy is truth.

### Before you start

Write the range for a 3.30 V reading at 1 percent, then decide whether a 20 mV discrepancy is inside it.`,
    measurements: [
      { label: "Uncertainty of 3.30 V at 1 percent", unit: "mV" },
      { label: "Improvement from averaging 16 samples", unit: "x" },
      { label: "One LSB of a 12-bit ADC on 3.3 V", unit: "mV" },
      { label: "Relative error when subtracting close readings", unit: "%" },
      { label: "Range of 3.30 V at 1 percent", unit: "V" },
      { label: "Absolute error of a 1 percent gain error at 3.3 V", unit: "mV" },
    ],
  },

  "entropy-keyspace": {
    diagram: "cpa",
    prelab: `### Counting possibilities

Entropy measures the number of equally likely possibilities, in bits: an n-bit key has n bits of entropy because there are 2^n of them. Keyspace is the same number without the logarithm. A 40-bit key has about 1.1 trillion possibilities, which at a billion guesses per second is roughly eighteen minutes of work.

The exponential is what makes this a cliff rather than a slope. Sixteen more bits is not sixteen times harder, it is 65 536 times harder. Every bit doubles the work; every bit removed halves it. That is why a truncated key, a weak generator or a 32-bit nonce is a finding and not a style issue.

### Where entropy actually comes from

Entropy is a property of the process that produced a value, not of how the value looks. Six lowercase letters have log2(26^6) = 28 bits, whether or not they happen to spell something. Four words from a 7776-word list have log2(7776^4) = 52 bits, which is why passphrases work: the alphabet is 7776, not 26. A value generated by a broken random number generator has far less entropy than its length suggests.

### A worked example

A device ships with a 40-bit key derived from its serial number. The serial number is printed on the case and sequential, so the keyspace is not 2^40, it is the number of devices shipped. The key length was never the problem; the derivation was.

### Before you start

Compute the keyspace of a 40-bit key and the time to search it at a billion guesses per second. Then do the same for 56 bits.`,
    measurements: [
      { label: "Keyspace of a 40-bit key", unit: "keys" },
      { label: "Search time at 1e9 guesses per second", unit: "min" },
      { label: "Work ratio 56-bit to 40-bit", unit: "x" },
      { label: "Entropy of six lowercase letters", unit: "bits" },
      { label: "Entropy of four words from 7776", unit: "bits" },
      { label: "Bits added by doubling the keyspace", unit: "bits" },
    ],
  },
};