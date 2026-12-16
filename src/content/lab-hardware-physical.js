export const LAB_HARDWARE_PHYSICAL = [
  {
    labId: "jtag-discovery",
    kit: ["tigard", "multimeter", "soic-clips", "bench-psu"],
    optional: ["oscilloscope", "saleae-logic"],
    intro: `An unlabeled debug header is the most common starting point on real hardware. You have a multimeter, a scope, and a pinout you have to derive rather than look up.

The method is elimination and it has an order. Ground first: continuity to the board's ground plane identifies every ground pin at once, and a 2x5 header almost always has two or three. Then the rail: a pin that reads a steady 3.3 V with the board powered is VREF or a supply. Then the moving pins: with the board running, a scope shows which line is the clock and which lines idle high and move occasionally. That leaves TMS and TDO, and the difference between them is that one moves on the rising edge and one changes after it.

This lab is deliberately physical. You are not reading a datasheet, you are measuring a board, and the answer only counts if it is confirmed by a scan chain that opens. When the Tigard reports an IDCODE, the pinout is right; anything less is a guess.

Write the assignment down in the measurement table before you connect the probe. A header that took twenty minutes to derive should not have to be derived twice.`,
    wiring: {
      title: "Unlabeled 2x5 header to Tigard JTAG",
      subtitle: "Derive each pin first; connect only after the assignment is written down.",
      left: {
        label: "Target 2x5 header (unlabeled)",
        pins: ["Pin 1", "Pin 3", "Pin 5", "Pin 7", "Pin 9", "GND pins"],
      },
      right: {
        label: "Tigard JTAG port",
        pins: ["TCK", "TMS", "TDI", "TDO", "VREF", "GND"],
      },
      connections: [
        { from: "GND pins", to: "GND", color: "azure", label: "0 V" },
        { from: "Pin 1", to: "VREF", color: "ember", label: "3.3 V" },
        { from: "Pin 3", to: "TCK", color: "mint", label: "clock" },
        { from: "Pin 5", to: "TMS", color: "violet", label: "mode" },
        { from: "Pin 7", to: "TDI", color: "amber", label: "data in" },
        { from: "Pin 9", to: "TDO", color: "azure", label: "data out" },
      ],
      notes: [
        "The pin numbers above are an example assignment, not a standard. Derive yours from measurements.",
        "VREF is the target's I/O rail, not a supply from the Tigard. Never power the target from the probe.",
        "If the scan chain reports nothing, swap TDI and TDO before changing anything else.",
      ],
    },
    setup: [
      {
        title: "Find ground with continuity",
        body: "Power the board down and put the meter in continuity mode. Probe each header pin against a known ground point such as a shield can or a capacitor's negative terminal. Every pin that beeps is ground.",
        check: "At least two header pins show continuity to the board ground.",
      },
      {
        title: "Find the rail",
        body: "Power the board at 3.3 V and measure each remaining pin with the meter, black probe on ground. One or more will read a steady 3.2 to 3.4 V. That is VREF, or a supply pin you must not drive.",
        check: "You have identified the rail pin and its voltage.",
      },
      {
        title: "Find the clock",
        body: "With the board running, probe the remaining pins with the scope on DC coupling, 1 V per division. A line toggling at a few megahertz is the clock. Note its frequency and idle level.",
        check: "One pin shows a continuous square wave.",
      },
      {
        title: "Separate the data lines",
        body: "The two or three remaining pins idle high and move occasionally. Trigger the scope on the clock's rising edge and look at which data line changes just after it: that is TMS. A line that changes on the falling edge is TDO.",
        check: "You can name TMS and TDO from their timing relative to the clock.",
      },
      {
        title: "Write the assignment down",
        body: "Fill in the header map in the measurement table: pin number, role, and the observation that proved it. Do this before connecting the probe, so a wrong guess is visible on paper.",
        check: "A complete pin map with evidence for every pin.",
      },
      {
        title: "Connect and scan",
        body: "Wire ground, VREF, TCK, TMS, TDI and TDO to the Tigard. Run OpenOCD with the Tigard config at 100 kHz and scan the chain. An IDCODE means the assignment was right.",
        check: "The scan reports a device ID.",
      },
      {
        title: "Recover a failed scan",
        body: "If the scan fails, swap TDI and TDO and retry. If it still fails, drop the speed to 10 kHz, then hold the target's reset low during the scan and release it after. Note which change fixed it.",
        check: "The chain opens after at most two of those changes.",
      },
    ],
    safety:
      "Never drive a header pin you have not identified. A pin that is a supply, driven by the probe, is a short between two sources.",
  },
  {
    labId: "glitch-window",
    kit: ["faultycat", "chipwhisperer-husky", "oscilloscope", "bench-psu", "cw308-target"],
    optional: ["multimeter", "saleae-logic"],
    intro: `A voltage glitch is a lie told to the silicon at exactly the wrong moment. The crowbar pulls the rail down for a few hundred nanoseconds, the core misses a read from flash or a compare result, and the security check that depended on that value falls through. The physics is boring and repeatable; the whole craft is in the timing.

This lab builds the measurement before the attack. You will put the crowbar across the target's VCC, trigger it from a GPIO the target toggles at the start of its check, and watch the rail on the scope. A glitch you cannot see is a glitch you cannot tune. The notch should be a notch: a fast drop, a flat bottom, a fast recovery, with no long inductive ring.

Then you sweep. Delay from 0 to a few microseconds in 50 nanosecond steps, width fixed at 200 nanoseconds, and you record what the target does at each point: normal boot, reset, hang, or bypass. Three regions appear, and the boundaries between them are the useful data. A reset at a delay means you disturbed the power-on logic; a hang means you corrupted an instruction fetch.

Only after the map exists do you try to land a bypass, and you land it by narrowing the sweep around the region where the target behaved differently rather than by guessing.`,
    wiring: {
      title: "FaultyCat crowbar on the target rail",
      subtitle: "Short loop, common ground, trigger from the target's own GPIO.",
      left: {
        label: "FaultyCat",
        pins: ["GLITCH", "GND", "TRIG in"],
      },
      right: {
        label: "Target VCC path + Husky",
        pins: ["VCC at target", "GND", "Husky trigger out"],
      },
      connections: [
        { from: "GLITCH", to: "VCC at target", color: "ember", label: "crowbar" },
        { from: "GND", to: "GND", color: "azure", label: "0 V" },
        { from: "TRIG in", to: "Husky trigger out", color: "mint", label: "trigger" },
      ],
      notes: [
        "The target's trigger GPIO arms the Husky; the Husky's trigger output fires FaultyCat.",
        "Keep the crowbar loop under 3 cm. Loop inductance is what turns a clean notch into a rounded dip.",
        "Bench supply set to 3.3 V with a 100 mA limit. The limit is what stops the crowbar from welding the rail to ground.",
        "Scope CH1 on the target VCC, CH2 on the glitch output, trigger on CH2, single shot.",
      ],
    },
    setup: [
      {
        title: "Power the target with a hard current limit",
        body: "Set the bench supply to 3.3 V and a 100 mA limit. Power the target and confirm it boots normally and prints its banner. Do not proceed until the target is healthy, because you cannot tell a glitch effect from a pre-existing fault.",
        check: "The target boots and the console prints its normal banner.",
      },
      {
        title: "Wire the crowbar with a short loop",
        body: "Connect the crowbar leads across the target's VCC and GND with the shortest loop you can build. Route the ground return alongside the VCC lead, not around it.",
        check: "The loop is under 3 cm and the leads do not cross the target's crystal.",
      },
      {
        title: "Arm the trigger and fire one shot",
        body: "Wire the trigger input to the target's trigger GPIO and configure FaultyCat for a zero delay and a 100 nanosecond width. Reset the target and watch the rail on the scope.",
        check: "The scope shows a notch on VCC aligned with the glitch output.",
      },
      {
        title: "Characterise the notch",
        body: "Measure the depth, which should reach under 1 V, and the width, which should match the setting within 20 percent. If the bottom is rounded rather than flat, shorten the loop before continuing.",
        check: "A notch reaching under 1 V, with a duration within 20 percent of the setting.",
      },
      {
        title: "Confirm the target survives",
        body: "Run ten glitches at zero delay and confirm the target still boots normally afterwards. A target that no longer boots means the width or the supply limit is wrong, not that the attack worked.",
        check: "Ten glitches, target still boots and prints its banner.",
      },
      {
        title: "Sweep the delay and map the regions",
        body: "Sweep the delay from 0 to 4 microseconds in 50 nanosecond steps, recording the outcome at each point: normal, reset, hang, or different. Plot the four regions in the measurement table.",
        check: "A map with at least three distinct regions and their boundaries.",
      },
      {
        title: "Narrow in on the boundary",
        body: "Take the boundary between normal and reset and sweep it in 10 nanosecond steps. The bypass, if there is one, usually sits at the edge of that transition, where the core misses the check but the reset logic does not yet fire.",
        check: "You have found a delay where the target behaves differently without resetting.",
      },
    ],
    safety:
      "Never glitch without a current limit. A crowbar on an unlimited rail will destroy the supply or the target, usually both.",
  },
  {
    labId: "power-trace-cpa",
    kit: ["chipwhisperer-husky", "cw308-target", "oscilloscope", "bench-psu"],
    optional: ["multimeter", "saleae-logic"],
    intro: `Every time a CMOS gate switches, it draws a spike of current from the rail. Multiply that by a few hundred thousand gates and the rail shows a waveform whose shape depends on the data being processed. That is the whole basis of power analysis: the key is not leaked by an obvious signal, it is leaked by a correlation between the data and the amplitude.

This lab sets up the measurement that makes correlation possible. The target's VCC goes through a shunt resistor, the Husky's measurement input sits across it, and the target's own trigger pin marks the moment the crypto operation begins. The Husky then clocks the target, captures a few thousand samples per operation, and repeats with a new plaintext each time.

The first milestone is not an attack, it is a stable trace. If you capture the same plaintext twice and the traces do not line up, no correlation will ever work: the misalignment smears the signal into noise. You will fix alignment by using the Husky's clock rather than the target's internal oscillator, and confirm it by averaging a hundred traces and watching the noise floor drop by the square root of the count.

Only then do you correlate. The measurement is unglamorous: a few thousand traces, a guess at the leakage model, and a correlation coefficient per key byte. The lab's job is to get you a clean enough dataset that the correct key byte separates from the noise by a visible margin.`,
    wiring: {
      title: "Husky capturing across a 12 ohm shunt",
      subtitle: "Target clocked by the Husky, trigger on the target's crypto entry.",
      left: {
        label: "ChipWhisperer-Husky",
        pins: ["20-pin target ribbon", "Measure +", "Measure −", "Trigger in"],
      },
      right: {
        label: "CW308 UFO + target",
        pins: ["VCC via shunt", "GND", "CLK in", "Trigger out", "Serial"],
      },
      connections: [
        { from: "20-pin target ribbon", to: "VCC via shunt", color: "ember", label: "power + clock" },
        { from: "Measure +", to: "VCC via shunt", color: "amber", label: "shunt +" },
        { from: "Measure −", to: "GND", color: "azure", label: "shunt −" },
        { from: "20-pin target ribbon", to: "CLK in", color: "mint", label: "clock" },
        { from: "Trigger in", to: "Trigger out", color: "mint", label: "trigger" },
        { from: "20-pin target ribbon", to: "Serial", color: "violet", label: "console" },
      ],
      notes: [
        "The shunt is the 12 ohm jumper on the UFO baseboard; the measurement pigtail goes across it, not across the whole board.",
        "Clock the target from the Husky, never from its own crystal. Free-running clocks drift and every trace lands in a different place.",
        "The trigger must be raised by the firmware immediately before the crypto call, not by a timer.",
      ],
    },
    setup: [
      {
        title: "Seat the target and check the rail",
        body: "With everything powered off, seat the STM32 target on the UFO baseboard, confirm the 12 ohm shunt jumper is installed, and power from the Husky ribbon. Measure 3.3 V at the target's VCC pin.",
        check: "3.2 to 3.4 V at the target, no second supply connected.",
      },
      {
        title: "Wire the measurement pair",
        body: "Connect Measure + to the target side of the shunt and Measure − to the ground side. Keep the pair twisted together and as short as possible; the signal is millivolts.",
        check: "Both pigtails are seated and the pair runs alongside each other.",
      },
      {
        title: "Clock the target from the Husky",
        body: "Connect the Husky's clock output to the target's clock input and set the target clock to 7.37 MHz in the software. The target's serial console must still print, which proves the clock is arriving.",
        check: "The console prints at 7.37 MHz with no baud garbage.",
      },
      {
        title: "Capture one trace",
        body: "Set samples to 24000 and gain to about 25 dB. Capture a single trace while the firmware encrypts a known plaintext. You should see a busy region after the trigger and quiet before it.",
        check: "A visible burst of activity after the trigger point.",
      },
      {
        title: "Prove alignment",
        body: "Capture the same plaintext ten times and overlay the traces. They should sit on top of each other. If they wander, the target is not being clocked by the Husky or the trigger is not deterministic.",
        check: "Ten traces of the same plaintext overlap within a few samples.",
      },
      {
        title: "Average away the noise",
        body: "Capture 100 traces of the same plaintext and average them. The noise floor should drop by roughly a factor of ten. Capture 1000 and it should drop further: the square-root rule, visible on screen.",
        check: "The averaged trace is visibly smoother than a single trace.",
      },
      {
        title: "Capture the dataset",
        body: "Capture 3000 traces with random plaintexts, saving each with its plaintext. Confirm the file has 3000 rows and no missing values. Only then run the correlation.",
        check: "3000 complete traces, and the correct key byte separates from the noise.",
      },
    ],
    safety:
      "The shunt dissipates very little, but the Husky's gain stage is sensitive. Keep the measurement pair away from the target clock line or you will capture the clock instead of the current.",
  },
  {
    labId: "wiring-canvas",
    kit: ["breadboard-kit", "bench-psu", "multimeter"],
    optional: ["oscilloscope", "logic-ics"],
    intro: `Before you can debug a circuit you have to build one that can be debugged. This lab is about the physical layer of that: a rail you can trust, a ground you can find, and a rule for every wire that means the next person, who is you in twenty minutes, can read the board.

You will build a resistor divider, measure it, and then deliberately introduce the three faults that account for most breadboard failures: a rail that is not continuous, a component in the wrong hole, and a ground that exists only on one side of the board. Each fault is diagnosed with the meter and fixed, in that order.

The measurement is the point. A divider of two equal resistors should give half the supply, and it will not, because the meter's own input resistance loads the node and because breadboard contacts add resistance. Seeing the difference between 1.65 V and the 1.62 V you measure is the first time the bench stops being ideal.

Keep the layout. The final step is a photograph and a sketch of the board in the bench log, so the circuit exists as a document and not just as a thing on the desk.`,
    wiring: {
      title: "Resistor divider with a measurable ground",
      subtitle: "One rail entry, one ground entry, one wire colour per node.",
      left: {
        label: "Breadboard (divider)",
        pins: ["Red rail", "R1 top", "R1/R2 node", "R2 bottom", "Blue rail"],
      },
      right: {
        label: "Bench supply + meter",
        pins: ["+ output", "− output", "Meter +", "Meter −"],
      },
      connections: [
        { from: "Red rail", to: "+ output", color: "ember", label: "5 V" },
        { from: "Blue rail", to: "− output", color: "azure", label: "0 V" },
        { from: "R1/R2 node", to: "Meter +", color: "mint", label: "measure" },
        { from: "Blue rail", to: "Meter −", color: "azure", label: "reference" },
      ],
      notes: [
        "Two 10 k resistors give 2.5 V at the node from a 5 V rail, and the meter will read slightly less.",
        "Run one wire from the supply to each rail. Multiple entry points turn a broken rail into an invisible fault.",
        "Photograph the board before you take it apart. The photo goes in the bench log.",
      ],
    },
    setup: [
      {
        title: "Set the supply and check the limit",
        body: "Set 5.0 V with a 100 mA limit, output off. Short the leads for a second and confirm the supply drops into constant current, then remove the short. This proves the limit works.",
        check: "The supply limits at 0.10 A and recovers.",
      },
      {
        title: "Build the rails and verify them",
        body: "One red jumper to the red rail, one black jumper to the blue rail. Then use continuity to prove the red rail is continuous end to end, the blue rail is continuous end to end, and the two are not connected.",
        check: "Two continuous rails, no continuity between them.",
      },
      {
        title: "Place the divider",
        body: "Put R1 and R2 in series with the node between them, R1's top end to the red rail and R2's bottom end to the blue rail. Keep both resistors flat and in the same column pair so the node is one visible row.",
        check: "Continuity from red rail to R1, R1 to node, node to R2, R2 to blue rail.",
      },
      {
        title: "Measure the node",
        body: "Power the board and measure the node against the blue rail. With two equal resistors it should be half the rail. Write down the actual reading and the difference.",
        check: "The node reads close to half the supply, within a few tens of millivolts.",
      },
      {
        title: "Introduce a broken rail",
        body: "Remove the jumper that bridges the two halves of the red rail. Measure the node again: it collapses because only one resistor is powered. Diagnose it with continuity, not by guessing, then restore it.",
        check: "You found the break with the meter before looking at the jumper.",
      },
      {
        title: "Introduce a wrong hole",
        body: "Move one resistor leg one hole outward so it no longer connects. Measure the node: it goes to a rail. Find it with continuity, fix it, and re-measure.",
        check: "The node returns to half the supply after the fix.",
      },
      {
        title: "Document the board",
        body: "Sketch the layout on paper with the node marked, photograph the breadboard, and record the node voltage in the bench log. This is what makes the circuit repeatable next week.",
        check: "A photo, a sketch and a recorded voltage for the same board.",
      },
    ],
    safety:
      "Keep the current limit low and the output off while moving wires. A loose jumper dropped across the rails is a short the supply will happily feed.",
  },
  {
    labId: "scope-playground",
    kit: ["oscilloscope", "function-gen", "breadboard-kit", "multimeter"],
    optional: ["logic-ics"],
    intro: `A scope is not a voltmeter with a picture. It samples, it triggers, and it lies to you in specific ways when it is set up wrong. This lab is the set-up lab: five experiments that each isolate one control, so that when a real measurement looks wrong you know which knob to suspect.

You will start with the probe: compensation, attenuation, and the difference between a 1x and a 10x setting. Then coupling, where AC hides the DC level and DC shows you the droop you were looking for. Then the timebase, where a signal faster than the sample rate becomes an alias that looks like a slower signal, and the trigger, where an unstable trigger makes a steady waveform look like it is moving.

The last experiment is the one worth keeping: feed the scope a signal you already know and confirm every reading. A 1 kHz square of known amplitude is the reference for every other measurement on the bench, and a scope that disagrees with it is a scope that needs calibrating, not a circuit that needs debugging.

Write the settings down as you go. The point of the lab is that a scope reading is only meaningful alongside the settings that produced it.`,
    wiring: {
      title: "Generator into the scope, then through a breadboard",
      subtitle: "Direct connection first, so the circuit cannot be the variable.",
      left: {
        label: "Function generator",
        pins: ["CH1 output (BNC)", "Ground (BNC shell)"],
      },
      right: {
        label: "Scope CH1 + CH2",
        pins: ["CH1 probe tip", "CH1 ground clip", "CH2 probe tip", "CH2 ground clip"],
      },
      connections: [
        { from: "CH1 output (BNC)", to: "CH1 probe tip", color: "mint", label: "signal" },
        { from: "Ground (BNC shell)", to: "CH1 ground clip", color: "azure", label: "0 V" },
        { from: "CH1 output (BNC)", to: "CH2 probe tip", color: "violet", label: "same node" },
        { from: "Ground (BNC shell)", to: "CH2 ground clip", color: "azure", label: "0 V" },
      ],
      notes: [
        "Both ground clips to the same point. Two grounds on different nodes is how a scope creates a ground loop.",
        "Use a BNC tee with a 50 ohm terminator if you want the generator's displayed amplitude to be the real amplitude.",
        "Keep probes on 10x for everything except very small signals.",
      ],
    },
    setup: [
      {
        title: "Compensate both probes",
        body: "Clip each probe to the scope's calibration output and adjust its trimmer until the square wave has square corners. Do them one at a time and note which channel you are looking at.",
        check: "Both channels show a square calibration wave with no rounded or overshooting corners.",
      },
      {
        title: "Prove attenuation matters",
        body: "With the probe on 10x, set the channel menu to 10x and measure the calibration square's amplitude. Then set the menu to 1x and measure again. The reading changes by a factor of ten: the setting, not the signal.",
        check: "The 1x setting reports ten times the amplitude.",
      },
      {
        title: "Compare AC and DC coupling",
        body: "Feed a 1 Vpp sine with a 2 V DC offset. With DC coupling the trace sits above centre; with AC coupling it centres. Switch back to DC: the offset is still there, AC just hid it.",
        check: "You can state what AC coupling removes and what it hides.",
      },
      {
        title: "Find the alias",
        body: "Set the generator to 5 MHz and drop the scope's sample rate to 1 MS/s. The displayed waveform is now a slow wave that does not exist. Raise the sample rate and it returns to a fast one.",
        check: "You have seen a false low-frequency wave from an undersampled input.",
      },
      {
        title: "Stabilise the trigger",
        body: "Set the trigger to auto and watch a modulated signal drift on screen. Switch to normal with the level set inside the waveform's range and it stops moving. Note the difference in what you can measure.",
        check: "The waveform holds still only when the trigger level is inside its amplitude.",
      },
      {
        title: "Measure a known square",
        body: "Feed a 1 kHz, 1 Vpp square with no offset. Measure amplitude, period and rise time with the cursors and compare against the generator's own display. Disagreement means a setting, not a broken scope.",
        check: "All three measurements agree with the generator within a few percent.",
      },
    ],
    safety:
      "Scope grounds are earthed. Clip the ground only to a circuit ground, never to a rail or to anything mains-referenced.",
  },
];