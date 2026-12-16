/**
 * The three builds that turn a pile of parts into a working bench: a lit LED,
 * a 5 V rail you trust, and a switch that does not float.
 */
export const BUILDS_BASICS = [
  {
    id: "first-led",
    title: "The first circuit: an LED that survives",
    kicker: "nothing assumed",
    level: "beginner",
    time: "45 minutes",
    cost: "$15",
    summary:
      "One LED, one resistor, one battery. This is the smallest circuit that teaches Ohm's law, polarity and why the resistor is not optional.",
    outcome: "A lit LED, and a number on paper that predicted the current before you measured it.",
    learn: ["Reading a resistor's value two ways", "Which way an LED goes in", "Ohm's law with real numbers"],
    tools: ["Multimeter", "Breadboard", "Two jumper wires"],
    parts: [
      { name: "9 V battery and clip", note: "a 5 V USB supply works too, and is safer" },
      { name: "Red LED, 5 mm", note: "forward voltage about 1.9 V at 20 mA" },
      { name: "Resistor 470 Ω", note: "plus a 1 kΩ to compare later" },
    ],
    safety: [
      "9 V across your tongue is unpleasant and across a ring is hot: keep metal off the terminals.",
      "An LED with no resistor draws hundreds of milliamps and dies in under a second.",
      "Do not short the battery with a jumper wire; it will get hot enough to burn.",
    ],
    steps: [
      {
        title: "Lay the parts out and do not power anything",
        body: "Breadboard, battery and clip, the red LED, the 470 Ω resistor, two jumpers, meter. Put the battery face down on the table. Every build starts by knowing what is in front of you.",
      },
      {
        title: "Find the LED's anode",
        body: "The longer leg is the anode, the positive side. The rim has one flat spot on the cathode side, and if the legs are already cut, hold the LED up to a light: the larger metal cup inside is the cathode.",
        see: "A long leg and a short leg, and a flat spot on one side of the rim.",
      },
      {
        title: "Read the resistor, twice",
        body: "470 Ω is yellow, violet, brown, gold. Now check it with the meter: set the dial to the lowest ohm range that is above 470 (usually 2k), touch one probe to each leg and hold still.",
        see: "A reading between 446 and 494 Ω. Five per cent of 470 is 23.5.",
        wrong:
          "A reading of 0 means you are touching both legs with the same probe. OL means the range is too small, so move up one step.",
      },
      {
        title: "Say the loop out loud before you build it",
        body: "Battery positive, into the resistor, out of the resistor, into the LED anode, through the LED, out of the cathode, back to the battery negative. One path, nothing branching. If you cannot say it, you cannot debug it.",
      },
      {
        title: "Do the arithmetic once",
        body: "The LED wants about 20 mA at 1.9 V. The battery gives 9 V. The resistor has to absorb the difference: `R = (9 - 1.9) / 0.02 = 355 Ω`. The nearest common value is 470 Ω, which gives `I = (9 - 1.9) / 470 = 15 mA`. Write that number down; you will check it in step 12.",
      },
      {
        title: "Seat the resistor",
        body: "Push its two legs into two different rows of the breadboard, straddling the centre gap. The body should sit about 3 mm above the plastic, not flush against it: flush legs bend and crack.",
      },
      {
        title: "Seat the LED",
        body: "The anode leg goes into the same row as one end of the resistor. The cathode goes into a free row, with nothing else in it. Both LED legs in one row is a short circuit and the LED will never light.",
      },
      {
        title: "Run the two jumpers",
        body: "One jumper from the LED's cathode row to the blue rail. One from the resistor's free end to the red rail. Rails are the long strips down the edges of the board; on most boards the red strip is not connected down the middle, so check with the meter if the board is a long one.",
      },
      {
        title: "Trace it with your finger, still unpowered",
        body: "Follow the path from the red rail, through the resistor, through the LED, to the blue rail. Then use the meter on continuity: red rail to the resistor leg should beep, and red rail to blue rail must not.",
        see: "One beep, one silence.",
        wrong: "A beep between the rails means a jumper is in the wrong strip and the battery will be shorted.",
      },
      {
        title: "Connect the battery and watch",
        body: "Clip the battery on: red clip lead to the red rail, black to blue. The LED should light steadily.",
        see: "A steady red light, not a flicker.",
        wrong:
          "Dark? The LED is backwards. Power off, pull it, turn it around, power on. Still dark? Check the battery with the meter: below 7.5 V it is flat.",
      },
      {
        title: "Measure the two voltages",
        body: "With the LED lit, put the meter across the LED (anode to cathode) and note the reading, then across the resistor.",
        see: "About 1.8 to 2.0 V across the LED, and the rest across the resistor. The two add up to the battery voltage, which is the whole of Kirchhoff's voltage law in one measurement.",
      },
      {
        title: "Prove the current you predicted",
        body: "Take the voltage across the resistor and divide by 470. With 7.1 V that is 15 mA, which is the number from step 5. You predicted a current without measuring it, which is what the rest of this site keeps asking you to do.",
      },
      {
        title: "Swap the resistor and watch it change",
        body: "Power off, swap 470 Ω for 1 kΩ, power on. It is dimmer. Swap in 100 Ω instead and it is very bright, and the current is now `(9 - 1.9) / 100 = 71 mA`, which is more than three times what the LED is rated for. Do not leave it there.",
        see: "Brightness tracking resistance, exactly as the arithmetic said.",
      },
      {
        title: "Write the four numbers down",
        body: "Battery voltage, LED voltage, resistor voltage, computed current. That table is the start of a bench log, and a log is what turns a lit LED into evidence that you can measure.",
      },
    ],
    stretch: [
      "Run the same circuit from a 5 V USB supply and recompute the resistor for 20 mA.",
      "Put two LEDs in series and explain why the resistor value has to change.",
      "Measure the LED voltage at three different currents and plot it: that curve is the diode equation.",
    ],
    next: { to: "/foundations", label: "Foundations: electrical" },
  },
  {
    id: "bench-rail",
    title: "A 5 V bench rail you trust",
    kicker: "the supply for everything after",
    level: "beginner",
    time: "40 minutes",
    cost: "$12",
    summary:
      "Build a USB-powered 5 V rail on the breadboard, add decoupling, and prove it holds up under load. Every later build sits on this rail.",
    outcome: "A rail that reads 5.0 V at the far end of the board, with caps on it, tested under a known load.",
    learn: ["What decoupling actually does", "Polarity on an electrolytic", "Load testing a supply"],
    tools: ["Multimeter", "Breadboard", "Jumper wires"],
    parts: [
      { name: "USB power breakout", note: "a small board with 5 V and GND pads; a USB cable you can sacrifice also works" },
      { name: "USB charger", note: "a wall charger, not a laptop port: it will not current-limit as early" },
      { name: "100 µF electrolytic, 16 V", note: "the stripe marks the negative leg" },
      { name: "100 nF ceramic", note: "no polarity, marked 104" },
      { name: "220 Ω resistor", note: "for the load test" },
    ],
    safety: [
      "Never put a probe across the 5 V pads in a way that bridges them: a dead short across USB can kill the charger.",
      "An electrolytic fitted backwards swells and can pop. The stripe is negative, every time.",
      "Keep the charger unplugged while you move wires, not just switched off at the wall.",
    ],
    steps: [
      {
        title: "Decide what you are building",
        body: "A supply is not just a voltage: it is a voltage that stays put while current moves in and out of it. By the end you will have measured both halves of that sentence.",
      },
      {
        title: "Identify the breakout's pads",
        body: "Most USB breakouts label `VBUS` or `5V`, `GND`, `D+` and `D-`. You only care about the first two. Look at the underside: the pads are usually on the same side as the connector, so the board can sit flat on the breadboard.",
      },
      {
        title: "Check the breakout with the meter, unpowered",
        body: "Continuity from the GND pad to the metal shell of the USB connector should beep. If it does not, you have the wrong pad.",
        see: "A beep on GND to shell, silence from 5 V to GND.",
      },
      {
        title: "Plug in and measure the bare supply",
        body: "USB into the charger, meter on DC volts, red probe to 5 V, black to GND.",
        see: "Between 4.9 and 5.1 V. Some chargers sit at 5.15 V on purpose.",
        wrong: "0 V means the breakout's pads are labelled from the other side, or the cable is charge-only with no data lines and no VBUS.",
      },
      {
        title: "Wire the rails",
        body: "One jumper from 5 V to the red rail, one from GND to the blue rail. Then measure at the far end of the board, not at the jumper.",
        see: "The same 5.0 V at the far end. A drop of more than 0.1 V means a bad jumper or a dirty rail.",
      },
      {
        title: "Add the 100 µF electrolytic",
        body: "Positive leg to the red rail, the striped leg to blue. It is there to hold the rail up when something suddenly draws current.",
      },
      {
        title: "Add the 100 nF ceramic beside it",
        body: "No polarity, short legs. Two capacitors of very different values in parallel is not a mistake: one is good at slow, large corrections and the other at very fast, small ones.",
      },
      {
        title: "Measure again and notice what did not change",
        body: "Still 5.0 V with nothing drawing current. Capacitors do not change a steady voltage; they change what happens in the microseconds after a load switches on.",
      },
      {
        title: "Load it with the 220 Ω resistor",
        body: "Push the resistor between the red and blue rails and measure the rail again while it is in.",
        see: "Still 4.9 to 5.0 V. The current is `5 / 220 = 22.7 mA`.",
      },
      {
        title: "Check the resistor's own rating",
        body: "Power in the resistor is `V² / R = 25 / 220 = 0.11 W`. A quarter-watt resistor is fine. Warm after a minute is normal; too hot to hold is a calculation you got wrong.",
      },
      {
        title: "Try to make it sag",
        body: "Add a second 220 Ω in parallel, so the load is 45 mA, and watch the rail. It should still hold. A cheap charger will start to droop around an amp, which is why you test rather than assume.",
      },
      {
        title: "Unplug and label the rail",
        body: "Write 5 V on a scrap of tape and stick it to the board. Two rails, one labelled, is a bench; two unlabelled rails is how a 5 V part meets 12 V.",
      },
    ],
    stretch: [
      "Add a 3.3 V regulator module on a second pair of rails and check its output under the same load.",
      "Measure the rail with the meter in AC mode while the load switches: that reading is the noise.",
      "Work out what happens if the electrolytic is missing and the load is a motor.",
    ],
    next: { to: "/tools/analysis", label: "Circuit analysis tools" },
  },
  {
    id: "pull-up",
    title: "A switch that does not float",
    kicker: "the bug behind a hundred strange reports",
    level: "beginner",
    time: "50 minutes",
    cost: "$10",
    summary:
      "Wire a button with no pull-up and watch the input read nonsense, then fix it with a resistor and slow it down with a capacitor until you can see the curve.",
    outcome: "An input that reads 5 V open and 0 V pressed, and a visible RC curve on the meter.",
    learn: ["Why an unconnected pin is not zero", "Choosing a pull-up value", "RC time constants you can watch"],
    tools: ["Multimeter", "Breadboard", "The 5 V rail from the previous build"],
    parts: [
      { name: "Tactile switch, 4 pins", note: "two pairs are internally joined" },
      { name: "10 kΩ resistor", note: "the pull-up" },
      { name: "100 nF ceramic and 100 µF electrolytic", note: "for the two time constants" },
    ],
    safety: ["5 V only. Nothing here is dangerous, which is exactly why it is the right place to learn the lesson."],
    steps: [
      {
        title: "Understand the failure you are about to create",
        body: "A pin with nothing driving it is not at zero volts. It is an antenna: it picks up whatever is nearby, and it will read differently depending on where your hand is. Firmware that trusts it will occasionally think a button is pressed.",
      },
      {
        title: "Find the switch's two pairs",
        body: "A four-pin tact switch has two legs joined internally on each side. Meter on continuity: legs that beep with the button up are the same node. Legs that beep only while you press are the actual switch.",
        see: "Two legs always connected, two only while pressed.",
      },
      {
        title: "Wire the switch with no pull-up",
        body: "One switch leg to the red rail, the opposite leg to a free row. Call that row `SIG`. Nothing else goes in it.",
      },
      {
        title: "Measure SIG with the button up",
        body: "Meter from SIG to GND, DC volts.",
        see: "Something between 0.3 and 2 V, and it moves when you touch the board. That is a floating input, and it is why the next step exists.",
        wrong: "A clean 5 V or 0 V means something else is already in that row.",
      },
      {
        title: "Press it and watch it go to 5 V",
        body: "While pressed, SIG is tied to the rail through the switch. Release it and the reading falls back into the noise.",
      },
      {
        title: "Add the 10 kΩ pull-up",
        body: "From SIG to GND. Wait: to GND makes it a pull-down, so the pin reads 0 V when open and 5 V when pressed. Either is fine; choose one and stay consistent. This build uses a pull-down so the pressed state is a 1.",
      },
      {
        title: "Measure both states again",
        body: "Open: 0 V, solid. Pressed: 5 V, solid.",
        see: "Two clean numbers with nothing in between. The noise is gone because the resistor gives the pin a defined path to a known level.",
      },
      {
        title: "Do the current arithmetic",
        body: "While pressed, the resistor carries `5 / 10 000 = 0.5 mA`. A 100 Ω pull-down would carry 50 mA and waste it, and on a battery device that matters. This is why 10 k is the usual answer.",
      },
      {
        title: "Add the 100 nF capacitor from SIG to GND",
        body: "Now `RC = 10 000 × 100 nF = 1 ms`. Too fast for a meter to show. A real switch bounces for one to five milliseconds, so this is roughly the right size for a firmware filter.",
      },
      {
        title: "Swap in the 100 µF and watch the edge",
        body: "Now `RC = 10 000 × 100 µF = 1 s`. Press and release and watch the meter crawl up and down instead of jumping.",
        see: "A visible ramp. You are watching the same exponential a debounce filter models, at a speed a human can see.",
      },
      {
        title: "Say what this costs you",
        body: "A 1 s edge means the input cannot be sampled faster than about once a second, and a slow edge on a clock or reset pin is worse than a fast one. Filtering always trades speed for stability.",
      },
      {
        title: "Note the security version of this",
        body: "An unconnected pin is not just a firmware bug. A debug strap that reads as enabled because nobody fitted a resistor is a real finding, and it is found by looking at the schematic for missing pull-ups.",
      },
    ],
    stretch: [
      "Use the same switch to drive an LED through a transistor, and explain why the switch does not drive the LED directly.",
      "Compute the resistor for a 3.3 V system at the same 0.5 mA.",
      "Look up the bounce time of the exact switch you bought and pick a capacitor for it.",
    ],
    next: { to: "/playground/parts", label: "Parts bin: meet the spec" },
  },
];