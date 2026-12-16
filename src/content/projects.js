// The build ladder. Each rung is a thing you can point at in an interview:
// a deliverable, the skills it proves, and the evidence worth keeping.

export const PROJECTS = [
  {
    id: "rail",
    title: "A 5 V rail that holds up",
    level: "start here",
    hours: 4,
    proves: "You can take a datasheet and turn it into a working supply.",
    deliverable: "A 5 V rail from a 9 V source, ripple under 20 mV at 300 mA, photographed with the scope trace.",
    skills: ["LDO selection", "Thermal check", "Ripple measurement"],
    steps: [
      "Pick a regulator from its dropout, current and thermal numbers. Write down why.",
      "Compute the dissipation and the junction temperature at full load before you solder.",
      "Build it, then measure output ripple with a short ground lead, not the probe's clip.",
      "Load-step it from 10 % to 90 % and capture the transient.",
      "Record the numbers in the bench log next to the datasheet's claims.",
    ],
  },
  {
    id: "logger",
    title: "An I²C sensor logger",
    level: "intermediate",
    hours: 6,
    proves: "You can bring up a bus from nothing and debug it without a datasheet guess.",
    deliverable: "A logger that reads one sensor once a second and survives a bus fault, plus a captured transaction.",
    skills: ["I²C bring-up", "Pull-up sizing", "Logic capture", "Error handling"],
    steps: [
      "Size the pull-ups from bus capacitance and the rise-time limit.",
      "Scan the bus and confirm the address before writing a driver.",
      "Capture a transaction and check the ACK on the ninth clock.",
      "Inject a stuck bus and confirm your recovery routine clocks it free.",
      "Log a week of data and plot it; a sensor that reads plausibly can still be wrong.",
    ],
  },
  {
    id: "buck",
    title: "A buck converter, from the equations",
    level: "advanced",
    hours: 10,
    proves: "You can design a switching supply rather than copying a reference design.",
    deliverable: "A working buck at 500 mA with measured efficiency across the load range and a ripple figure that matches your calculation.",
    skills: ["Inductor sizing", "Loop layout", "Efficiency measurement"],
    steps: [
      "Choose the switching frequency and inductor from ripple current, not from what is in the drawer.",
      "Compute the output capacitor from the ripple and transient requirement.",
      "Lay it out with the hot loop as small as physically possible.",
      "Measure efficiency at 10 %, 50 % and 100 % load and explain the shape.",
      "Compare measured ripple with your prediction and account for the difference.",
    ],
  },
  {
    id: "glitch",
    title: "Glitch a clock line",
    level: "advanced",
    hours: 12,
    proves: "You understand fault injection as a measurement problem, not a magic trick.",
    deliverable: "A success-rate against glitch width plot for one target, with the countermeasure you would ship.",
    skills: ["Trigger setup", "Parameter sweeps", "Failure classification"],
    steps: [
      "Pick a target you own and find the clock or reset you can reach.",
      "Build a trigger that fires on a known instruction or bus access.",
      "Sweep width and offset, recording success, reset and crash separately.",
      "Plot the success region and find the smallest reliable width.",
      "Write the countermeasure: what would make that region vanish.",
    ],
  },
  {
    id: "boot",
    title: "Map a boot chain",
    level: "advanced",
    hours: 8,
    proves: "You can read a board's startup as a sequence of trust decisions.",
    deliverable: "A stage diagram of a real board's boot, with the pin, image and verification step at each stage.",
    skills: ["Boot pins", "Image layout", "Trust boundaries"],
    steps: [
      "Identify the boot-select pins and what each setting loads.",
      "Capture the flash chip select from power-on and count the stages by their toggles.",
      "Dump the first stage and find where the next one is verified.",
      "Name the boundary: what is trusted before verification runs.",
      "Write the one change that would break the chain, and how you would detect it.",
    ],
  },
  {
    id: "cpa",
    title: "Recover a key from power traces",
    level: "graduate",
    hours: 15,
    proves: "You can do the statistics and the measurement, end to end.",
    deliverable: "A correlation peak that identifies the correct subkey, with the trace count it took.",
    skills: ["Trace capture", "Alignment", "Hamming weight model", "Statistics"],
    steps: [
      "Capture traces on a target running AES you control the plaintext of.",
      "Align traces on a trigger; misalignment is what kills most first attempts.",
      "Build the Hamming-weight model for the first S-box output.",
      "Correlate each of the 256 guesses and rank them.",
      "Increase the trace count until the correct guess separates from the noise floor, and report that number.",
    ],
  },
];

export const PROJECT_STATS = {
  count: PROJECTS.length,
  hours: PROJECTS.reduce((n, p) => n + p.hours, 0),
  steps: PROJECTS.reduce((n, p) => n + p.steps.length, 0),
};

export function getProject(id) {
  return PROJECTS.find((p) => p.id === id) || null;
}