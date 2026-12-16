// More procedures, chosen for what a working bench actually repeats: a clean
// measurement, a safe probe, a firmware diff and a documented device teardown.
export const SOPS_MORE = [
  {
    id: "low-side-shunt",
    title: "Low-side shunt power measurement",
    tool: "Shunt + scope",
    variant: "Insert a measurement resistor in the ground return",
    category: "probe",
    difficulty: "Core",
    minutes: 30,
    kit: [
      "Precision shunt, 1 Ω 0.1% or 0.1 Ω",
      "Oscilloscope with a 10x probe, or a differential probe",
      "Soldering iron and flux for a permanent tap",
      "Multimeter for the baseline check",
    ],
    purpose:
      "Measure what a target actually draws, cycle by cycle, without breaking its supply or floating its ground. This is the measurement every side-channel and glitch lab depends on.",
    risk: "medium",
    riskNote:
      "The shunt sits in the ground return, so the target's ground is no longer the bench ground. Probe grounds go to the target side of the shunt, never across it.",
    steps: [
      {
        title: "Find the ground return path",
        detail:
          "Continuity from the target's ground pin to the supply's negative terminal. The shunt goes in that path, as close to the target as you can get it.",
        checkpoint: "One continuous path identified, with a place to cut it",
      },
      {
        title: "Choose the shunt value from the current",
        detail:
          "1 Ω gives 1 mV per mA and a 1 V drop at 1 A, which is far too much for a 3.3 V target. 0.1 Ω gives 0.1 mV per mA and 0.1 V at 1 A. Measure the actual value: the tolerance matters more than the label.",
        checkpoint: "Shunt measured with a bench meter and recorded",
      },
      {
        title: "Cut the ground and insert the shunt",
        detail:
          "With the supply off, lift the ground pin or cut the trace, then solder the shunt across the gap. Keep the loop small: long leads add inductance and pick up the switching noise you are trying to measure.",
        checkpoint: "Continuity through the shunt, no continuity around it",
      },
      {
        title: "Probe across the shunt only",
        detail:
          "The probe's tip and its ground clip both go to the shunt: tip to the target side, ground to the supply side. A probe ground anywhere else injects the target's current into your measurement.",
        checkpoint: "Both probe contacts on the shunt terminals",
      },
      {
        title: "Verify with a known load",
        detail:
          "Run a known current, for example a resistor across the rail, and check the trace against I×R. If the numbers disagree, the shunt value or the probe attenuation is wrong.",
        checkpoint: "Measured current within 5% of the calculated value",
      },
      {
        title: "Record the settings with the trace",
        detail:
          "Shunt value, probe attenuation, sample rate, timebase, trigger. A trace without settings is a picture, not a measurement.",
        checkpoint: "Settings written next to the saved trace",
      },
    ],
    troubleshooting: [
      {
        symptom: "The trace is all noise and no structure",
        cause: "The probe ground lead is long and forms a loop with the shunt.",
        fix: "Use a spring-tip ground or a differential probe; shorten the loop to millimetres.",
      },
      {
        symptom: "The target browns out when the shunt is inserted",
        cause: "Shunt value too large for the current draw.",
        fix: "Drop to 0.1 Ω or 0.01 Ω and raise the probe sensitivity.",
      },
    ],
    safety: [
      "Never probe across the supply and the shunt at the same time.",
      "A 1 Ω shunt at 1 A dissipates a watt: check the power rating before a long capture.",
    ],
    related: ["spi-flash", "can-protocol"],
  },
  {
    id: "firmware-diff",
    title: "Firmware diff between two versions",
    tool: "binwalk + radiff2",
    variant: "Find what actually changed in an update",
    category: "memory",
    difficulty: "Core",
    minutes: 35,
    kit: [
      "Two firmware images, ideally from the vendor's own update files",
      "binwalk, unsquashfs, radiff2 or diaphora",
      "A notes file with the hashes of both images",
    ],
    purpose:
      "An update is a diff written by the vendor. Reading it tells you which function got a security fix, which is the fastest route to understanding the vulnerability that was patched.",
    risk: "low",
    riskNote:
      "Work on copies. Extraction tools write into the current directory and will happily overwrite a previous extraction.",
    steps: [
      {
        title: "Hash both images before anything else",
        detail:
          "sha256sum on both files, recorded in your notes with the version strings. You will refer to these hashes for weeks.",
        checkpoint: "Two hashes recorded with version labels",
      },
      {
        title: "Extract both to separate directories",
        detail:
          "binwalk -eM into v1/ and v2/, then compare the file lists. New or removed binaries are the first signal.",
        checkpoint: "Two extraction trees, with a diff of the file lists",
      },
      {
        title: "Diff the filesystem, not just the files",
        detail:
          "diff -rq v1/ v2/ shows added, removed and changed files. Most changes are noise: build timestamps, version strings, translation files.",
        checkpoint: "A short list of files that actually changed",
      },
      {
        title: "Diff the interesting binaries at function level",
        detail:
          "radiff2 -C on the two copies of the same binary, or load both in a decompiler and compare. Look for a new bounds check, a changed comparison, a new error path.",
        checkpoint: "One function identified as the security fix",
      },
      {
        title: "Write the finding in one paragraph",
        detail:
          "What the check was, what it is now, and what input would have bypassed the old one. That paragraph is the deliverable.",
        checkpoint: "A paragraph that names the function and the check",
      },
    ],
    troubleshooting: [
      {
        symptom: "Every file differs",
        cause: "The images were built at different times and carry timestamps.",
        fix: "Diff content with timestamps normalised, or compare only the binaries that matter.",
      },
      {
        symptom: "The binary is stripped and radiff2 finds nothing",
        cause: "Function boundaries are missing after stripping.",
        fix: "Use signature-based matching (diaphora, BinDiff) rather than address-based diffing.",
      },
    ],
    safety: ["Do not flash either image onto hardware you do not own."],
    related: ["spi-flash"],
  },
  {
    id: "jtag-pinout",
    title: "Finding a JTAG pinout on an unknown board",
    tool: "JTAGulator",
    variant: "Brute-force the TAP from an unknown header",
    category: "debug",
    difficulty: "Advanced",
    minutes: 45,
    kit: [
      "JTAGulator or a JTAGulator-compatible probe",
      "SOIC clips or fine probes for the pads",
      "Multimeter for ground identification",
      "Target held in reset, or a known-good firmware to compare against",
    ],
    purpose:
      "A header with no silkscreen is the normal case, not the exception. This procedure identifies the four JTAG signals from an unknown pin group without guessing.",
    risk: "medium",
    riskNote:
      "Driving a pin that is not a JTAG signal can damage a target. Identify ground and VCC first, and never include the supply pins in the scan.",
    steps: [
      {
        title: "Identify ground and the rail",
        detail:
          "Continuity to the shield or the negative terminal for ground, and DC volts for the rail. Exclude both from the scan: the tool drives pins, and driving a supply is how parts die.",
        checkpoint: "Ground and rail identified and excluded",
      },
      {
        title: "Clip the remaining pins in order",
        detail:
          "Number them and write the mapping down. The tool's result is meaningless without knowing which channel is which pad.",
        checkpoint: "A written channel-to-pad map",
      },
      {
        title: "Run the IDCODE scan first",
        detail:
          "The IDCODE scan is non-invasive: it looks for a valid TAP response without driving the target's logic. A hit gives you the pinout and the part's IDCODE.",
        checkpoint: "An IDCODE returned, or a documented no-hit",
      },
      {
        title: "Fall back to the BYPASS scan",
        detail:
          "If IDCODE finds nothing, the BYPASS scan is more forgiving but slower. Hold the target in reset during the scan so its firmware cannot interfere.",
        checkpoint: "A candidate pinout with TDI, TDO, TCK, TMS",
      },
      {
        title: "Verify with OpenOCD before trusting it",
        detail:
          "Configure OpenOCD with the candidate pinout and run a halt. A successful halt is the only proof the pinout is right.",
        checkpoint: "The core halts and reports a target",
      },
      {
        title: "Record the pinout in the bench log",
        detail:
          "Pads, signal names, the IDCODE and the OpenOCD config that worked. The next person on this board is you.",
        checkpoint: "A dated bench log entry with the pinout",
      },
    ],
    troubleshooting: [
      {
        symptom: "IDCODE scan finds nothing on a header that should have JTAG",
        cause: "Debug is fused off, or the core is held in reset by the firmware.",
        fix: "Try with reset released, then check the fuse map if you have a dump.",
      },
      {
        symptom: "OpenOCD sees the TAP but cannot halt",
        cause: "Wrong TMS or TCK mapping, or a target that needs a specific adapter speed.",
        fix: "Lower the adapter speed to 100 kHz and re-verify the pin order.",
      },
    ],
    safety: [
      "Do not scan a header while the target is running its own debug session.",
      "Keep the adapter ground connected before any signal lead.",
    ],
    related: ["jtag-openocd"],
  },
  {
    id: "device-teardown",
    title: "A documented teardown",
    tool: "Bench + camera",
    variant: "From unopened device to a written record",
    category: "bench",
    difficulty: "Intro",
    minutes: 40,
    kit: [
      "Plastic pry tools, spudger, suction cup",
      "Precision screwdriver set with a bit log",
      "Camera or phone on a stand, fixed overhead",
      "Anti-static mat and a tray for screws",
    ],
    purpose:
      "A teardown is a document, not a disassembly. The photographs, the screw map and the chip list are the deliverable, and they are what makes the next session possible.",
    risk: "low",
    riskNote:
      "Plastic clips break on the first attempt and cannot be replaced. Work slowly, and never pry against a battery.",
    steps: [
      {
        title: "Photograph the device before you touch it",
        detail:
          "All six faces, plus any labels with model, serial and regulatory IDs. Those numbers are how you find the FCC filing, which usually contains internal photos.",
        checkpoint: "Six photographs and the label text recorded",
      },
      {
        title: "Check for an FCC ID and pull the filing",
        detail:
          "An FCC ID gives you internal photographs, a block diagram and sometimes a schematic. Read it before opening anything: it is free intelligence.",
        checkpoint: "The filing found, or its absence noted",
      },
      {
        title: "Lay out a screw map as you go",
        detail:
          "Draw the device outline on paper and tape each screw where it came from. Screw lengths differ by a millimetre and the wrong one cracks a boss.",
        checkpoint: "Every screw mapped to its hole",
      },
      {
        title: "Open from the weakest clip, not the seam you can see",
        detail:
          "Work around the perimeter with a plastic tool. Stop when something resists: a hidden screw under a rubber foot is the usual reason.",
        checkpoint: "The case open with no cracked clips",
      },
      {
        title: "Photograph the board and list the chips",
        detail:
          "One overhead shot of the whole board, then a close-up of every IC with legible markings. Read the part numbers out loud into a note as you go.",
        checkpoint: "A chip list with part numbers and positions",
      },
      {
        title: "Identify the debug and storage interfaces",
        detail:
          "Look for unpopulated headers, test pads, a flash chip in a SOIC package, and a UART pair. Photograph each before you probe anything.",
        checkpoint: "Every candidate interface photographed and named",
      },
      {
        title: "Write the bench log entry while it is open",
        detail:
          "Model, date, tool list, chip list, interfaces, and the one thing that surprised you. Then reassemble, or bag the parts with the notes.",
        checkpoint: "A dated entry with the chip list and interfaces",
      },
    ],
    troubleshooting: [
      {
        symptom: "The case will not separate after the visible screws are out",
        cause: "A screw hidden under a label or a rubber foot.",
        fix: "Feel for a depression under every label and foot before prying harder.",
      },
      {
        symptom: "A ribbon cable connector will not release",
        cause: "A latch that lifts rather than pulls.",
        fix: "Look for a hinged bar; lift it with a spudger before pulling the ribbon.",
      },
    ],
    safety: [
      "Discharge the supply and remove the battery before probing anything.",
      "Never pry near a lithium cell: a punctured cell is a fire, not a mistake.",
    ],
    related: ["spi-flash"],
  },
];