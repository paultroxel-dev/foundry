/**
 * Four jobs this material actually leads to, each with the order to work in,
 * what gets asked in the room, and the artefacts that prove it.
 */
export const CAREER_PATHS = [
  {
    id: "firmware-security",
    title: "Firmware security engineer",
    kicker: "the most common first job",
    summary:
      "You get a device, a datasheet and a deadline, and you have to find what an attacker would find first: an unsigned update path, a debug port left on, a bootloader that trusts a length field.",
    reality: [
      "Half the week is reading: datasheets, boot ROM notes, the vendor's SDK, and the previous review's findings.",
      "The other half is on the bench with a logic analyser and an iron, or writing the tooling that makes the next review faster than this one.",
    ],
    order: [
      { stage: "01", focus: "the ground floor", detail: "Foundations: electrical, timing and programming. The C track in the judge, until pointers and masks are automatic." },
      { stage: "02", focus: "read a device", detail: "The buses and firmware courses, then the UART and JTAG labs, until a bus capture stops looking like noise." },
      { stage: "03", focus: "break one", detail: "The fault injection bench, the glitch labs and the side-channel course. One working glitch teaches more than ten chapters." },
      { stage: "04", focus: "write it up", detail: "CTF walkthroughs for method, then the report structure in the career course. A finding nobody can reproduce is not a finding." },
    ],
    must: [
      "Read a boot chain and say exactly where trust begins and what the first stage has to trust.",
      "Capture and decode a bus, then explain the one byte that should not be there.",
      "Write the C or Python that parses a firmware image without falling over on a bad length field.",
    ],
    interview: [
      "Where does a secure boot chain actually start, and what does the first stage have to trust?",
      "You have a UART header and no documentation. What is the first thing you send?",
      "The vendor says the debug port is disabled. How do you check, and what would convince you?",
    ],
    portfolio: [
      { title: "A teardown with a capture", detail: "Photos, a decoded bus trace, and one paragraph on what the firmware was doing at the time." },
      { title: "A parser that survives fuzzing", detail: "The TLV or firmware parser from the judge, plus the input that used to crash it and the fix." },
    ],
    proof: "One write-up where you found something real, however small, and explained it so a stranger could repeat the experiment.",
  },
  {
    id: "hardware-research",
    title: "Hardware security researcher",
    kicker: "one layer down, one year longer",
    summary:
      "The same work, aimed at a class of bug rather than a single device. You look for the pattern that affects a family of chips, and then you publish it.",
    reality: [
      "Weeks of prior art before a single measurement, because the question is whether the result is new, not whether it works.",
      "A bench built around one experiment: scope, target, and a script that runs the same capture ten thousand times without drifting.",
    ],
    order: [
      { stage: "01", focus: "signals", detail: "The signals course and the sampling and aliasing material, until you can say what a trace is actually measuring." },
      { stage: "02", focus: "side channels", detail: "The side-channel course and its labs: correlation, masking, and why a leak survives a compiler." },
      { stage: "03", focus: "faults", detail: "Clock and voltage glitching on the fault bench, then the countermeasure literature." },
      { stage: "04", focus: "assembly", detail: "The assembly track in the judge. You cannot argue about a leak without reading the instructions that produce it." },
    ],
    must: [
      "Read a power trace and point at the interval where the key-dependent work happens.",
      "Glitch a clock, and explain why the countermeasure you tried did or did not hold.",
      "Write the analysis script that turns a folder of traces into a key, and know when it is wrong.",
    ],
    interview: [
      "Why does a masked implementation still leak?",
      "Physically, what does a voltage glitch do to a pipeline?",
      "How would you tell a real countermeasure from a compiler artefact?",
    ],
    portfolio: [
      { title: "A reproduced result", detail: "A published attack, reproduced on hardware you own, with the numbers to compare." },
      { title: "A setup you can describe", detail: "Instrument, probe, target, clock, and the noise floor. Reproducibility is the whole currency here." },
    ],
    proof: "A write-up with a measurement in it, not just an opinion about one.",
  },
  {
    id: "embedded-firmware",
    title: "Embedded firmware engineer",
    kicker: "the widest hiring pool",
    summary:
      "You write the code that runs on the device, and the security habits are what separate a junior from someone trusted with the update path.",
    reality: [
      "Mostly C, some assembly when the timing does not fit, and a debugger attached to real hardware more often than to a simulator.",
      "You own the driver, the bootloader, the update path, and every failure mode that shows up only at temperature.",
    ],
    order: [
      { stage: "01", focus: "C properly", detail: "The C track end to end, then the assembly track for the parts the compiler will not let you see." },
      { stage: "02", focus: "hardware", detail: "The firmware, buses and timing courses, with the corresponding labs on a real board." },
      { stage: "03", focus: "the bench", detail: "Measure it for real, the parts bin, and the lying instrument: a scope that reads wrong is a skill, not a bug." },
      { stage: "04", focus: "safety", detail: "The faults course and the TLV parser exercises. Bounded inputs are the difference between a bug and an incident." },
    ],
    must: [
      "Write a driver from a datasheet timing diagram, including the setup and hold numbers nobody mentions.",
      "Bound every length field before you read it, on every path, including the error path.",
      "Debug a board that will not boot with a meter, a datasheet and no debugger.",
    ],
    interview: [
      "What happens between reset and main()?",
      "How do you make a firmware update atomic?",
      "Walk me through a stack overflow on an MCU: how it presents, how you find it.",
    ],
    portfolio: [
      { title: "A driver with a harness", detail: "One peripheral, a test that runs it, and the register writes documented." },
      { title: "An update path with a rollback", detail: "What happens when power dies mid-write, and the evidence that it recovers." },
    ],
    proof: "A board you can hand to someone with a README that makes it work for them.",
  },
  {
    id: "silicon-validation",
    title: "Silicon validation engineer",
    kicker: "the measurement discipline",
    summary:
      "You are the person who proves the chip does what the spec says, at the corner where it stops doing it. The output is a number and a plot, not a narrative.",
    reality: [
      "Automated test sequences across voltage, temperature and clock, and a table of every corner you can afford.",
      "You write the tooling that turns a million measurements into one plot and one outlier.",
    ],
    order: [
      { stage: "01", focus: "electrical", detail: "Foundations: electrical and physics, until a spec table reads like a story." },
      { stage: "02", focus: "budgets", detail: "The tolerance, impedance and resolution tools: every measurement has a margin, and you should be able to name it." },
      { stage: "03", focus: "automation", detail: "The Python track, plus the instrument and bench material. Validation is a scripting job with a soldering iron attached." },
      { stage: "04", focus: "statistics", detail: "Spread, yield and worst case. One failing part in a thousand is a distribution, not an anecdote." },
    ],
    must: [
      "Design a measurement that isolates one variable, and say what you held constant.",
      "Read an absolute maximum table and know which line will bite first.",
      "Automate a sweep and catch the outlier without reading every row.",
    ],
    interview: [
      "How do you measure a 10 µV offset with a 1 mV meter?",
      "What is your margin budget across temperature, and where did each term come from?",
      "A part fails only at cold. Where do you look first?",
    ],
    portfolio: [
      { title: "A predicted vs measured table", detail: "The tolerance tool's prediction, the bench measurement, and the gap explained." },
      { title: "A capture pipeline", detail: "Raw instrument output to a plot, reproducibly, from one command." },
    ],
    proof: "One measurement you predicted before you took it, and got right.",
  },
];

export const getCareerPath = (id) => CAREER_PATHS.find((path) => path.id === id) || null;