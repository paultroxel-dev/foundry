/**
 * Role banks: the same question bank, arranged the way a real loop is arranged.
 * Each round names what it is for, what the interviewer pushes on, and which
 * questions to have an answer ready for before you walk in.
 */
export const INTERVIEW_ROLES = [
  {
    id: "firmware",
    title: "Firmware engineer",
    kicker: "product firmware, shipping code",
    blurb:
      "You own the code that runs on the device: bring-up, drivers, the scheduler, and the update path. The loop is looking for someone whose code survives a power cut and whose debugging does not start and end with a printf.",
    levelShift:
      "An intern is asked why an interrupt handler is short. A senior is asked to defend a task stack size and a schedule, with numbers.",
    rounds: [
      {
        name: "Screen",
        minutes: "30 min",
        format: "phone, no code",
        focus: "Whether the CV describes work you can talk about for ten minutes without prompting.",
        press: "They will ask what you personally did, not what the team did. Have the boundary ready.",
        asks: ["g-01", "g-02", "s-12"],
      },
      {
        name: "C and firmware technical",
        minutes: "60 min",
        format: "whiteboard, plus one small exercise",
        focus: "Language rules under constraints: volatile, interrupt rules, a producer-consumer buffer, struct layout.",
        press: "Every keyword you write will be challenged. If you say volatile, they ask what it does not guarantee.",
        asks: ["t-f1", "t-f3", "t-f4", "t-m2"],
      },
      {
        name: "System round",
        minutes: "60 min",
        format: "design on a whiteboard, no correct answer",
        focus: "Power budget, update path, failure behaviour, and how you size the things you cannot see.",
        press: "They will pick the part you did not think about: brown-out, watchdog, or the state after a failed update.",
        asks: ["t-sys1", "t-sys2", "t-r2"],
      },
    ],
    looksFor: [
      "You can name the failure mode of your own code before they do.",
      "You have debugged with an instrument, not only with print statements.",
      "Your answers contain numbers: milliseconds, milliamps, bytes.",
    ],
    storyToHave: [
      "A bug you found with a scope or a logic analyser, and what the instrument ruled out.",
      "A constraint you pushed back on, with the evidence you brought.",
      "Something you shipped that you would build differently now, and why.",
    ],
    redFlags: [
      "volatile described as a memory barrier or a lock",
      "no example of measuring anything on real hardware",
    ],
    prep: [
      { to: "/judge", label: "Online judge: C track" },
      { to: "/builds", label: "Bench builds: UART tap" },
    ],
  },
  {
    id: "security-lab",
    title: "Hardware security researcher",
    kicker: "the bench, the probe, the write-up",
    blurb:
      "The work is finding out what a device actually does, not what its datasheet says. The loop is unusually technical: expect to be asked what you measured, what it ruled out, and what you would try next when the first three attempts fail.",
    levelShift:
      "An early candidate is asked to walk one attack end to end. A senior candidate is asked to design the campaign, bound its cost, and defend the countermeasure.",
    rounds: [
      {
        name: "Screen",
        minutes: "30 min",
        format: "phone",
        focus: "Whether you have hands on hardware, and whether you can talk about a finding without drama.",
        press: "They will ask whose device it was. Have the permission story straight.",
        asks: ["g-01", "g-11", "g-04"],
      },
      {
        name: "Lab technical",
        minutes: "75 min",
        format: "whiteboard and a device on the table",
        focus: "Extraction, glitching, and reverse engineering: the mechanics, not the vocabulary.",
        press: "They will ask what the signal looked like. If you never looked, it shows immediately.",
        asks: ["t-s2", "t-s3", "t-re1", "t-re2"],
      },
      {
        name: "Deep dive",
        minutes: "60 min",
        format: "one problem, pushed until it breaks",
        focus: "Fault campaigns, side-channel statistics, and what to do when the key is inside the ROM.",
        press: "They will keep asking why the number is what it is until you reach the physics.",
        asks: ["h-06", "h-07", "h-09", "t-sc1"],
      },
    ],
    looksFor: [
      "You have held a probe and can describe what the trace looked like.",
      "You separate what you measured from what you concluded.",
      "You know the countermeasure side well enough to argue for it.",
    ],
    storyToHave: [
      "A device you took apart, and the first thing you probed and why.",
      "An attack that failed, and the hypothesis it killed.",
      "A write-up someone else reproduced without asking you a question.",
    ],
    redFlags: [
      "reciting CVE numbers without the primitive behind them",
      "no line at all about permission and scope",
    ],
    prep: [
      { to: "/labs", label: "Lab bench: glitch and side-channel" },
      { to: "/playground/fault", label: "Fault injection bench" },
    ],
  },
  {
    id: "validation",
    title: "Silicon validation & bring-up",
    kicker: "first power-on, and the tail",
    blurb:
      "You are the person who proves the part works and finds out why it does not. The loop rewards an ordered method: a bring-up list you can say out loud, and a way to turn one failure into a rate.",
    levelShift:
      "An early candidate is asked for the first five measurements on a dead board. A senior candidate is asked how they would have caught the bug in test before a customer did.",
    rounds: [
      {
        name: "Screen",
        minutes: "30 min",
        format: "phone",
        focus: "Whether you have owned a bring-up, and how you behave when the board does nothing.",
        press: "They will ask for the order of your measurements. Order is the answer.",
        asks: ["g-03", "g-06"],
      },
      {
        name: "Bench round",
        minutes: "60 min",
        format: "schematic and a scope",
        focus: "Power, clock, reset, then the bus. And a dead I2C device diagnosed out loud.",
        press: "They will move a jumper while you are mid-sentence and ask what you expect now.",
        asks: ["t-dbg1", "t-dbg2", "t-b2", "t-d2"],
      },
      {
        name: "Characterisation",
        minutes: "60 min",
        format: "data and a whiteboard",
        focus: "Turning bench measurements into limits: setup and hold, temperature corners, and margin.",
        press: "They will ask how many units you measured and what that number buys you.",
        asks: ["h-01", "h-05", "h-10", "t-t1"],
      },
    ],
    looksFor: [
      "An ordered bring-up list rather than a list of guesses.",
      "You know what a measurement cannot tell you.",
      "You can separate a failure rate from a cause.",
    ],
    storyToHave: [
      "A board you brought from bare metal to a working interface.",
      "An intermittent you cornered, and the instrument that did it.",
      "A test you automated so it stopped being a manual ritual.",
    ],
    redFlags: [
      "swapping parts as a diagnostic method",
      "no notion of sample size when quoting a failure rate",
    ],
    prep: [
      { to: "/boot-chain", label: "Boot chain walker" },
      { to: "/tools/analysis", label: "Circuit analysis tools" },
    ],
  },
  {
    id: "analog-power",
    title: "Analog & power design",
    kicker: "the supply, the tolerance, the layout",
    blurb:
      "Every digital problem becomes an analog problem eventually. This loop is arithmetic-heavy: dividers, decoupling, dissipation, and the tolerance that actually decides whether the design works.",
    levelShift:
      "An early candidate computes a divider. A senior candidate is asked which tolerance dominates, what the thermal path is, and what the lab will not catch.",
    rounds: [
      {
        name: "Screen",
        minutes: "30 min",
        format: "phone",
        focus: "Whether you design on paper before you build, and whether you have measured your own designs.",
        press: "They will ask what your last supply measured, not what it was specified to do.",
        asks: ["g-03", "g-09"],
      },
      {
        name: "Design technical",
        minutes: "60 min",
        format: "whiteboard with a calculator",
        focus: "Dividers into an ADC, decoupling, and the first five measurements on a supply that will not start.",
        press: "Expect a number to be wrong on purpose. Say so and fix it.",
        asks: ["t-a1", "t-a2", "t-dbg1"],
      },
      {
        name: "Margin and failure",
        minutes: "60 min",
        format: "a failing design and a datasheet",
        focus: "Temperature corners, EMC surprises, and where the margin goes at a thousand units.",
        press: "They will ask which part you would derate and by how much.",
        asks: ["h-02", "h-11", "h-10"],
      },
    ],
    looksFor: [
      "You compute before you solder, and you say the units.",
      "You can name the tolerance that decides the design.",
      "Thermal and layout are part of your answer, not an afterthought.",
    ],
    storyToHave: [
      "A supply you designed, with the ripple you measured.",
      "An EMC or thermal surprise and what it cost.",
      "A component you derated on purpose, and the number behind it.",
    ],
    redFlags: [
      "decoupling described as good practice with no value or distance",
      "no bench measurement in any answer",
    ],
    prep: [
      { to: "/tools/tolerance", label: "Tolerance spread" },
      { to: "/tools/filter", label: "Filter design bench" },
    ],
  },
  {
    id: "product-security",
    title: "Product security engineer",
    kicker: "the finding, the release, the programme",
    blurb:
      "You are the person who has to say no, in writing, with evidence, and then help the team ship anyway. The loop tests judgement as much as technique: severity, remediation, and what goes into CI.",
    levelShift:
      "An early candidate assesses one product. A senior candidate is asked what they change about how a whole team ships.",
    rounds: [
      {
        name: "Screen",
        minutes: "30 min",
        format: "phone",
        focus: "Whether you have found something real and whether you can hold a line without becoming a blocker.",
        press: "They will ask what happened after you reported it.",
        asks: ["g-11", "g-07", "s-06"],
      },
      {
        name: "Assessment",
        minutes: "60 min",
        format: "a product description and a whiteboard",
        focus: "Threat model a boot chain, then show how you would get the firmware anyway.",
        press: "Every threat must end in a test someone can run. They will ask which one.",
        asks: ["t-s1", "t-s2", "t-tool2"],
      },
      {
        name: "Programme round",
        minutes: "60 min",
        format: "scenario, no right answer",
        focus: "Release cadence, test coverage, and the argument you make when the date is fixed.",
        press: "They will ask what you would cut first and what you refuse to cut.",
        asks: ["h-17", "h-16", "h-12", "t-sys2"],
      },
    ],
    looksFor: [
      "Your threats end in a test, a ticket, and an owner.",
      "You can say no to a ship date with evidence, and offer a way forward.",
      "You know the difference between a finding and a risk.",
    ],
    storyToHave: [
      "A vulnerability you got fixed, and how you made the case.",
      "A release you blocked, with the evidence you brought.",
      "A check you added to the pipeline so the bug could not come back.",
    ],
    redFlags: [
      "severity assigned by feel rather than exploitability and exposure",
      "no remediation path in the answer",
    ],
    prep: [
      { to: "/courses/cfw", label: "Course: capture the flag craft" },
      { to: "/privacy", label: "Privacy and threat models" },
    ],
  },
];

export const getRole = (id) => INTERVIEW_ROLES.find((role) => role.id === id) || null;