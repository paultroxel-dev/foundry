// Hardware lists for the labs added with the wider bench.
export const LAB_HARDWARE_EXTRA = [
  {
    labId: "sdr-capture",
    kit: ["hackrf", "rtl-sdr", "usb-uart"],
    optional: ["saleae-pro16", "thermal-camera"],
    intro: `A software-defined radio is a receiver with no fixed tuning: the ADC samples a band and the software decides what was in it. That makes it the right instrument for a wireless update channel, where you do not yet know the modulation.

Two rules make the session productive. First, prove the receiver on a signal you can identify, so a silent waterfall means an absent device rather than a broken setup. Second, write down the centre frequency, the bandwidth and the burst period before you try to decode anything.`,
    setup: [
      {
        title: "Confirm the receiver on a known broadcast",
        body: "Tune to a strong local FM station or a known beacon and watch the waterfall. You are checking the antenna, the gain and the driver in one move.",
        check: "A signal appears at the expected frequency with a stable bandwidth",
      },
      {
        title: "Set the sample rate and gain deliberately",
        body: "20 MS/s covers a whole BLE band view; 2 MS/s is enough for one channel. Gain too low hides the burst, gain too high adds images you will mistake for signals.",
        check: "The noise floor is visible and no signal clips the top of the display",
      },
      {
        title: "Capture for longer than the burst period",
        body: "A device that transmits every 100 ms needs at least a second of capture to show a pattern. Thirty seconds shows channel hopping.",
        check: "At least three bursts are visible in one capture",
      },
    ],
    safety:
      "Transmitting is regulated and a bare antenna radiates further than you expect. Receive for this lab, and use a dummy load or shielded box if you ever transmit.",
  },
  {
    labId: "emfi-scan",
    kit: ["chipshouter", "cw308-target", "oscilloscope"],
    optional: ["picoemp", "emfi-transducer", "em-probe"],
    intro: `Electromagnetic fault injection induces a current inside the die with a coil held over the package. Nothing is connected to the target electrically, which is why it works on parts with no accessible rail or clock, and also why it is fussy: the effect depends on coil position to a fraction of a millimetre.

The campaign order is fixed. Position at low energy, energy at the best position, timing last. Change one variable at a time or you will never know which one produced the fault.`,
    setup: [
      {
        title: "Mount the coil on a stage, not a hand",
        body: "A micrometre XY stage with the coil held square to the package. Hand-held EMFI produces a result you cannot repeat or report.",
        check: "The coil can be moved in 0.1 mm increments and returns to a marked zero",
      },
      {
        title: "Put the target in a loop with a visible output",
        body: "Firmware that prints or toggles a pin on every iteration. Without a per-iteration signal you cannot tell a fault from a reset.",
        check: "The scope shows one pulse per loop iteration, stable for a minute",
      },
      {
        title: "Start at the lowest energy the driver allows",
        body: "Sweep position across the package first. Only raise the voltage once a position produces a change in the output.",
        check: "The position sweep runs without the target resetting",
      },
    ],
    safety:
      "The pulse driver stores lethal energy and the coil gets hot. Discharge before touching the coil, never defeat the interlock, and keep the enclosure closed while pulsing.",
  },
  {
    labId: "swd-halt",
    kit: ["jlink", "tagconnect", "multimeter"],
    optional: ["stlink", "black-magic", "jtagulator", "glasgow"],
    intro: `SWD is two wires and a ground: SWDIO is bidirectional data, SWCLK is the clock the probe drives. Because the protocol is simple, an exposed debug header is a complete compromise of a running device unless the port is fused off.

The skill is attaching without destroying the state you came for. Connect under reset, halt at the first instruction, then read. If you attach after the firmware has run, you get whatever the firmware chose to leave behind.`,
    setup: [
      {
        title: "Find ground, SWDIO and SWCLK before connecting a probe",
        body: "Continuity to ground first, then a steady rail on the two signal pads. A JTAGulator or a meter is enough; guessing costs a probe.",
        check: "One pad is continuous with ground and two idle at the logic rail",
      },
      {
        title: "Wire the probe with the target powered down",
        body: "TC2050 onto the pads, or flying leads to the header. Check pin 1 twice: there is no keying on a pogo footprint.",
        check: "The probe enumerates and reports the target voltage",
      },
      {
        title: "Attach under reset and halt immediately",
        body: "Assert reset, release it while the probe attaches, then halt. Read the first two words of flash: stack pointer, then reset vector.",
        check: "The probe halts the core and reads memory without a reset loop",
      },
    ],
    safety:
      "Never hot-plug a debug probe onto a live target. A slipped lead on a pogo footprint bridges pads and shorts the rail.",
  },
  {
    labId: "ppk-profile",
    kit: ["ppk2", "nrf52840-dk", "usb-uart"],
    optional: ["bench-dmm", "smu", "current-probe"],
    intro: `Every attack on a device starts with knowing what normal looks like. A current profile over one second gives you the sleep current, the boot spike, the radio bursts and the connection interval, and it costs nothing compared with a trace campaign.

The profiler sources the target and measures what it draws. That means the supply is part of the measurement: change the voltage and the current changes with it.`,
    setup: [
      {
        title: "Power the target from the profiler only",
        body: "Remove every other supply, including the USB cable that powers the development board. Two supplies in parallel gives a number that means nothing.",
        check: "The target boots with only the profiler connected",
      },
      {
        title: "Calibrate the low range with nothing connected",
        body: "Zero the offset before measuring microamps. The lowest range is sensitive to a drift that looks like real current.",
        check: "With no load, the trace sits at zero",
      },
      {
        title: "Capture a full second at 100 kS/s",
        body: "Long enough to see a 100 ms connection interval repeat ten times. Record the average, the peak and the period.",
        check: "At least three identical bursts appear in the capture",
      },
    ],
    safety:
      "The profiler supplies the target, so never connect it in parallel with a bench supply or the target's own USB power.",
  },
  {
    labId: "flash-dump",
    kit: ["tigard", "soic-clips", "saleae-logic"],
    optional: ["flash-reader", "glasgow", "bus-pirate", "shunt-set"],
    intro: `A SPI NOR flash holds the firmware of most consumer hardware and answers to eight legs. If you can reach the pads, you can read the whole image: JEDEC ID first, status register second, then the array at a clock slow enough to survive a clip lead.

Reading a live board means the SoC may also be driving the bus. Hold the target in reset, or lift the chip, before you trust what comes back.`,
    setup: [
      {
        title: "Identify the part before reading a byte",
        body: "Read the JEDEC ID: manufacturer, then device ID. The capacity and the command set both follow from that one read.",
        check: "The ID matches a known part and the capacity agrees with the package marking",
      },
      {
        title: "Hold the SoC in reset",
        body: "Two options: hold reset low for the whole read, or lift the flash. A bus with two masters produces interleaved garbage that looks like encryption.",
        check: "The read is identical across two consecutive attempts",
      },
      {
        title: "Read at 1 MHz, then raise the clock",
        body: "Clip leads and long wires round off the clock edge. Confirm a correct read at 1 MHz before trying 20 MHz.",
        check: "The first 256 bytes look like a vector table, not noise",
      },
    ],
    safety:
      "Never power the target from both the bench supply and the programmer. Check the flash voltage: 1.8 V parts exist and 3.3 V programming damages them.",
  },
  {
    labId: "logic-bringup",
    kit: ["saleae-logic", "breadboard-kit", "multimeter"],
    optional: ["dslogic-u3pro16", "analog-discovery-3", "tek-tbs2104x"],
    intro: `Four decisions make a capture usable: ground, threshold, sample rate and trigger. Almost every "the analyser is broken" session is one of those four set wrong.

This lab makes each mistake on purpose, because a wrong capture is more instructive than a right one. Once the four are automatic, every protocol lab is mechanical.`,
    setup: [
      {
        title: "Ground the analyser to the target, not the bench",
        body: "The ground clip goes to the target's ground plane, close to the signals. A ground loop through the bench earth adds the noise you are about to blame on the target.",
        check: "Continuity between the analyser ground and the target ground reads under an ohm",
      },
      {
        title: "Set the threshold to half the target rail",
        body: "1.8 V logic needs roughly 0.9 V, 3.3 V needs 1.65 V. The default 1.8 V threshold reads a 1.8 V bus as permanently high.",
        check: "Idle lines read high and the decoder shows valid framing",
      },
      {
        title: "Trigger on the first edge of the frame",
        body: "Free-running captures land mid-frame. Trigger on chip-select falling or the start bit and every capture contains whole frames.",
        check: "Every capture begins with a complete frame",
      },
    ],
    safety:
      "Clip leads are unkeyed and easy to short against a neighbouring pad. Power the target down before clipping.",
  },
];