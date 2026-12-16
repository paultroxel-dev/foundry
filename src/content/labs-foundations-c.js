// Foundations labs, part three: the last subject areas that had no bench of
// their own (statistics, memory layout, equivalent circuits, transistor
// switching, timing margin). Same shape as every other lab.
export const FOUNDATIONS_C_LABS = [
  {
    id: "statistics-noise",
    title: "Noise, Spread and the Standard Error",
    category: "foundations",
    subject: "math",
    simulator: "sidechannel",
    difficulty: "Core",
    minutes: 35,
    blurb: "Measure the same thing forty times and the spread tells you what the mean cannot: how much of your answer is luck.",
    brief: `A single measurement is a claim about one number. Forty measurements are a claim about a distribution, and the distribution is what lets you say whether two benches differ or whether you moved the probe.

This lab takes a noisy quantity, computes mean and standard deviation, then computes the standard error to show how the uncertainty of the mean shrinks with the square root of N. That square root is the most expensive fact in experimental work: to halve your uncertainty you must quadruple your samples.`,
    objectives: [
      "Compute mean and sample standard deviation from a set you recorded yourself",
      "Explain why the standard error falls as 1/sqrt(N)",
      "Decide whether a difference between two sets is real",
    ],
    steps: [
      "Take forty readings of the same quantity with the same instrument and record them without editing.",
      "Compute the mean and the sample standard deviation, showing the working for at least three terms.",
      "Compute the standard error and state the mean with its uncertainty to two significant figures.",
      "Split the forty readings into two sets of twenty and compare their means against the standard error.",
      "Decide whether the difference between the halves is real, and write the sentence you would put in a report.",
    ],
    config: {},
  },
  {
    id: "endian-layout",
    title: "Endianness, Padding and Pointer Arithmetic",
    category: "foundations",
    subject: "programming",
    simulator: "stack",
    difficulty: "Core",
    minutes: 30,
    blurb: "Dump a struct byte by byte and find out what the compiler did behind your back: padding, alignment, and which byte comes first.",
    brief: `A struct is not a list of fields in the order you wrote them. The compiler inserts padding so each field starts at an address its type can tolerate, and on a 32-bit target a struct with a char, an int and a char is twelve bytes, not six.

You cannot do firmware work without this. A protocol header is a byte layout, not a C struct: if you parse a wire format by casting a pointer, the padding will silently disagree with the spec, and the bug will look like a corrupt packet rather than a compiler decision.`,
    objectives: [
      "Predict sizeof for a struct with mixed field widths",
      "Read a multi-byte value in both endiannesses from a hex dump",
      "Explain why network code never casts a buffer to a struct",
    ],
    steps: [
      "Write a struct with a uint8, a uint32 and a uint8, and predict its size before compiling.",
      "Print the address of each field and find the padding bytes.",
      "Write a 32-bit value into memory and dump it byte by byte to see the order.",
      "Read the same four bytes back as big-endian and as little-endian and compare.",
      "Re-order the fields to remove the padding and confirm the new size.",
    ],
    config: {},
  },
  {
    id: "thevenin-loading",
    title: "Thevenin, Loading and Why Your Meter Lies",
    category: "foundations",
    subject: "electrical",
    simulator: "filter",
    difficulty: "Core",
    minutes: 35,
    blurb: "Measure an open-circuit voltage, load it, and watch the reading sag: every source has a resistance, including your meter.",
    brief: `Any two-terminal network of resistors and sources behaves, from the outside, like one voltage source in series with one resistor. That is Thevenin's theorem, and it turns an intimidating schematic into two numbers you can measure.

The practical payoff is loading. A divider that reads 2.5 V open-circuit reads 1.25 V into a 10 kΩ meter if the source resistance is 10 kΩ, and the reading is not wrong, it is measuring a different circuit. This is the single most common reason a beginner's measurement disagrees with their calculation.`,
    objectives: [
      "Measure Thevenin voltage and resistance without removing the load",
      "Predict the sag for a given meter input impedance",
      "Choose a divider that does not load what it measures",
    ],
    steps: [
      "Build a two-resistor divider from a 5 V rail and measure the open-circuit output with a 10 MΩ meter.",
      "Load the output with 10 kΩ and record the new voltage, then explain the difference with a source resistance.",
      "Compute the Thevenin resistance from the two readings without disconnecting anything.",
      "Verify it by measuring the resistance from the output to ground with the supply replaced by a short.",
      "Choose resistor values for a 1.65 V reference that sags less than 1% into a 100 kΩ load.",
    ],
    config: {},
  },
  {
    id: "mosfet-switch",
    title: "The MOSFET as a Switch",
    category: "foundations",
    subject: "devices",
    simulator: "wiring",
    difficulty: "Core",
    minutes: 35,
    blurb: "Drive a load with a transistor, measure Rds(on), and find out why it gets hot when your gate voltage is only 3.3 V.",
    brief: `A MOSFET switch is a resistor that becomes very small when the gate is driven properly and very large when it is not. The number in between is where the heat lives, and the datasheet's Rds(on) is quoted at a specific gate voltage for exactly that reason.

This lab drives a small load from a logic output, measures the voltage across the transistor while it conducts, and computes the dissipation. It then repeats the measurement at a lower gate voltage so you can see the curve the datasheet is hiding in a table.`,
    objectives: [
      "Measure Rds(on) from a voltage drop and a current",
      "Compute dissipation and predict temperature rise",
      "Explain why a 3.3 V gate is not always enough for a 5 V-rated part",
    ],
    steps: [
      "Wire a logic-level N-channel MOSFET low-side with a load resistor and a gate driven from 5 V.",
      "Measure the drain-source voltage while the load is on and compute Rds(on).",
      "Drive the gate from 3.3 V instead and repeat the measurement.",
      "Compute the dissipation in both cases and predict the case temperature rise.",
      "Choose a gate drive that keeps the transistor below 100 mW.",
    ],
    config: {},
  },
  {
    id: "setup-hold-margin",
    title: "Setup, Hold and the Slack Budget",
    category: "foundations",
    subject: "timing",
    simulator: "cpu",
    difficulty: "Advanced",
    minutes: 40,
    blurb: "Every synchronous failure is a budget that ran out: clock period minus propagation minus setup, and the number can be negative.",
    brief: `Timing is arithmetic. A signal launched by one register must arrive at the next early enough for setup and stay long enough for hold, and both constraints are inequalities you can write down with numbers from a datasheet.

The lab measures a propagation delay, computes the slack for a given clock period, then deliberately violates the setup constraint and watches the receiving register capture the wrong value. That failure mode, a metastable or stale capture, is the same one a clock glitch exploits.`,
    objectives: [
      "Write the setup and hold inequalities for a single register-to-register path",
      "Compute slack from a period, a propagation delay and a setup time",
      "Predict what a register captures when setup is violated",
    ],
    steps: [
      "Measure the propagation delay from clock edge to output change on a logic IC.",
      "Write the setup inequality for a 10 MHz clock and compute the slack.",
      "Increase the clock until the slack goes negative and note the frequency.",
      "At that frequency, drive a changing data input and observe the captured value.",
      "Explain the observed capture in terms of the inequality you wrote, not in terms of a bug.",
    ],
    config: {},
  },
];

