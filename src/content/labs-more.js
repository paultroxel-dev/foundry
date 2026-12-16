// Labs that exercise the wider bench: SDR, EMFI, SWD, current profiling,
// flash dumping and logic-analyser bring-up.
export const LABS_MORE = [
  {
    id: "sdr-capture",
    title: "Radio Sweep with HackRF",
    category: "hardware",
    simulator: "scope",
    difficulty: "Core",
    minutes: 18,
    blurb: "Find a wireless update channel, confirm it is transmitting, and read its shape in the waterfall.",
    brief: `A device that talks over the air is a device with an antenna you can point at. Before you can attack a wireless update path you have to see it: centre frequency, bandwidth, how often it transmits, and whether the traffic is constant or bursty.

This lab starts with a known-good broadcast so you learn the receiver, then moves to a 2.4 GHz band where the only signal is the one you are hunting. The waterfall is the instrument. Learn to read time on the vertical axis and frequency on the horizontal one, and a burst becomes an obvious rectangle.

You do not need a HackRF to run the reasoning. The bench below reproduces the sweep, the waterfall and the burst timing.`,
    objectives: [
      "Confirm a receiver works before trusting a negative result",
      "Read centre frequency, bandwidth and burst period off a waterfall",
      "Distinguish an advertising device from one in an active connection",
    ],
    steps: [
      "Decode a known broadcast first. Note the centre frequency and the bandwidth it occupies.",
      "Retune to 2402 MHz and find the burst. Measure the period between bursts.",
      "Capture for thirty seconds and note whether the device changes channel.",
    ],
    config: { freq: 2402 },
  },
  {
    id: "emfi-scan",
    title: "EMFI Position Sweep",
    category: "sidechannel",
    simulator: "glitch",
    difficulty: "Advanced",
    minutes: 22,
    blurb: "Sweep a coil across a package and find the one position where a pulse changes behaviour.",
    brief: `Electromagnetic fault injection needs no electrical connection: a coil over the package induces a current inside the die. That is also why it is fiddly. The effect depends on where the coil sits to a fraction of a millimetre, on the pulse energy, and on what the target was doing at that instant.

The discipline is the same as voltage glitching: change one variable at a time. Position first, at low energy. Energy second. Timing last, once you have a position that does something.

The bench below is a position and energy sweep against a target in a loop. Your job is to find the cell that faults and to say whether it is repeatable.`,
    objectives: [
      "Sweep position before energy",
      "Distinguish a repeatable fault from a crash",
      "Explain why a coil needs a positioning stage",
    ],
    steps: [
      "Sweep the coil at the lowest energy and mark every position that changes the output.",
      "Raise energy at one of those positions and note whether the effect widens or the target resets.",
      "Repeat the best cell twenty times and record the success rate.",
    ],
    config: {},
  },
  {
    id: "swd-halt",
    title: "SWD Halt and Register Dump",
    category: "hardware",
    simulator: "jtag",
    difficulty: "Core",
    minutes: 16,
    blurb: "Attach to a live core, halt it, and read the vector table before it can run away.",
    brief: `Two wires and a ground is all SWD needs. That is the whole reason an unprotected debug port is a finding: the core will happily hand over its registers, its memory and its flash to anyone who can drive SWCLK.

The skill is attaching without resetting the evidence. A target that is mid-boot has a stack pointer in RAM and a program counter in flash; halt it at the wrong moment and you get a crash log instead of a memory map.

This bench gives you an unlabelled SWD header, a core that keeps running, and one chance to attach cleanly.`,
    objectives: [
      "Identify SWDIO and SWCLK on an unlabelled header",
      "Attach under reset without losing the state you came for",
      "Read the initial stack pointer and reset vector from a halted core",
    ],
    steps: [
      "Probe the header and assign SWDIO, SWCLK, ground and reset before connecting a probe.",
      "Attach with connect-under-reset, halt, and read the first eight words of flash.",
      "Explain what the first two words are and where the core would jump.",
    ],
    config: {},
  },
  {
    id: "ppk-profile",
    title: "Current Profile with PPK2",
    category: "sidechannel",
    simulator: "sidechannel",
    difficulty: "Intro",
    minutes: 14,
    blurb: "Power a target from a profiler and read its whole behaviour in the current trace.",
    brief: `Before you try to correlate a single AES round, look at the whole device. A current trace over a second tells you the sleep current, the boot spike, the radio bursts and the connection interval. It is the cheapest reconnaissance there is.

The PPK2 sources the target and records from 200 nA to 1 A at 100 kS/s. Set the voltage, watch the trace, and learn what normal looks like, because every glitch experiment starts by knowing the baseline.

The bench below draws a synthetic profile you can interrogate: change the supply, change the workload, read the average and the peak.`,
    objectives: [
      "Set a target supply and read average versus peak current",
      "Recognise a connection interval in a current trace",
      "Explain why the baseline matters before a glitch campaign",
    ],
    steps: [
      "Set the supply to 3.3 V and read the average and peak current at idle.",
      "Add a radio workload and find the burst period. Convert it to a connection interval.",
      "Raise the supply to 3.6 V and note how the average changes.",
    ],
    config: {},
  },
  {
    id: "flash-dump",
    title: "SPI Flash Dump with Tigard",
    category: "hardware",
    simulator: "bus",
    difficulty: "Core",
    minutes: 18,
    blurb: "Identify a flash chip, read its JEDEC ID, and pull a firmware image off the bus.",
    brief: `Most consumer routers, cameras and toys keep their firmware in a SPI NOR flash with eight legs and no protection worth the name. If you can reach the pads, you can read the whole image.

The order matters: identify the part from its JEDEC ID, read the status register to see whether the block protection bits are set, then read at a conservative clock. Reading at 40 MHz on a clip lead produces plausible-looking garbage.

This bench walks the sequence and shows the readback. It is the same sequence the Tigard automates.`,
    objectives: [
      "Read and interpret a JEDEC ID",
      "Check block protection before assuming a read will work",
      "Choose a clock rate that survives a clip lead",
    ],
    steps: [
      "Read the JEDEC ID and identify the manufacturer and capacity.",
      "Read the status register and say whether the array is protected.",
      "Read the first 256 bytes at 1 MHz and confirm the reset vector looks sane.",
    ],
    config: {},
  },
  {
    id: "logic-bringup",
    title: "Logic Analyser Bring-Up",
    category: "hardware",
    simulator: "bus",
    difficulty: "Intro",
    minutes: 12,
    blurb: "Ground, threshold, sample rate, trigger. Four decisions that make a capture usable or useless.",
    brief: `An unusable capture is almost always one of four mistakes: the ground clip is not on the target's ground, the threshold is set for the wrong rail, the sample rate is below the bus clock, or the trigger never fires because it is looking for the wrong edge.

This bench lets you make each mistake on purpose and see the capture degrade, which is faster than reading about it.

Once you can set these four correctly without thinking, every protocol lab becomes mechanical.`,
    objectives: [
      "Set a threshold appropriate to the target rail",
      "Choose a sample rate from the bus clock, not from habit",
      "Trigger on the first edge of the frame rather than free-running",
    ],
    steps: [
      "Capture with the default threshold on a 1.8 V target and note what the decoder sees.",
      "Fix the threshold and the ground, then capture again and compare.",
      "Set a trigger on chip-select falling and confirm you capture whole frames.",
    ],
    config: {},
  },
];