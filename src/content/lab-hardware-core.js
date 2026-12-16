export const LAB_HARDWARE_CORE = [
  {
    labId: "gate-bench",
    kit: ["logic-ics", "breadboard-kit", "bench-psu", "multimeter"],
    optional: ["oscilloscope"],
    intro: `A logic gate is not an abstraction. It is a small piece of silicon with a pinout, a propagation delay, and a supply current, and the only way to believe that is to wire one and put a meter on it.

This lab uses a 74HC86, four XOR gates in a DIP-14 package, plus a 74HC00 of quad NANDs. You drive the inputs from the rails with a jumper (a hard 0 or a hard 1, never floating), and you read the output with an LED through 330 ohms. The LED is a poor instrument and a good teacher: it tells you the logic level and nothing else, which is exactly the point of the first hour.

Two things in this lab are not in the truth table. The first is decoupling: every HC chip gets a 100 nF ceramic directly across its VCC and GND pins, because a CMOS gate switching into a breadboard's inductance pulls the rail down and a sagging rail makes gates do strange things. The second is unused inputs: every input you are not driving is tied to a rail, because a floating CMOS input sits near threshold, oscillates at tens of megahertz, and injects that noise into everything else on the board.

By the end you should be able to look at a 74HC86 pinout, wire it without checking a tutorial, and predict the output from the input combination before the LED answers.`,
    wiring: {
      title: "74HC86 XOR on a breadboard",
      subtitle: "DIP-14 straddling the channel, pin 1 at the top left, dot toward you.",
      left: {
        label: "74HC86 (DIP-14)",
        pins: ["1 — 1A", "2 — 1B", "3 — 1Y", "7 — GND", "14 — VCC"],
      },
      right: {
        label: "Bench supply + breadboard rails",
        pins: ["Red rail (+5 V)", "Blue rail (GND)", "SW1 — input A", "SW2 — input B", "LED1 anode"],
      },
      connections: [
        { from: "14 — VCC", to: "Red rail (+5 V)", color: "ember", label: "5 V" },
        { from: "7 — GND", to: "Blue rail (GND)", color: "azure", label: "0 V" },
        { from: "1 — 1A", to: "SW1 — input A", color: "mint", label: "A" },
        { from: "2 — 1B", to: "SW2 — input B", color: "violet", label: "B" },
        { from: "3 — 1Y", to: "LED1 anode", color: "amber", label: "Y" },
      ],
      notes: [
        "LED cathode goes to ground through 330 ohms; without the resistor the LED is a short.",
        "100 nF ceramic from pin 14 to pin 7, as close to the body as the breadboard allows.",
        "Pins 4, 5 and 6 are the second gate. Tie their inputs to ground while unused.",
      ],
    },
    setup: [
      {
        title: "Set the supply before anything is connected",
        body: "With no leads attached, set the bench supply to 5.0 V and the current limit to 100 mA. Watch the readout as you turn the current knob: it should fall into constant current if you short the leads, and recover when you remove the short.",
        check: "The supply reads 5.0 V with the output off, and the limit is 0.10 A.",
      },
      {
        title: "Build the rails, then check them",
        body: "Run one red jumper from the supply's positive terminal to the breadboard's red rail and one black jumper from the negative terminal to the blue rail. Then set the multimeter to continuity and confirm the rail is continuous from one end to the other and that red is not connected to blue.",
        check: "Continuity end to end on each rail, no beep between them.",
      },
      {
        title: "Seat the 74HC86",
        body: "Push the chip across the centre channel with pin 1 at the top left. The dot or the notch marks pin 1; if you have to guess, you have already lost. Do this with the supply output off.",
        check: "The chip is seated flat, pin 1 top left, no bent legs.",
      },
      {
        title: "Power the chip and decouple it",
        body: "Jumper pin 14 to the red rail and pin 7 to the blue rail. Add the 100 nF capacitor directly between those two rows. Now enable the output and measure the voltage across the chip's own pins 14 and 7, not at the supply terminals.",
        check: "4.9 to 5.1 V measured at the chip, and the supply reads under 20 mA.",
      },
      {
        title: "Wire the inputs and the LED",
        body: "Jumper pin 1 to a spare row for input A and pin 2 to another row for input B. Wire pin 3 through a 330 ohm resistor to the LED anode, and the LED cathode to ground. Move the input jumpers between the red and blue rails to change logic levels.",
        check: "The LED turns on for exactly two of the four input combinations.",
      },
      {
        title: "Prove the truth table with the meter",
        body: "Set the meter to DC volts, black probe on ground, red on pin 3. Measure all four combinations of A and B and write the numbers down. Then repeat on the second gate, pins 4, 5 and 6, to confirm both gates in the package behave the same.",
        check: "Output is under 0.2 V for logic 0 and above 4.3 V for logic 1, in the XOR pattern.",
      },
      {
        title: "Build an OR gate from NANDs",
        body: "Take the 74HC00 and wire three of its NAND gates into the classic OR arrangement: invert both inputs with one NAND each by tying both inputs together, then feed those into a third NAND. Verify the result matches a 74HC32 truth table.",
        check: "The three-gate network matches OR for all four input combinations.",
      },
    ],
    safety:
      "Keep the supply output off while inserting or removing chips. A CMOS part inserted live is a part that may latch up and die.",
  },
  {
    labId: "kmap-minimizer",
    kit: ["logic-ics", "breadboard-kit", "bench-psu", "multimeter"],
    optional: ["oscilloscope"],
    intro: `A Karnaugh map is a truth table sorted so that adjacent cells differ in one variable. That single property is what makes it work: if two neighbouring cells are both 1, the variable that changed between them does not matter, and it drops out of the expression.

The bench version of this lab is the check. You minimise an expression on screen, then you build the minimised form out of 74HC00 NANDs and confirm it against the full truth table with a meter. This is the step most courses skip, and it is the step that catches the errors: a term you dropped incorrectly shows up as a single wrong input combination, and the meter finds it in under a minute.

Work in the order the hardware forces: derive the expression, count the gates it needs, then wire it. Counting first is how you discover that a five-term sum of products needs three chips and a factored form needs one.

The wrap-around at the map's edges is real on the bench too: the first and last columns are adjacent because they differ in one bit, exactly like any two neighbours. If your hand minimisation ignored a wrap, the wired circuit will fail on the input combination that column represents.`,
    wiring: {
      title: "Minimised expression in 74HC00 NANDs",
      subtitle: "Each NAND is one gate; tie both inputs together to make an inverter.",
      left: {
        label: "74HC00 (DIP-14)",
        pins: ["1, 2 — gate 1 in", "3 — gate 1 out", "4, 5 — gate 2 in", "6 — gate 2 out", "7 — GND", "14 — VCC"],
      },
      right: {
        label: "Switches and output",
        pins: ["SW1 — A", "SW2 — B", "SW3 — C", "LED1 via 330 Ω", "Red rail", "Blue rail"],
      },
      connections: [
        { from: "14 — VCC", to: "Red rail", color: "ember", label: "5 V" },
        { from: "7 — GND", to: "Blue rail", color: "azure", label: "0 V" },
        { from: "1, 2 — gate 1 in", to: "SW1 — A", color: "mint", label: "A" },
        { from: "4, 5 — gate 2 in", to: "SW2 — B", color: "violet", label: "B" },
        { from: "3 — gate 1 out", to: "LED1 via 330 Ω", color: "amber", label: "Y" },
      ],
      notes: [
        "Unused gate inputs, pins 9, 10, 12 and 13, go to ground and are never left floating.",
        "Build the inverted form first: a NAND with both inputs tied is an inverter, and that is the only gate you need.",
        "Label every row on the breadboard with tape as you add a term, or the third term will be indistinguishable from the first.",
      ],
    },
    setup: [
      {
        title: "Minimise on paper first",
        body: "Take the minterm list from the simulator (0, 1, 2, 5, 6, 7), draw the three-variable map in Gray order, circle the prime implicants, and write the minimal sum of products. Do not touch hardware until you have an expression with three terms or fewer.",
        check: "You have an expression you can write on one line.",
      },
      {
        title: "Set up the rails and the chip",
        body: "Power off. Wire the red and blue rails, seat the 74HC00 with pin 1 top left, jumper pin 14 to red and pin 7 to blue, and add a 100 nF across them. Enable the output and confirm 5 V at the chip.",
        check: "5 V at pins 14 and 7, supply current under 20 mA.",
      },
      {
        title: "Tie every unused input to ground",
        body: "Pins 9, 10, 12 and 13 belong to the two gates you are not using. Jumper each to the blue rail. A floating CMOS input oscillates and the noise shows up on the gate you are measuring.",
        check: "Continuity from each unused input pin to the blue rail.",
      },
      {
        title: "Build the inverters",
        body: "For each variable that appears negated in your expression, take one NAND gate, tie both its inputs to the same switch row, and use the output as the inverted signal. Verify by toggling the switch and watching the output LED move the opposite way.",
        check: "The inverter output is high when the input is low, and vice versa.",
      },
      {
        title: "Wire the terms and the final gate",
        body: "Each product term becomes one NAND whose output is low only for that combination: a NAND of the required input states. Feed those term outputs into a final NAND to invert the result into a sum of products. Reuse gates rather than rebuilding a term.",
        check: "The output changes state only for the minterms in your list.",
      },
      {
        title: "Sweep all eight combinations",
        body: "Step A, B and C through 000 to 111 and record the output each time in the measurement table. Compare against the original minterm list, not against your minimised expression.",
        check: "All eight readings match the source truth table, including the wrap-around columns.",
      },
    ],
    safety:
      "Two DIP chips side by side are easy to confuse after ten minutes. Tape the pin-1 end of each before you add the second chip.",
  },
  {
    labId: "register-machine",
    kit: ["logic-ics", "breadboard-kit", "bench-psu", "multimeter"],
    optional: ["oscilloscope", "function-gen"],
    intro: `A register is the smallest piece of state a machine can have. This lab builds one out of a 74HC574, eight D flip-flops with a common clock and a tri-state output enable, and then uses it as the working storage of a two-state machine.

The interesting behaviour is not the storage, it is the clock. A flip-flop captures its input on an edge, so everything upstream of it must be stable before that edge and stay stable after it: setup and hold time. On a breadboard with a hand-operated clock you can violate both by pressing a button at the wrong moment, and the machine captures a value that was never a valid state. That failure is the lesson. It is the same failure that makes a real design flaky at 50 MHz and perfect at 5 MHz.

You will drive the data inputs from a DIP switch, clock the register from a debounced push button, and read the outputs on LEDs. Then you will add a second stage, the same register clocked by the inverted clock, and watch a value step through the pipeline one stage per press.

The last step is the one worth doing twice: hold the data switch in transition while you press the clock. The output becomes unpredictable, and no amount of reasoning about the schematic explains it, because the schematic does not contain the bounce.`,
    wiring: {
      title: "74HC574 octal register with switch data and LED output",
      subtitle: "Common clock on pin 11, output enable on pin 1 tied low.",
      left: {
        label: "74HC574 (DIP-20)",
        pins: ["1 — /OE", "11 — CLK", "2..9 — D0..D7", "19..12 — Q0..Q7", "10 — GND", "20 — VCC"],
      },
      right: {
        label: "Switches, clock, LEDs",
        pins: ["DIP switch bank (D0..D3)", "Clock button", "LED bank via 330 Ω", "Red rail", "Blue rail"],
      },
      connections: [
        { from: "20 — VCC", to: "Red rail", color: "ember", label: "5 V" },
        { from: "10 — GND", to: "Blue rail", color: "azure", label: "0 V" },
        { from: "1 — /OE", to: "Blue rail", color: "violet", label: "enable" },
        { from: "11 — CLK", to: "Clock button", color: "mint", label: "CLK" },
        { from: "2..9 — D0..D7", to: "DIP switch bank (D0..D3)", color: "amber", label: "data" },
        { from: "19..12 — Q0..Q7", to: "LED bank via 330 Ω", color: "azure", label: "out" },
      ],
      notes: [
        "Tie /OE, pin 1, to ground: the outputs are enabled permanently for this lab.",
        "Unused data inputs must be tied to ground, not left floating, or the captured byte is noise.",
        "Debounce the clock button with a 100 nF to ground and a 10 k pull-up, or every press will clock several times.",
      ],
    },
    setup: [
      {
        title: "Set the rail and seat the register",
        body: "Power off, set the supply to 5.0 V at 100 mA, wire the rails, and seat the 74HC574 with pin 1 top left. Jumper pin 20 to red and pin 10 to blue, add the 100 nF decoupler, then enable the output and measure at the chip.",
        check: "5 V at the chip, current under 30 mA.",
      },
      {
        title: "Enable the outputs and check the reset state",
        body: "Tie pin 1, the output enable, to ground. All eight outputs should be at some level, not floating. Measure each Q pin: every one should read either near 0 V or near 5 V. A pin reading 2.5 V is floating or loaded.",
        check: "Every Q pin reads a defined logic level.",
      },
      {
        title: "Wire four data inputs and their LEDs",
        body: "Connect D0 to D3 to four switches, tying each switch's other side to the rail through a 10 k resistor so it is never floating. Connect Q0 to Q3 through 330 ohms to four LEDs. Leave D4 to D7 tied to ground for now.",
        check: "The LEDs show a defined pattern before you clock anything.",
      },
      {
        title: "Add a debounced clock",
        body: "Wire a push button between the red rail and pin 11, with a 10 k pull-down to ground and a 100 nF across the button. The RC pair is what stops one press from being five edges.",
        check: "Scoping pin 11, or watching the LEDs, shows one transition per press.",
      },
      {
        title: "Clock a value in and hold it",
        body: "Set the switches to 1010, press the clock once, and confirm the LEDs change to 1010. Then change the switches to 0101 without pressing the clock. The LEDs must not move: the register holds what it captured.",
        check: "Output changes only on a clock edge, never on a data change.",
      },
      {
        title: "Break setup time on purpose",
        body: "Set a switch halfway between positions so the contact chatters, and press the clock at the same moment. Repeat ten times and count how often the captured value matches neither the old nor the new value.",
        check: "You have observed at least one metastable or bouncing capture.",
      },
      {
        title: "Add the second stage",
        body: "Build the same register again, feed its data inputs from the first register's outputs, and clock it from the inverted clock: a 74HC00 NAND with both inputs on the clock is your inverter. Press the clock twice and watch the value move one stage per press.",
        check: "After two presses the value has stepped from stage one to stage two.",
      },
    ],
    safety:
      "Do not exceed 6 V on the HC family, and never drive an output pin from a switch against another output. Two outputs fighting is a short through silicon.",
  },
  {
    labId: "rc-filter",
    kit: ["breadboard-kit", "function-gen", "oscilloscope", "multimeter", "bench-psu"],
    optional: ["logic-ics"],
    intro: `A resistor and a capacitor make a filter. That sentence is true and almost useless, because the behaviour that matters is what happens at the corner: the frequency where the capacitor's impedance equals the resistor's and the output has fallen to 70.7 percent of the input.

This lab builds a first-order low-pass with a 1 k resistor and a 100 nF capacitor. The corner is at 1 over 2 pi R C, about 1.59 kHz. You will find that corner on the scope, not in the formula: sweep the generator, watch the amplitude, and mark the frequency where the output is 0.707 of the input. Then you will move the corner by an order of magnitude and confirm that the shape is identical and only the frequency changed.

The second half is the part that makes a filter real. A square wave into a low-pass is not a smaller square wave, it is a rounded one: the harmonic content is being removed. Push the corner down to 159 Hz and a 1 kHz square becomes nearly a sine. That is the same circuit, doing something the sine sweep cannot show you.

Watch the phase too. At the corner the output lags the input by 45 degrees, and no amount of amplitude measurement reveals that. Use the two cursors and measure the delay: it is the second half of what a filter does.`,
    wiring: {
      title: "First-order RC low-pass, 1 k and 100 nF",
      subtitle: "Signal in at the resistor's free end, output at the R and C junction.",
      left: {
        label: "RC network (breadboard)",
        pins: ["R1 — input end", "R1/C1 — junction", "C1 — ground end", "Blue rail (GND)"],
      },
      right: {
        label: "Generator + scope",
        pins: ["CH1 output (BNC)", "Ground (BNC shell)", "Scope CH1 tip", "Scope CH2 tip"],
      },
      connections: [
        { from: "R1 — input end", to: "CH1 output (BNC)", color: "mint", label: "in" },
        { from: "R1 — input end", to: "Scope CH1 tip", color: "amber", label: "probe in" },
        { from: "R1/C1 — junction", to: "Scope CH2 tip", color: "violet", label: "probe out" },
        { from: "C1 — ground end", to: "Ground (BNC shell)", color: "azure", label: "0 V" },
        { from: "Blue rail (GND)", to: "Ground (BNC shell)", color: "azure", label: "0 V" },
      ],
      notes: [
        "Scope CH1 on the input end, CH2 on the junction. Both ground clips to the blue rail.",
        "A 1 k and 100 nF pair puts the corner at about 1.59 kHz, a frequency you can actually see on the scope.",
        "Keep the ground leads short. A long ground clip picks up the generator's own switching noise.",
      ],
    },
    setup: [
      {
        title: "Prove the generator and the scope first",
        body: "Connect the generator straight to CH1 with a BNC tee or a crocodile lead. Set 1 kHz, 1 V peak to peak, sine, no offset. Confirm on the scope that you see a 1 Vpp sine at 1 kHz before any circuit exists.",
        check: "1 Vpp, 1 kHz, centred on 0 V.",
      },
      {
        title: "Build the network",
        body: "Place R1 and C1 in series across the breadboard: generator output to one end of R1, the other end of R1 to C1's positive leg, C1's negative leg to the blue rail. The junction between them is your output node.",
        check: "Continuity from generator to R1, R1 to C1, C1 to ground, and no continuity across C1: a capacitor reads open on a meter.",
      },
      {
        title: "Measure the passband",
        body: "Put CH1 on the input and CH2 on the junction. At 100 Hz the two traces should sit almost on top of each other: the filter passes low frequencies nearly untouched.",
        check: "CH2 amplitude is within 5 percent of CH1 at 100 Hz.",
      },
      {
        title: "Find the corner",
        body: "Raise the frequency in steps: 500 Hz, 1 kHz, 1.5 kHz, 2 kHz, 4 kHz, and record CH2's amplitude each time. The corner is where CH2 is 0.707 of CH1, about 1.59 kHz for these values.",
        check: "The measured corner is within 10 percent of 1.59 kHz.",
      },
      {
        title: "Confirm the slope",
        body: "Go a decade above the corner, to 16 kHz, and measure again. A first-order filter should be down about 20 dB per decade: 0.1 of the passband amplitude. Record it and compare.",
        check: "At 16 kHz the output is roughly one tenth of the input.",
      },
      {
        title: "Measure the phase",
        body: "Use the scope's time cursors to measure the delay between the input and output zero crossings at the corner frequency. One period is 628 us at 1.59 kHz; a 45 degree lag is one eighth of that.",
        check: "Measured delay is close to 78 us at the corner.",
      },
      {
        title: "Feed it a square wave",
        body: "Switch the generator to a 1 kHz square and swap the capacitor for 1 uF, which moves the corner to 159 Hz. The output should be a rounded, almost sinusoidal wave. This is the same filter removing harmonics.",
        check: "The square becomes visibly rounded, with no sharp edges left.",
      },
    ],
    safety:
      "Keep generator amplitude at 1 Vpp. A filter built from a 100 nF part has no protection against a large input, and the scope's input is the load.",
  },
  {
    labId: "stack-smash",
    kit: ["swd-probe", "usb-uart", "breadboard-kit", "bench-psu", "multimeter"],
    optional: ["oscilloscope", "saleae-logic", "esd"],
    intro: `A stack overflow is not an abstraction either. It is a return address, overwritten with a value you chose, loaded into the program counter when the function returns. This lab builds that situation on a real Cortex-M target, with a debugger attached so you can watch it happen one instruction at a time.

You will write a small program with a deliberately unbounded copy into a local buffer, compile it with optimisation off and stack protection off, and flash it to the board. Then you attach the SWD probe, set a breakpoint at the return, and read the stack frame in GDB: the buffer, the saved registers, and the saved link register at the top.

The point is the arithmetic. To land at a function of your choosing, the overwrite must reach the saved link register and place your target address there, with no off-by-one and no alignment slip. That offset is what the simulator drills, and this is where you confirm it on silicon: dump sixteen words from the stack pointer before and after the copy, and the difference is the number.

Then you will watch it fail. Remove the debugger, run the same overflow with a payload that lands mid-instruction, and observe the hard fault. A fault is not a failed experiment; it is the proof that the return address was yours to control.`,
    wiring: {
      title: "STM32 target with ST-Link SWD and a USB-UART console",
      subtitle: "SWD for control, UART for the program's own output.",
      left: {
        label: "STM32 dev board (SWD header)",
        pins: ["3V3", "GND", "SWDIO", "SWCLK", "NRST", "PA9 — TX", "PA10 — RX"],
      },
      right: {
        label: "ST-Link V3 + USB-UART",
        pins: ["3V3 (VREF)", "GND", "SWDIO", "SWCLK", "NRST", "RXD", "TXD"],
      },
      connections: [
        { from: "3V3", to: "3V3 (VREF)", color: "ember", label: "VREF" },
        { from: "GND", to: "GND", color: "azure", label: "0 V" },
        { from: "SWDIO", to: "SWDIO", color: "mint", label: "data" },
        { from: "SWCLK", to: "SWCLK", color: "violet", label: "clock" },
        { from: "NRST", to: "NRST", color: "amber", label: "reset" },
        { from: "PA9 — TX", to: "RXD", color: "mint", label: "console" },
        { from: "PA10 — RX", to: "TXD", color: "violet", label: "console" },
      ],
      notes: [
        "TX crosses to RX. TX-to-TX is the most common wiring error on a bench and it produces silence, not an error.",
        "VREF on the probe is a reference, not a supply. Do not power the board from the probe.",
        "Keep SWDIO and SWCLK under 10 cm; long leads fail intermittently at any speed above 1 MHz.",
      ],
    },
    setup: [
      {
        title: "Power the board and confirm the rail",
        body: "Power the target from USB or the bench supply at 3.3 V with a 200 mA limit. Measure 3.3 V at the board's own 3V3 pin, not at the supply.",
        check: "3.2 to 3.4 V at the board, current under 100 mA.",
      },
      {
        title: "Connect SWD and verify the chain",
        body: "Wire ground, VREF, SWDIO, SWCLK and NRST between the probe and the board. Start OpenOCD or the J-Link GDB server at 1 MHz and run a scan. A detected target means the wiring is right.",
        check: "The probe reports a Cortex-M device and can halt it.",
      },
      {
        title: "Attach the UART console",
        body: "Wire PA9 to the adapter's RXD and PA10 to the adapter's TXD, with a common ground. Open the port at 115200 and reset the board. The program's banner should print.",
        check: "The console prints the program's start-up line after reset.",
      },
      {
        title: "Build the vulnerable program",
        body: "Compile with optimisation off, stack protector off, and Thumb instructions. The program reads a line from the UART into a 32-byte local buffer using a loop with no bound. Print the address of the buffer at start-up so you know where it lives.",
        check: "The binary builds and the console prints the buffer address.",
      },
      {
        title: "Read the stack frame before the copy",
        body: "Break at the line after the read, halt with GDB, and dump sixteen words from the stack pointer. Identify the buffer, then the saved registers above it, then the saved link register. Write the addresses down.",
        check: "You can point at the saved link register in the dump and say which word it is.",
      },
      {
        title: "Overflow it and measure the offset",
        body: "Send 40 bytes of a repeated letter, continue, and dump the frame again. Count how many bytes it took to reach the saved link register. That count is your offset for this binary and this compiler.",
        check: "The saved link register reads your repeated byte pattern and you know the exact offset.",
      },
      {
        title: "Land on a function you chose",
        body: "Rebuild the payload: the offset, then the little-endian address of a function that prints a flag, then nothing. Send it and continue. If the console prints the flag, you controlled the program counter.",
        check: "The target executes your chosen function instead of returning normally.",
      },
    ],
    safety:
      "Never connect the probe's VCC to the target's rail. If the target stops responding to SWD after a crash, hold NRST low while connecting to recover it.",
  },
];