export const FOUNDATIONS_C_LAB_STEPS = {
  "statistics-noise": [
    {
      kind: "choice",
      q: "You take 40 readings and the sample standard deviation is 5 mV. What is the standard error of the mean?",
      options: ["0.79 mV", "5 mV", "0.125 mV", "20 mV"],
      answer: 0,
      why: "SE = s/sqrt(N) = 5/6.32 = 0.79 mV. The mean is far better known than any single reading, which is the whole point of repeating.",
    },
    {
      kind: "dial",
      q: "To halve the standard error, how many times more samples do you need?",
      target: 4,
      tol: 0.2,
      unit: "×",
      min: 1,
      max: 20,
      step: 0.5,
      why: "SE falls as 1/sqrt(N), so halving it needs four times the samples. This is why trace counts in side-channel work grow the way they do.",
    },
    {
      kind: "choice",
      q: "Two sets of 20 have means of 100.4 mV and 101.1 mV, and the standard error of each mean is 0.3 mV. Is the difference real?",
      options: [
        "Probably: it is more than two standard errors apart",
        "No: any difference under 5 mV is noise",
        "Cannot say without more physics",
        "Yes, because the means differ at all",
      ],
      answer: 0,
      why: "The difference is 0.7 mV against a combined uncertainty near 0.42 mV, which is about 1.7 SE. Suggestive, not conclusive, and the honest sentence says so.",
    },
    {
      kind: "choice",
      q: "You delete the three highest readings because they 'look wrong'. What have you done?",
      options: [
        "Biased the mean and hidden the very tail you needed to characterise",
        "Improved the measurement",
        "Reduced the standard error honestly",
        "Nothing, three points cannot matter",
      ],
      answer: 0,
      why: "Outliers are data. Remove a point only with a stated physical reason recorded before you compute, never because it spoiled the trend.",
    },
    {
      kind: "note",
      q: "Write the sentence you would put in a report for a mean of 100.4 mV from 40 readings with SE 0.79 mV.",
      answer: "The measured value was 100.4 mV with a standard error of 0.8 mV over 40 readings.",
      why: "Value, uncertainty, count. Two significant figures on the uncertainty is the convention, and the count is what lets a reader judge it.",
    },
  ],
  "endian-layout": [
    {
      kind: "choice",
      q: "struct { uint8_t a; uint32_t b; uint8_t c; } on a 32-bit target. What is sizeof?",
      options: ["12", "6", "8", "9"],
      answer: 0,
      why: "b needs 4-byte alignment, so 3 bytes of padding follow a, and the struct is padded to a multiple of 4. 1+3+4+1+3 = 12.",
    },
    {
      kind: "choice",
      q: "You store 0x12345678 at address 0x1000 on a little-endian part. What is the byte at 0x1000?",
      options: ["0x78", "0x12", "0x34", "0x56"],
      answer: 0,
      why: "Little-endian stores the least significant byte first. Reading a dump without knowing this is how people report 'swapped' firmware.",
    },
    {
      kind: "dial",
      q: "A struct of 12 bytes is re-ordered to remove all padding. Set the new size.",
      target: 8,
      tol: 0.5,
      unit: "bytes",
      min: 1,
      max: 24,
      step: 1,
      why: "b first, then a and c: 4+1+1+2 = 8. Re-ordering fields is free and is the standard fix for padded protocol structs.",
    },
    {
      kind: "choice",
      q: "Why does network code parse bytes instead of casting a buffer to a struct?",
      options: [
        "Padding and endianness make the in-memory layout differ from the wire format",
        "Casting is slower",
        "The compiler forbids it",
        "Because structs cannot hold uint16",
      ],
      answer: 0,
      why: "The wire format is bytes in a defined order. The struct is whatever your ABI decided. They agree by accident at best.",
    },
    {
      kind: "note",
      q: "In one line, why does padding exist at all?",
      answer: "Because most CPUs cannot load a 32-bit value from an address that is not a multiple of four, or do it much more slowly.",
      why: "Alignment is a hardware constraint leaking into the language. On some targets an unaligned load faults outright.",
    },
  ],
  "thevenin-loading": [
    {
      kind: "choice",
      q: "A divider reads 2.50 V open-circuit and 1.67 V into 10 kΩ. What is the source resistance?",
      options: ["About 5 kΩ", "About 10 kΩ", "About 2.5 kΩ", "Cannot be found"],
      answer: 0,
      why: "The load forms a divider with the source resistance: 1.67 = 2.50 × 10k/(10k+Rs), so Rs ≈ 5 kΩ. Two measurements gave you the whole model.",
    },
    {
      kind: "dial",
      q: "Set the sag you expect, in percent, when a 10 kΩ source drives a 10 MΩ meter.",
      target: 0.1,
      tol: 0.05,
      unit: "%",
      min: 0,
      max: 10,
      step: 0.05,
      why: "10k/10M is 0.1%. A 10 MΩ meter barely loads anything, which is why it is the default and why a 10 kΩ meter is a trap.",
    },
    {
      kind: "choice",
      q: "You measure the output resistance with the supply still connected. What do you get?",
      options: [
        "A wrong answer, because the supply is in parallel with the network",
        "The correct answer",
        "Zero",
        "The supply's current limit",
      ],
      answer: 0,
      why: "Thevenin resistance is measured with sources replaced by their internal resistance. A bench supply is close to a short, but not close enough.",
    },
    {
      kind: "choice",
      q: "A 1.65 V reference must sag less than 1% into 100 kΩ. What source resistance is acceptable?",
      options: ["Under about 1 kΩ", "Under 100 kΩ", "Under 10 kΩ", "Any value works"],
      answer: 0,
      why: "1% of 100k is 1k. The source resistance must be small compared with the load, and 'small compared with' has a number.",
    },
    {
      kind: "note",
      q: "State Thevenin's theorem in one sentence.",
      answer: "Any linear two-terminal network can be replaced by one voltage source in series with one resistor, as seen from those terminals.",
      why: "Linear is the condition. Once something saturates or rectifies, the model stops and you go back to the schematic.",
    },
  ],
  "mosfet-switch": [
    {
      kind: "choice",
      q: "The load draws 200 mA and the drain-source voltage reads 20 mV. What is Rds(on)?",
      options: ["0.1 Ω", "0.4 Ω", "10 Ω", "2 Ω"],
      answer: 0,
      why: "R = V/I = 0.02/0.2 = 0.1 Ω. That is a good logic-level part at a proper gate voltage.",
    },
    {
      kind: "dial",
      q: "Set the dissipation in milliwatts for 200 mA through 0.1 Ω.",
      target: 4,
      tol: 0.5,
      unit: "mW",
      min: 0,
      max: 50,
      step: 0.5,
      why: "P = I²R = 0.04 × 0.1 = 4 mW. A SOT-23 handles that with no heatsink at all.",
    },
    {
      kind: "choice",
      q: "At 3.3 V gate drive the drop rises to 200 mV. What happened?",
      options: [
        "The gate is below the voltage where Rds(on) is specified, so the channel is only partly on",
        "The transistor is broken",
        "The load changed",
        "The supply sagged",
      ],
      answer: 0,
      why: "Rds(on) is quoted at 4.5 V or 10 V for a reason. A '5 V' part driven at 3.3 V is a resistor with an attitude.",
    },
    {
      kind: "choice",
      q: "Why is a low-side switch easier than a high-side one?",
      options: [
        "The gate is referenced to ground, so a logic output can drive it directly",
        "It has lower Rds(on)",
        "It needs no gate resistor",
        "It switches faster",
      ],
      answer: 0,
      why: "High-side needs a gate voltage above the rail, which means a charge pump or a bootstrap. Low-side is a logic pin and a resistor.",
    },
    {
      kind: "note",
      q: "Why does a MOSFET gate need a resistor even though it draws no DC current?",
      answer: "Because the gate is a capacitor: at the switching edge it draws a current spike, and without a resistor that spike rings and radiates.",
      why: "Gate charge, not gate current. The resistor trades a little switching speed for a lot less ringing.",
    },
  ],
  "setup-hold-margin": [
    {
      kind: "choice",
      q: "Period 100 ns, propagation delay 30 ns, setup time 10 ns, clock skew 5 ns against you. What is the setup slack?",
      options: ["55 ns", "65 ns", "45 ns", "70 ns"],
      answer: 0,
      why: "100 - 30 - 10 - 5 = 55 ns. Slack is the leftover, and negative slack means the register captured something you did not intend.",
    },
    {
      kind: "dial",
      q: "At what clock frequency does that path run out of slack, in MHz?",
      target: 22,
      tol: 2,
      unit: "MHz",
      min: 1,
      max: 100,
      step: 1,
      why: "The minimum period is 45 ns, so 1/45 ns is about 22 MHz. Past that the arithmetic says the capture is not guaranteed.",
    },
    {
      kind: "choice",
      q: "You violate setup and the receiving register captures a stale value. What did you break?",
      options: [
        "The data had not arrived when the clock edge sampled it",
        "The clock stopped",
        "The register reset",
        "The output driver failed",
      ],
      answer: 0,
      why: "Setup is about arrival time. Hold is about staying still after the edge. A stale capture is a setup violation, and it is what a clock glitch manufactures.",
    },
    {
      kind: "choice",
      q: "Why is hold harder to fix than setup?",
      options: [
        "It cannot be fixed by slowing the clock, only by changing the path or the skew",
        "It only affects memories",
        "It is measured in different units",
        "It does not exist on FPGAs",
      ],
      answer: 0,
      why: "Slowing the clock fixes setup and does nothing for hold. Hold violations need a longer path or a deliberate clock skew.",
    },
    {
      kind: "note",
      q: "Write the setup inequality in words.",
      answer: "The clock period must be at least the propagation delay plus the setup time plus any skew working against the path.",
      why: "Three terms, one inequality. Every timing report you will ever read is this sentence with more indices.",
    },
  ],
};

