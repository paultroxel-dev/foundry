import { SOPS_MORE } from "./sops-more";
import { SOPS_AI } from "./sops-ai";

export const SOP_CATEGORIES = [
  { id: "probe", label: "Probing & Capture", hint: "Get a signal you can trust" },
  { id: "debug", label: "Debug Ports", hint: "Own the core" },
  { id: "memory", label: "Memory Extraction", hint: "Read the firmware" },
  { id: "fault", label: "Fault Injection", hint: "Break the check" },
  { id: "bench", label: "Bench & Rework", hint: "Hands on hardware" },
  { id: "ai", label: "AI Workflow", hint: "Models on the bench, data kept local" },
];

export const SOPS = [
  {
    id: "bus-pirate-uart",
    tool: "Bus Pirate",
    variant: "UART bridge and console",
    category: "probe",
    difficulty: "Core",
    minutes: 20,
    kit: [
      "Bus Pirate v3.6 or v4 (any firmware with the UART macro)",
      "Three jumper leads, 3.3 V tolerant",
      "USB cable, terminal at 115200 8N1 to the Bus Pirate itself",
      "Multimeter for finding ground",
    ],
    purpose:
      "Turn a Bus Pirate into a serial bridge so you can read a device's console, interrupt its bootloader, and get a shell without buying a dedicated USB-UART.",
    risk: "medium",
    riskNote:
      "The Bus Pirate's I/O is 3.3 V. A 5 V target will read your 3.3 V TX as a weak high and may not work; a 1.8 V target can be damaged. Check the rail first.",
    steps: [
      {
        title: "Find ground on the target with the power off",
        detail:
          "Continuity from the shield or negative terminal to the candidate pad. Confirm it beeps. Do not guess this step; a wrong ground is the most common cause of a dead port.",
        checkpoint: "One pad confirmed continuous with the board's ground plane",
      },
      {
        title: "Power the target and measure the candidate pads",
        detail:
          "DC volts against ground. Idle UART lines sit at the logic rail (3.3 V, sometimes 1.8 V). Two pads at the rail plus one at ground is the classic three-pin console header.",
        checkpoint: "Two pads read the rail voltage, one reads 0 V",
      },
      {
        title: "Wire only ground and your RX first",
        detail:
          "Bus Pirate GND to target GND, Bus Pirate MISO/RX to a candidate pad through a 1 k series resistor. Leave MOSI/TX disconnected. You are listening, not talking.",
        checkpoint: "Adapter ground and one signal lead connected, target TX untouched",
      },
      {
        title: "Open the Bus Pirate terminal",
        detail:
          "Connect at 115200 8N1 to the Bus Pirate's own USB serial port. Press enter for the HiZ prompt. You should see the \`HiZ>\` banner.",
        checkpoint: "HiZ> prompt visible",
      },
      {
        title: "Enter UART mode at the first rate",
        detail:
          "Type \`m\` for mode, select UART, accept 115200, 8 data bits, no parity, 1 stop bit, normal polarity. Then type \`(1)\` to enable the power supplies only if the target is unpowered; if it is powered, leave them off.",
        checkpoint: "Banner shows UART at 115200, supplies off",
      },
      {
        title: "Cycle the target's power and watch for boot text",
        detail:
          "With the terminal open, remove and reapply target power. Bootloaders print within the first second. If you see readable ASCII, that pad is TX and the rate is right.",
        checkpoint: "Readable boot log appears",
      },
      {
        title: "If the output is garbage, change one variable at a time",
        detail:
          "Try 57600, then 9600, then 38400. If every rate gives consistent garbage, the pad is probably RX rather than TX, or the logic is inverted. Move the lead to the other candidate pad before changing anything else.",
        checkpoint: "One rate produces readable text",
      },
      {
        title: "Send a key to interrupt autoboot",
        detail:
          "Power-cycle again and hammer a key (space or any character) during the countdown. You are looking for a prompt such as \`U-Boot>\`, \`#\`, or a bootloader menu.",
        checkpoint: "A prompt appears, or the countdown is documented as zero",
      },
      {
        title: "Connect TX only after you have a prompt",
        detail:
          "Now wire Bus Pirate MOSI/TX to the target's RX pad through the same series resistor. Type a newline. If characters echo, you have a working two-way console.",
        checkpoint: "Typed characters echo on the console",
      },
      {
        title: "Record the pinout before you unplug",
        detail:
          "Photograph the wiring with the pad labels visible and write the pinout, rate, and parity into your notes. You will need it again after the board is back in its case.",
        checkpoint: "Pinout, rate and parity written down",
      },
    ],
    failures: [
      {
        symptom: "Terminal shows nothing at any rate",
        cause: "Lead is on RX, not TX, or the console is disabled in firmware",
        fix: "Move to the other candidate pad, then check the boot log on a logic analyser to see whether the pad toggles at all",
      },
      {
        symptom: "Consistent garbage at every rate",
        cause: "Inverted logic (idle low) or wrong parity",
        fix: "Set the UART macro to inverted, or try 8E1 and 8O1 before assuming the pad is wrong",
      },
      {
        symptom: "Target resets when you connect the adapter",
        cause: "Bus Pirate supply enabled and fighting the target's regulator",
        fix: "Turn the Bus Pirate supplies off (\`w\`) and power the target from its own source",
      },
      {
        symptom: "Readable output but keystrokes do nothing",
        cause: "TX not connected, or target RX is damaged or held",
        fix: "Verify continuity from the pad to the SoC pin; try a 100 ohm series resistor instead of 1 k",
      },
    ],
    safety: [
      "Confirm the target's logic level before connecting anything.",
      "Always use a series resistor on TX so a mis-wired pad cannot source current into the SoC.",
      "Never power a target from the Bus Pirate while its own supply is connected.",
    ],
    related: ["uart-console", "logic-analyser-capture"],
  },
  {
    id: "spi-flash-clip",
    tool: "SPI flash clip",
    variant: "In-circuit dump with flashrom",
    category: "memory",
    difficulty: "Core",
    minutes: 25,
    kit: [
      "Pomona 5250 SOIC-8 clip or a WSON pogo adapter",
      "CH341A programmer or Bus Pirate with flashrom",
      "Second programmer or a socket for verification",
      "Anti-static mat, fine tweezers",
    ],
    purpose:
      "Read the firmware off an external SPI NOR flash without desoldering, so the original image is preserved and the device can be restored.",
    risk: "low",
    riskNote:
      "Reading is nearly harmless. Writing can brick the device. Never write until you have two identical reads and a stored hash.",
    steps: [
      {
        title: "Identify the part",
        detail:
          "Read the top marking with a loupe. \`25Q\`, \`MX25\`, \`W25Q\`, \`S25FL\`, \`GD25\` are all SPI NOR. Note the capacity suffix: 25Q128 is 16 MB, 25Q64 is 8 MB.",
        checkpoint: "Part marking recorded with capacity",
      },
      {
        title: "Power the board down and confirm no rail is alive",
        detail:
          "Unplug, then measure the flash's VCC pin against ground. It should read 0 V. If the board has a supercapacitor or a battery, wait or disconnect it.",
        checkpoint: "Flash VCC reads 0 V",
      },
      {
        title: "Seat the clip squarely on the package",
        detail:
          "Pin 1 is marked with a dot or a bevel. The clip's pin 1 must align. Press down until both sides are fully seated; a half-seated clip gives intermittent reads that look like corrupt firmware.",
        checkpoint: "Clip seated, pin 1 aligned, no rocking",
      },
      {
        title: "Read the JEDEC ID before reading anything else",
        detail:
          "\`flashrom -p ch341a_spi\` should report a detected chip. If it reports no chip, stop: the wiring is wrong or the SoC is holding the bus.",
        checkpoint: "flashrom detects the correct part number",
      },
      {
        title: "Hold the SoC in reset if detection fails",
        detail:
          "Find the SoC's reset pad or the reset line on the board, and short it to ground with a jumper while you read. This puts the SoC's SPI pins into high impedance so only the programmer drives the bus.",
        checkpoint: "Chip detected with the SoC held in reset",
      },
      {
        title: "Read the whole device to a file",
        detail:
          "\`flashrom -p ch341a_spi -r dump1.bin\`. Expect several minutes for 16 MB. Do not touch the clip during the read.",
        checkpoint: "dump1.bin written, size matches the part's capacity",
      },
      {
        title: "Read it a second time and compare",
        detail:
          "\`flashrom -p ch341a_spi -r dump2.bin\` then \`sha256sum dump1.bin dump2.bin\`. Identical hashes mean a trustworthy read. Different hashes mean a bad connection, not a changing device.",
        checkpoint: "Two identical SHA-256 hashes",
      },
      {
        title: "Store the original read-only",
        detail:
          "Copy the dump to two locations, name it with the board revision and date, and chmod it read-only. Every later experiment works on a copy.",
        checkpoint: "Original archived in two places, hash recorded",
      },
      {
        title: "Triage the image before writing anything",
        detail:
          "Run \`binwalk\` and an entropy plot. A flat entropy near 8 across the whole image means encryption and this route is a dead end; a recognisable filesystem means you have the whole system.",
        checkpoint: "binwalk output and entropy profile recorded",
      },
      {
        title: "Only now consider writing",
        detail:
          "If you must patch, keep the status register value, clear block protection deliberately, write the modified copy, then verify by reading it back and comparing to the file you wrote.",
        checkpoint: "Modified image verified by read-back",
      },
    ],
    failures: [
      {
        symptom: "No chip detected",
        cause: "Clip misaligned, SoC driving the bus, or programmer not recognised",
        fix: "Reseat the clip, hold the SoC in reset, and confirm the programmer enumerates with \`lsusb\`",
      },
      {
        symptom: "Two reads differ",
        cause: "Intermittent contact or the SoC is partly awake",
        fix: "Reseat, add the reset hold, shorten leads, and read a third time; use the majority result only after three identical reads",
      },
      {
        symptom: "Read succeeds but the image has no filesystem",
        cause: "Image is encrypted, or you read a part of a larger array",
        fix: "Check entropy; check whether the part is one of several and whether a second chip holds the bootloader",
      },
      {
        symptom: "Write appears to succeed but the device does not boot",
        cause: "Block protection prevented writing the boot region, or the image was truncated",
        fix: "Read back and diff against the intended file; clear protection bits explicitly before writing",
      },
    ],
    safety: [
      "Never write to the flash before two verified reads exist.",
      "Keep the board unpowered while the clip is attached.",
      "Use an anti-static mat; a WSON package and a dry day is a dead part.",
    ],
    related: ["spi-flash", "firmware-analysis"],
  },
  {
    id: "logic-analyser-capture",
    tool: "Logic analyser",
    variant: "Bus capture with trustworthy grounding",
    category: "probe",
    difficulty: "Core",
    minutes: 15,
    kit: [
      "Saleae, DSLogic, or a cheap 8-channel clone",
      "Short ground leads, one per four channels",
      "Fine-tip probes or SOIC clips for the bus lines",
    ],
    purpose:
      "Capture a digital bus so you can decode it offline, correlate several signals in time, and prove what the firmware actually sent.",
    risk: "low",
    riskNote:
      "The analyser only listens. The risk is to your conclusions: a bad ground or a wrong threshold produces a clean-looking capture that is wrong.",
    steps: [
      {
        title: "Set the threshold to match the logic level",
        detail:
          "Measure the rail first. A 3.3 V bus needs a threshold around 1.65 V; a 1.8 V bus needs about 0.9 V. A 3.3 V threshold on a 1.8 V bus reads constant low.",
        checkpoint: "Threshold set to roughly half the measured rail",
      },
      {
        title: "Ground properly",
        detail:
          "One ground lead per four channels, as short as possible, to a ground point near the signal. A single long ground lead shared across eight channels produces ringing that decodes as protocol errors.",
        checkpoint: "Short ground lead within a few centimetres of the probe tips",
      },
      {
        title: "Probe clock first, then data, then chip select",
        detail:
          "Clip the clock line, then MOSI and MISO, then the chip select for the device you care about. If several devices share the bus, capture each CS separately so you can tell frames apart.",
        checkpoint: "Clock, both data lines and the target CS connected",
      },
      {
        title: "Set the sample rate at ten times the clock or better",
        detail:
          "A 1 MHz SPI clock wants 10 MS/s minimum, 20 MS/s preferred. Undersampling produces aliased edges and a decode that looks plausible and is wrong.",
        checkpoint: "Sample rate at least 10x the measured clock",
      },
      {
        title: "Trigger on the first edge of chip select",
        detail:
          "A rising or falling edge on CS is a stable trigger for a transaction. Free-running capture at a slow rate misses short bursts; a CS trigger catches every transaction.",
        checkpoint: "Capture triggers and shows a complete transaction",
      },
      {
        title: "Measure the clock period before decoding",
        detail:
          "Zoom to one bit. The period in microseconds gives the frequency as 1e6/period. Confirm it matches the datasheet's maximum for that part.",
        checkpoint: "Measured clock frequency recorded",
      },
      {
        title: "Add the protocol decoder and check it against your eyes",
        detail:
          "Enable the SPI or I2C analyser, set CPOL/CPHA or the address width, and compare the decoded bytes to the waveform for the first frame. A decoder with the wrong mode produces confident nonsense.",
        checkpoint: "Decoder output matches a hand decode of frame one",
      },
      {
        title: "Export the capture and the decode",
        detail:
          "Save the raw capture and the decoded CSV together with a note of the pinout and the trigger condition. A capture you cannot reproduce is an anecdote.",
        checkpoint: "Capture file and CSV saved with a pinout note",
      },
    ],
    failures: [
      {
        symptom: "All channels flat",
        cause: "Wrong threshold, missing ground, or probe not contacting",
        fix: "Verify threshold against the measured rail and confirm continuity from probe tip to the pad",
      },
      {
        symptom: "Clean waveform, nonsense decode",
        cause: "Wrong CPOL/CPHA or wrong bit order",
        fix: "Hand-decode the first frame from the waveform and match the decoder settings to what you see",
      },
      {
        symptom: "Intermittent glitches on every channel",
        cause: "Long shared ground lead and ground bounce",
        fix: "Shorten grounds, add one per four channels, and re-capture",
      },
    ],
    safety: [
      "Connect ground before signal leads.",
      "Never probe a rail above the analyser's input rating.",
      "Keep the analyser's USB ground common with the target's ground.",
    ],
    related: ["buses-compared", "uart-console"],
  },
  {
    id: "swd-openocd",
    tool: "SWD probe",
    variant: "OpenOCD halt and memory dump",
    category: "debug",
    difficulty: "Core",
    minutes: 25,
    kit: [
      "J-Link, ST-Link v2, or CMSIS-DAP probe",
      "Four leads: SWDIO, SWCLK, GND, and optionally nRESET",
      "OpenOCD installed, plus the target's config file",
    ],
    purpose:
      "Halt a Cortex-M core, read its memory, and dump flash without desoldering, which is faster and less destructive than a clip.",
    risk: "medium",
    riskNote:
      "A halted core stops refreshing the watchdog, so a running device will reset as soon as you attach unless you mask the watchdog or attach at reset.",
    steps: [
      {
        title: "Identify the part and pick a config",
        detail:
          "Read the SoC marking. OpenOCD ships configs for most families: \`target/stm32f1x.cfg\`, \`target/nrf52.cfg\`, \`target/lpc17xx.cfg\`. The wrong config usually fails at the IDCODE check, which is a safe failure.",
        checkpoint: "Target config file chosen",
      },
      {
        title: "Wire ground first, then SWDIO and SWCLK",
        detail:
          "Ground to ground, SWDIO to SWDIO, SWCLK to SWCLK. Do not connect VCC unless you need to sense the target's rail. Keep leads under 15 cm.",
        checkpoint: "Three leads connected, no VCC",
      },
      {
        title: "Start OpenOCD and read the IDCODE line",
        detail:
          "\`openocd -f interface/cmsis-dap.cfg -f target/stm32f1x.cfg\`. A successful attach prints the core type and a hardware version. An all-ones or all-zeros IDCODE means wiring, not protection.",
        checkpoint: "OpenOCD reports a detected core",
      },
      {
        title: "Attach with a reset halt if the target is running",
        detail:
          "Add \`-c 'init' -c 'reset halt'\`. This catches the core immediately after reset, before the firmware can disable the debug port or start a watchdog.",
        checkpoint: "Core halted at the reset vector",
      },
      {
        title: "Confirm the memory map before dumping",
        detail:
          "Read the linker script or the datasheet for the flash and RAM base addresses. On STM32 flash is usually 0x08000000, on Nordic 0x00000000, on NXP 0x00000000.",
        checkpoint: "Flash and RAM base and size written down",
      },
      {
        title: "Dump flash to a file",
        detail:
          "In the OpenOCD console: \`dump_image flash.bin 0x08000000 0x100000\` for a 1 MB part. It takes seconds. Verify the file size matches the length you asked for.",
        checkpoint: "flash.bin written with the expected length",
      },
      {
        title: "Dump RAM if you are hunting a runtime secret",
        detail:
          "\`dump_image ram.bin 0x20000000 0x20000\`. RAM holds keys that were decrypted at boot and never written back to flash. This is often the only place a plaintext key exists.",
        checkpoint: "ram.bin written, strings inspected",
      },
      {
        title: "Resume or reset the target when you are done",
        detail:
          "\`reset run\` or \`shutdown\` then power-cycle. Leaving a core halted drains the battery and can leave a device in a state that looks bricked.",
        checkpoint: "Target resumed and booting normally",
      },
    ],
    failures: [
      {
        symptom: "IDCODE is all ones",
        cause: "No target power, or SWDIO/SWCLK swapped",
        fix: "Measure the rail, swap the two signal leads, shorten them, and confirm ground continuity",
      },
      {
        symptom: "IDCODE is all zeros",
        cause: "Core held in reset, or the port is disabled by an option byte",
        fix: "Release nRESET, try \`reset halt\`, and check readout protection status before assuming the port is dead",
      },
      {
        symptom: "Attach works but the device resets immediately",
        cause: "Independent watchdog still running",
        fix: "Attach with \`reset halt\`, then write the watchdog refresh register in a loop or freeze the watchdog via its debug-freeze bit",
      },
      {
        symptom: "Flash reads as all 0xFF",
        cause: "Readout protection level 1, or wrong flash base address",
        fix: "Confirm the base address from the linker script; if protection is confirmed, the route is a glitch, not a probe",
      },
    ],
    safety: [
      "Never connect the probe's VCC to a powered target.",
      "Keep leads short; SWD is tolerant but not infinite.",
      "Resume the target when finished so a watchdog does not leave it wedged.",
    ],
    related: ["jtag-swd", "boot-chain"],
  },
  {
    id: "jtagulator-scan",
    tool: "JTAGulator",
    variant: "Blind pin discovery",
    category: "debug",
    difficulty: "Advanced",
    minutes: 30,
    kit: [
      "JTAGulator",
      "SOIC clips or header leads for up to 24 channels",
      "Target powered from its own supply",
    ],
    purpose:
      "Find JTAG or UART pins on an unlabelled header by brute-forcing pin combinations and reading back the TAP IDCODE.",
    risk: "medium",
    riskNote:
      "The JTAGulator drives pins. On an unknown header, some pins are power rails; connecting them to a driver can damage the target. Identify ground and VCC first with a meter.",
    steps: [
      {
        title: "Map the header with a multimeter first",
        detail:
          "With the target unpowered, find ground. With it powered, find the rail pins. Exclude both from the scan and write down which pads they are.",
        checkpoint: "Ground and rail pins identified and excluded",
      },
      {
        title: "Connect only the candidate signal pins",
        detail:
          "JTAGulator channels to the remaining pads, one channel per pad, and a shared ground. Note the channel-to-pad mapping; you will need it to wire the real probe later.",
        checkpoint: "Channel-to-pad map written down",
      },
      {
        title: "Set the target voltage",
        detail:
          "Tell the JTAGulator the target's I/O voltage (3.3 V, 1.8 V, 2.5 V). A mismatch produces no IDs rather than damage, but wastes the scan.",
        checkpoint: "Voltage matches the measured rail",
      },
      {
        title: "Run the JTAG IDCODE scan",
        detail:
          "Select JTAG scan, then BYPASS or IDCODE mode. It tries combinations in the background and prints a hit when a TAP responds. A 3-pin result on a 10-pin header takes a few minutes.",
        checkpoint: "At least one TAP IDCODE reported",
      },
      {
        title: "Record TDI, TDO, TCK, TMS, and TRST",
        detail:
          "The scan prints which channel was which. Translate channels back to pads. TRST is optional; TCK, TMS, TDI, TDO are not.",
        checkpoint: "Four required signals mapped to pads",
      },
      {
        title: "Run the UART scan on the leftovers",
        detail:
          "If JTAG gives nothing, switch to UART scan. It drives a pattern and listens for a loopback or a boot message. Idle-high pads that print text at power-on are the console.",
        checkpoint: "UART pin found, or the header confirmed as debug-only",
      },
      {
        title: "Re-wire to the real probe and confirm",
        detail:
          "Connect the J-Link or OpenOCD probe to the discovered pins and run an IDCODE read. It should match what the JTAGulator reported.",
        checkpoint: "OpenOCD reports the same IDCODE",
      },
    ],
    failures: [
      {
        symptom: "Scan completes with no IDs",
        cause: "Debug port disabled in firmware or fuses",
        fix: "Confirm the pads are actually connected to the SoC with continuity; try the scan with the SoC held in reset",
      },
      {
        symptom: "IDs appear and vanish",
        cause: "Marginal contact or a pin that is also a GPIO being toggled",
        fix: "Hold the SoC in reset during the scan and reseat the clips",
      },
      {
        symptom: "Target browns out during the scan",
        cause: "A rail pin was included in the scan",
        fix: "Re-map the header, exclude power, and power the target from a supply with more current headroom",
      },
    ],
    safety: [
      "Identify and exclude power pins before scanning.",
      "Power the target externally; do not rely on the JTAGulator's supply.",
      "Keep the scan voltage matched to the target's I/O.",
    ],
    related: ["jtag-swd", "pcb-forensics"],
  },
  {
    id: "chipwhisperer-capture",
    tool: "ChipWhisperer",
    variant: "CPA capture on a target",
    category: "fault",
    difficulty: "Advanced",
    minutes: 40,
    kit: [
      "ChipWhisperer-Lite, Nano, or Husky",
      "CW308 UFO board or a shunt-modified target",
      "SMA cable and a 10 dB attenuator",
      "Python with chipwhisperer and numpy installed",
    ],
    purpose:
      "Capture aligned power traces with a known trigger and run correlation power analysis to recover a key byte.",
    risk: "medium",
    riskNote:
      "You are measuring a millivolt signal next to a switching supply. Most failures are grounding and trigger problems, not target problems.",
    steps: [
      {
        title: "Confirm the target is powered from the capture board",
        detail:
          "The ChipWhisperer must own the target's supply so the shunt is in the current path. Powering the target separately puts the shunt out of circuit and you capture noise.",
        checkpoint: "Target VCC comes from the capture board",
      },
      {
        title: "Connect the measurement SMA with an attenuator",
        detail:
          "Target measurement output to the capture input through a 10 dB attenuator. Without attenuation the input clips on the switching spikes and the correlation is destroyed.",
        checkpoint: "SMA connected, attenuator fitted, no clipping on the raw trace",
      },
      {
        title: "Set the clock and confirm the target runs",
        detail:
          "Start at 7.37 MHz, the default, and check the target's serial output or a GPIO toggle. If the target does not run, nothing downstream matters.",
        checkpoint: "Target executes and produces expected output",
      },
      {
        title: "Set the trigger source",
        detail:
          "Use the target's own trigger output, a GPIO raised just before the crypto operation, or the serial 'r' trigger in the standard tutorials. The trigger must precede the operation by a fixed number of cycles.",
        checkpoint: "Trigger fires once per encryption",
      },
      {
        title: "Capture a single trace and look at its shape",
        detail:
          "Plot one trace. You should see a flat region, then a burst of activity at the crypto operation. A trace that is all noise means the shunt is out of circuit or the gain is wrong.",
        checkpoint: "One trace shows a recognisable crypto burst",
      },
      {
        title: "Capture 50 traces and check alignment",
        detail:
          "Overlay them. The bursts must line up in time. Drift means the trigger is not stable; the standard fix is to trigger on the target's own signal rather than on a host-side delay.",
        checkpoint: "Overlaid traces align at the burst",
      },
      {
        title: "Run CPA on one byte",
        detail:
          "Use the textbook S-box leakage model. Plot the 256 correlation maxima as a histogram. With 50 traces it will be nearly flat; the point is to confirm the pipeline runs.",
        checkpoint: "CPA completes and produces a 256-value histogram",
      },
      {
        title: "Raise the trace count until one guess separates",
        detail:
          "Capture in batches of 50, re-running CPA each time. The correct guess grows as the square root of the trace count while noise stays bounded. Record the count at which it clearly leads.",
        checkpoint: "Correct key byte is the clear outlier",
      },
      {
        title: "Attack the remaining bytes",
        detail:
          "Repeat for each key byte with the same capture set; the traces are reusable because each byte leaks at a slightly different sample window.",
        checkpoint: "All 16 bytes recovered and checked against the known key",
      },
    ],
    failures: [
      {
        symptom: "Traces are pure noise",
        cause: "Shunt out of circuit, or the target is powered externally",
        fix: "Re-check that VCC passes through the capture board's shunt and that the SMA is on the measurement output",
      },
      {
        symptom: "Input clips at the top of the range",
        cause: "No attenuator, or gain too high",
        fix: "Fit a 10 dB attenuator and reduce the gain until the largest spike stays inside the range",
      },
      {
        symptom: "Correlation never rises above noise",
        cause: "Misalignment or the wrong leakage model",
        fix: "Overlay traces and fix the trigger; then try Hamming distance and a different sample window",
      },
      {
        symptom: "Wrong byte wins consistently",
        cause: "The implementation does not match the model, or the input mapping is wrong",
        fix: "Verify the plaintext ordering, then try attacking the S-box input instead of the output",
      },
    ],
    safety: [
      "Always attenuate the measurement input.",
      "Keep the capture board's ground common with the target's ground.",
      "Do not exceed the capture input's voltage rating.",
    ],
    related: ["power-analysis", "cpa-lab"],
  },
  {
    id: "chipwhisperer-glitch",
    tool: "ChipWhisperer",
    variant: "Voltage or clock glitch sweep",
    category: "fault",
    difficulty: "Advanced",
    minutes: 45,
    kit: [
      "ChipWhisperer-Lite or Husky with the glitch output",
      "CW308 with the target of choice",
      "A scripted success detector (serial output, GPIO, or a response string)",
    ],
    purpose:
      "Find the offset and width at which a fault makes a signature check pass, and prove the window is stable.",
    risk: "high",
    riskNote:
      "Glitching can permanently damage a part, and a badly aimed fault can brick a bootloader. Work on a spare device and keep a recovery path.",
    steps: [
      {
        title: "Map the target code before you glitch",
        detail:
          "Disassemble the verification function and find the conditional branch that guards success. Note the cycle offset of the comparison relative to the trigger.",
        checkpoint: "Branch address and trigger-to-branch distance recorded",
      },
      {
        title: "Build a success detector that needs no human",
        detail:
          "A serial string, a GPIO going high, or a specific response byte. The detector must distinguish success from reset and from a hang, because all three happen.",
        checkpoint: "Script prints SUCCESS, RESET or HANG per attempt",
      },
      {
        title: "Start with a clock glitch and a wide width",
        detail:
          "Clock glitching is more deterministic. Set the width to a large fraction of the period (say 40 percent) and sweep the offset across the whole operation.",
        checkpoint: "First sweep completed with a hit count per offset",
      },
      {
        title: "Plot the sweep as a strip",
        detail:
          "One row per offset, coloured by outcome. The pattern should show a contiguous block of successes rather than scattered hits. Scattered hits mean the trigger is unstable.",
        checkpoint: "Contiguous success block visible",
      },
      {
        title: "Narrow the width at the centre of the block",
        detail:
          "Sweep the width at the best offset. A narrower width is less likely to disturb unrelated logic, so it is more reliable even if it succeeds less often at first.",
        checkpoint: "Best width identified at the centre offset",
      },
      {
        title: "Re-sweep the offset at the best width",
        detail:
          "This is the second dimension of the window. The reliable region is the intersection of the two sweeps.",
        checkpoint: "Two-dimensional window mapped",
      },
      {
        title: "Repeat the best parameters twenty times",
        detail:
          "Count successes out of twenty. A window that works once in ten is not a window; it is luck. Aim for twenty out of twenty before claiming success.",
        checkpoint: "Twenty consecutive successes",
      },
      {
        title: "Record the parameters and the target's recovery path",
        detail:
          "Write down offset, width, trigger, voltage, and temperature. Then confirm you can still restore the device with the clip or the bootloader.",
        checkpoint: "Parameters recorded, device recoverable",
      },
    ],
    failures: [
      {
        symptom: "Every attempt resets the target",
        cause: "Glitch is too deep or too long, tripping the brown-out detector",
        fix: "Reduce the width and the voltage drop, and move the offset earlier",
      },
      {
        symptom: "Successes are scattered rather than contiguous",
        cause: "Unstable trigger or a random delay in the target",
        fix: "Trigger on a signal closer to the operation; disable interrupts or watchdogs that add jitter",
      },
      {
        symptom: "No effect at any offset",
        cause: "Glitch not reaching the core, or the check is redundant",
        fix: "Verify the glitch output on a scope, confirm the target is powered through the glitch FET, and check for a redundant check",
      },
    ],
    safety: [
      "Use a spare device and confirm recovery before you start.",
      "Never glitch a device you cannot afford to lose.",
      "Keep the target's supply within its absolute maximum ratings.",
    ],
    related: ["fault-injection", "glitching"],
  },
  {
    id: "multimeter-continuity",
    tool: "Multimeter",
    variant: "Board mapping and rail checks",
    category: "bench",
    difficulty: "Intro",
    minutes: 15,
    kit: ["Multimeter with continuity and DC volts", "Fine probes or needle probes", "Tweezers for holding small pads"],
    purpose:
      "Establish ground, rails, logic levels, and the net between a test point and a chip pin before you connect anything that can source current.",
    risk: "low",
    riskNote:
      "Continuity mode injects a small current. Do not use it on a powered board, and remember that a beep through a semiconductor is not proof of a short.",
    steps: [
      {
        title: "Power the board down and remove all sources",
        detail:
          "Unplug, remove the battery, and wait for any bulk capacitance to discharge. Measure the main rail to confirm it is at 0 V.",
        checkpoint: "Main rail reads 0 V",
      },
      {
        title: "Set continuity mode and prove the meter works",
        detail:
          "Touch the probes together. It should beep. A meter with a flat battery reads open everywhere and you will spend an hour chasing a phantom.",
        checkpoint: "Meter beeps on a short",
      },
      {
        title: "Find ground",
        detail:
          "Probe the shield, the negative terminal, and the large copper pour. All should beep to each other. Pick the most convenient point and call it your reference.",
        checkpoint: "Ground reference point chosen",
      },
      {
        title: "Trace a candidate pad to a chip pin",
        detail:
          "Hold one probe on the pad and sweep the other across the pins of the suspected chip. The beep identifies the connection. This is how you confirm a UART pad really goes to the SoC.",
        checkpoint: "Pad-to-pin connection confirmed",
      },
      {
        title: "Power the board and measure the rails",
        detail:
          "DC volts from ground to each regulator output. Record the values: 3.3 V, 1.8 V, 1.2 V are typical. These tell you what adapters are safe.",
        checkpoint: "Rail voltages recorded",
      },
      {
        title: "Measure the candidate signal pads at idle",
        detail:
          "A UART TX idles at the rail. A pulled-up I2C line idles at the rail. A pad at half the rail is a divider or a mid-rail reference. A pad at 0 V is either ground or an active-low signal.",
        checkpoint: "Idle levels of each candidate pad recorded",
      },
      {
        title: "Write the map down before you connect anything",
        detail:
          "A hand sketch with pad names, voltages, and confirmed connections. This is the document you will consult when a lead falls off mid-experiment.",
        checkpoint: "Sketch complete and photographed",
      },
    ],
    failures: [
      {
        symptom: "No beep anywhere, even on a known short",
        cause: "Blown meter fuse or flat battery",
        fix: "Test the meter on a known short and replace the fuse or battery",
      },
      {
        symptom: "Beeps through a component that should be open",
        cause: "Semiconductor junction or a parallel path",
        fix: "Remove the component or measure with the board's power rail isolated; treat a beep as a hint, not a proof",
      },
      {
        symptom: "Rail reads 3.3 V but the device does not run",
        cause: "Meter is averaging a switching rail, or a second rail is missing",
        fix: "Check every rail and confirm with a scope that the rail is not collapsing under load",
      },
    ],
    safety: [
      "Never use continuity mode on a powered board.",
      "Discharge bulk capacitors before probing.",
      "Keep probe tips from bridging adjacent pins; a slip can short a rail to a signal.",
    ],
    related: ["bench-toolkit", "pcb-forensics"],
  },
  {
    id: "hot-air-rework",
    tool: "Hot air station",
    variant: "Chip-off of a SOIC or BGA flash",
    category: "bench",
    difficulty: "Advanced",
    minutes: 35,
    kit: [
      "Temperature-controlled hot air station with a fine nozzle",
      "Flux, solder wick, fine tweezers",
      "Kapton tape and aluminium shielding for nearby parts",
      "A socket or adapter to read the removed part",
    ],
    purpose:
      "Remove a memory package intact so it can be read in a socket, when in-circuit reading is blocked by the SoC.",
    risk: "high",
    riskNote:
      "Heat damages boards and parts. Practice on scrap. A lifted pad or a cracked BGA is unrecoverable without reballing equipment.",
    steps: [
      {
        title: "Photograph the area and note the orientation",
        detail:
          "Pin 1 dot, package outline, and every nearby component. After removal you need to know which way it goes back.",
        checkpoint: "Orientation photographed with pin 1 marked",
      },
      {
        title: "Shield the neighbours",
        detail:
          "Kapton tape over plastic connectors, aluminium tape over electrolytic capacitors. Hot air reaches everything within a few centimetres.",
        checkpoint: "Sensitive neighbours shielded",
      },
      {
        title: "Flux the package",
        detail:
          "A generous amount of gel flux around all pins. It improves heat transfer and helps the solder flow evenly instead of one side melting first.",
        checkpoint: "Flux applied to all sides",
      },
      {
        title: "Preheat the board",
        detail:
          "A board preheater at 100 to 150 degrees Celsius underneath for a few minutes reduces the thermal shock and the air temperature you need from above.",
        checkpoint: "Board uniformly warm, not discoloured",
      },
      {
        title: "Apply air at 350 degrees, moving continuously",
        detail:
          "Circular motion over the package, never holding still. For a SOIC-8, 20 to 40 seconds. Watch the solder turn shiny and liquid before you touch anything.",
        checkpoint: "All pins visibly liquid",
      },
      {
        title: "Lift with tweezers, straight up",
        detail:
          "Gentle, steady lift. If it resists, apply more heat rather than more force. A tilted lift bends pins and tears pads.",
        checkpoint: "Package free, pads intact on the board",
      },
      {
        title: "Clean the pads and the part",
        detail:
          "Solder wick with flux to level the pads, and clean the package leads. This makes the part socketable and the board reworkable.",
        checkpoint: "Pads flat and clean, part leads straight",
      },
      {
        title: "Read the part in a socket",
        detail:
          "For SOIC-8, a SOP8 to DIP8 adapter in a CH341A socket. Confirm the JEDEC ID before reading the full image.",
        checkpoint: "Socket read detects the correct part",
      },
      {
        title: "Refit with correct orientation and verify",
        detail:
          "Align pin 1, tack one corner, check alignment, then solder the rest. Power up and confirm the device boots before closing the case.",
        checkpoint: "Device boots after refit",
      },
    ],
    failures: [
      {
        symptom: "Solder will not melt",
        cause: "Air temperature too low, nozzle too far, or a large ground plane wicking heat",
        fix: "Raise the preheater, move the nozzle closer, and wait longer before lifting",
      },
      {
        symptom: "Pad lifted from the board",
        cause: "Lifting before all pins were liquid",
        fix: "Stop, flux, and reflow the pad back down; if the pad is torn, a jumper wire to the nearest via is the repair",
      },
      {
        symptom: "Part reads as all zeros in the socket",
        cause: "Wrong adapter orientation or a bent lead",
        fix: "Check pin 1 alignment and straighten the leads with tweezers",
      },
    ],
    safety: [
      "Vent the fumes; flux smoke is not harmless.",
      "Never hold a hot package with bare fingers.",
      "Keep the air station away from the board when not in use.",
    ],
    related: ["chip-off", "spi-flash"],
  },
  {
    id: "emmc-read",
    tool: "eMMC / NAND reader",
    variant: "In-circuit or socketed dump",
    category: "memory",
    difficulty: "Advanced",
    minutes: 40,
    kit: [
      "eMMC reader (SD adapter with the right pinout) or a NAND socket",
      "Fine wire or a pogo adapter for in-circuit",
      "Linux host with dd and mmc-utils",
    ],
    purpose:
      "Read an eMMC or raw NAND device to recover a filesystem that is too large for a SPI clip and too important to lose.",
    risk: "high",
    riskNote:
      "eMMC has a boot partition and a user partition, and writing the wrong one bricks the device. Read only until you understand the layout.",
    steps: [
      {
        title: "Identify the package and its interface",
        detail:
          "eMMC is a BGA with a command, clock, and data bus. Raw NAND has a different pinout with CLE, ALE, and ready/busy. The two need different readers.",
        checkpoint: "Package type and pinout confirmed",
      },
      {
        title: "Prefer in-circuit read with the SoC held in reset",
        detail:
          "Wire CLK, CMD, DAT0, and ground to the reader, and hold the SoC in reset so it releases the bus. This avoids rework entirely.",
        checkpoint: "Reader enumerates the device with the SoC in reset",
      },
      {
        title: "Enumerate the partitions",
        detail:
          "\`mmc-utils\` or \`lsblk\` shows boot0, boot1, rpmb, and user areas. The boot partitions usually hold the bootloader and are small; the user area holds the filesystem.",
        checkpoint: "Partition list recorded with sizes",
      },
      {
        title: "Dump boot0 first",
        detail:
          "It is small and contains the first-stage loader. \`dd if=/dev/mmcblk0boot0 of=boot0.bin\`. This is often the only unsigned stage.",
        checkpoint: "boot0.bin dumped and strings inspected",
      },
      {
        title: "Dump the user area to an image file",
        detail:
          "\`dd if=/dev/mmcblk0 of=user.img bs=4M status=progress\`. Expect tens of minutes. Verify with a second read of a small region.",
        checkpoint: "user.img size matches the partition",
      },
      {
        title: "Mount read-only and extract",
        detail:
          "\`mount -o ro,loop user.img /mnt\` or use \`binwalk -e\`. Read the init scripts first, as always.",
        checkpoint: "Filesystem mounted read-only and browsable",
      },
      {
        title: "If the data is encrypted, stop and re-plan",
        detail:
          "Modern eMMC often uses inline encryption keyed from the SoC. A flat entropy profile means the dump is ciphertext and the attack moves to the key.",
        checkpoint: "Entropy profile checked before further work",
      },
    ],
    failures: [
      {
        symptom: "Reader sees no device",
        cause: "SoC still driving the bus, or missing DAT0/CLK",
        fix: "Hold the SoC in reset and verify continuity on each of CLK, CMD, and DAT0",
      },
      {
        symptom: "Read aborts partway",
        cause: "Marginal wiring or a bus speed too high for the leads",
        fix: "Shorten the wires, lower the clock, and retry with a smaller block size",
      },
      {
        symptom: "Filesystem will not mount",
        cause: "Wrong offset for the partition, or encryption",
        fix: "Find the partition table with \`fdisk -l\` on the image; check entropy before assuming a filesystem",
      },
    ],
    safety: [
      "Never write to an eMMC you have not fully backed up.",
      "Keep the SoC in reset while the reader drives the bus.",
      "Use short leads; eMMC at 50 MHz will not tolerate long wires.",
    ],
    related: ["spi-flash", "chip-off"],
  },
  {
    id: "current-profiling",
    tool: "Bench supply and shunt",
    variant: "Current profile of a boot sequence",
    category: "bench",
    difficulty: "Core",
    minutes: 25,
    kit: [
      "Bench supply with a current readout, or a shunt plus a scope",
      "A series resistor or a current probe",
      "Scope with a differential probe for the shunt",
    ],
    purpose:
      "See what the device is doing from its current draw alone, which tells you whether it boots, resets, or sits in a loop without any console access.",
    risk: "low",
    riskNote:
      "Breaking the supply path to insert a shunt can brown out the device. Work at the supply's set voltage and confirm the shunt's burden voltage is acceptable.",
    steps: [
      {
        title: "Measure the baseline current with the device idle",
        detail:
          "Note the value in milliamps. This is your reference; every later observation is relative to it.",
        checkpoint: "Idle current recorded",
      },
      {
        title: "Insert the shunt in the supply path",
        detail:
          "Between the supply's positive output and the device. A 1 ohm shunt at 100 mA gives 100 mV, which is measurable and usually tolerable.",
        checkpoint: "Shunt in series, device still powers up",
      },
      {
        title: "Capture the boot sequence on the scope",
        detail:
          "Time base of 100 ms per division, trigger on a rising edge above the idle level. You should see distinct phases: inrush, bootloader, kernel or application, then steady state.",
        checkpoint: "Multi-phase boot profile captured",
      },
      {
        title: "Compare a normal boot to a failed one",
        detail:
          "Interrupt the boot deliberately (pull a data line, corrupt an image) and compare the profiles. A device that resets in a loop shows a repeating sawtooth; one that hangs shows a flat elevated current.",
        checkpoint: "Failure signature identified by shape",
      },
      {
        title: "Correlate with the console if you have one",
        detail:
          "Put the current trace and the serial log side by side. Each printed line lands at a specific point in the profile, which lets you identify phases without a console next time.",
        checkpoint: "Console output aligned to current phases",
      },
      {
        title: "Use it to time a glitch or a trigger",
        detail:
          "The current profile is a coarse but reliable trigger for 'the crypto operation just started', which is often all you need to place a fault.",
        checkpoint: "A stable trigger point identified in the profile",
      },
    ],
    failures: [
      {
        symptom: "Device does not power up through the shunt",
        cause: "Burden voltage too high for the device's brown-out threshold",
        fix: "Use a smaller shunt (0.1 ohm) and a higher-gain probe, or use a current probe instead",
      },
      {
        symptom: "Profile is featureless",
        cause: "Time base too slow or the supply's output capacitor is smoothing it",
        fix: "Speed up the time base and measure at the device side of the capacitor",
      },
    ],
    safety: [
      "Confirm the shunt's power rating before drawing current through it.",
      "Do not exceed the device's rated supply voltage.",
      "Keep the supply's current limit set slightly above the expected draw.",
    ],
    related: ["power-analysis", "bench-toolkit"],
  },
  {
    id: "proxmark-rfid",
    tool: "Proxmark3",
    variant: "Read, dump and emulate a 125 kHz card",
    category: "probe",
    difficulty: "Core",
    minutes: 25,
    kit: [
      "Proxmark3 RDV4 or Easy with current Iceman firmware",
      "LF antenna (125 kHz) fitted, not the HF one",
      "A test card you own, plus a blank magic card if you intend to clone",
      "USB power bank if the board browns out on a long read",
    ],
    purpose:
      "Get from a sealed reader and an unknown card to a full dump you can replay, which is the fastest way to understand what an access system actually trusts.",
    risk: "low",
    riskNote:
      "Reading is passive. Emulating transmits, and writing to a card can brick it if it is not a magic card. Never clone a credential you do not own.",
    steps: [
      {
        title: "Connect and confirm the client sees the hardware",
        detail:
          "Run the client and type `hw version`. You want a firmware and client version that match. A mismatch produces confusing command failures later, so flash both halves before you continue.",
        checkpoint: "hw version reports a matching client and firmware",
      },
      {
        title: "Tune the antenna before you read anything",
        detail:
          "`hw tune` with the antenna clear of metal and of your hands. A good LF tune reads under 10 V with a sharp dip at 125 kHz. A broad, shallow dip means the antenna is detuned or the wrong one is fitted.",
        checkpoint: "Tune graph shows a clear dip and a peak voltage you recorded",
      },
      {
        title: "Search for the card and identify the modulation",
        detail:
          "`lf search` runs every LF demodulator in turn. It reports the chip family (EM4100, HID Prox, Indala) and the demodulation it found. Write both down: the family decides which dump command you use next.",
        checkpoint: "Chip family and demodulation recorded",
      },
      {
        title: "Dump the full contents, not just the ID",
        detail:
          "`lf em 4100 read` or the family-specific dump command. Let it run to completion even when it prints the ID early: the rest of the dump is where sector keys, facility codes and parity live.",
        checkpoint: "A complete dump saved to a file",
      },
      {
        title: "Replay it in emulation against the reader",
        detail:
          "`lf em 4100 sim` with the dump loaded, then present the Proxmark to the reader. If the door opens, the reader trusts the card data and nothing else. That is the finding.",
        checkpoint: "Reader accepts the emulated card, or a specific reason it does not",
      },
      {
        title: "If you must clone, use a magic card and verify the write",
        detail:
          "Only a UID-writable card accepts a foreign ID. Write with the family-specific clone command, then re-read the card and diff it against the original dump byte for byte.",
        checkpoint: "Re-read dump matches the original dump",
      },
      {
        title: "Test the reader's defences while you are there",
        detail:
          "Present a card with a valid format and a wrong facility code, then a card with a bad parity bit. A reader that accepts either is not validating, only parsing. Record both results.",
        checkpoint: "Two malformed cards tested and the reader's response noted",
      },
    ],
    failures: [
      {
        symptom: "lf search finds nothing",
        cause: "Wrong antenna, card held off-centre, or a 13.56 MHz card in an LF field.",
        fix: "Re-run hw tune, then move the card slowly across the coil face instead of laying it flat.",
      },
      {
        symptom: "Tune voltage is low and the dip is shallow",
        cause: "Metal or a battery pack near the antenna, or a cracked ferrite.",
        fix: "Clear a 10 cm radius, re-tune, and swap the antenna before blaming the card.",
      },
      {
        symptom: "Emulation works once then stops",
        cause: "USB power sagging during transmit, or the reader timing out on a slow frame.",
        fix: "Power the Proxmark from a bank, and re-run the simulation with the frame repeat interval shortened.",
      },
    ],
    safety: [
      "Do not transmit near implanted medical devices or in an aircraft.",
      "Only clone credentials you own or have written permission to test.",
      "Keep the antenna away from hard drives and magnetic stripe cards.",
    ],
    related: ["rf-wireless", "bench-toolkit"],
  },
  {
    id: "can-sniff",
    tool: "CAN analyser",
    variant: "Sniff, decode and replay a CAN bus",
    category: "probe",
    difficulty: "Core",
    minutes: 30,
    kit: [
      "CAN interface (USB2CAN, PEAK, or an MCP2515 board on a Raspberry Pi)",
      "OBD-II breakout or direct CANH/CANL taps",
      "120 ohm termination resistor",
      "Bench supply with a current limit for the target node",
    ],
    purpose:
      "A vehicle or industrial bus is a broadcast medium with no authentication by default. Reading it is easy; knowing which frames matter is the actual work.",
    risk: "medium",
    riskNote:
      "Transmitting on a live bus can put a vehicle into a fault state. Start in listen-only mode and only replay on a bench rig.",
    steps: [
      {
        title: "Identify CANH, CANL and ground with the power off",
        detail:
          "Continuity to chassis ground finds the ground pin. The two signal pins read about 60 ohms between them with the bus idle and terminated, which is the signature of two 120 ohm terminators in parallel.",
        checkpoint: "60 ohms measured across the pair, ground confirmed",
      },
      {
        title: "Power the bus and confirm the recessive level",
        detail:
          "With the bus idle, both lines sit near 2.5 V and the differential is close to zero. A line stuck at 0 V or 5 V means a shorted transceiver, and you should stop and find it before attaching anything.",
        checkpoint: "Both lines near 2.5 V, differential under 0.1 V",
      },
      {
        title: "Attach the interface in listen-only mode",
        detail:
          "Set the adapter to listen-only so it never acknowledges a frame. An adapter that acknowledges will keep a bus alive that should have gone silent, which hides the fault you are chasing.",
        checkpoint: "Adapter configured for listen-only, no ACK on the wire",
      },
      {
        title: "Find the bit rate by trial, not by guessing",
        detail:
          "Try 500 kbit/s, then 250 kbit/s, then 125 kbit/s. The correct rate produces clean frames with sensible DLCs; the wrong rate produces error counters that climb immediately.",
        checkpoint: "Bit rate found with zero error frames over a minute",
      },
      {
        title: "Capture idle traffic and build an ID map",
        detail:
          "Log ten seconds with nothing touched, then ten seconds with one action (a door, a button, a gear). Diff the two captures. The IDs that only appear in the second capture are the ones that carry that action.",
        checkpoint: "Two captures diffed, a candidate ID list written down",
      },
      {
        title: "Decode the payload structure",
        detail:
          "Watch one ID over many frames. A byte that steps by one each frame is a counter; a byte that stays constant is state; a byte that changes in a small range is likely a checksum. Compare against the known good state before you change anything.",
        checkpoint: "Counter, state and checksum bytes identified for one ID",
      },
      {
        title: "Replay on a bench rig, never on the road",
        detail:
          "Reproduce the frame with the counter advanced to the expected next value. If the node ignores it, the counter or checksum is wrong, not the bus. Iterate on the bench until it is accepted.",
        checkpoint: "Bench node accepts a synthesised frame",
      },
    ],
    failures: [
      {
        symptom: "Interface reports bus-off immediately",
        cause: "Wrong bit rate, or CANH and CANL swapped.",
        fix: "Swap the pair, then step through the standard rates rather than assuming 500k.",
      },
      {
        symptom: "Frames decode but the counters look random",
        cause: "Sampling point drift from a marginal bit rate or a long stub.",
        fix: "Shorten the stub to under 30 cm and re-check the termination.",
      },
      {
        symptom: "A replayed frame is ignored",
        cause: "Rolling counter, checksum, or an authentication byte you have not identified.",
        fix: "Capture the legitimate frame that follows yours and diff the bytes; the difference is the field you are missing.",
      },
    ],
    safety: [
      "Never transmit on a vehicle bus that is in service.",
      "Confirm termination before adding a second adapter; two terminators plus yours makes three.",
      "Keep the bench supply current-limited so a shorted transceiver does not cook the harness.",
    ],
    related: ["can-protocol", "logic-analyser-capture"],
  },
  {
    id: "ble-sniff",
    tool: "nRF52 sniffer",
    variant: "Capture and follow a BLE connection",
    category: "probe",
    difficulty: "Advanced",
    minutes: 30,
    kit: [
      "nRF52840 dongle flashed with the sniffer firmware",
      "Wireshark with the extcap plugin installed",
      "A device you own, ideally one that pairs with an app",
      "Short USB extension so the dongle is not shielded by the laptop",
    ],
    purpose:
      "Bluetooth Low Energy is a connection-oriented protocol with a lot of state. Once you can follow a connection, you can see every GATT write in order, which is where the interesting logic lives.",
    risk: "low",
    riskNote:
      "Passive capture only. Decrypting a session requires the pairing key, which means you must own the device or have extracted it.",
    steps: [
      {
        title: "Confirm the sniffer appears as an interface",
        detail:
          "Plug in the dongle and check that Wireshark lists an `nRF Sniffer` interface. If it does not, the extcap path is wrong and no amount of scanning will help.",
        checkpoint: "Sniffer interface listed in Wireshark",
      },
      {
        title: "Scan passively and identify the target address",
        detail:
          "Capture advertising packets with no filter first. Note the address and whether it is public or random. A resolvable private address rotates every fifteen minutes, which changes your strategy entirely.",
        checkpoint: "Target address and address type recorded",
      },
      {
        title: "Follow the connection at the right moment",
        detail:
          "The sniffer must be listening on the advertising channel when the CONNECT_IND arrives. Start the capture, then trigger the connection from the app. Missing the CONNECT_IND means the whole session is invisible.",
        checkpoint: "Connection established and the sniffer following it",
      },
      {
        title: "Read the GATT exchange as a sequence",
        detail:
          "Filter to ATT. Service discovery comes first, then reads, then writes. Write requests carry a handle and a value; write commands carry no response. The handles map to characteristics you can look up in the discovered table.",
        checkpoint: "Handle-to-characteristic map written down",
      },
      {
        title: "Decrypt if you hold the key",
        detail:
          "Paste the long-term key into the sniffer's key list and re-parse. The traffic becomes readable immediately. Without the key, you still learn the structure and the timing from the encrypted lengths.",
        checkpoint: "Decrypted ATT traffic visible, or a note that the link is encrypted",
      },
      {
        title: "Replay a write with a cheap central",
        detail:
          "Use a second dongle or a phone app to connect and write the same handle with the same value. If the device accepts it from any central, the only access control is the pairing step.",
        checkpoint: "Write accepted from an unpaired central, or a rejection reason",
      },
    ],
    failures: [
      {
        symptom: "No advertising packets at all",
        cause: "Dongle shielded by the laptop, or the device advertising only on channels you are not following.",
        fix: "Use a USB extension, and check that the sniffer firmware matches the Wireshark plugin version.",
      },
      {
        symptom: "Advertising visible but the connection is empty",
        cause: "The CONNECT_IND was missed, so the sniffer never learned the channel map.",
        fix: "Start capture first, then initiate the connection, and re-try with the device close to the dongle.",
      },
      {
        symptom: "ATT data is unreadable",
        cause: "An encrypted link and no key.",
        fix: "Capture the pairing exchange itself, or extract the key from the device firmware.",
      },
    ],
    safety: [
      "Capture only devices you own or are authorised to test.",
      "Do not transmit on channels that could disrupt a medical or safety device.",
      "Keep captured keys and dumps out of shared drives.",
    ],
    related: ["ble-protocol", "rf-wireless"],
  },
  {
    id: "em-sidechannel",
    tool: "EM probe",
    variant: "Capture electromagnetic leakage from a running core",
    category: "probe",
    difficulty: "Advanced",
    minutes: 35,
    kit: [
      "Near-field H-field probe with a 500 MHz-plus bandwidth",
      "Oscilloscope with at least 1 GSa/s and a hardware trigger",
      "Low-noise amplifier if the signal is under a few millivolts",
      "A GPIO the firmware toggles around the operation you care about",
    ],
    purpose:
      "A power shunt measures the whole chip. An EM probe measures a few hundred microns of it, which is often the difference between a trace you can attack and a trace that is all IO noise.",
    risk: "medium",
    riskNote:
      "The probe tip is delicate and the die is exposed. A slip scratches a bond wire, and the target becomes a donor board.",
    steps: [
      {
        title: "Find the die and mount the probe above it",
        detail:
          "Decap, or use the package top if it is thin enough. Position the coil a millimetre above the area of interest and clamp it. Freehand probing produces traces you cannot reproduce, which makes every later comparison worthless.",
        checkpoint: "Probe clamped, position noted so it can be restored",
      },
      {
        title: "Set the scope for the signal, not for the datasheet",
        detail:
          "Start at 200 mV/div, 1 GSa/s or better, DC coupling with the probe's own bandwidth limit off. If the trace is a flat line, raise the gain and move the probe in a slow grid over the die until you find activity.",
        checkpoint: "A trace with visible structure, saved as a reference",
      },
      {
        title: "Trigger from the firmware, not from the clock",
        detail:
          "Toggle a GPIO immediately before and after the operation and trigger on that edge. Now every capture starts at the same instruction, and averaging becomes possible.",
        checkpoint: "Triggered capture with the operation inside the window",
      },
      {
        title: "Average to separate leakage from noise",
        detail:
          "Average 64 to 256 captures with the same input. The clock harmonics cancel; the data-dependent variation does not. Save both the raw and averaged traces so you can show the improvement.",
        checkpoint: "Averaged trace with a visibly cleaner window",
      },
      {
        title: "Confirm the leakage follows the data",
        detail:
          "Change one input byte and re-capture. If the amplitude in the window moves, that is data-dependent leakage and the target is attackable. If nothing moves, you are looking at constant overhead.",
        checkpoint: "Two traces differing only with the input byte",
      },
    ],
    failures: [
      {
        symptom: "Flat trace everywhere",
        cause: "Probe too far from the die, or the coil oriented parallel to the current loop.",
        fix: "Rotate the probe ninety degrees and lower it in small steps while watching the amplitude.",
      },
      {
        symptom: "Trace is all clock harmonics",
        cause: "Probe over the clock tree or the PLL, not over the core.",
        fix: "Move in a grid and capture a heat map of amplitude; the core shows data-dependent variation, the clock does not.",
      },
      {
        symptom: "Averages smear instead of sharpen",
        cause: "Trigger jitter from a GPIO that is not deterministic, or a free-running clock.",
        fix: "Trigger on the first instruction after the operation is entered, and lock the core clock instead of letting it scale.",
      },
    ],
    safety: [
      "Ground yourself before touching the board; an ESD event looks exactly like a glitch result.",
      "Keep the probe clear of the supply rails to avoid shorting them.",
      "Do not run a decapped part at voltage above its rating; the passivation is gone.",
    ],
    related: ["power-analysis", "shunt"],
  },
  {
    id: "thermal-imaging",
    tool: "Thermal camera",
    variant: "Find the short and the current path",
    category: "bench",
    difficulty: "Intro",
    minutes: 15,
    kit: [
      "Thermal camera with at least 80x60 resolution",
      "Bench supply with a low current limit",
      "Isopropyl alcohol or freeze spray for the contrast test",
      "A known-good board of the same model for comparison",
    ],
    purpose:
      "A shorted rail is a current path, and a current path is heat. Thermal imaging turns a multimeter hunt into a picture in under a minute.",
    risk: "low",
    riskNote:
      "Low current only. Pushing an amp through a short can lift a pad or ignite a swollen cell.",
    steps: [
      {
        title: "Capture the unpowered baseline",
        detail:
          "Photograph the board cold. You need the baseline because reflections and emissivity differences make some components look warm when they are not.",
        checkpoint: "Baseline image saved at the same angle",
      },
      {
        title: "Power the rail with a deliberately low current limit",
        detail:
          "Set the supply to the rail voltage and limit to a few hundred milliamps. The short will draw the limit and heat. If the supply goes into constant current immediately, that is confirmation on its own.",
        checkpoint: "Supply in constant current at the rail voltage",
      },
      {
        title: "Watch for the first component to rise",
        detail:
          "Power up and watch, do not photograph after the fact. The part that heats first is nearest the fault. A part that heats slowly may just be doing its job with a load behind it.",
        checkpoint: "First heating component identified by name",
      },
      {
        title: "Confirm with the alcohol test",
        detail:
          "A drop of isopropyl on the suspect evaporates visibly faster than on its neighbours. This is the cheap version of the same measurement and it works on parts too small for the camera.",
        checkpoint: "Alcohol test agrees with the thermal image",
      },
      {
        title: "Compare against the good board",
        detail:
          "Run the same supply on a known-good unit and image it. Any difference in the heat map is your lead. Components that look hot in isolation are often normal for the design.",
        checkpoint: "Differential heat map noted",
      },
    ],
    failures: [
      {
        symptom: "The whole board looks warm",
        cause: "Too much current, or a broad low-resistance path such as a plane.",
        fix: "Drop the current limit by half and look for the relative maximum rather than the absolute one.",
      },
      {
        symptom: "Nothing looks warm at all",
        cause: "The fault is open, not shorted, so no current is flowing.",
        fix: "Switch strategy: inject a signal and trace it, or measure voltages stage by stage.",
      },
      {
        symptom: "A shiny connector looks hottest",
        cause: "Low emissivity on metal reflects ambient heat.",
        fix: "Cover shiny parts with a matte tape or ignore them and rely on the alcohol test.",
      },
    ],
    safety: [
      "Never thermal-image a lithium cell while charging it unattended.",
      "Keep the current limit low enough that a short cannot lift a pad.",
      "Ventilate when using freeze spray.",
    ],
    related: ["bench-toolkit"],
  },
  {
    id: "esd-control",
    tool: "ESD control setup",
    variant: "Wrist strap, common-point bonding, and what each one actually does",
    category: "bench",
    difficulty: "Intro",
    minutes: 10,
    kit: [
      "Wrist strap with cord resistor (typically 1 megohm)",
      "Common-point ground cord or bench ground block",
      "Dissipative mat for the work surface",
    ],
    purpose:
      "Static charge kills MOS parts silently and retroactively - the failure shows up later as a mystery glitch. This setup keeps you and the bench at one shared potential so charge never has a reason to move fast.",
    risk: "low",
    riskNote:
      "A wrist strap is charge control, not shock protection. It is not protective earth and does not substitute for electrical safety practices.",
    steps: [
      {
        title: "Understand what the strap does and does not do",
        detail:
          "A wrist strap dissipates charge from your body through a current-limited path (the usual cord resistor is 1 megohm) and keeps you near ground or a shared potential. It does not remove static charge from insulators - plastic bags, styrofoam, and your sweater keep their charge no matter how well you are grounded.",
        checkpoint: "You can say what the 1 megohm resistor is for: limiting current through you",
      },
      {
        title: "Bond the bench to one common point",
        detail:
          "Tie the mat, the strap cord, and any bench conductors to a single common point, and reference that point to the equipment grounding conductor. Equipotential bonding intentionally connects conductors; it is not galvanic isolation, and an isolated conductor can still acquire charge. The equipment safety-ground path can carry fault current - its ESD role does not make it optional.",
        checkpoint: "Mat, strap, and bench share one common point",
      },
      {
        title: "Handle boards by the edges, parts in dissipative packaging",
        detail:
          "Touch a grounded point before picking up a board. Keep MOS parts in their conductive/dissipative packaging until the moment of use. Ordinary plastic and bubble wrap are insulators: they generate and hold charge, which is the opposite of what you want.",
        checkpoint: "No MOS part resting on plain plastic",
      },
      {
        title: "Keep the strap on while the case is open",
        detail:
          "The strap earns its keep during the exact window when you are reaching into a live or freshly-unpowered device. Dry days and synthetic clothing raise body charge; the strap is the constant, the humidity is the variable.",
        checkpoint: "Strap worn for the whole board-touching session",
      },
    ],
    failures: [
      {
        symptom: "A part dies days after a successful bench session",
        cause: "Latent ESD damage - the zap happened at handling time, not at failure time.",
        fix: "Assume handling was the event; tighten strap discipline and mat bonding before blaming the part.",
      },
      {
        symptom: "Intermittent glitches during capture or rework",
        cause: "A strap cord flaked open, or the mat lifted off the common point, so you floated.",
        fix: "Continuity-check the cord end to the common point; a broken resistor lead is the classic fault.",
      },
      {
        symptom: "Charged plastic still snaps and clings despite the strap",
        cause: "The strap never controlled insulators. It only controls you.",
        fix: "Move parts on dissipative trays; ionize or humidify if the environment demands it.",
      },
    ],
    safety: [
      "A wrist strap is not protective earth and never substitutes for shock precautions.",
      "Do not defeat or bypass the cord resistor; it limits current through your body.",
      "Keep the common-point bond separate from any fault-current path you are testing.",
    ],
    related: ["bench-toolkit", "thermal-imaging"],
  },
  {
    id: "bga-rework",
    tool: "Hot air station",
    variant: "Remove, reball and refit a BGA",
    category: "bench",
    difficulty: "Advanced",
    minutes: 45,
    kit: [
      "Hot air station with controlled airflow and a nozzle wider than the part",
      "Preheater for the board underside",
      "Flux, solder paste, and a BGA stencil for the package",
      "Tweezers, wick, isopropyl, and a magnifier",
    ],
    purpose:
      "Reading a BGA flash or swapping a secure element means removing it without lifting pads. This is the procedure that decides whether the board survives.",
    risk: "high",
    riskNote:
      "Heat, warpage and mechanical force. Practice on a donor board first, and accept that some packages will not come off cleanly.",
    steps: [
      {
        title: "Preheat the whole board, not just the part",
        detail:
          "Bring the board to 100 to 120 C from below for a couple of minutes. A cold board wicks heat away from the part and forces you to use a temperature that warps it.",
        checkpoint: "Board evenly warm, measured with a thermocouple or the station's sensor",
      },
      {
        title: "Flux the perimeter and start top heat",
        detail:
          "Flux lets you see the moment the solder turns liquid. Top heat at 350 to 380 C with moderate airflow, moving in a slow circle so the whole package reaches temperature together.",
        checkpoint: "Solder visibly liquid at the package edge",
      },
      {
        title: "Lift with a vacuum or a steady tweezer, never with force",
        detail:
          "If it does not move with light pressure, it is not ready. Wait, keep the heat on, and try again. Lifted pads come from impatience, not from temperature.",
        checkpoint: "Package lifted cleanly with all balls attached",
      },
      {
        title: "Clean the pads flat",
        detail:
          "Wick the residual solder with plenty of flux, then clean with isopropyl. Every pad must be flat and level; a single high pad tilts the package on refit.",
        checkpoint: "All pads flat, no solder mounds, no lifted pads",
      },
      {
        title: "Reball with a stencil",
        detail:
          "Align the stencil, spread paste, remove the stencil cleanly, then reflow the balls on the part with hot air until they are uniform. Uneven balls cause opens after refit.",
        checkpoint: "Uniform ball array, no bridging",
      },
      {
        title: "Refit and reflow with alignment",
        detail:
          "Place the part on the silkscreen or on the pad pattern, check alignment on two axes under magnification, then reflow with the same profile. The part should self-centre slightly when the solder is liquid.",
        checkpoint: "Part aligned on both axes, visible collapse of the ball array",
      },
      {
        title: "Verify electrically before you celebrate",
        detail:
          "Continuity from each accessible via to the expected pin, and no shorts between adjacent rails. A BGA that looks perfect and reads open is common; the electrical check is the only real one.",
        checkpoint: "Continuity and short checks pass on every rail",
      },
    ],
    failures: [
      {
        symptom: "Pads lift during removal",
        cause: "Board not preheated, or mechanical force applied too early.",
        fix: "Rebuild the pad with a fine wire and epoxy, then reball the part with lower temperature paste.",
      },
      {
        symptom: "Part will not self-centre",
        cause: "Uneven paste, warped package, or a single high pad.",
        fix: "Remove, clean, and re-stencil. Do not push the part into place while the solder is liquid.",
      },
      {
        symptom: "Bridging under the package",
        cause: "Too much paste or airflow that blows the balls together.",
        fix: "Reflow with the lowest airflow that works, and wick the paste back before retrying.",
      },
    ],
    safety: [
      "Ventilate flux fumes; do not breathe them.",
      "Keep the hot air nozzle away from fingers and from the supply leads.",
      "Never rework a board with a lithium cell still attached.",
    ],
    related: ["bench-toolkit", "spi-flash"],
  },
  {
    id: "logic-triggers",
    tool: "Logic analyser",
    variant: "Trigger on a protocol event instead of an edge",
    category: "probe",
    difficulty: "Core",
    minutes: 25,
    kit: [
      "Logic analyser with protocol decoders (Saleae, DSLogic, or a cheap 8-channel clone)",
      "SOIC clips or fine probes",
      "A target whose protocol you already know",
      "Common ground between target and analyser",
    ],
    purpose:
      "Capturing a thousand frames is easy. Capturing the one frame that contains the write you care about is the skill, and it comes down to the trigger.",
    risk: "low",
    riskNote: "Reading only. The main hazard is a probe slipping onto a rail.",
    steps: [
      {
        title: "Set the sample rate from the clock, not from the default",
        detail:
          "Sample at least ten times the fastest edge you need to resolve. For a 1 MHz SPI clock that means 10 MSa/s minimum, and 24 MSa/s if you want clean edges for timing analysis.",
        checkpoint: "Sample rate at least ten times the bus clock",
      },
      {
        title: "Set the threshold to the target's logic level",
        detail:
          "A 3.3 V target with a 5 V threshold reads everything as low. Set the threshold near half the rail, and confirm by looking at an idle line: it should sit flat at the level you expect.",
        checkpoint: "Idle line reads high, not floating",
      },
      {
        title: "Capture a long window once and learn the shape",
        detail:
          "Grab five seconds with no trigger and no decoding. Find the burst you care about, then measure its timing. This single capture tells you how much pre-trigger memory you need.",
        checkpoint: "Burst timing and period recorded",
      },
      {
        title: "Set a serial or pattern trigger",
        detail:
          "Trigger on the address byte, the command opcode, or a pattern across two channels. Edge triggers fire constantly on a busy bus; a pattern trigger fires on the one frame you want.",
        checkpoint: "Trigger fires once per target event, not continuously",
      },
      {
        title: "Keep pre-trigger history",
        detail:
          "Set the trigger position at 50 to 80 percent so you see what happened before the event. The cause is almost always before the symptom.",
        checkpoint: "Capture shows meaningful traffic before the trigger point",
      },
      {
        title: "Decode, then verify the decode against the raw edges",
        detail:
          "Decoders assume a bit order and a mode. Check one frame by hand against the analogue edges before trusting a hundred decoded frames. A wrong mode looks like plausible data.",
        checkpoint: "One frame hand-decoded and matching the decoder output",
      },
    ],
    failures: [
      {
        symptom: "Decoded data looks like garbage",
        cause: "Wrong mode (CPOL/CPHA), wrong bit order, or a sample rate too low for the clock.",
        fix: "Hand-decode one frame, then adjust the decoder settings until it matches.",
      },
      {
        symptom: "Trigger never fires",
        cause: "Pattern includes a channel that is not connected, or the threshold never sees the level.",
        fix: "Simplify to a single-channel edge trigger, confirm it fires, then add conditions one at a time.",
      },
      {
        symptom: "Missing the first byte of every transaction",
        cause: "Trigger position at zero, so there is no history before the event.",
        fix: "Move the trigger position to the middle of the capture window.",
      },
    ],
    safety: [
      "Always connect ground before signal leads.",
      "Do not probe a mains-referenced circuit with a USB-powered analyser.",
      "Keep the analyser on a separate USB port from the target's supply.",
    ],
    related: ["spi-flash", "can-protocol"],
  },
  ...SOPS_MORE,
  ...SOPS_AI,
];

export function getSop(id) {
  return SOPS.find((s) => s.id === id);
}

export function sopsIn(category) {
  return category ? SOPS.filter((s) => s.category === category) : SOPS;
}

export function sopText(sop) {
  if (!sop) return "";
  return [
    sop.tool,
    sop.variant,
    sop.purpose,
    ...sop.steps.map((s, i) => `Step ${i + 1}. ${s.title}. ${s.detail}`),
  ].join("\n\n");
}