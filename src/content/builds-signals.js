/**
 * The three builds that leave the beginner bench: a clock you can time, a UART
 * you can read, and an I2C bus you can decode.
 */
export const BUILDS_SIGNALS = [
  {
    id: "five-five-five",
    title: "The 555 clock, timed by hand",
    kicker: "a clock you can count",
    level: "intermediate",
    time: "1 hour",
    cost: "$10",
    summary:
      "Build an astable 555 oscillator, predict its frequency from the two resistors and the capacitor, then time it with a stopwatch and see how close you were.",
    outcome: "A blinking LED whose period you predicted on paper before you built it.",
    learn: ["Reading an eight-pin chip without a datasheet open", "The astable formula", "Why clocks are a security surface"],
    tools: ["Multimeter", "Breadboard", "Stopwatch", "The 5 V rail"],
    parts: [
      { name: "NE555 timer", note: "eight pins, the dot marks pin 1" },
      { name: "10 kΩ and 47 kΩ resistors", note: "R1 and R2" },
      { name: "10 µF electrolytic", note: "the timing capacitor" },
      { name: "100 nF ceramic", note: "on pin 5" },
      { name: "470 Ω and an LED", note: "from the first build" },
    ],
    safety: [
      "Pin 8 to 5 V and pin 1 to GND only. Reversed, the chip dies and sometimes gets hot.",
      "Do not run this above 15 V; the 555's absolute maximum is 18 V.",
    ],
    steps: [
      {
        title: "Learn the pinout before you touch the chip",
        body: "The notch or dot at one end marks pin 1. Counting anticlockwise from above: 1 GND, 2 trigger, 3 output, 4 reset, 5 control, 6 threshold, 7 discharge, 8 Vcc. Write that on paper. Everything else in this build depends on it.",
      },
      {
        title: "Place the chip across the centre gap",
        body: "Straddle the middle of the breadboard so no two legs share a row. Press it down until the legs are seated; a chip half in is the most common cause of a build that half works.",
      },
      {
        title: "Ground pin 1 and power pin 8",
        body: "Jumper from pin 1 to the blue rail, jumper from pin 8 to the red rail. Do not power on yet.",
      },
      {
        title: "Tie reset high",
        body: "Pin 4 to the red rail through a short jumper. A floating reset holds the chip in reset, which looks exactly like a dead chip and wastes an evening.",
      },
      {
        title: "Fit R1",
        body: "10 kΩ from pin 8 (Vcc) to pin 7 (discharge). This resistor charges the capacitor.",
      },
      {
        title: "Fit R2",
        body: "47 kΩ from pin 7 to pin 6 (threshold). This one sets both halves of the cycle, which is why it counts twice in the formula.",
      },
      {
        title: "Tie the trigger to the threshold",
        body: "A short jumper from pin 6 to pin 2. This is what makes it oscillate instead of firing once.",
      },
      {
        title: "Fit the timing capacitor",
        body: "10 µF from pin 6 to the blue rail. The striped leg goes to the rail: that is the negative side. This capacitor is the clock's memory.",
      },
      {
        title: "Decouple pin 5",
        body: "100 nF from pin 5 to ground. Pin 5 sets the internal reference; without the capacitor, the frequency drifts and picks up noise from your hand.",
      },
      {
        title: "Add the output LED",
        body: "470 Ω from pin 3 to the LED anode, LED cathode to the blue rail. Pin 3 can source about 200 mA, so a 470 Ω resistor is comfortable.",
      },
      {
        title: "Power it and count",
        body: "Connect the 5 V rail. The LED should blink about once a second.",
        see: "A steady, even blink. Even is as important as on: an uneven blink means a wiring mistake, not a slow chip.",
        wrong:
          "Nothing at all: check pin 4 is high, then pin 1 to ground, then that the chip is not in backwards. On solid: pin 6 and pin 2 are not tied together.",
      },
      {
        title: "Predict the frequency on paper",
        body: "Astable frequency is `f = 1.44 / ((R1 + 2·R2) · C)`. With 10 k, 47 k and 10 µF that is `1.44 / (104 000 × 0.00001) = 1.38 Hz`, so a period of 0.72 s. Write it down before you time it.",
      },
      {
        title: "Time it and compare",
        body: "Count twenty blinks with a stopwatch and divide by twenty. You should land within about 10 per cent of 0.72 s: capacitor tolerance alone is often 20 per cent, which is a lesson in itself.",
      },
      {
        title: "Slow it down by a factor of ten",
        body: "Swap the 10 µF for 100 µF. The period should go to about 7 s. If it does not, the new capacitor is in backwards or one leg is in the wrong row.",
      },
      {
        title: "Why a clock is a security surface",
        body: "Boot stages are timed by clocks, and a glitch works by disturbing the clock or the rail for a fraction of a cycle. Knowing the period is knowing the size of the window you would have to hit. That is the whole reason this build exists.",
      },
    ],
    stretch: [
      "Change R2 to a 100 k potentiometer and map frequency against resistance.",
      "Work out the duty cycle: `high = 0.693(R1+R2)C`, `low = 0.693·R2·C`. Explain why the 555 cannot give 50 per cent.",
      "Look up what a 555 does with pin 5 driven externally, and why that is the analogue of a fault injection.",
    ],
    next: { to: "/courses/signals", label: "Signals course" },
  },
  {
    id: "uart-tap",
    title: "Tap a UART and read the boot log",
    kicker: "the first hour of most hardware work",
    level: "intermediate",
    time: "1 hour",
    cost: "$12",
    summary:
      "Find an unlabelled four-pin header on a board you own, work out which pad is ground and which is transmit, then read the boot log at 115200 baud.",
    outcome: "A serial terminal showing the device talking about itself at power-on.",
    learn: ["Identifying pads with a meter instead of a label", "Why ground goes on first", "What a boot log gives you"],
    tools: ["Multimeter", "USB-TTL serial adapter (3.3 V)", "Dupont wires", "A terminal program"],
    parts: [
      { name: "USB-TTL adapter", note: "CH340 or CP2102, set to 3.3 V logic, never 5 V" },
      { name: "Target board with a UART header", note: "a router, a dev board, a camera: something you own" },
      { name: "Dupont wires", note: "female to female usually" },
    ],
    safety: [
      "Your own hardware only. Reading someone else's device without permission is not research.",
      "Never connect the adapter's VCC to a target that is already powered. Ground, then receive, then transmit, and nothing else.",
      "3.3 V logic. A 5 V adapter on a 3.3 V board can damage the SoC's pin.",
    ],
    steps: [
      {
        title: "Know what UART is before you look for it",
        body: "Two wires, one each way, no clock. The line sits high when idle, drops for one bit time as a start bit, sends eight data bits, then a stop bit. 115200 baud means each bit is about 8.7 µs, so the whole byte takes under 100 µs.",
      },
      {
        title: "Find the header",
        body: "Four pads in a row, usually 2.54 mm apart, usually unlabelled. Some boards silkscreen `TX`, `RX`, `GND`, `3V3`; most do not. Unplug everything before you start.",
      },
      {
        title: "Find ground first, with the meter",
        body: "Meter on continuity. One probe on the metal shell of the USB or Ethernet connector, the other on each pad in turn.",
        see: "Exactly one pad beeps. That is ground, and it is the pad every later measurement is taken against.",
        wrong: "Two pads beep: one of them is a mounting hole or a shield. Prefer the pad closest to the connector's own ground pins.",
      },
      {
        title: "Power the board and measure each pad against ground",
        body: "DC volts, black probe on the ground pad you found. Write down every reading.",
        see: "One pad near 3.3 V (the rail), and two pads somewhere between 0 and 3.3 V.",
      },
      {
        title: "Identify transmit by watching it move",
        body: "The device's TX pad is driven by the SoC: it idles high and, at boot, it moves. Hold the meter on the pad, power-cycle the board, and watch the number flicker as bytes go out.",
        see: "One pad that twitches at power-on. That is the device transmitting, and it is the only pad you need.",
        wrong:
          "Nothing twitches: the log may be silent until a button is held, or the pads are receive-only. Try holding a reset or boot button while powering.",
      },
      {
        title: "Wire ground first",
        body: "Adapter GND to the target's ground pad. Ground first, every single time: it gives both ends a common reference before any signal exists.",
      },
      {
        title: "Wire the adapter's receive to the device's transmit",
        body: "Adapter RX to the pad that twitched. Note the cross: the device talks on TX, you listen on RX. Nothing else is connected, so the adapter cannot drive anything on the board.",
      },
      {
        title: "Open a terminal at 115200 8N1",
        body: "Any serial terminal will do: `screen /dev/ttyUSB0 115200`, PuTTY, minicom, or the Arduino monitor. 8 data bits, no parity, one stop bit, no flow control.",
      },
      {
        title: "Power-cycle the target and read",
        body: "Unplug the target, plug it back in, and watch the terminal.",
        see: "A boot log: a ROM version, a loader, memory sizes, and often the words `Press any key to interrupt`.",
        wrong:
          "Solid garbage means the baud rate is wrong: try 57600, then 9600, then 38400. Nothing at all means the pad was RX, not TX, or the adapter's RX is not the pin you think it is.",
      },
      {
        title: "Do something with what you read",
        body: "Write down the ROM and loader versions and any command prompt you reach. A `U-Boot` prompt is an interactive loader; a login prompt is a filesystem you cannot see yet. Either way, the device has just told you what it is.",
      },
      {
        title: "Note what you did not do",
        body: "You did not connect the adapter's power, you did not connect transmit, and you did not modify the device. A read-only tap is the whole method, and it is repeatable on the next board.",
      },
      {
        title: "Turn it into a note",
        body: "Four pads, one ground, one transmit, 115200 baud, boot log captured, versions listed. That paragraph is the first section of any write-up you will ever produce about a device.",
      },
    ],
    stretch: [
      "Log the boot to a file and diff two boots: the difference is the state that changes.",
      "Try sending a character to the device's RX through a second wire and see whether the loader offers a prompt.",
      "Decode the same traffic in the app's bus decoder to check your baud rate by hand.",
    ],
    next: { to: "/boot-chain", label: "Boot chain walker" },
  },
  {
    id: "i2c-capture",
    title: "Solder a header and decode an I2C bus",
    kicker: "two wires, one address",
    level: "advanced",
    time: "1.5 hours",
    cost: "$25",
    summary:
      "Solder a pin header onto a sensor module, power it, and capture the transaction with a cheap logic analyser. Then find the address byte and the chip ID by eye.",
    outcome: "A decoded capture showing the sensor answering `0x58`, and a header you soldered yourself that still works.",
    learn: ["Soldering a header that survives", "Pull-ups and open-drain buses", "Reading a transaction instead of trusting a library"],
    tools: ["Soldering iron, solder, flux", "USB logic analyser (8 channel)", "Multimeter", "Breadboard and the 5 V rail"],
    parts: [
      { name: "BMP280 module", note: "temperature and pressure over I2C, address 0x76 or 0x77" },
      { name: "Pin header, 4 way", note: "2.54 mm" },
      { name: "4.7 kΩ resistors ×2", note: "only if the module does not already have them" },
      { name: "3.3 V supply", note: "the module is not 5 V tolerant" },
    ],
    safety: [
      "The iron is 350 °C and does not look hot. Set it down in its stand, every time, and keep the cable behind the iron.",
      "Solder fumes: work near an open window or a small fan pulling air away from you.",
      "3.3 V only. Check the module's silkscreen before you connect anything.",
    ],
    steps: [
      {
        title: "What I2C is, in one paragraph",
        body: "Two wires, `SCL` and `SDA`, both open-drain: a device can only pull a line low, never drive it high, so a resistor has to pull it up. A transaction is an address byte, then a register byte, then data. Every device on the bus hears everything and only answers its own address.",
      },
      {
        title: "Check the module's pull-ups first",
        body: "Look for two small resistors near the SDA and SCL pads, usually marked 472 (4.7 kΩ). If they are there, do not add more: too many pull-ups in parallel loads the bus.",
        see: "Two tiny black rectangles, or a clean board with none.",
      },
      {
        title: "Fit the header in the module",
        body: "Push the header through from the component side, then rest the board face down on the table so the pins stay square. A header that leans is a header that desolders later.",
      },
      {
        title: "Tin the iron's tip",
        body: "Wipe the tip, touch solder to it, wipe again. A shiny tip transfers heat; a black one makes cold joints.",
      },
      {
        title: "Solder one pin, then check it",
        body: "Touch the tip to the pad and the pin together for one second, feed a little solder into the joint, remove, and hold still for a second. Two to three seconds total, no more.",
        see: "A small shiny cone that wets both the pad and the pin.",
        wrong:
          "A ball sitting on top means the pad never got hot: add flux and try again. A bridge between pins means too much solder: drag it off with the tip and flux.",
      },
      {
        title: "Solder the remaining three and inspect",
        body: "Do them one at a time, checking each. Then hold the board up to a light: every joint should be a cone, not a ball.",
      },
      {
        title: "Power it and measure the rail",
        body: "`VCC` to 3.3 V, `GND` to ground. Measure at the module's own pads, not at the breadboard.",
        see: "3.3 V, steady.",
      },
      {
        title: "Confirm the pull-ups with the meter, unpowered",
        body: "With the supply off, measure from `SDA` to `VCC` and `SCL` to `VCC`.",
        see: "About 4.7 kΩ each, or whatever the module fitted. Open circuit means there are no pull-ups and you must add them.",
      },
      {
        title: "Connect the analyser",
        body: "Analyser `GND` to the module's ground, channel 0 to `SCL`, channel 1 to `SDA`. Ground first, and use the shortest ground wire you have: a long ground lead is a bad antenna.",
      },
      {
        title: "Capture at 100 kHz",
        body: "Open the analyser software, set the sample rate to at least 1 MS/s, and start the capture before you power the module.",
        see: "Two traces that idle high, then move in short bursts.",
      },
      {
        title: "Find the start condition",
        body: "A start is `SDA` falling while `SCL` is high. Zoom to the first burst and find it. Everything before it is idle.",
      },
      {
        title: "Read the address byte out loud",
        body: "Seven address bits, then a read/write bit. For a BMP280 with `SDO` grounded, the address is `0x76`, so the write byte is `0xEC` and the read byte is `0xED`. Compare that with what the decoder shows.",
        wrong:
          "If the decoder reports a different address, the module's `SDO` strap is tied the other way, so it is `0x77`.",
      },
      {
        title: "Find the chip ID",
        body: "The first transaction is usually a read of register `0xD0`, the ID register. The BMP280 answers `0x58`.",
        see: "Address, register 0xD0, then a data byte of 0x58. That byte is how a driver knows what chip it is talking to, and it is the first thing to read on any unknown device.",
      },
      {
        title: "Write down what the library hides",
        body: "Four lines: address, register, data, and what it means. A driver library performs hundreds of these silently; the capture is the only place you see them.",
      },
    ],
    stretch: [
      "Capture a full measurement cycle and identify every register the driver writes.",
      "Remove one pull-up and watch the bus fail, then explain why a missing pull-up looks like a dead device.",
      "Compare the capture against the app's bus decoder output and check it byte for byte.",
    ],
    next: { to: "/decode", label: "Bus decoder" },
  },
];