export const FOUNDATIONS_C_LAB_EXTRAS = {
  "statistics-noise": {
    diagram: "cpa",
    prelab: `### Why the spread is the measurement

A mean without a spread is a number without a claim. If two benches measure 100.4 mV and 101.1 mV, whether that is a real difference depends entirely on how much each set varies, and that is what the standard deviation tells you.

The **sample** standard deviation divides by N-1, not N, because you estimated the mean from the same data and spent one degree of freedom doing it. For forty readings the difference is 1.3%, which is smaller than your instrument's error, but the convention exists because at N=3 it is 50%.

### The square root that costs money

The standard error of the mean is s/sqrt(N). It is the uncertainty of the *mean*, not of a single reading, and it falls slowly: four times the work for half the error, a hundred times the work for a tenth. Every decision about how many traces, how many samples, how many runs comes back to this square root, and every claim that a small effect is real has to be made against it.

### What you may and may not delete

An outlier is data until you have a physical reason, stated before you compute, for removing it. A reading taken while someone leaned on the bench has a reason. A reading that spoils your trend does not. Recording the reason next to the removed point is the difference between analysis and wishful thinking.

### Before you start

Predict the standard error before you compute it, and predict whether the two halves of your set will agree within it.`,
    measurements: [
      { label: "Mean of 40 readings", unit: "mV" },
      { label: "Sample standard deviation", unit: "mV" },
      { label: "Standard error of the mean", unit: "mV" },
      { label: "Mean of the first 20", unit: "mV" },
      { label: "Mean of the second 20", unit: "mV" },
      { label: "Largest single reading", unit: "mV" },
    ],
  },
  "endian-layout": {
    diagram: "stack",
    prelab: `### The compiler has opinions

C promises that fields appear in declaration order and that the struct's size is at least the sum of its parts. It does not promise that they are adjacent. Each type has an alignment requirement, usually its own size up to the word width, and the compiler inserts padding so every field starts at an aligned address. The struct itself is then padded so an array of them stays aligned.

Two rules follow, and both are worth memorising. Sort fields from largest to smallest to minimise padding. And never assume sizeof equals the sum of the field widths.

### Endianness, precisely

A 32-bit value is four bytes, and the order they sit in memory is a convention. Little-endian puts the least significant byte at the lowest address; big-endian does the opposite; some parts can do both and the mode is set at boot. When you read a firmware dump and see 0x464C457F where you expected 0x7F454C46, you are looking at endianness, not corruption.

### Why this is a security topic

Parsers that cast a network buffer to a struct inherit the compiler's padding, which is why so many parsers have a "reserved" field they never check. That field is padding, and padding is uninitialised memory from the attacker's point of view. Uninitialised padding leaking into a packet is a real, repeatedly found bug class.

### Before you start

Predict sizeof for the mixed struct before compiling, and predict the first byte of a little-endian dump. Write both down.`,
    measurements: [
      { label: "Predicted sizeof", unit: "bytes" },
      { label: "Actual sizeof", unit: "bytes" },
      { label: "Address of the uint8 field", unit: "hex" },
      { label: "Padding bytes found", unit: "count" },
      { label: "Byte at offset 0 of 0x12345678", unit: "hex" },
      { label: "Size after re-ordering fields", unit: "bytes" },
    ],
  },
  "thevenin-loading": {
    diagram: "rc",
    prelab: `### Two numbers describe the whole network

From any pair of terminals, a linear network behaves like one source in series with one resistance. The source is the open-circuit voltage; the resistance is what you measure looking back in with all independent sources set to zero (voltage sources shorted, current sources opened).

That is why you can characterise a circuit you did not design with two measurements: read it unloaded, read it into a known load, and solve. You never need the schematic.

### Loading is not an error

When a meter changes the reading, the meter is not lying: it is a resistor, and it forms a divider with your source resistance. A 10 MΩ meter loads a 10 kΩ source by 0.1%, which is invisible. A 10 kΩ meter loads it by 50%, which is not. The fix is either a higher-impedance instrument or a buffer, and knowing which one you need is the point of this lab.

### Where it bites in security work

Trigger inputs, ADC references and shunt measurements are all divider problems. A 1 Ω shunt measured with a probe that has 1 MΩ input impedance is fine; the same shunt measured with a 50 Ω terminator is a different circuit and a different answer.

### Before you start

Predict the loaded voltage before you connect the load, and predict the source resistance from the two numbers you expect to see.`,
    measurements: [
      { label: "Open-circuit output", unit: "V" },
      { label: "Loaded output into 10 kΩ", unit: "V" },
      { label: "Computed source resistance", unit: "kΩ" },
      { label: "Measured resistance, supply shorted", unit: "kΩ" },
      { label: "Divider resistors", unit: "kΩ" },
      { label: "Sag into a 100 kΩ load", unit: "%" },
    ],
  },
  "mosfet-switch": {
    diagram: "wiring",
    prelab: `### A switch is a resistor you can change

An N-channel MOSFET conducts when its gate is above its source by more than the threshold voltage, and how well it conducts is described by Rds(on), quoted at a specific gate voltage and current. Above threshold the channel is a resistor whose value falls as the gate rises; below it, the transistor is a capacitor with a leak.

The gate is not a load in the DC sense: it draws essentially no steady current, but it is a capacitor of a few hundred picofemtofarads to a few nanofarads, and every switching edge charges and discharges it. That is why a gate resistor exists, and why a slow gate drive makes a transistor hot: it spends longer in the resistive middle.

### The heat equation

Dissipation while on is I²Rds(on). Dissipation while switching is roughly ½VI(tr+tf)f. A part with 0.1 Ω at 200 mA dissipates 4 mW and is cold. The same part driven at 3.3 V where Rds(on) is 1 Ω dissipates 40 mW and is warm. Neither is a failure; both are arithmetic, and the arithmetic is the lab.

### Before you start

Predict Rds(on) from the datasheet at both gate voltages, and predict the two dissipation figures before you measure them.`,
    measurements: [
      { label: "Load current", unit: "mA" },
      { label: "Vds at 5 V gate", unit: "mV" },
      { label: "Vds at 3.3 V gate", unit: "mV" },
      { label: "Rds(on) at 5 V gate", unit: "Ω" },
      { label: "Rds(on) at 3.3 V gate", unit: "Ω" },
      { label: "Dissipation at 3.3 V gate", unit: "mW" },
    ],
  },
  "setup-hold-margin": {
    diagram: "cpu",
    prelab: `### Two inequalities, one clock

Setup: the period must be at least the launch delay plus the path delay plus the setup time plus any skew against you. Hold: the path delay after the edge must be at least the hold time, and that constraint does not contain the period at all.

That asymmetry is the practical content of the lab. Slowing the clock fixes setup violations and does nothing for hold. Hold violations need a longer path, a deliberate skew, or a different cell, which is why they are the harder of the two to close.

### What a violation actually looks like

A setup violation does not produce an error flag. The register samples a value that is stale or, worse, metastable: it settles to something, eventually, and the something is not necessarily the value you wrote. On a microcontroller this shows up as a counter skipping, a state machine entering an impossible state, or a checksum that fails one run in ten thousand.

### Why glitching works

A clock glitch inserts an extra, early edge. That edge shortens the period for one cycle, which is a setup violation manufactured on purpose. The processor executes an instruction with the wrong operand, and if that instruction is a comparison, the branch goes the wrong way. The whole field of fault injection rests on the inequality in this lab.

### Before you start

Write the setup inequality with the numbers from the datasheet, then predict the frequency where the slack reaches zero.`,
    measurements: [
      { label: "Propagation delay", unit: "ns" },
      { label: "Setup time from the datasheet", unit: "ns" },
      { label: "Clock period", unit: "ns" },
      { label: "Computed slack", unit: "ns" },
      { label: "Frequency at zero slack", unit: "MHz" },
      { label: "Captured value at violation", unit: "hex" },
    ],
  },
};

