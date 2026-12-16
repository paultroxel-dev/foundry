// Foundations labs need no equipment, so the hardware panel becomes a short
// note on how to run the virtual bench instead of a wiring guide.
export const LAB_HARDWARE_FOUNDATIONS = [
  {
    labId: "number-systems",
    kit: [],
    deskOnly: true,
    intro: `There is no equipment in this lab, and that is deliberate: number bases are learned by converting, not by probing. The bench below is a four-register machine that will accept whatever you write into it.

The only tool you need is a pencil. Write each conversion down before you type it, because reading the answer off the screen teaches nothing.`,
    setup: [
      {
        title: "Open the bench with paper ready",
        body: "Write the five conversions from the step list on one sheet before touching the machine.",
        check: "You have five answers on paper, wrong or right.",
      },
      {
        title: "Do the steps in order",
        body: "Each step exercises one idea: representation, width, then shifting. Skipping to the last one skips the lesson.",
        check: "You can state the width of the register without looking.",
      },
      {
        title: "Record every reading",
        body: "Fill the measurement table as you go. The table is the lab report, and a lab without one is a demo.",
        check: "All six rows have a value in them.",
      },
    ],
  },
  {
    labId: "twos-complement",
    kit: [],
    deskOnly: true,
    intro: `No hardware. The bench is a small machine with a flags register, and the whole lab is about reading those flags rather than the result.

Have the signed range of a byte in front of you: -128 to 127. Every question in this lab is answered by asking whether the value fits in that range.`,
    setup: [
      {
        title: "Write the ranges first",
        body: "Byte, signed byte, 16-bit word, signed 16-bit word. Four ranges, one line.",
        check: "You wrote -128..127 without a calculator.",
      },
      {
        title: "Step the arithmetic yourself",
        body: "Compute each result by hand, then step the machine. The gap between the two is what you are learning.",
        check: "You predicted the flag state before pressing step.",
      },
      {
        title: "Record the flags",
        body: "Carry and overflow are separate rows in the table for a reason. Fill both.",
        check: "Every row has a carry and an overflow value.",
      },
    ],
  },
  {
    labId: "boolean-algebra",
    kit: [],
    deskOnly: true,
    intro: `The bench is a single gate with a truth table, which is enough to check any reduction you can write down.

Work on paper first. The value of the bench is that it makes being wrong cheap, so use it to test your reductions rather than to find them.`,
    setup: [
      {
        title: "Write the truth tables by hand",
        body: "Two inputs means four rows. Fill them before you drive the gate.",
        check: "Four rows per expression, all filled.",
      },
      {
        title: "Check each reduction row by row",
        body: "A reduction is only valid if it agrees on every row, not on the interesting ones.",
        check: "Every row of the original matches the reduced form.",
      },
      {
        title: "Record the literal counts",
        body: "The measurement table asks for the count before and after. That number is the point of minimisation.",
        check: "Both counts are recorded.",
      },
    ],
  },
  {
    labId: "ohms-law",
    kit: [],
    deskOnly: true,
    intro: `This lab is usually run with a bench supply, a resistor and a meter. The virtual bench reproduces the same arithmetic and the same limit: the resistor has a power rating.

If you do have a meter and a resistor, the lab runs identically in reality, and the numbers will agree to within the tolerance of the parts.`,
    setup: [
      {
        title: "Set the supply and read the current",
        body: "Start at 3.3 V across 1 kΩ. Note the current and compute the power in the same breath.",
        check: "Your current and power agree with V = IR and P = VI.",
      },
      {
        title: "Find the rating point",
        body: "Raise the voltage until the resistor is at a quarter watt. Note the voltage and the current.",
        check: "You reached 0.25 W and can say what voltage did it.",
      },
      {
        title: "Do the series division",
        body: "Two resistors in series on 3.3 V. The larger one takes the larger share, and the two shares add to the supply.",
        check: "Your two drops add to 3.3 V.",
      },
    ],
  },
  {
    labId: "divider-loading",
    kit: [],
    deskOnly: true,
    intro: `A divider needs no equipment to reason about, but it needs a load to be interesting. The bench supplies both: an ideal open-circuit output and a loaded one, side by side.

The habit this lab installs is asking "what is driving this node, and what is loading it" before trusting any voltage on a schematic.`,
    setup: [
      {
        title: "Measure the open-circuit output",
        body: "10 kΩ over 10 kΩ on 3.3 V. Compute it, then read it.",
        check: "Your computed value matches the bench.",
      },
      {
        title: "Add a load and watch it sag",
        body: "Attach 10 kΩ and read the output again. Note the direction and the size of the change.",
        check: "You can explain the new value from the parallel combination.",
      },
      {
        title: "Design to a budget",
        body: "Choose the pair for 1.8 V from 3.3 V with a 100 µA ceiling. Two constraints, two resistors.",
        check: "Your divider passes 100 µA or less and lands on 1.8 V.",
      },
    ],
  },
  {
    labId: "rc-transient",
    kit: [],
    deskOnly: true,
    intro: `This lab is a generator, a resistor, a capacitor and a probe. The bench draws the trace and gives you a cursor, so the measurement is available without a scope.

If you have a scope, run it for real as well. Watching a capacitor charge on a real instrument is worth more than the same trace on a screen, and the numbers should match to within part tolerance.`,
    setup: [
      {
        title: "Compute tau before you look",
        body: "10 kΩ and 100 nF. One multiplication, one unit check.",
        check: "You wrote 1 ms and can say why the units work.",
      },
      {
        title: "Read the trace at one and five tau",
        body: "Use the cursor. Note that one tau is 63 percent, not half.",
        check: "Both cursor readings match the exponential.",
      },
      {
        title: "Change one part at a time",
        body: "Halve R, then restore it and halve C. Same tau, different corner frequency.",
        check: "You can state both effects without the bench.",
      },
    ],
  },
  {
    labId: "decibels",
    kit: [],
    deskOnly: true,
    intro: `No hardware. A filter response curve and a calculator are the whole bench, and the conversion is the skill.

Keep the landmarks on paper: 3 dB, 6 dB, 10 dB, 20 dB. With those four numbers you can estimate any gain to within a decibel without a calculator.`,
    setup: [
      {
        title: "Write the four landmarks",
        body: "3 dB, 6 dB, 10 dB, 20 dB with their ratios, in both power and voltage form.",
        check: "You have eight ratios written down.",
      },
      {
        title: "Convert in both directions",
        body: "Ratio to dB and dB to ratio. The second direction is the one people cannot do.",
        check: "You converted -20 dB to a ratio without hesitating.",
      },
      {
        title: "Cascade two stages",
        body: "Add the decibels and check that multiplying the ratios gives the same answer.",
        check: "Both routes reach the same number.",
      },
    ],
  },
  {
    labId: "sampling-nyquist",
    kit: [],
    deskOnly: true,
    intro: `A sampler and a sine generator are all this lab needs, and the bench provides both with the reconstruction drawn next to the samples.

The number to carry away is not two samples per cycle. It is ten, plus an analogue filter in front of the converter.`,
    setup: [
      {
        title: "Capture well above Nyquist first",
        body: "1 kHz at 10 kS/s. Confirm the reconstruction matches before you trust the instrument.",
        check: "The trace is a clean 1 kHz sine.",
      },
      {
        title: "Break it on purpose",
        body: "Drop the rate to 1.5 kS/s and read the frequency the samples suggest.",
        check: "You computed 500 Hz before reading the bench.",
      },
      {
        title: "Do the fold-back arithmetic",
        body: "For each capture, work out the alias from the sample rate before looking at the answer.",
        check: "Three aliases predicted correctly in a row.",
      },
    ],
  },
  {
    labId: "frequency-phase",
    kit: [],
    deskOnly: true,
    intro: `Two traces and a timebase. The bench gives you cursors and a graticule, which is exactly what a scope gives you, minus the probe compensation.

The conversions are the lab. If you can go from period to frequency and from phase to time without pausing, every timing budget you meet afterwards is arithmetic rather than mystery.`,
    setup: [
      {
        title: "Set the timebase to the period",
        body: "Aim for two or three periods on screen. More than that and the cursor resolution costs you accuracy.",
        check: "Two to three cycles visible.",
      },
      {
        title: "Measure period, then convert",
        body: "Read the period with the cursors and compute the frequency by hand.",
        check: "Your computed frequency matches the bench.",
      },
      {
        title: "Measure the gap between traces",
        body: "Place the cursors on matching edges and convert the gap to degrees.",
        check: "Your degrees match the measured fraction of a period.",
      },
    ],
  },
  {
    labId: "fixed-point",
    kit: [],
    deskOnly: true,
    intro: `The bench is a machine that shows the raw register next to the interpreted value. That pairing is the whole lab: the raw number is what the hardware has, and the interpreted one is what your code claims.

Keep a sheet with the format written at the top. Every question here is answered by the scale, not by the bits.`,
    setup: [
      {
        title: "Write the format down",
        body: "Q4.4: four fractional bits, scale 16, range -8 to +7.94.",
        check: "You wrote the scale and the range.",
      },
      {
        title: "Encode before you compute",
        body: "Convert the decimal to raw first, then do the arithmetic in raw values.",
        check: "Your raw value matches the bench.",
      },
      {
        title: "Look at the product twice",
        body: "Read the raw product, then shift it and read the interpreted result. Two numbers, one truth.",
        check: "You can state the shift without the bench.",
      },
    ],
  },
  {
    labId: "uncertainty",
    kit: [],
    deskOnly: true,
    intro: `An instrument with a settable accuracy and a noisy source. The bench lets you take many readings quickly, which is the only way to see averaging work.

Write every result as a value plus a range. A bare number is not a measurement.`,
    setup: [
      {
        title: "Write the range for every reading",
        body: "Accuracy times value, plus the resolution of the display.",
        check: "Every row of the table has a range, not just a value.",
      },
      {
        title: "Average and watch it improve",
        body: "Take sixteen readings, average them, and compare the spread with a single reading.",
        check: "The improvement is about a factor of four.",
      },
      {
        title: "Add a bias and try again",
        body: "Introduce a gain error and average sixteen samples. The answer gets precise and stays wrong.",
        check: "You can state why averaging did not help.",
      },
    ],
  },
  {
    labId: "entropy-keyspace",
    kit: [],
    deskOnly: true,
    intro: `No hardware, only arithmetic and a clock. The bench searches a keyspace at a rate you choose, which makes the exponential visible in a way a formula does not.

Every conclusion in this lab comes from one fact: each bit doubles the work.`,
    setup: [
      {
        title: "Compute before you search",
        body: "Keyspace from the bit length, then time from the guess rate. Two lines on paper.",
        check: "Your predicted time matches the bench clock.",
      },
      {
        title: "Compare two key lengths",
        body: "40 bits and 56 bits. The ratio is a power of two, not a subtraction.",
        check: "You can state the ratio from the bit difference alone.",
      },
      {
        title: "Do the passphrase arithmetic",
        body: "log2 of the alphabet size times the number of words. Compare with a short password.",
        check: "Both entropies are recorded in the table.",
      },
    ],
  },
];