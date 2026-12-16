/** One scenario a day. Small enough to do with coffee, specific enough to argue about. */

export const BANK = [
  {
    prompt: "A board runs fine on USB power, then resets the instant a motor starts. What do you look at first?",
    options: [
      "The supply rail on a scope, during the motor's first few milliseconds",
      "The firmware version",
      "The USB cable's colour code",
      "The MCU's clock accuracy",
    ],
    answer: 0,
    why: "A motor's inrush drags the rail down. Watch the rail with the scope triggered on the start, not the meter, which averages the dip away.",
  },
  {
    prompt: "The meter reads 0 V on a 3.3 V rail, but the LED next to it is lit. Most likely cause?",
    options: [
      "The meter's ground lead is not on the board's ground",
      "The rail is actually AC",
      "The meter's fuse is blown",
      "The LED is powered from somewhere else",
    ],
    answer: 0,
    why: "A lit LED proves the rail is alive. A meter with a floating ground reads nonsense, and nonsense is the signature of a missing reference, not a dead supply.",
  },
  {
    prompt: "SPI works at 1 MHz and fails at 8 MHz. Which is least likely to be the cause?",
    options: [
      "The chip select polarity is inverted",
      "The ground return is too long",
      "There is no series termination on the clock",
      "The traces are long and capacitive",
    ],
    answer: 0,
    why: "An inverted chip select fails at every speed, not just fast ones. Speed-dependent failures are almost always signal integrity: edges, returns and loading.",
  },
  {
    prompt: "A capacitor is marked 104. What is it?",
    options: ["100 nF", "104 pF", "10 µF", "104 nF"],
    answer: 0,
    why: "Two significant digits and a multiplier in picofarads: 10 followed by four zeros, so 100,000 pF, which is 100 nF.",
  },
  {
    prompt: "You need 1.8 V at 2 A from a 5 V rail. Why is an LDO the wrong answer?",
    options: [
      "It would dissipate 6.4 W and cook",
      "It cannot regulate below 2 V",
      "Its output ripple is too high",
      "It needs an inductor it does not have",
    ],
    answer: 0,
    why: "(5 − 1.8) × 2 = 6.4 W of heat. A buck moves the same power with a fraction of the loss, which is why the answer is always a switcher when the drop is large.",
  },
  {
    prompt: "A board will not boot. Which node do you probe first?",
    options: [
      "The regulated rails, in order, at the pins",
      "The crystal",
      "The USB data lines",
      "The reset button's solder joint",
    ],
    answer: 0,
    why: "No rail, no board. Everything else is a guess until you know the supplies are present, in the right order, and not sagging under load.",
  },
  {
    prompt: "A logic analyser shows a perfectly formed I2C write, but the EEPROM never acknowledges. Check first:",
    options: [
      "The device address, including the 7-bit versus 8-bit shift",
      "The pull-up values",
      "The bus capacitance",
      "The clock stretch behaviour",
    ],
    answer: 0,
    why: "A well-formed write with no ACK means nobody at that address. The 7-bit/8-bit address confusion is the most common cause, and it costs an hour every time.",
  },
  {
    prompt: "What does a ferrite bead do that a resistor does not?",
    options: [
      "Blocks high-frequency current while passing DC with almost no drop",
      "Turns current into heat more efficiently",
      "Provides a precise voltage reference",
      "Stores energy for the next clock cycle",
    ],
    answer: 0,
    why: "A bead is a frequency-dependent impedance: near zero at DC, tens of ohms at 100 MHz. A resistor drops voltage at every frequency, which is exactly what you did not want.",
  },
  {
    prompt: "A UART garbles data at 115200 while the analyser confirms the bit timing looks right at the pin. Most likely cause?",
    options: [
      "The MCU's baud is generated from an inaccurate internal oscillator",
      "The cable is too short",
      "The stop bits are inverted",
      "The analyser's ground clip is too long",
    ],
    answer: 0,
    why: "An internal RC oscillator at ±2% pushes a 115200 baud over the tolerance UART can absorb, so frames break late in the byte. A crystal, or a lower baud, fixes it.",
  },
  {
    prompt: "You want to prove a supply is properly decoupled. Where do you measure?",
    options: [
      "Ripple at the load, with a short ground spring",
      "Ripple at the regulator's output pin",
      "The DC level at the bulk capacitor",
      "The current through the ferrite bead",
    ],
    answer: 0,
    why: "Decoupling is a claim about the load's pins, not the regulator's. And a long ground lead adds its own inductance, which invents ringing that is not there.",
  },
  {
    prompt: "A 3.3 V driver with a 1 kΩ series resistor drives a 50 pF load at 10 MHz. What happens?",
    options: [
      "The edge never finishes: the RC is 50 ns against a 100 ns period",
      "It works, because 1 kΩ is small",
      "The load capacitance disappears at high frequency",
      "The driver's output impedance cancels the resistor",
    ],
    answer: 0,
    why: "τ = 1 kΩ × 50 pF = 50 ns, and a 10 MHz period is 100 ns. The signal spends its whole life charging and never reaches a valid level.",
  },
  {
    prompt: "A firmware hangs three seconds after boot. You have a debugger and a scope. Which gets you the answer faster?",
    options: [
      "The debugger, halted, to see where the core actually is",
      "The scope on the power rail",
      "The scope on the crystal",
      "A reflash, to see whether it comes back",
    ],
    answer: 0,
    why: "Halt the core and read the program counter: it tells you whether it is spinning in a fault handler, waiting on a peripheral, or gone. A scope tells you the supply is fine, which you already suspected.",
  },
  {
    prompt: "The datasheet's Vih is 0.7 × Vcc. At 3.3 V that is 2.31 V. Your driver only reaches 2.2 V. What is the risk?",
    options: [
      "The input may read a valid high on one part and a low on another",
      "Nothing, 2.2 V is close enough",
      "The driver will be damaged",
      "The input's pull-up will compensate",
    ],
    answer: 0,
    why: "A level below the guaranteed threshold is undefined, not marginal: each part decides for itself, and the decision can change with temperature. Level-shift or use a part with a lower Vih.",
  },
  {
    prompt: "A buck's output ripple doubles when you add 30 cm of wire to the load. Why?",
    options: [
      "The wire's inductance and the capacitor form a resonant tank",
      "The wire's resistance raises the current",
      "The buck's feedback is now too slow",
      "The capacitor's ESR rose",
    ],
    answer: 0,
    why: "Long leads add inductance, and an LC tank rings at the switching edges. The fix is decoupling at the load, not a bigger capacitor at the regulator.",
  },
];

export const dayNumber = () => Math.floor(Date.now() / 86400000);

export const scenarioFor = (day) => BANK[day % BANK.length];