export const FOUNDATIONS_C_LAB_HARDWARE = [
  {
    labId: "statistics-noise",
    kit: ["multimeter"],
    optional: ["bench-dmm", "oscilloscope"],
    deskOnly: true,
    intro: `No special equipment: any instrument that reads a number works, including a bench meter, a scope's measurement display, or a phone sensor. What matters is that you take the readings from the same setup without touching anything between them.

If you use a bench meter, put it in a slow mode with the display filtered off. An averaged reading has already done part of your job and hides the spread you are trying to measure.`,
    setup: [
      {
        title: "Pick a noisy quantity",
        body: "A resistor's voltage from a cheap supply, a temperature, a light level, or the noise floor of an unconnected probe. It must vary visibly at the last digit.",
        check: "Two consecutive readings differ in the last digit.",
      },
      {
        title: "Fix the setup before the first reading",
        body: "Probe clipped, supply set, nobody leaning on the bench. Changing anything mid-set turns the spread into a record of your movements.",
        check: "The probe is clipped, not hand-held.",
      },
      {
        title: "Record forty readings without editing",
        body: "One column, forty rows, no rounding, no skipping. If a reading looks absurd, keep it and note it.",
        check: "Forty values in one column.",
      },
      {
        title: "Compute before you plot",
        body: "Mean, standard deviation, standard error. Then plot and see whether the shape matches the numbers.",
        check: "Three numbers written down.",
      },
    ],
  },
  {
    labId: "endian-layout",
    kit: [],
    optional: ["pico", "stm32-nucleo"],
    deskOnly: true,
    intro: `This lab runs on a computer, not a bench. Any C compiler and a hex dump will do it: a laptop, a microcontroller toolchain, or an online compiler with a printf.

If you have a target board, run it there as well. The sizeof values differ between a 64-bit host and a 32-bit microcontroller, and that difference is a bug you will meet in the field.`,
    setup: [
      {
        title: "Write the struct and predict its size",
        body: "One uint8, one uint32, one uint8. Predict on paper before compiling, including where the padding goes.",
        check: "A predicted size written down.",
      },
      {
        title: "Print the addresses",
        body: "Print the address of each field as an offset from the struct's base. The gaps are the padding.",
        check: "Two gaps visible in the offsets.",
      },
      {
        title: "Dump a value byte by byte",
        body: "Write 0x12345678 into a uint32 and dump the four bytes through a uint8 pointer.",
        check: "Four bytes printed in memory order.",
      },
      {
        title: "Re-order and re-measure",
        body: "Move the uint32 to the front and print sizeof again. Explain the new number.",
        check: "The size changed and you can say why.",
      },
    ],
  },
  {
    labId: "thevenin-loading",
    kit: ["breadboard-kit", "multimeter", "bench-psu"],
    optional: ["bench-dmm"],
    deskOnly: false,
    intro: `Two resistors, a 5 V rail and a meter. The interesting part is the second measurement: the same output, loaded, reading something different.

If your meter has a 10 MΩ input, add a 10 kΩ resistor across it deliberately. Making the meter bad on purpose is the fastest way to understand what a bad meter does.`,
    wiring: {
      title: "Divider, then load",
      subtitle: "Two equal resistors make a 2.5 V source with 5 kΩ behind it.",
      left: { label: "Divider", pins: ["R1 10 kΩ", "R2 10 kΩ", "Output node"] },
      right: { label: "Bench", pins: ["+ 5 V", "0 V", "Meter", "Load 10 kΩ"] },
      connections: [
        { from: "+ 5 V", to: "R1 10 kΩ", color: "ember", label: "+" },
        { from: "R1 10 kΩ", to: "Output node", color: "mint", label: "mid" },
        { from: "Output node", to: "R2 10 kΩ", color: "amber", label: "mid" },
        { from: "R2 10 kΩ", to: "0 V", color: "azure", label: "0" },
        { from: "Meter", to: "Output node", color: "violet", label: "V" },
      ],
      notes: [
        "Measure the two resistors first; 5% parts make a 5% divider and the arithmetic should use the real values.",
        "The load goes from the output node to ground, in parallel with R2.",
      ],
    },
    setup: [
      {
        title: "Measure the resistors, not the labels",
        body: "Read both resistors with the meter and write the real values. A 4.7 kΩ and a 10 kΩ make a different divider than the drawing.",
        check: "Two measured values recorded.",
      },
      {
        title: "Wire with the supply off",
        body: "Build the divider, check continuity from the output node to both rails through a resistor, then power up.",
        check: "No short from either rail to the output node.",
      },
      {
        title: "Read unloaded",
        body: "Measure the output with nothing attached. This is the Thevenin voltage.",
        check: "A reading near half the rail.",
      },
      {
        title: "Read loaded",
        body: "Add the 10 kΩ load and read again. The drop is the source resistance talking.",
        check: "The second reading is lower, and by the amount you predicted.",
      },
      {
        title: "Verify with the supply shorted",
        body: "Power off, replace the supply with a wire, and measure the resistance from the output node to ground.",
        check: "The measured resistance matches the computed source resistance.",
      },
    ],
  },
  {
    labId: "mosfet-switch",
    kit: ["breadboard-kit", "multimeter", "bench-psu"],
    optional: ["oscilloscope", "function-gen"],
    deskOnly: false,
    intro: `One logic-level N-channel MOSFET, one load resistor, and a gate you can drive from 5 V and from 3.3 V. A 2N7000 or a BSS138 works; both are cheap and both are honest about their limits.

The load resistor stands in for whatever you actually want to switch. Size it so the current stays under 200 mA and the resistor stays cool.`,
    wiring: {
      title: "Low-side MOSFET switch",
      subtitle: "Source to ground, load from the rail to the drain, gate driven through 100 Ω.",
      left: { label: "MOSFET (SOT-23 or TO-92)", pins: ["Gate", "Drain", "Source"] },
      right: { label: "Bench", pins: ["+ 5 V", "0 V", "Load R", "Gate drive"] },
      connections: [
        { from: "Source", to: "0 V", color: "azure", label: "0" },
        { from: "+ 5 V", to: "Load R", color: "ember", label: "+" },
        { from: "Load R", to: "Drain", color: "amber", label: "load" },
        { from: "Gate drive", to: "Gate", color: "mint", label: "Vg" },
      ],
      notes: [
        "100 Ω in series with the gate damps ringing; it costs nothing.",
        "Check the pinout of your specific part: SOT-23 MOSFET pinouts are not standard across makers.",
      ],
    },
    setup: [
      {
        title: "Identify the pins before power",
        body: "Look up the exact part number's pinout. Gate, drain and source are not in the same order between families.",
        check: "You can point at each pin and name it.",
      },
      {
        title: "Wire with the gate grounded",
        body: "Source to ground, load from the rail to the drain, gate pulled to ground through 10 kΩ so it cannot float on.",
        check: "The load is off and Vds equals the rail.",
      },
      {
        title: "Drive the gate at 5 V",
        body: "Apply 5 V through 100 Ω and measure Vds with the load on.",
        check: "Vds under 100 mV.",
      },
      {
        title: "Drive at 3.3 V",
        body: "Repeat with a 3.3 V gate and record the new Vds.",
        check: "Vds clearly higher than at 5 V.",
      },
      {
        title: "Compute both dissipations",
        body: "P = Vds × I for both cases, and compare against the part's thermal rating.",
        check: "Two figures in milliwatts.",
      },
    ],
    safety:
      "A hot MOSFET has no visible warning. Touch it after switching off, not during, and keep the current under the part's rating.",
  },
  {
    labId: "setup-hold-margin",
    kit: ["saleae-logic", "breadboard-kit", "bench-psu", "logic-ics"],
    optional: ["oscilloscope", "function-gen"],
    deskOnly: false,
    intro: `A logic IC, a clock source and a logic analyser. You are measuring a propagation delay and then violating a timing constraint on purpose, which is the only way to believe that timing failures are arithmetic rather than bad luck.

Any 74HC part with a clock and a data input works. A shift register is ideal because a stale capture is visible as a shifted bit.`,
    wiring: {
      title: "Clock, data and a shift register",
      subtitle: "Function generator clocks the register; data comes from a switch; the analyser watches both.",
      left: { label: "74HC164 shift register", pins: ["CLK", "A (data)", "Q0..Q7", "VCC", "GND"] },
      right: { label: "Bench", pins: ["Function gen 1 MHz", "Analyser CH0 clock", "Analyser CH1 data", "Switch"] },
      connections: [
        { from: "Function gen 1 MHz", to: "CLK", color: "mint", label: "clk" },
        { from: "Switch", to: "A (data)", color: "amber", label: "data" },
        { from: "CLK", to: "Analyser CH0 clock", color: "azure", label: "ch0" },
        { from: "A (data)", to: "Analyser CH1 data", color: "violet", label: "ch1" },
      ],
      notes: [
        "Keep the clock lead short; a long one rings and the analyser sees the ringing, not the edge.",
        "Decouple the shift register with 100 nF at the pins.",
      ],
    },
    setup: [
      {
        title: "Set the clock low and slow",
        body: "Start at 100 kHz so you can see individual edges, and confirm the register shifts once per clock.",
        check: "One shift per clock edge on the analyser.",
      },
      {
        title: "Measure the propagation delay",
        body: "Zoom to a single edge and read the time from the clock edge to the output change.",
        check: "A delay figure in nanoseconds.",
      },
      {
        title: "Write the inequality with real numbers",
        body: "Period, delay, setup time, skew. Compute the slack at the current frequency.",
        check: "A slack figure in nanoseconds.",
      },
      {
        title: "Raise the clock until the slack is negative",
        body: "Increase until the arithmetic says the capture cannot be trusted, then go a little further.",
        check: "The register misbehaves at or near the predicted frequency.",
      },
      {
        title: "Record what was captured",
        body: "Note the wrong value, then explain it as a stale sample rather than a broken part.",
        check: "A captured value that differs from what you wrote.",
      },
    ],
  },
];