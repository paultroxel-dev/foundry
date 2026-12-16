// The capstone: one engagement, start to finish. Everything else on the site is
// a piece of this, and this is the page that puts the pieces in order.
export const CAPSTONE = {
  title: "One engagement, end to end",
  dek: "Scope it, take it apart, and write it up so someone else can repeat it. Three phases, one deliverable each, and a rubric you can grade yourself against before a client does.",
  minutes: 240,
  phases: [
    {
      id: "scope",
      n: "01",
      title: "Scope and reconnaissance",
      accent: "mint",
      intro:
        "The first phase is deciding what you are allowed to do and what the device is. Most engagements go wrong here, not in the lab: a device already bricked by someone else, a client who wanted a different question answered, or an evening spent on a part whose datasheet was under the wrong name.",
      deliverable: "A one-page scope note: the question, the device, the rules of engagement, and the first three things you will try.",
      steps: [
        {
          title: "Write the question in one sentence",
          body: "Not \"test the device\". Something with an answer: can the debug port be re-enabled, does the key stay in internal flash, can the bootloader be entered without credentials. If you cannot write the sentence, you cannot tell whether the work is finished.",
          check: "One sentence, with a yes/no or a number as the possible answers.",
        },
        {
          title: "Identify the silicon before the strategy",
          body: "Markings on the package, the crystal frequency, the flash part number, the debug connector footprint. Every later decision (which debug probe, which glitch approach, which datasheet) follows from the part number, and guessing costs days.",
          check: "A part number and the datasheet revision you are working from, written down.",
        },
        {
          title: "Write the rules of engagement",
          body: "Whose device is it, what may you destroy, what happens if you brick it, and what may you publish. Get it in writing, even if the client is your own lab. This is the difference between research and an incident.",
          check: "A paragraph covering ownership, destruction, disclosure and timeline.",
        },
        {
          title: "Photograph the board before you touch it",
          body: "Both sides, in focus, with a scale reference. Then label the test points on the photograph. You will forget which pad was ground by hour three, and the photograph is the only thing that does not.",
          check: "Two photographs with the pads named, saved with the scope note.",
        },
      ],
      links: [
        { label: "Attack surface course", to: "/courses/$courseId", params: { courseId: "surface" } },
        { label: "SWD halt lab", to: "/labs/$labId", params: { labId: "swd-halt" } },
      ],
    },
    {
      id: "extract",
      n: "02",
      title: "Extract and analyse",
      accent: "violet",
      intro:
        "Now the device is known and the question is written, the work is mechanical: get the bytes, get the traces, and keep a record of every command that produced them. The failure mode of this phase is a result you cannot reproduce because the parameters lived in your shell history.",
      deliverable: "A working directory: the dump with a hash, the scripts that produced it, and a log of parameters.",
      steps: [
        {
          title: "Dump the flash twice and compare hashes",
          body: "Two identical reads prove the transport; a difference means the clip, the clock or the power is marginal. Do this before you analyse a single byte, because debugging an image that was wrong on arrival sends you into the wrong layer.",
          check: "Two dumps, matching SHA-256, both stored with the command that made them.",
        },
        {
          title: "Run the image against the tools, then against a model",
          body: "binwalk, strings, a disassembler: the facts. Then ask a model to summarise what the strings suggest and to draft the analysis you will check. Anything it asserts about this specific device gets verified or marked unverified, with no third category.",
          check: "An analysis note where every claim is tagged verified or unverified.",
        },
        {
          title: "Take the measurement you came for",
          body: "A trace set with a fixed-versus-random t-test, a glitch campaign with a pre-declared success count, a bus capture with the decode and the clock mode recorded. State the parameters with the result, always.",
          check: "One measurement with its parameters written next to it, not after it.",
        },
        {
          title: "Keep the negative results",
          body: "The three glitch widths that did nothing, the watchpoint that never hit, the model answer that was wrong. Negative results are what stop the next engineer repeating your week, and they are the only evidence that a positive result is not an artefact.",
          check: "At least three documented attempts that failed, with what they ruled out.",
        },
      ],
      links: [
        { label: "Firmware course", to: "/courses/$courseId", params: { courseId: "fwre" } },
        { label: "AI triage bench", to: "/labs/$labId", params: { labId: "ai-triage" } },
        { label: "Fault injection course", to: "/courses/$courseId", params: { courseId: "faults" } },
      ],
    },
    {
      id: "report",
      n: "03",
      title: "Report and defend it",
      accent: "amber",
      intro:
        "A finding nobody can act on is not a finding. The report has one job: let a competent engineer who was not there reproduce the result, and let a manager who is not technical decide what it costs them. Those are two audiences, and the same paragraph rarely serves both.",
      deliverable: "A four-page report: summary, method, finding, remediation, with the reproduction steps and the limits stated.",
      steps: [
        {
          title: "Lead with the consequence, not the technique",
          body: "First paragraph: what an attacker gets, and what it costs to fix. The side-channel method belongs in section three. A reader who stops after the summary should still make the right decision.",
          check: "The summary names the impact and the fix in plain language, without a tool name.",
        },
        {
          title: "State the limits of your own result",
          body: "Traces collected, attempts made, the one board tested, the firmware revision. \"Reproduced on one of one units, at this revision\" is stronger than an unqualified claim, because it is the truth and it is checkable.",
          check: "A limits paragraph with trace counts, attempt counts and revisions.",
        },
        {
          title: "Give reproduction steps that start from zero",
          body: "Numbered, with versions, and including the step where you connect ground. Someone with the same board and no context should reach your result. If a step depends on a tool you cannot name, the report is not finished.",
          check: "A numbered procedure another engineer can follow without asking you a question.",
        },
        {
          title: "Write the disclosure line",
          body: "What may be published, when, and with whom it was agreed. For a vendor this is coordinated disclosure; for a client it is whatever the scope note said in phase one. Cross-reference it and mean it.",
          check: "A disclosure statement that matches the phase-one scope note.",
        },
      ],
      links: [
        { label: "Career: making the work visible", to: "/career" },
        { label: "CTF walkthroughs, as worked examples", to: "/ctf/walkthroughs" },
      ],
    },
  ],
  rubric: [
    {
      weight: 25,
      title: "Scope and rules",
      criteria: [
        "The question is answerable in one sentence",
        "The device is identified by part number and datasheet revision",
        "Rules of engagement cover ownership, destruction and disclosure",
      ],
    },
    {
      weight: 25,
      title: "Method and record",
      criteria: [
        "Every result has its parameters written beside it",
        "The dump is hash-verified and the scripts are stored",
        "Negative results are documented, not deleted",
      ],
    },
    {
      weight: 20,
      title: "Verification",
      criteria: [
        "Every claim is tagged verified or unverified, with no third state",
        "Citations point at a page you actually opened",
        "Model output is checked, never cited as a source",
      ],
    },
    {
      weight: 20,
      title: "Report",
      criteria: [
        "The summary states impact and remediation without a tool name",
        "Limits are stated with counts and revisions",
        "Reproduction steps start from zero and include ground",
      ],
    },
    {
      weight: 10,
      title: "Professional habit",
      criteria: [
        "The worksheet is dated and complete",
        "The repository history reads as a list of decisions",
        "Nothing in the write-up would embarrass you in a client meeting",
      ],
    },
  ],
};