import { KIT_EXTRA } from "./kit-extra";

export function getKit(id) {
  return KIT.find((k) => k.id === id) || null;
}

export const KIT_CATEGORIES = [
  { id: "capture", label: "Capture & measure", hint: "Scope, logic, meters, traces" },
  { id: "targets", label: "Targets & dev boards", hint: "The silicon under test" },
  { id: "protocol", label: "Protocol tools", hint: "Talk to a bus you cannot see" },
  { id: "faults", label: "Fault injection", hint: "Disturb the supply on purpose" },
  { id: "power", label: "Power", hint: "Clean rails, current limits" },
  { id: "bench", label: "Bench & soldering", hint: "Irons, clips, mats, probes" },
  { id: "parts", label: "Discrete parts", hint: "Logic, passives, wire" },
];

export const KIT = [
  {
    id: "chipwhisperer-husky",
    name: "ChipWhisperer-Husky",
    maker: "NewAE Technology",
    category: "capture",
    tier: "required",
    role: "Capture, clock, trigger and glitch control",
    tagline: "The instrument the trace and glitch labs are built around.",
    summary:
      "A USB-C capture board with a 12-bit ADC running at up to 105 MS/s, a phase-locked loop for target clocking, and a dedicated glitch output. It is the synchroniser for every measurement lab: it clocks the target, waits for the target's trigger, records the power pin, and fires the crowbar at a chosen offset. The Husky also provides the target serial port, so one USB cable gives you traces and a console.",
    specs: [
      ["ADC", "12-bit, up to 105 MS/s, 32k samples per capture"],
      ["Clock out", "1 to 200 MHz target clock, PLL locked to the capture clock"],
      ["Glitch out", "Sub-nanosecond resolution offset, width down to one clock cycle"],
      ["Target I/O", "3.3 V serial, trigger in, reset out, target power monitor"],
      ["Interface", "USB-C, powered from the host, no external supply needed"],
    ],
    inTheBox: [
      "Husky board in an enclosure",
      "USB-C cable",
      "20-pin target ribbon (CW308 pinout)",
      "SMA measurement pigtail for the shunt tap",
    ],
    setup: [
      "Plug the Husky into a USB-C port directly on the machine, not a hub. It enumerates as a serial device plus the capture interface.",
      "Install the software once: `pip install chipwhisperer` in a Python 3.10+ environment. On Linux add the udev rules from the package so the board is accessible without root.",
      "Confirm the board is alive before wiring anything: `python -m chipwhisperer.hardware.naeusb.programmer` prints the firmware version. No device found means a cable or udev problem, not a target problem.",
      "Connect the 20-pin ribbon to the target baseboard. Pin 1 is marked on both connectors; the ribbon only seats one way, but the connector body can be forced, so check the red stripe.",
      "Run `chipwhisperer.capture.scopes.cwhardware.ChipWhispererHusky()` in a Python shell. If it returns without an exception, the scope is ready for the labs.",
    ],
    safety:
      "The glitch output can drive a MOSFET hard enough to destroy a target. Always put a current limit on the target rail before the first glitch.",
  },
  {
    id: "cw308-target",
    name: "CW308 UFO baseboard + STM32F target",
    maker: "NewAE Technology",
    category: "targets",
    tier: "required",
    role: "The device under test for trace and glitch labs",
    tagline: "A target you are allowed to break.",
    summary:
      "The UFO baseboard holds a replaceable target board and exposes every signal a measurement needs: the supply rail broken out through a shunt, a trigger pin, the serial port, and the clock input. The STM32F303 target board is the standard starting point: it runs the example firmware, prints to the serial console, and has a firmware update path so a glitch that bricks it costs nothing.",
    specs: [
      ["Target", "STM32F303 (Cortex-M4), 256 KB flash, 40 KB RAM"],
      ["Supply", "3.3 V regulated on board, jumper-selectable to external"],
      ["Shunt", "12 Ω measurement resistor across the VCC jumper"],
      ["Headers", "20-pin Husky connector, serial, trigger, glitch in, JTAG/SWD"],
    ],
    inTheBox: [
      "UFO baseboard",
      "STM32F303 target board",
      "Spare shunt jumpers",
      "Pinout card",
    ],
    setup: [
      "Seat the target board on the baseboard with the notch matching the silkscreen. Power off first, always.",
      "Leave the VCC jumper installed for normal running. Removing it is only for inserting your own shunt.",
      "Set the supply selector to 3.3 V on-board. Only move it to external when a lab tells you to feed the rail from the bench supply.",
      "Power the baseboard from the Husky ribbon, not a second USB cable. Two supplies on one rail is how targets die.",
    ],
    safety:
      "The target board is cheap and replaceable; the baseboard is not. Never feed more than 5.5 V into the target header.",
  },
  {
    id: "tigard",
    name: "Tigard",
    maker: "Shikra / FT2232H design",
    category: "protocol",
    tier: "required",
    role: "JTAG, SWD, SPI, I2C and UART master",
    tagline: "One USB lead that speaks every debug protocol you will meet.",
    summary:
      "A dual-channel FT2232H breakout that OpenOCD and urJTAG already support. Channel A is the MPSSE engine that generates JTAG or SWD; channel B is a plain UART or a second SPI port. It is the tool you reach for when you need to be the master on a bus, or when you need to open a TAP that has no vendor tool.",
    specs: [
      ["Channels", "2 (FT2232H), MPSSE on channel A"],
      ["Protocols", "JTAG, SWD, SPI, I2C, UART, bit-bang"],
      ["Voltage", "1.8 to 5 V target reference, set by the VREF pin"],
      ["Connector", "2x5 0.05in JTAG header plus 0.1in breakout"],
    ],
    inTheBox: ["Tigard board", "USB-C cable", "2x5 ribbon and 0.1in jumpers"],
    setup: [
      "Install OpenOCD (`apt install openocd` or `brew install open-ocd`). No vendor driver is required; the FT2232H uses the kernel driver.",
      "Plug in and confirm both channels appear: `lsusb` shows the FTDI device, `ls /dev/ttyUSB*` shows two ports.",
      "Wire the target's VREF pin to the target's own I/O rail. This sets the pin thresholds and is the step people skip before wondering why nothing responds.",
      "Check the chain before you trust it: `openocd -f interface/ftdi/tigard.cfg -c \"adapter speed 100; scan_chain; shutdown\"`.",
      "If the scan reports zero devices, drop the speed to 10 kHz and retry before touching the wiring.",
    ],
    safety:
      "Tigard is a 3.3 V-class device. Driving a 1.8 V target without setting VREF puts 3.3 V into its pads.",
  },
  {
    id: "bus-pirate",
    name: "Bus Pirate 5",
    maker: "Community / Dangerous Prototypes lineage",
    category: "protocol",
    tier: "required",
    role: "Interactive bus master and sniffer",
    tagline: "A serial console that turns into an SPI or I2C master in one command.",
    summary:
      "The fastest way to find out what a chip expects. It has a menu-driven console, built-in pull-ups, a programmable supply, and a raw-wire mode that will clock out anything you can describe. When a datasheet is ambiguous, the Bus Pirate answers in thirty seconds what a scope answers in twenty minutes.",
    specs: [
      ["Modes", "SPI, I2C, UART, 1-Wire, JTAG, raw bit-bang"],
      ["Supply", "1.65 to 5 V programmable, current limited"],
      ["Pull-ups", "Switchable 10 kΩ on the I/O lines"],
      ["Interface", "USB-C, terminal console at 115200"],
    ],
    inTheBox: ["Bus Pirate 5", "USB-C cable", "Probe leads with hook clips"],
    setup: [
      "Connect over serial at 115200 8N1. The `hi` command shows the firmware and the current mode.",
      "Type `m` and pick the protocol. Set the speed to something slow first: 100 kHz for I2C, 1 MHz for SPI.",
      "Turn the supply on with `W` and confirm the measured voltage with a multimeter on the VOUT pin before connecting anything.",
      "Attach the probes with the target unpowered, then power from the Bus Pirate if the target draws under 100 mA.",
      "Use `(1)` for a macro read. On SPI that sends 0xFF clocks, which is what a flash chip needs to release data.",
    ],
    safety:
      "The on-board supply is not a bench supply. Above roughly 100 mA it will brown out, and a browning target produces confusing results.",
  },
  {
    id: "faultycat",
    name: "FaultyCat",
    maker: "NewAE Technology",
    category: "faults",
    tier: "required",
    role: "Crowbar voltage glitcher",
    tagline: "A MOSFET that shorts the target rail for a few hundred nanoseconds.",
    summary:
      "FaultyCat is a purpose-built crowbar: an RP2040 timing engine driving a low-inductance MOSFET across the target supply. It takes a trigger edge and a delay, then drops the rail for a width you choose. Paired with a scope it turns a glitch from a rumour into a measured event; paired with the Husky it becomes a repeatable sweep.",
    specs: [
      ["Delay range", "0 to 500 µs in nanosecond steps"],
      ["Width range", "10 ns to 10 µs"],
      ["Trigger", "Rising or falling edge, 3.3 V logic"],
      ["Interface", "USB serial console plus Python library"],
    ],
    inTheBox: ["FaultyCat board", "USB-C cable", "Crowbar leads with a ground return"],
    setup: [
      "Connect the crowbar leads across the target's VCC and GND, keeping the loop as short as physically possible. A long loop adds inductance and rounds off the very edge you are trying to create.",
      "Wire the trigger input to the target's trigger pin. Without a trigger the glitch fires at a random point in boot.",
      "Open the serial console and set the delay to 0 and the width to 100 ns for the first shot.",
      "Watch the target rail on a scope with the trigger on the glitch output. Confirm the notch is a notch and not a slow dip before you sweep.",
      "Raise the width in 50 ns steps. The first result you are looking for is a reset, not a bypass: a reset proves the crowbar works.",
    ],
    safety:
      "Every glitch stresses the target. Keep a current limit on the bench supply and stop when the target stops booting normally.",
  },
  {
    id: "saleae-logic",
    name: "Logic 8 (or Logic Pro 8)",
    maker: "Saleae",
    category: "capture",
    tier: "required",
    role: "Digital capture on up to eight channels",
    tagline: "Eight channels, decoded protocol, no guessing.",
    summary:
      "A USB logic analyser that records the digital truth of a bus: when the clock rose, what the data line held, whether chip select was actually low. The software ships decoders for SPI, I2C, UART, JTAG and SWD, so a captured transaction can be read as bytes instead of edges. This is the tool that ends arguments with a datasheet.",
    specs: [
      ["Channels", "8 digital, 100 MS/s aggregate (Logic 8)"],
      ["Threshold", "Selectable 1.2 to 3.3 V, or analogue"],
      ["Buffer", "Streams to disk, minutes of capture at moderate rates"],
      ["Decoders", "SPI, I2C, UART, JTAG, SWD, 1-Wire and more"],
    ],
    inTheBox: ["Logic unit", "USB cable", "8-channel wire harness with female headers"],
    setup: [
      "Install the software first, then plug the analyser in. The driver loads on first launch.",
      "Clip the ground lead to the target ground before any signal lead. A floating analyser ground is the cause of most garbage captures.",
      "Set the threshold in the channel settings to the target's I/O voltage, typically 3.3 V.",
      "Set the sample rate to at least four times the fastest clock on the bus. For a 1 MHz SPI clock, 4 MS/s is enough; 10 MS/s is comfortable.",
      "Add the protocol decoder, name the channels to match the wiring, and take a short capture before arming a long one.",
    ],
    safety:
      "The inputs tolerate 5 V but not a reversed ground. Check the ground clip with a multimeter before clipping signal leads.",
  },
  {
    id: "oscilloscope",
    name: "Four-channel bench scope (100 MHz)",
    maker: "Siglent SDS1104X-E or Rigol DS1054Z class",
    category: "capture",
    tier: "required",
    role: "Analogue truth: edges, ripple, glitch depth",
    tagline: "The only tool that shows you what the glitch actually did.",
    summary:
      "A logic analyser tells you what the bus said; a scope tells you whether the rail collapsed, how far, and for how long. Every glitch lab depends on this view. A 100 MHz four-channel instrument is enough for everything here, and the fourth channel is worth having: clock, data, supply and trigger at the same time.",
    specs: [
      ["Bandwidth", "100 MHz, 1 GSa/s single channel"],
      ["Channels", "4, with 12 Mpts memory"],
      ["Trigger", "Edge, pulse width, runt, serial"],
      ["Probes", "10x passive, 1 MΩ input"],
    ],
    inTheBox: ["Scope", "Four 10x probes", "Power lead", "Probe compensation tool"],
    setup: [
      "Compensate each probe before the first measurement: clip the probe to the scope's calibration square wave and turn the trimmer until the corner is square.",
      "Set the probe attenuation in the channel menu to 10x. A scope told 1x reports every voltage ten times too large.",
      "Set coupling to DC for supply and glitch work. AC coupling hides exactly the slow droop you are looking for.",
      "Put the ground clip on the target ground, never on a live rail. Keep the ground lead short; a long one turns the probe into an antenna.",
      "Use single-shot trigger for glitch work, with the trigger source on the glitch output and the horizontal position at 20 % so you see what came before.",
    ],
    safety:
      "Scope grounds are connected to earth. Never clip a scope ground to anything that is not at earth potential, and never probe mains.",
  },
  {
    id: "bench-psu",
    name: "Adjustable bench supply",
    maker: "Korad KA3005P or Rigol DP832 class",
    category: "power",
    tier: "required",
    role: "Clean, current-limited rail for every experiment",
    tagline: "The instrument that keeps a mistake from becoming a repair.",
    summary:
      "A single adjustable channel with a settable current limit is the difference between a target that browns out and a target that is destroyed. Every lab here assumes you can dial 3.3 V and cap the current at a value you chose on purpose. The readout also gives you a free current measurement, which is how you spot a short before the smoke.",
    specs: [
      ["Output", "0 to 30 V, 0 to 5 A, single channel"],
      ["Resolution", "10 mV / 1 mA set and read"],
      ["Modes", "CV and CC with a hardware current limit"],
      ["Display", "Voltage, current, and power simultaneously"],
    ],
    inTheBox: ["Supply", "Mains lead", "Banana-to-crocodile leads"],
    setup: [
      "Set the voltage with nothing connected, then set the current limit to the target's expected draw plus 50 %. For a small MCU board that is 100 mA.",
      "Short the output leads briefly and confirm the supply drops into constant current at the limit. This proves the limit works before it matters.",
      "Power off, connect the leads observing polarity, then power on with the output disabled and watch the current at the moment you enable it.",
      "Use the supply's own readout as a second opinion against the multimeter. A 0.2 V disagreement means a bad lead, not a bad board.",
      "Keep the output off between experiments. A rail left live on a breadboard is how a stray wire becomes a dead chip.",
    ],
    safety:
      "Set the current limit before the voltage. The other order lets a fault draw everything the supply has.",
  },
  {
    id: "multimeter",
    name: "Bench multimeter",
    maker: "Fluke 117 or Brymen BM235 class",
    category: "capture",
    tier: "required",
    role: "Continuity, voltage, current, and the first question",
    tagline: "Continuity is the first measurement in every hardware lab.",
    summary:
      "Before a single capture, you need to know that the pin you think is ground is ground and that the rail you think is 3.3 V is 3.3 V. A meter with a fast continuity beep and a diode test answers that in seconds. The diode mode also identifies an unlabeled pin: a protection diode to the rail reads around 0.6 V.",
    specs: [
      ["Modes", "V AC/DC, A AC/DC, Ω, continuity, diode, capacitance"],
      ["Accuracy", "0.5 % DC basic"],
      ["Continuity", "Audible, sub-50 Ω threshold"],
      ["Input", "10 MΩ, CAT III 600 V"],
    ],
    inTheBox: ["Meter", "Silicone test leads", "Alligator clips", "Spare fuse"],
    setup: [
      "Check the leads first: touch the probes together in continuity mode and confirm the beep. A broken lead is a silent source of false negatives.",
      "Set the range manually for continuity and diode work. Auto-range on a floating probe flickers and misleads.",
      "For continuity, always measure with the circuit unpowered. Continuity through a live circuit reads through the silicon and lies.",
      "For current, move the lead to the current jack and put the meter in series. Measuring current across a rail is a short circuit through the meter.",
      "Log the readings the lab asks for. A number you did not write down is a number you will re-measure.",
    ],
    safety:
      "Never measure resistance or continuity on a powered circuit. Move the lead back to the voltage jack when you are done with current.",
  },
  {
    id: "usb-uart",
    name: "USB-UART adapter (FT232RL or CP2102)",
    maker: "Any 3.3 V-switchable adapter",
    category: "protocol",
    tier: "required",
    role: "Serial console on the target",
    tagline: "The console that tells you the target booted.",
    summary:
      "A USB-to-serial bridge gives you the target's console, which is both the fastest way to see whether a glitch worked and the cheapest debugging channel on the bench. Get one with a voltage selector: 3.3 V for everything here, and the option to match a 1.8 V target later. The adapter is also a UART peer, so it can be the other end of a link you are sniffing.",
    specs: [
      ["Chip", "FT232RL or CP2102, 3.3 V and 5 V selectable"],
      ["Lines", "TX, RX, RTS, CTS, plus 3.3 V and 5 V taps"],
      ["Baud", "300 to 3 Mbaud"],
      ["Interface", "USB-A or USB-C, appears as /dev/ttyUSB0"],
    ],
    inTheBox: ["Adapter", "Dupont leads", "Jumper for the voltage selector"],
    setup: [
      "Set the voltage jumper to 3.3 V and confirm it with a multimeter on the VCC pin before connecting the target.",
      "Cross the lines: adapter TX to target RX, adapter RX to target TX. TX-to-TX is the most common wiring error on a bench.",
      "Connect grounds together first. A UART with no common ground prints garbage at every baud rate.",
      "Open a terminal at the target's baud rate, typically 115200: `picocom -b 115200 /dev/ttyUSB0`. Press the target reset and watch for the banner.",
      "If you see nothing, swap the two data lines before changing any baud setting. If you see mojibake, the baud is wrong or the clock is not what you think.",
    ],
    safety:
      "Do not connect the adapter's VCC to a target that is already powered. Two supplies on one rail is a fault, not a backup.",
  },
  {
    id: "swd-probe",
    name: "SWD probe (J-Link EDU Mini or ST-Link V3)",
    maker: "Segger or STMicroelectronics",
    category: "protocol",
    tier: "required",
    role: "Debug access, memory reads, breakpoints",
    tagline: "The debugger the firmware labs assume you already have.",
    summary:
      "The SWD probe is how you look inside a running target: read memory, set a breakpoint, dump the stack, and single-step the function you are reversing. The J-Link has the broadest target support and works with GDB; the ST-Link is cheaper and covers ST parts. Either one turns a black box into a program you can inspect.",
    specs: [
      ["Signals", "SWDIO, SWCLK, GND, VREF, optional SWO"],
      ["Targets", "Cortex-M0/M0+/M3/M4/M7, and more with J-Link"],
      ["Interface", "USB, GDB server or vendor IDE"],
      ["Voltage", "1.2 to 3.3 V target reference"],
    ],
    inTheBox: ["Probe", "USB cable", "20-pin to 0.1in adapter", "Dupont leads"],
    setup: [
      "Connect GND and VREF first, then SWDIO and SWCLK. VREF tells the probe what voltage the target's pads are.",
      "Keep the SWD leads under 10 cm. Long leads at high clock fail intermittently, which looks exactly like a firmware bug.",
      "Start GDB server at a slow clock: `JLinkGDBServer -device STM32F303 -if SWD -speed 1000`.",
      "Connect with `arm-none-eabi-gdb` and issue `monitor halt`. A target that halts is a target you can read.",
      "If the probe reports no target, hold the reset line low while connecting, then release. A running target can disable its own debug port.",
    ],
    safety:
      "Never connect the probe's own supply to the target's rail. It reads VREF, it does not power the board.",
  },
  {
    id: "hot-air",
    name: "Hot-air rework station and iron",
    maker: "Quick 861DW class plus a temperature-controlled iron",
    category: "bench",
    tier: "required",
    role: "Removing and reflowing parts",
    tagline: "For the day the clip will not reach the pad.",
    summary:
      "Every physical assessment eventually needs a part lifted: a shield removed, a flash chip read off-board, a resistor rotated. A hot-air station with controlled airflow does that without tearing pads. The iron covers the through-hole work and tinning. Practise on a dead board before you touch something you care about.",
    specs: [
      ["Hot air", "100 to 500 °C, adjustable airflow, 1 kW"],
      ["Iron", "200 to 450 °C, interchangeable tips"],
      ["Nozzles", "3 to 10 mm straight and curved"],
      ["Extras", "Silicone mat, flux, solder wick, tweezers"],
    ],
    inTheBox: ["Hot-air station", "Iron", "Nozzle set", "Tweezers", "Solder and flux"],
    setup: [
      "Set the air to 330 °C and the flow low. High flow blows small parts off the board before the solder melts.",
      "Add flux before heating. It is the difference between a clean lift and a lifted pad.",
      "Preheat the area in circles, never holding still on one part. Move the nozzle continuously.",
      "Lift with tweezers only once the part floats. If it resists, add heat, do not add force.",
      "Let the board cool before powering it. A board that is still hot will not reflow correctly on the next attempt.",
    ],
    safety:
      "Hot air ignites flux fumes and paper. Work under extraction and never leave the station on between steps.",
  },
  {
    id: "breadboard-kit",
    name: "Breadboard and jumper kit",
    maker: "Any",
    category: "parts",
    tier: "required",
    role: "Prototyping without solder",
    tagline: "The board you build every circuit on before you trust it.",
    summary:
      "Two half-size breadboards, a set of solid-core jumpers, Dupont leads, and header pins. The important detail is not the board, it is the discipline: rails for power, a colour per signal, and a ground you can find with your eyes closed. A tidy breadboard is a readable schematic you can probe.",
    specs: [
      ["Boards", "2 half-size, 400 tie points each, interlockable"],
      ["Jumpers", "Solid-core 22 AWG, multiple lengths, five colours"],
      ["Leads", "Dupont male-male and male-female, 20 cm"],
      ["Extras", "Header strip, mounting plate, rubber feet"],
    ],
    inTheBox: ["Two breadboards", "Jumper assortment", "Dupont leads", "Header strip"],
    setup: [
      "Bond the boards to the plate and put the red rail on top, blue or black on the bottom. Do not change this between labs.",
      "Run a single power jumper from the supply to the red rail and a single ground to the blue rail. One entry point per rail, not five.",
      "Keep signal wires flat against the board and colour-coded: one colour per signal, never reuse a colour mid-circuit.",
      "Check a new board with the multimeter in continuity mode: confirm the red rail is continuous end to end and not connected to the blue rail.",
      "Label the chip with tape and pin 1 marked. Two DIP chips on one board look identical after an hour.",
    ],
    safety:
      "Breadboard contacts are rated for a few hundred milliamps. Nothing here should run a motor or a heater from the rails.",
  },
  {
    id: "soic-clips",
    name: "SOIC-8 clip and fine probes",
    maker: "Pomona or generic SOIC-8 test clip",
    category: "bench",
    tier: "required",
    role: "Reading a chip in circuit",
    tagline: "A clip that reads a flash chip without desoldering it.",
    summary:
      "The SOIC-8 clip is the standard way into an SPI flash chip: it grips all eight pins at once and breaks them out to headers, so you can read or sniff the part in place. It only works if nothing else on the board is driving the bus, which is why the first step in every such lab is holding the target's processor in reset. Fine probes and a hook clip cover the pads a clip cannot reach.",
    specs: [
      ["Pitch", "1.27 mm, SOIC-8"],
      ["Contact", "8 gold-plated pins, spring loaded"],
      ["Breakout", "0.1in header for all eight pins"],
      ["Extras", "Fine-tip probes, Pomona hook clips, kapton tape"],
    ],
    inTheBox: ["SOIC-8 clip", "Breakout header", "Two hook probes", "Kapton tape"],
    setup: [
      "Identify pin 1 by the dot or the bevel. The clip only fits one way but it can be forced, and reversed power kills the chip.",
      "Clean the chip legs with isopropyl and a lint-free swab. Flux residue is the usual cause of one pin not contacting.",
      "Seat the clip straight down, then check continuity from each breakout pin to the corresponding chip leg before applying power.",
      "Tape the clip down with kapton. A clip that shifts mid-read produces a partial dump that looks like corruption.",
      "Hold the target's processor in reset while reading. Two masters on one SPI bus corrupt the transaction.",
    ],
    safety:
      "Never apply 5 V to a 3.3 V flash part. Check the marking on the chip before the first read.",
  },
  {
    id: "flash-reader",
    name: "Flash programmer (CH341A) with flashrom",
    maker: "Any CH341A board",
    category: "protocol",
    tier: "required",
    role: "Dumping and restoring firmware",
    tagline: "The dump you can diff, restore, and reverse.",
    summary:
      "A CH341A board plus flashrom reads and writes SPI flash parts, either in a socket or through a SOIC clip. The rule is simple and absolute: dump twice and compare the two files. A matching pair means you have a real image; a mismatch means a contact problem, not a firmware problem. Keep the original dump: it is your restore path.",
    specs: [
      ["Parts", "25-series SPI flash, 24-series EEPROM"],
      ["Voltage", "3.3 V and 5 V jumper, must be set correctly"],
      ["Interface", "USB-A, flashrom compatible"],
      ["Extras", "SOIC-8 socket adapter, 8-pin DIP socket"],
    ],
    inTheBox: ["CH341A board", "SOIC-8 adapter", "USB cable"],
    setup: [
      "Set the voltage jumper to 3.3 V and measure the socket's VCC pin with a multimeter before inserting a chip.",
      "Insert the chip with pin 1 toward the lever, matching the socket's dot.",
      "Identify the part: `flashrom -p ch341a_spi` lists the detected chip. If it does not match the marking, stop.",
      "Dump twice into two files and compare with `sha256sum`. They must match before you use either.",
      "Keep the first dump untouched as `original.bin`. Every write should be a new file, never a copy over the original.",
    ],
    safety:
      "The CH341A is a 5 V part on the USB side and cheap boards leak it onto the SPI lines. Verify the rail before connecting a 1.8 V part.",
  },
  {
    id: "function-gen",
    name: "Function generator",
    maker: "Siglent SDG1032X or FeelElec FY6900 class",
    category: "capture",
    tier: "required",
    role: "A known signal to measure against",
    tagline: "You cannot trust a scope you have not fed a known wave.",
    summary:
      "The analogue labs need an input you control: a sine at a chosen frequency, a square with a known edge, a step for the transient. A two-channel generator with 30 MHz bandwidth covers every filter, sampling, and impedance experiment here. It also proves the scope: feed a 1 kHz square and the scope should show a 1 kHz square.",
    specs: [
      ["Channels", "2, independent"],
      ["Waveforms", "Sine, square, triangle, ramp, pulse, noise"],
      ["Frequency", "1 µHz to 30 MHz sine"],
      ["Output", "1 mVpp to 20 Vpp into high impedance, 50 Ω capable"],
    ],
    inTheBox: ["Generator", "Two BNC cables", "Mains lead"],
    setup: [
      "Start with a 1 kHz, 1 Vpp sine on channel 1, high-impedance output. Verify it on the scope before connecting a circuit.",
      "Set the output impedance to match the load. A 50 Ω setting into a high-impedance circuit doubles the displayed amplitude.",
      "Use a BNC-to-crocodile lead for breadboard work and keep the ground lead short.",
      "Set the DC offset explicitly to zero. A hidden offset shifts the whole waveform and ruins filter measurements.",
      "Change one parameter at a time and re-check the scope, so a wrong reading has a single candidate cause.",
    ],
    safety:
      "The output is not a power supply. Do not drive a low-impedance load such as a motor or a bare LED.",
  },
  {
    id: "esd",
    name: "ESD mat and wrist strap",
    maker: "Any",
    category: "bench",
    tier: "required",
    role: "Keeping the silicon alive",
    tagline: "Cheap insurance for expensive boards.",
    summary:
      "Bare boards on a synthetic bench accumulate charge that discharges through the first pad you touch. A grounded mat and a wrist strap with a 1 MΩ resistor bring you and the bench to the same potential. The resistor is not a detail: it is what stops the strap from becoming a path to mains if something fails.",
    specs: [
      ["Mat", "Anti-static, 60 by 90 cm, 1 MΩ to ground"],
      ["Strap", "Adjustable, coiled lead with 1 MΩ resistor"],
      ["Ground", "Banana plug to earth or to the mat's stud"],
    ],
    inTheBox: ["Mat", "Wrist strap", "Ground lead", "Snap studs"],
    setup: [
      "Lay the mat flat and snap the ground lead to its stud, then connect the other end to a known earth point.",
      "Put the strap on your wrist before touching a board, not after.",
      "Verify with the multimeter: 1 MΩ between the strap and earth, not zero.",
      "Store boards in the anti-static bags they arrived in, not loose on the mat.",
    ],
    safety:
      "Never clip a wrist strap directly to a mains earth pin without the 1 MΩ resistor in line.",
  },
  {
    id: "logic-ics",
    name: "Logic IC assortment (74HC series)",
    maker: "Texas Instruments or Nexperia",
    category: "parts",
    tier: "required",
    role: "Real gates to wire",
    tagline: "The truth table you can put a probe on.",
    summary:
      "A handful of DIP 74HC parts: 00 (quad NAND), 08 (quad AND), 32 (quad OR), 86 (quad XOR), 74 (dual D flip-flop), 574 (octal register), 595 (shift register). These are the parts the logic labs build from. HC is the family to use: CMOS input, 2 to 6 V supply, and slow enough that a breadboard works.",
    specs: [
      ["Family", "74HC, CMOS"],
      ["Supply", "2 to 6 V, 5 V nominal"],
      ["Speed", "Propagation delay around 10 ns at 5 V"],
      ["Package", "DIP-14 and DIP-16, breadboard friendly"],
    ],
    inTheBox: ["74HC00", "74HC08", "74HC32", "74HC86", "74HC74", "74HC574", "74HC595"],
    setup: [
      "Check the marking on the chip: 74HC, not 74LS. LS parts need different input currents and will not behave on a CMOS bench.",
      "Straddle the centre channel of the breadboard with pin 1 at the top left, dot toward you.",
      "Decouple every chip with a 100 nF ceramic across VCC and GND, physically next to the pins.",
      "Tie every unused input to ground or VCC. A floating CMOS input oscillates and injects noise into the whole board.",
      "Measure the supply at the chip's own pins, not at the rail. Breadboard contacts drop more voltage than you expect.",
    ],
    safety:
      "These parts are static sensitive and easy to kill by reversing the supply. Check orientation twice.",
  },
  {
    id: "optics-bench",
    name: "Optics bench",
    maker: "Various",
    category: "bench",
    tier: "optional",
    role: "Angles, refraction and beam work",
    tagline: "A laser, a glass block and a protractor.",
    summary:
      "A class 2 laser in a clamp, a polished glass block, a protractor and a sheet of A4. Enough to measure a refractive index to a percent and to find a critical angle, which is the whole of the optics lab. Precision comes from drawing long rays, not from expensive glass.",
    specs: [
      ["Laser", "Class 2, 1 mW, 650 nm"],
      ["Block", "Crown glass, one polished face"],
      ["Extras", "Protractor, A4 paper, pencil"],
    ],
    inTheBox: ["Laser on a clamp", "Glass block", "Protractor"],
    setup: [
      "Check the laser's class label and never look into the beam or its reflection.",
      "Darken the room; the beam is only useful when you can see it on paper.",
      "Outline the block before you measure, so the normal is drawn rather than guessed.",
    ],
    safety: "Class 2 laser: no direct viewing, no pointing at people, no mirrors around the room.",
  },
  {
    id: "thermocouple",
    name: "Thermocouple and probe",
    maker: "Various",
    category: "capture",
    tier: "optional",
    role: "Case temperature and thermal rise",
    tagline: "The second measurement after the electrical one.",
    summary:
      "A K-type thermocouple with a bead small enough to touch a SOT-23 case, plus a meter or adapter that reads it. Used to check whether the dissipation you calculated actually shows up as heat, and to find the part on the board that is doing the work.",
    specs: [
      ["Type", "K, -50 to 400 °C"],
      ["Bead", "0.5 mm, fast response"],
      ["Accuracy", "±2 °C, adequate for rise measurements"],
    ],
    inTheBox: ["Thermocouple bead", "Adapter or meter"],
    setup: [
      "Tape the bead to the part's case with a scrap of Kapton; a hand-held bead reads the air.",
      "Record ambient before the load, not after.",
    ],
    safety: "The bead and its lead are thin and short-lived near a hot iron; keep it clear of solder work.",
  },
  ...KIT_EXTRA,
];