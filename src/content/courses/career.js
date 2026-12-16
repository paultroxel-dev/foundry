// The career course, first half: the documents and the story they have to
// survive. Every lesson ends with an exercise that leaves an artefact behind.
import { LESSONS_B } from "./career-b";
import { EDU_VIDEO } from "../media";

const LESSONS_A = [
  {
    id: "cw-01",
    sources: ["tech-resume", "google-hiring"],
    video: EDU_VIDEO.defconHardware,
    title: "The resume, level by level",
    minutes: 20,
    summary:
      "Seven seconds, one question. What a screener is actually deciding, the six lines every resume needs, and what changes between an intern and a principal.",
    body: `A resume is not a record of your life. It is a document with one job: provoke a specific question in someone who has forty of these open and six minutes to spare.

## What the seven seconds decide

A screener is not reading. They are scanning for three things in this order: **does the level match**, **is the work the work we do**, **is there any evidence**. Everything else on the page is decoration, and decoration that competes with those three costs you.

The first question your resume has to provoke is not "is this person good". It is "what exactly did they do, and how do I find out". A resume that answers that question in the first three lines gets read properly. One that makes the reader work gets closed.

## The six lines every resume needs

Regardless of level, a screener needs to find all six of these without hunting:

- **Identity.** Name, and one line of positioning: "Firmware engineer, four years, medical devices". Not an objective statement, which is a sentence about what you want.
- **Contact.** Email and one link, which should be the portfolio or GitHub, not a third social network.
- **Experience with dates.** Reverse chronological, months as well as years, no gaps hidden by dropping the months.
- **Evidence bullets.** Two to five per role, each with a mechanism in it (see the formula below).
- **Education, or its absence.** One line. For an intern it leads; for a principal it sits at the bottom and takes one line.
- **Skills as nouns you can defend.** "C, Rust, FreeRTOS, Saleae, Ghidra, KiCad" survives an interview. "Familiar with embedded concepts" does not survive a sentence.

## The bullet formula

The strongest bullets share a shape, and it is worth naming because it makes rewriting mechanical:

**verb + object + constraint + mechanism + evidence**

- verb: what you did (designed, rewrote, traced, reduced, instrumented). Not "worked on", not "helped with", not "responsible for".
- object: the thing, named specifically (the bootloader, the SPI driver, the power rail, the review process).
- constraint: what made it non-trivial (32 KB of flash, a 20 microsecond budget, no hardware to test on, a shipping deadline, a team of two).
- mechanism: how you did it, in the words an engineer would use (double buffering, a state machine, a scope trigger on the chip-select edge, a bisect).
- evidence: the number or the observable result.

An example, before and after:

\`\`\`text
before: Worked on the firmware for a new sensor board.
after:  Rewrote the SPI acquisition path to double-buffer DMA
        transfers, cutting the sample-to-flash latency from
        4.1 ms to 380 us and letting the board sample at
        the full 2 kHz the sensor supports.
\`\`\`

The before line is not a lie. It is simply a line that gives the reader nothing to ask about. The after line is answerable: a reviewer now wants to know why it was 4.1 ms, and that conversation is the interview.

## Where the numbers come from

The reason people leave numbers out is that they think they do not have any. They usually do, in one of six forms:

- **Before and after.** Latency, size, current draw, failure rate, build time, ticket count.
- **Per unit.** Per board, per device, per thousand units, per day. "Six hours per unit at bring-up" is a number.
- **Frequency.** How often it happened, and how often it happens now.
- **Size.** Lines, files, channels, registers, tests, people, dollars, months.
- **Time saved.** Yours or, better, someone else's.
- **The budget itself.** "Under 32 KB", "within a 5 mW envelope", "with no test hardware" are numbers even when nothing improved.

Two rules keep this honest. First, **never invent a figure**; if you cannot reconstruct it, describe the scope instead ("a 12-channel acquisition board", "three engineers"). Second, **be able to derive it in the room**. If you say 380 microseconds, you should be able to say how you measured it, and what you would expect on a different part.

## What changes by level

The bullets that make an intern look strong are the bullets that make a principal look junior. The level is a claim about scope, and the page has to match it.

**Intern.** The screen is looking for proof you have finished something and can explain a constraint. Coursework counts. A lab project counts. A part-time job of any kind counts if it shows reliability. What does not count: a list of courses with no artefact. Two real projects beat six memberships.

**Early career, one to four years.** One component you owned end to end, and one debugging story you can tell in detail. The screener wants to see a mechanism: a bus, a driver, a build, a test rig. A single bullet that names a failure you diagnosed and fixed is worth more than a page of features you contributed to.

**Senior.** Scope leaves a single file. The page should show a boundary you owned (an interface, a driver layer, a manufacturing test), a decision with a trade-off in it, and evidence that your work reached other people: a review process you introduced, a design that another team built against, a bug class you retired for everyone. Numbers get bigger and vaguer, which is exactly why the mechanism matters more at this level, not less.

**Principal and above.** The claim is leverage, and leverage is hard to fake because it shows up in other people's output. A principal bullet names an outcome at the organisation's level (a product shipped, a certification passed, a cost removed, a class of field failure eliminated) and then names the specific thing you did that caused it: the architecture, the standard, the review gate, the person you coached. Writing is the usual mechanism, so a link to a design document you can share is stronger than any adjective.

## Length, order, format

- One page for intern and early career. Two for senior and above, and only if the second page is evidence, not biography.
- Reverse chronological. Functional resumes read as concealment.
- One column, real text, standard headings: Experience, Education, Skills. Tables, columns, text boxes and graphics break parsing (see the next-but-one lesson).
- PDF, generated from a document rather than a screenshot of one. Name the file \`lastname-firstname-resume.pdf\`.
- No photo, no date of birth, no marital status, no "references available on request".

## What to cut

Every one of these is a line that could have carried evidence:

- An objective statement. It says what you want, and the screener is deciding what they need.
- Skill bars, percentages and star ratings. They are unfalsifiable, and they read as a template.
- "Familiar with" and "exposure to". Say what you did with it or leave it out.
- Adjective lists about yourself: detail-oriented, passionate, hard-working. Nobody has ever written the opposite.
- Hobbies, unless the hobby is the job (a home lab, a synthesizer you built, a CTF team you run).
- Every course from a decade ago. Keep the ones that carry a credential or a current skill.
- Three pages of publications for an industry role. Two best, and a link.

## Grade it before a human does

Paste the draft into the grader below. It marks against the level you choose, so the same bullets score differently at intern and principal, and it rewrites the weakest lines using only the facts you gave it.

::widget resume-grader::

## Exercise

Print your current resume. Mark every bullet that contains neither a mechanism nor a number: that is your real page length. Rewrite the three weakest bullets with the formula above, then grade it twice, once at your level and once one level up, and read the difference in gaps. The gap between those two grades is the work in front of you.`,
  },
  {
    id: "cw-02",
    sources: ["tech-resume", "google-hiring"],
    title: "Standout resumes, annotated",
    minutes: 18,
    summary:
      "Four complete resumes, one per level, with the reasoning beside them: what earns the screen, what the reader asks next, and the line that would have sunk it.",
    body: `Examples are more useful than rules, provided you read the annotations rather than copying the words. These four are deliberately in the same field (hardware, firmware, embedded security) so the differences are about level rather than about subject.

## Intern: proof of finishing

\`\`\`text
PRIYA RAMAN
Second-year computer engineering · interested in embedded security
priya.raman@example.edu · github.com/example-priya · project site

PROJECTS
Firmware-only logic analyser, 8 channels, 1 MHz        Jan - Apr 2026
  Built a sampler on an STM32F103 that captures 8 digital channels
  into a circular DMA buffer, then streams them over USB serial at
  1 Mbaud. Ran out of RAM at 8 KB buffers, so I sample in 512-byte
  blocks and timestamp block boundaries to keep edges aligned.
  Wrote a Python host that decodes SPI and I2C from the captures;
  it correctly decoded a BMP280 sensor on the first try.

Course lab: fault injection on a Cortex-M0 board                Oct 2025
  Crowbar-glitched VCC during boot to skip a password check.
  Mapped the successful glitch window against delay (180-240 ns)
  and wrote up why the window narrows as the supply decoupling
  improves.

WORK
Barista, campus cafe, 12 hrs/week                          2025 - present
  Trained three new staff on the till and closing procedure.

EDUCATION
BSc Computer Engineering, State University, expected 2028
  Relevant coursework: digital logic, signals and systems, C programming
\`\`\`

**Why it earns the screen.** The first project has a constraint (RAM), a mechanism (blocked DMA with timestamped boundaries) and an observable result (it decoded a real sensor). The glitch project has a number and an explanation of a trend. There is a job of any kind, which tells the reader this person shows up.

**What the reader asks next.** "Why did the glitch window narrow when decoupling improved?" That question is the interview, and it is a good one.

**What would have sunk it.** "Worked on an STM32 project using DMA and UART" plus "Passionate about embedded security". Both lines are true and both give the reader nothing.

## Early career: one component, owned

\`\`\`text
ALEX MORENO
Firmware engineer · 4 years · medical devices
alex.moreno@example.com · alexmoreno.example

EXPERIENCE
Firmware Engineer, Northwind Instruments                    2022 - present
  Owned the acquisition firmware for the NW-3 patient monitor:
  12 channels, 500 Hz, 8 KB RAM budget on an STM32L4.
  - Replaced polling acquisition with timer-triggered DMA on a
    double buffer, which removed 40 us of jitter and let the
    sample rate go from 250 Hz to 500 Hz without new hardware.
  - Traced a class of false tachycardia alarms to a rounding
    error in the beat detector's threshold (integer division
    before scaling). Fix reduced false alarms from about 1 in
    900 beats to none in 40 M beats of replay.
  - Wrote the acquisition test rig: a signal generator driven by
    the CI runner, replaying 14 recorded patient traces nightly.
    It caught three regressions before release.

Junior Firmware Engineer, Halden Controls                     2020 - 2022
  - Brought up the bootloader for a 12-board product line:
    UART and CAN update paths, A/B slots, rollback on a failed
    CRC. Shipped on 9 of 12 boards; the other 3 moved to a
    larger part rather than keep my workaround.
  - Wrote the bring-up checklist the team still uses.

EDUCATION
BSc Electrical Engineering, State University, 2020

SKILLS
C, C++, Python, FreeRTOS, STM32L4/F4, CAN, SPI, I2C, Saleae Logic,
J-Link, Git, Jenkins
\`\`\`

**Why it earns the screen.** Ownership is stated and then evidenced three ways: a performance change with the mechanism and the number, a diagnosis that traces a symptom to a root cause, and a piece of infrastructure that outlived the task. The second role admits a partial outcome ("9 of 12") instead of hiding it, which is a credibility signal in itself.

**What the reader asks next.** "Walk me through the rounding bug." That is exactly the question you want, because you have the answer.

**What would have sunk it.** "Responsible for the firmware of a patient monitor" with no numbers. Ownership without evidence reads as proximity.

## Senior: a boundary, a trade-off, other people

\`\`\`text
DANA OKONKWO
Senior firmware engineer · embedded security · 9 years
dana.okonkwo@example.com · danaokonkwo.example · github.com/example-dana

EXPERIENCE
Senior Firmware Engineer, Verity Systems                          2021 - present
  Technical owner of the secure boot chain across four product lines
  (three SoC families, 2 M devices shipped to date).
  - Designed the key hierarchy and the provisioning flow that let
    contract manufacturers inject per-device keys without ever
    holding the signing key. Reduced a 40-minute per-unit manual
    step to 90 seconds in the fixture.
  - Led the migration from RSA-2048 to ECDSA P-256 on a part with
    no hardware accelerator: chose a fixed-base comb for the
    verification path, keeping boot under 300 ms with 6 KB of
    stack, and wrote the constant-time review checklist the team
    now applies to every crypto change.
  - Ran the post-incident review for a field failure that bricked
    1,400 units after a partial update. The fix was A/B slot
    validation before commit; the durable output was a rollback
    drill that runs in CI on every release candidate.
  - Mentored two engineers through their first firmware release;
    both now own their own product lines.

Firmware Engineer, Halden Controls                                 2016 - 2021
  - Built the manufacturing test firmware for 12 board variants,
    one image selected by a strap, which removed 12 build jobs.
  - Introduced the hardware-in-the-loop job that gates every merge
    (12 boards on a shelf, 40 minutes, 300 tests).
\`\`\`

**Why it earns the screen.** Every bullet has a boundary ("the secure boot chain, four product lines"), a decision with a real trade-off (an accelerator-free ECDSA implementation chosen for boot time and stack), and an outcome that reaches beyond the author (a checklist, a drill, two engineers). The incident bullet is the strongest line on the page, because it shows what happened when something broke.

**What the reader asks next.** "What did the constant-time checklist actually catch?" Have an answer.

**What would have sunk it.** "Expert in secure boot with deep cryptography knowledge." Expertise is a conclusion the reader draws, never one you supply.

## Principal: leverage, in other people's output

\`\`\`text
SAMIR HADDAD
Principal engineer · hardware security · 15 years
samir.haddad@example.com · samirhaddad.example/writing

EXPERIENCE
Principal Engineer, Verity Systems                                 2019 - present
  - Set the technical direction for device identity across the
    product portfolio: one attestation format, one provisioning
    path, one rotation policy, adopted by five product groups
    and two contract manufacturers. Cut the average time to add
    a new device type from about 11 weeks to 2.
  - Authored the threat model and the secure-boot requirements
    that the certification programme now assesses against; the
    first three products passed with no security findings, after
    two earlier attempts had failed on unmanaged debug access.
  - Built the internal fault-injection lab (four benches, one
    shared corpus of traces) and the training that goes with it;
    eleven engineers have since run their own campaigns, and two
    of the resulting findings are shipping fixes rather than
    advisories.
  - Wrote the one-page decision record template used across
    hardware; the review load on the architecture board fell by
    about a third because decisions arrived already argued.

Staff Engineer, Halden Controls                                    2014 - 2019
  - Designed the debug-access policy (authenticated unlock,
    one-way disable, fuse-based lifecycle) that survived two
    penetration tests and is now the reference for the group.
  - Chaired the cross-team review that retired a shared boot
    component after three near-miss field issues.

EDUCATION
PhD, Computer Engineering, State University, 2014

SELECTED WRITING
"Provisioning a million devices without trusting the factory"
"Six ways a debug port comes back after you close it"
\`\`\`

**Why it earns the screen.** Nothing here is a task. Each bullet is an outcome at the level of a portfolio or an organisation, followed by the mechanism that caused it and a number that makes it checkable. The writing list is not decoration: for a principal, published reasoning is the deliverable.

**What the reader asks next.** "Which of those two findings are shipping, and what did the fixes cost?" Be ready.

**What would have sunk it.** "Provided technical leadership and guidance across teams." It is the same claim with the evidence removed, and it is the most common principal resume in existence.

## The pattern across all four

Read the four side by side and the level change is visible in three places only:

- **The object of the verb.** A module, then a component, then a boundary, then a portfolio.
- **The word after "which".** The consequence clause: which removed jitter, which let manufacturers inject keys, which cut time to add a device type, which eleven engineers now use.
- **Who else appears.** Nobody, then the team, then two mentees, then eleven engineers and two manufacturers.

Everything else, the fonts and the order and the skills list, stays the same. That is the point: level is not a style, it is what the bullets are about.

## Exercise

Pick the example one level above yours. Copy its skeleton, not its words: for each of your bullets, write the "which" clause you cannot yet write. Those missing clauses are your next two quarters of work, and they are worth more than any rewrite.`,
  },
  {
    id: "cw-03",
    sources: ["tech-resume", "google-hiring"],
    title: "Beating the ATS without lying",
    minutes: 16,
    summary:
      "What a parsing pipeline really does, the eight formatting choices that destroy it, and how to match a posting's language honestly instead of stuffing keywords.",
    body: `The applicant tracking system is the most over-mythologised object in job hunting. It is a database with a parser in front of it. It does not judge you, it does not score your prose, and in the overwhelming majority of applications a human still decides. What the parser decides is whether the human sees your words or a garbled approximation of them.

## What actually happens to your file

A typical pipeline is four steps, and every failure mode lives in one of them:

1. **Extraction.** Text is pulled out of the file. This is where tables, columns, text boxes and images become scrambled or vanish.
2. **Segmentation.** The text is split into sections by looking for known headings: Experience, Education, Skills, Employment History. An unusual heading ("Where I have been") may not be recognised, so its contents land nowhere.
3. **Field parsing.** Dates, employers, titles and degrees are extracted by pattern. \`2022 - present\` parses; \`Summer '22 to now\` often does not.
4. **Matching.** The recruiter searches or filters: keywords, titles, years, location. A recruiter searching "FreeRTOS" finds records where that token exists. Nothing cleverer than that.

Two consequences follow. Your resume must survive extraction as **plain, ordered text**, and it must contain the words the search will use, spelled the way the posting spells them.

## The eight killers

Each of these is a real, common, self-inflicted loss:

- **Two columns or a sidebar.** The parser reads in reading order, which in a two-column PDF is often across rather than down, interleaving your skills into your job history.
- **Tables.** Cell text frequently arrives detached from its labels: a row of dates with no employers.
- **Headers and footers.** Contact details placed in the page header are commonly dropped entirely. Put your email in the body.
- **Text boxes and shapes.** Often not extracted at all.
- **Graphics and icon fonts.** A skill shown as a logo, or a phone icon in front of the number, becomes nothing or a stray character.
- **Skill bars and rating dots.** Unparseable, and worse, unpersuasive to the human who does see them.
- **Non-standard section headings.** If the section is not recognised, its contents may be attributed to the previous section.
- **An image-only PDF.** A scan or an export that flattened the text has no text layer, so the record is empty. If you can select the text in a viewer, it has a text layer; that is the whole test.

The fix for all eight is one decision: a single column of real text with standard headings, exported as a PDF from a document editor, with your name and contact details in the body.

## Matching language honestly

Tailoring is not lying, and it is not stuffing. It is making sure the words a recruiter will search for are the words you would have used anyway.

The routine, about twenty minutes per application:

- **Read the posting and mark every noun that names a thing you have actually done.** A bus, a tool, a language, a process, a standard, a domain.
- **Use the posting's spelling where you have a choice.** If it says "RTOS" and you wrote "real-time operating system", write both once, naturally: "real-time operating system (RTOS)". Acronyms and their expansions should both appear, because a search for either must find you.
- **Rewrite one or two bullets to lead with the posting's priorities.** If the role is about bring-up, your bring-up bullet moves to the top of the role.
- **Add a skills line that is a flat list of nouns**, in the posting's vocabulary, restricted to things you would defend in an interview. This line exists for the search, and it is the only place a bare list is acceptable.
- **Never write a skill you cannot discuss for five minutes.** A keyword you cannot defend converts into a rejected interview, which is worse than a rejected application.

What this looks like in practice: a posting for "embedded security engineer, secure boot, ARM TrustZone, fault injection" should find all four of those tokens in your resume if you have done them. It should not find them in a white-on-white block, in a keyword paragraph, or in a sentence you cannot finish.

## Dates, titles and the rest of the metadata

- **Dates:** \`Jan 2022 - Mar 2024\`, month and year, consistent separators. Use \`Present\` rather than \`now\` or \`current\`.
- **Titles:** your real title, then the plain-language version if they differ: "Member of Technical Staff (firmware engineer)". A screener searching "firmware engineer" should still find you.
- **Location:** city and country on the identity line, plus remote eligibility if it matters.
- **File:** PDF unless the posting demands a .docx. One file, under 2 MB, named for you.
- **Duplication:** some pipelines keep both a parsed record and the original file. Assume the human may open either, so both must look right.

## What the ATS does not do

It does not reject you. It does not read your cover letter for sentiment. It does not compare you to a hidden ideal candidate. Rejections come from a person, a requisition closing, an internal candidate, or a filter on one field (a location, a work authorisation answer, a years-of-experience question). The useful mental model is a filing cabinet with a bad index, not a gatekeeper with an opinion.

That model has one practical implication: **apply early and follow the instructions exactly.** Answer every screening question, because a blank required field can filter you out before any human sees the file. Apply within the first few days, because review often happens in batches and the first batch gets the most attention.

## Exercise

Export your resume to PDF, then copy the entire page in a viewer and paste it into a plain text editor. Read what arrived. If the order is wrong, a section is missing, or your email is gone, you have just seen your own parsed record and you know exactly what to fix. Fix it, repeat until the paste reads like the document, then grade the result.`,
  },
  {
    id: "cw-04",
    sources: ["tech-resume", "google-hiring", "opensource-guide"],
    title: "The portfolio that gets read",
    minutes: 16,
    summary:
      "One page, three projects, each with a constraint and an artefact. What to show at each level, how to make a demo that survives a stranger, and what to leave off.",
    body: `A portfolio has one advantage over a resume: it can show work rather than describe it. Most portfolios waste that advantage on a list of links and a photograph.

## The test it has to pass

Someone opens the link during a screen share, on a laptop, with four minutes. They will scroll once. The portfolio passes if, in that scroll, they can answer: **what does this person build, how do they work, and can I verify either claim**.

Three sections are enough for that: a positioning line, three projects with artefacts, and a way to contact you. Anything beyond that is a maintenance liability.

## Three projects, chosen deliberately

Not your three favourite projects. Three that cover different ground:

- **The one you finished.** Shipped, tested, documented, with a result. This proves you complete things.
- **The one that was hard.** A constraint that a reader will recognise as real: no test hardware, a 32 KB budget, an undocumented protocol, a deadline.
- **The one that is yours.** A tool, a write-up, a small instrument, something nobody assigned. This proves initiative better than any adjective.

If two of yours overlap, cut one. Three strong entries beat seven thin ones, and the seventh always dilutes the first.

## The shape of a project entry

Each entry needs five things, in this order, and it needs them in text rather than in a video only:

- **What it is**, one sentence, in plain language.
- **Why it exists**, one sentence: the problem or the itch.
- **The constraint** that made it interesting.
- **What you did**, three to six bullets with the mechanism in them.
- **The evidence**: a measurement, a plot, a test result, a photo of the bench, a link to the code, a two-minute video that plays without sound.

The last one is the difference between a portfolio and a blog. Evidence is checkable; enthusiasm is not.

## Write-ups beat screenshots

A screenshot of a terminal proves nothing, and a video proves only that something once ran. A short write-up, six hundred words, with one plot and one failure described honestly, proves that you can think. In hardware and security work, the write-up is often the more valuable artefact, because the reader is hiring for reasoning rather than for a finished object.

The structure that works, and that you can reuse for every project:

1. The problem and the constraint.
2. The approach you chose, and the one you rejected, with the reason.
3. What broke, and how you found it. This section is the most persuasive one on the whole site, because it is the one thing a fabricated portfolio cannot fake.
4. The result, measured.
5. What you would do differently.

## A demo that survives a stranger

If you show something running, assume it will be opened on a machine that is not yours, by someone who will not install anything:

- **Browser-runnable beats everything.** A WebAssembly build, a JavaScript simulation, an interactive diagram. It is one click and zero trust required.
- **A short video, muted, with captions** is second best. Under two minutes, first frame already showing the thing working.
- **A repository with a working \`README\`** is third, and only if the first command in the README works on a clean machine.
- **A GIF in the README** is worth more than a paragraph describing the GIF.

Never require a login, an install, or a build step before the reader sees the thing.

## What changes by level

- **Intern:** two or three course or personal projects, with the constraint named and one artefact each. A lab write-up from a course is legitimate material if it has a measurement in it.
- **Early career:** the shipped component, plus the debugging story. One write-up about a failure you diagnosed is worth more than another finished project.
- **Senior:** the architecture you owned, the trade-off you made, the people who built on it. Link the design document, redacted if needed.
- **Principal:** writing and standards. A portfolio at this level is a small publication: decision records, talks, internal standards you can share, and the artefacts other teams adopted.

## Hosting, in order of effort

- **A static site on GitHub Pages, Netlify or Cloudflare Pages.** Free, one repository, a custom domain later if you want. Write the pages in markdown and generate the site; you will actually maintain it.
- **A single long page.** Perfectly acceptable. One route, no navigation, no blog engine.
- **A framework with a database.** Only if the portfolio itself is the project, and then say so.

Whatever you choose, keep the content in version control next to the code, and make every project entry a file you can edit in ten minutes. A portfolio that takes an afternoon to update will not be updated.

## What to leave off

- **The blog with two posts from 2021.** It reads as abandonment. Either post four times a year or delete the section.
- **Skill bars, percentages, and "proficiency" charts.** Same problem as on the resume, with more pixels.
- **A stock photograph of a person at a laptop.** Especially if it is not you.
- **A visitor counter, a guestbook, a "now playing" widget.** Every one of them is a thing that can break.
- **A contact form that emails nobody.** Test it, or use a mailto link.
- **Client work you cannot discuss**, named only as "confidential". Describe the class of work instead.

## Maintenance, one hour a quarter

Put a recurring hour in the calendar. Each quarter: add or update one project entry, fix anything that broke, check the links, and read the positioning line to see whether it is still true. That hour is the entire difference between a portfolio that helps and one that embarrasses you in a screen share.

## Exercise

Take your strongest project and write the five-part entry, including the failure section. Then open it on your phone, on a connection you did not set up, and time how long it takes a stranger to see something that runs. If it is over thirty seconds, or requires a download, that is the thing to fix first.`,
  },
];

export default {
  id: "career",
  track: "craft",
  title: "Career & Craft",
  short: "Career & Craft",
  blurb:
    "The half of the job that is not the engineering: the resume that survives seven seconds, the portfolio and GitHub that get read, the ATS that does not reject you, the network you maintain without schmoozing, how to study for an interview instead of hoping, and how to do the first ninety days well enough that the next level is obvious.",
  level: "All levels",
  icon: "layers",
  accent: "amber",
  prereq: "Something you have built, and the willingness to describe it plainly",
  lessons: [...LESSONS_A, ...LESSONS_B],
};

export { LESSONS_A };