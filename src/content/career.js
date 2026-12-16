// Career material: the part of hardware security nobody teaches. How the work
// becomes visible, how a portfolio is built from real lab work, and how a
// professional network is made on purpose rather than by accident.
export const CAREER_SOURCES = [
  "progit",
  "github-docs",
  "github-pages",
  "sre-book",
  "csapp",
  "bazzell-privacy",
  "nist-privacy-fw",
  "oshw-def",
  "owasp-asvs",
];

import { EDU_VIDEO } from "./media";

// The one lecture that actually teaches the tool, per track. Everything else is
// in the resource list below, with its price stated.
export const CAREER_VIDEO = {
  github: EDU_VIDEO.gitGithub,
  writing: EDU_VIDEO.defconHardware,
  networking: EDU_VIDEO.defconHardware,
};

// Paid and unpaid, named honestly. "freemium" means there is a real free tier
// and a wall behind it.
export const CAREER_COURSES = [
  {
    label: "GitHub Skills",
    url: "https://skills.github.com/",
    cost: "free",
    kind: "course",
    note: "Hands-on courses that run inside a real repository, including Pages and Actions.",
  },
  {
    label: "Learn Git Branching",
    url: "https://learngitbranching.js.org/",
    cost: "free",
    kind: "course",
    note: "A visual, browser-based sandbox. The fastest way to make rebase stop being frightening.",
  },
  {
    label: "Pro Git",
    url: "https://git-scm.com/book/en/v2",
    cost: "free",
    kind: "book",
    note: "The reference. Read chapters 2, 3 and 6 once, properly.",
  },
  {
    label: "Atlassian Git tutorials",
    url: "https://www.atlassian.com/git/tutorials",
    cost: "free",
    kind: "guide",
    note: "Well-diagrammed explanations of branching, merging and the workflows teams actually use.",
  },
  {
    label: "Open Source Guides",
    url: "https://opensource.guide/",
    cost: "free",
    kind: "guide",
    note: "How to publish a project people can contribute to, and how to behave in someone else's.",
  },
  {
    label: "MIT OpenCourseWare",
    url: "https://ocw.mit.edu/",
    cost: "free",
    kind: "courses",
    note: "6.002 and 6.004 in full, with problem sets and exams. The electrical depth behind the labs.",
  },
  {
    label: "freeCodeCamp",
    url: "https://www.freecodecamp.org/",
    cost: "free",
    kind: "courses",
    note: "Free curriculum for the software half: C, Python, Linux and the command line.",
  },
  {
    label: "TryHackMe",
    url: "https://tryhackme.com/",
    cost: "freemium",
    kind: "labs",
    note: "Guided rooms with a free tier. Good for repetition on the software side of embedded work.",
  },
  {
    label: "Hack The Box Academy",
    url: "https://academy.hackthebox.com/",
    cost: "paid",
    kind: "course",
    note: "Paid modules with a real lab environment. The hardware modules are thin, the Linux and web ones are not.",
  },
  {
    label: "Coursera",
    url: "https://www.coursera.org/",
    cost: "freemium",
    kind: "courses",
    note: "University courses with a free audit mode. Pay only when you need the certificate.",
  },
  {
    label: "edX",
    url: "https://www.edx.org/",
    cost: "freemium",
    kind: "courses",
    note: "Same model: audit free, certificate paid. Strong on embedded systems and cryptography.",
  },
  {
    label: "SANS courses",
    url: "https://www.sans.org/cyber-security-courses/",
    cost: "paid",
    kind: "course",
    note: "Expensive and usually employer-funded. The syllabi are free and worth reading as a map.",
  },
  {
    label: "OffSec",
    url: "https://www.offsec.com/",
    cost: "paid",
    kind: "certification",
    note: "OSCP and the hardware-adjacent tracks. Priced as a career investment, not a hobby.",
  },
  {
    label: "hardwear.io trainings",
    url: "https://hardwear.io/trainings/",
    cost: "paid",
    kind: "training",
    note: "Two-day practitioner trainings on glitching and side-channel. The fastest route from reading to doing.",
  },
  {
    label: "NewAE training and docs",
    url: "https://www.newae.com/",
    cost: "paid",
    kind: "training",
    note: "ChipWhisperer courses, plus free documentation that is better than most paid material.",
  },
  {
    label: "Pluralsight",
    url: "https://www.pluralsight.com/",
    cost: "paid",
    kind: "courses",
    note: "Subscription library. Useful for breadth on the software side; no hardware depth.",
  },
];

// Counts are derived at the end of the file, once the tracks exist.

export const CAREER_TRACKS = [
  {
    id: "github",
    title: "GitHub as a work record",
    accent: "mint",
    dek: "A repository is a lab notebook that happens to be public. Used properly it is the strongest evidence you can offer that you do this work, because it shows the order things were done in, not just the conclusion.",
    body: `Employers and clients cannot verify what you claim. They can verify a commit history. A repo that starts with a half-finished idea, gains a schematic, gains a script, gains a note about the bug that cost you two days, and ends with a working result is more convincing than any résumé line, because the reasoning is visible.

The discipline is simple and it is not about looking clever: commit small, write the message as a sentence about why, keep the README honest about what does not work, and never publish something you are not allowed to publish.`,
    steps: [
      {
        title: "Build the profile README first",
        body: "Create a repository named after your username. Its README is your front page: one paragraph on what you work on, three pinned projects, and how to reach you. No badges you did not earn, no word clouds.",
        check: "The profile page says what you do in the first two lines.",
      },
      {
        title: "Turn each lab into one repository",
        body: "One lab, one repo: the worksheet, the scripts, the measurement table, the photos of the bench. Name it for the experiment, not the tool. This academy's worksheets are already in the right shape; paste them in as a report.md.",
        check: "A repo exists whose README is a complete lab write-up.",
      },
      {
        title: "Write commit messages that explain why",
        body: "'Fix bug' is worthless in six months. 'Stop the SPI dump from racing the SoC by holding reset' is a sentence someone can learn from. Aim for a subject line under 60 characters and a body only when it earns it.",
        check: "The last ten commits read as a list of decisions.",
      },
      {
        title: "Use issues as the lab notebook",
        body: "Open an issue for each thing you do not understand yet, and close it with what you found. The issue list becomes a searchable record of problems solved, which is exactly what an interviewer wants to probe.",
        check: "At least three closed issues with a written answer.",
      },
      {
        title: "Tag a release for each finished result",
        body: "A release with a short changelog is a claim that this state worked. It also gives you a stable link to put in a portfolio or a message, which a branch name does not.",
        check: "One tagged release with a changelog.",
      },
      {
        title: "Never commit a secret, a client's firmware or a third-party dump",
        body: "Enable secret scanning and push protection. Keep proprietary images in a private repo, or keep only the hashes and your own analysis. A leaked credential in a public repo is a career event, not a mistake.",
        check: "Push protection is on and there is a stated policy in the README.",
      },
      {
        title: "Publish a site from the repo with Pages",
        body: "A repository can serve a static site: a portfolio index, a project page per lab, and a short CV. It costs nothing and it makes your work one click away instead of one clone away.",
        check: "A public URL renders the index of your projects.",
      },
      {
        title: "Write the README to five headings",
        body: "Problem, constraints, method, evidence, what failed. Then a short 'reproduce it' section with the exact commands, in order. Anyone can follow a numbered list; nobody can follow a paragraph of intent.",
        check: "A stranger could redo the measurement from the README alone.",
      },
      {
        title: "Keep the bench notes in the repository, not in your head",
        body: "One folder per run: `notes.md`, `photos/`, `scripts/`, `data/`. Commit the data as CSV rather than a screenshot of a spreadsheet. `git add -A && git commit -m \"capture: 240 traces, 12 MHz target clock, 20 dB amp\"` is a complete sentence about what changed, and it is searchable a year later.",
        check: "One run folder with notes, data and at least one photograph.",
      },
    ],
    links: [
      { label: "GitHub Docs", url: "https://docs.github.com", note: "Profile README, secret scanning, releases." },
      { label: "GitHub Pages", url: "https://docs.github.com/pages", note: "Static hosting straight from a repository." },
      { label: "Pro Git", url: "https://git-scm.com/book/en/v2", note: "The book to read once, properly." },
    ],
  },
  {
    id: "portfolio",
    title: "A digital portfolio that survives scrutiny",
    accent: "violet",
    dek: "Three projects done deeply beat twenty done shallowly. A portfolio is an argument, not an archive: it should let a stranger decide in two minutes whether you can do the work.",
    body: `The unit of a portfolio is not a project, it is a claim with evidence. "I can dump and analyse SPI flash" is a claim; a project page with the pinout you derived, the dump hash, the two reads that matched, and the analysis you drew from it is evidence.

Every page has the same five parts: the problem, the constraints, the method, the evidence, and what failed. The last one is what separates a practitioner from a tutorial, and it is the part everyone leaves out.`,
    steps: [
      {
        title: "Pick three projects with different shapes",
        body: "One that needed hardware, one that needed software, one that needed a written argument. Depth in three beats breadth in ten, and different shapes prove you can move between them.",
        check: "Three projects named, each with a distinct skill.",
      },
      {
        title: "Write each page to the same five headings",
        body: "Problem, constraints, method, evidence, what failed. Keep it under 900 words. Put the numbers in a table, not in prose.",
        check: "Three pages, five headings each, one table each.",
      },
      {
        title: "Redact what you must and say that you did",
        body: "Client firmware, employer schematics and other people's devices do not belong in a portfolio. Replace them with hashes, crops and your own analysis, and state the redaction. Doing this openly reads as professional, not evasive.",
        check: "Every redaction is labelled and explained.",
      },
      {
        title: "Add the artefact, not just the narrative",
        body: "A worksheet PDF, a script, a scope screenshot with settings visible, a schematic you drew. Artefacts are checkable; narrative is not.",
        check: "Each project links at least two artefacts.",
      },
      {
        title: "Make it findable and make it yours",
        body: "Own domain or a Pages site, a plain HTML index, no login, fast on a phone, and a one-page PDF CV behind a link. No carousel, no animation that hides the text.",
        check: "The index loads on a phone in under two seconds.",
      },
      {
        title: "Keep the lab worksheets as the archive",
        body: "Worksheets are the raw material. Publish the good ones, keep the rest private, and date everything. A dated record of work done over two years is the single most persuasive artefact a junior can have.",
        check: "At least six dated worksheets published.",
      },
      {
        title: "Host it for free, on a path you control",
        body: "A repository plus Pages gives you `username.github.io`. Put the index at the root, one folder per project, and a `cv.pdf` beside it. No build step, no framework, no dependency that breaks in three years. A plain HTML page that loads in 400 ms is a better portfolio than a React site that does not.",
        check: "The index and all three project pages load from the Pages URL.",
      },
    ],
    links: [
      { label: "OSHWA definition", url: "https://www.oshwa.org/definition/", note: "If you publish hardware, publish it under a real open licence." },
      { label: "OWASP ASVS", url: "https://owasp.org/www-project-application-security-verification-standard/", note: "Cite a standard when you claim a security property." },
    ],
  },
  {
    id: "networking",
    title: "Networking without the cringe",
    accent: "amber",
    dek: "A network is a list of people who would answer a question from you. It is built by being useful in public, repeatedly, at a scale you can sustain.",
    body: `The mistake is treating networking as asking for things. The working version is the opposite: show up in the same place for a year, be the person who answers one question well, and the network assembles itself. Conferences are the shortcut, not the whole thing.

Two habits do most of the work. Bring one specific question to every event, because a specific question is a conversation and a generic one is an imposition. And follow up within 48 hours with the thing you promised, even if the thing was just a link.`,
    steps: [
      {
        title: "Choose one local room and one online room",
        body: "A hackerspace, a BSides, an OWASP chapter or a university lab locally, plus one online community. Two rooms you actually attend beats twelve you lurk in.",
        check: "Two named rooms, one with a date in the calendar.",
      },
      {
        title: "Attend three times before judging it",
        body: "The first visit is noise, the second is recognition, the third is conversation. Anyone who leaves after one visit never finds out what the room is like.",
        check: "Three visits logged, with one name remembered each time.",
      },
      {
        title: "Bring one specific question",
        body: "'How do you decide when a glitch is stable enough to publish?' is a question that gets answered. 'Any advice for getting into hardware security?' is a request for a lecture.",
        check: "One question written down before you arrive.",
      },
      {
        title: "Give a talk before you feel ready",
        body: "A ten-minute talk on one lab you ran is enough. Conferences and BSides run first-talk tracks and are actively looking for people who did the work rather than people who are famous.",
        check: "A CFP submitted or a lightning talk booked.",
      },
      {
        title: "Follow up in 48 hours, with the link",
        body: "One paragraph, the thing you promised, no ask. Keep a simple list of who you met and what you owe them; the list is the network.",
        check: "Every promise from the event has been sent.",
      },
      {
        title: "Answer questions in public for a year",
        body: "Mailing lists, issue trackers, forums. Answering well in public is the cheapest reputation available, and it is searchable, which is what makes it compound.",
        check: "Ten public answers you can link to.",
      },
      {
        title: "Keep the follow-up list in one file",
        body: "Name, where you met, what you promised, the date. `follow-ups.md` in a private repository is enough. Review it every Friday and send the two things that are overdue. That habit alone outperforms most people's networking, because most people never send the thing.",
        check: "A dated list with nothing overdue.",
      },
    ],
    links: [
      { label: "Hackerspaces list", url: "https://wiki.hackerspaces.org/List_of_Hacker_Spaces", note: "Find the room nearest you." },
      { label: "OWASP chapters", url: "https://owasp.org/chapters/", note: "Local chapters, usually free, usually monthly." },
      { label: "FIRST", url: "https://www.first.org/", note: "Incident response community, SIGs and the annual conference." },
    ],
  },
  {
    id: "writing",
    title: "Writing and disclosure",
    accent: "azure",
    dek: "The report is the deliverable. A finding nobody can reproduce is a rumour, and a disclosure that embarrasses the vendor is a career limit.",
    body: `Write the finding so that a competent stranger can reproduce it with the equipment you list, in the order you list it. Title, one-paragraph summary, affected versions, preconditions, reproduction steps, observed result, expected result, impact, remediation, timeline.

Disclosure etiquette is short: report privately first, give a reasonable deadline, agree a publication date, credit the people who helped, and do not publish anything about a live system you do not own. Vendors remember how they were treated far longer than they remember the bug.`,
    steps: [
      {
        title: "Write the reproduction before the impact",
        body: "If the steps do not work from a clean machine, the finding is not ready. Have someone else follow them.",
        check: "A second person reproduced it from your steps alone.",
      },
      {
        title: "State preconditions honestly",
        body: "Physical access, a specific firmware version, a debug port that is enabled. Overstating impact is the fastest way to lose credibility with the people who read reports for a living.",
        check: "Every precondition is listed and none are implied.",
      },
      {
        title: "Use a timeline table",
        body: "Date reported, date acknowledged, date fixed, date published. A timeline makes the process auditable and protects you if the vendor stalls.",
        check: "A four-row timeline in the report.",
      },
      {
        title: "Publish with the artefacts",
        body: "Scripts, dumps with hashes, the exact tool versions. Anything you cannot publish, say why in one line.",
        check: "Every artefact is either linked or explained.",
      },
      {
        title: "Write the summary last, in six sentences",
        body: "Who is affected, what breaks, what an attacker needs, what happens if they get it, how it is fixed, when you told the vendor. If the six sentences do not hold together, the finding is not finished. Put them at the top, above the reproduction.",
        check: "A six-sentence summary at the top of the report.",
      },
      {
        title: "Read one published advisory a week, as a template",
        body: "CISA advisories, an NCC Group write-up, a Project Zero post. Read them for structure rather than content: where the summary sits, how preconditions are stated, how the timeline is laid out. Copy the shape, not the words.",
        check: "One advisory annotated with what you would steal from its structure.",
      },
    ],
    links: [
      { label: "CISA KEV catalog", url: "https://www.cisa.gov/known-exploited-vulnerabilities-catalog", note: "Check whether the bug you found is already known and exploited." },
    ],
  },
  {
    id: "hiring",
    title: "Getting hired, and staying useful",
    accent: "ember",
    dek: "Hiring in this field is evidence-driven: a portfolio, a conversation about a failure, and a practical exercise. Prepare for those three things and the rest is logistics.",
    body: `The interview you will actually get is a conversation about one project: why you chose the tool, what you measured, what surprised you, what you would do differently. Rehearse that story for each of your three projects, including the failure, and you will out-interview people with more experience who cannot explain their own work.

For consulting and contract work the same rule applies with money attached: scope in writing, deliverables named, equipment and access listed, and a written statement of what is explicitly out of scope. Most bad engagements are scoping failures, not technical ones.`,
    steps: [
      {
        title: "Prepare the three-project story",
        body: "Five minutes each: problem, method, the number that mattered, the failure, the fix. Say it out loud until it is boring to you.",
        check: "Three stories you can tell without notes.",
      },
      {
        title: "Keep a skills inventory you update quarterly",
        body: "Tools you can use unsupervised, tools you have touched, standards you can cite. Honest levels beat a wall of logos.",
        check: "A dated inventory with three levels.",
      },
      {
        title: "Write the scope before the quote",
        body: "Deliverables, access, timeline, exclusions, and what happens if the device is already bricked. Send it before any work starts.",
        check: "A one-page scope template you have used once.",
      },
      {
        title: "Keep the worksheet habit after the job",
        body: "Every engagement produces a write-up you can keep privately. It is the only way to remember what you learned, and it becomes the portfolio piece in two years.",
        check: "One worksheet per engagement, dated.",
      },
      {
        title: "Rehearse the failure question out loud",
        body: "Every interviewer asks what went wrong. Have one answer per project: what you broke, what it cost in hours, what you changed in your process afterwards. Honest failure stories read as senior; polished success stories read as rehearsed.",
        check: "One failure story per project, said out loud.",
      },
      {
        title: "Price the work, not the hours",
        body: "A fixed fee against a written scope, with a day rate for anything outside it. Hours reward slowness and punish the experience that makes you fast. State what happens if the device is already bricked before you touch it.",
        check: "One quote with a fixed fee, a scope, and a day rate for extras.",
      },
    ],
    links: [
      { label: "Site Reliability Engineering", url: "https://sre.google/sre-book/table-of-contents/", note: "Ch. 15, on postmortems, is the best writing model in the industry." },
      { label: "NIST CSF 2.0", url: "https://www.nist.gov/cyberframework", note: "The vocabulary clients use when they ask what you do." },
    ],
  },
  {
    id: "ai-work",
    title: "AI-assisted work, disclosed",
    accent: "azure",
    dek: "Every engineer now has a model in the loop. What separates a professional from a liability is what they do with the output and what they say about it.",
    body: `Two habits decide whether a model makes you faster or makes your work unfalsifiable.

The first is a verification habit: any claim about a specific device is checked against a document or an instrument, and anything unchecked is labelled as such. The model proposes, the bench disposes. That sentence is the whole discipline.

The second is a disclosure habit. A client is not paying for a model's output, they are paying for your judgement about it, and the honest version of the work says where the model helped. Nobody expects you to type every character yourself; everybody expects you to know which claims you would defend in a room.`,
    steps: [
      {
        title: "Keep a verification ledger per engagement",
        body: "One column of claims, one of how each was verified, one of what remains unverified. It takes four minutes a day and it is the difference between a report you can defend and a report you hope nobody checks.",
        check: "Every claim in your last write-up has a source or an 'unverified' tag.",
      },
      {
        title: "Disclose the assist, not the prompt",
        body: "A line in the methods section: 'analysis drafted with an assistant, all claims verified against the reference manual and confirmed on hardware.' It is accurate, it is short, and it protects you. Clients who object to that sentence are objecting to verification, which is a useful thing to learn early.",
        check: "One methods line naming the assist and the verification.",
      },
      {
        title: "Never let model output reach a shell or a probe",
        body: "Generated commands run only after you have read them. Generated register values are checked against the manual. A tool-using assistant should have one narrow verb and a schema, not a shell, because the failure is silent and the blast radius is your bench.",
        check: "No pipeline where generated text executes without a human read.",
      },
      {
        title: "Put the model's limit in the scope note",
        body: "If the answer depends on a datasheet you do not have, say so in phase one. If the device is undocumented and the model has no basis, the honest plan is measurement, not confident prose. Scope notes that promise model-shaped answers fail in week two.",
        check: "The scope note states which questions are document answers and which are measurements.",
      },
      {
        title: "Publish the method, keep the client's data out",
        body: "A write-up that describes technique, redacted, builds reputation without breaching confidentiality. Paste extracted firmware into a hosted model only if the scope note allows it: for some clients that is a disclosure event on its own.",
        check: "A public write-up with technique described and identifiers removed.",
      },
    ],
    links: [
      { label: "NIST AI Risk Management Framework", url: "https://www.nist.gov/itl/ai-risk-management-framework", note: "The vocabulary for talking to a client about model risk in a way they already recognise." },
      { label: "OWASP Top 10 for LLM Applications", url: "https://owasp.org/www-project-top-10-for-large-language-model-applications/", note: "Prompt injection and excessive agency, named and categorised. Use it in a threat model." },
      { label: "People + AI Guidebook", url: "https://pair.withgoogle.com/guidebook/", note: "Google's design guidance for human-AI interaction, useful when the deliverable is a tool a client's team will use." },
    ],
  },
  {
    id: "applying",
    title: "Applying without a black hole",
    accent: "azure",
    dek: "Most applications fail before anyone reads them. The work is reading the posting for the role it actually describes, writing one page that answers it, and getting a human in the loop before the filter decides.",
    body: `A hiring pipeline is a filter, not a conversation. The first pass is a keyword screen or a recruiter with forty seconds, and it is looking for evidence that you have done this specific job. Everything below is aimed at surviving that pass so a person who can evaluate you actually sees your work.

The rule that matters: every claim in an application has to be checkable. "Experienced in firmware" is not. "Brought up a sensor board from bare PCB to production, including the SPI driver and the EMC rework" is, and it names the thing they are hiring for.`,
    steps: [
      {
        title: "Read the posting as a list of problems",
        body: "Rewrite the responsibilities as the problems the team has this quarter. 'Own firmware for the sensor stack' means they have a sensor stack that needs an owner. Apply only when at least two of those problems are ones you have actually solved, because that is what your application will be about.",
        check: "You can name the three problems the role exists to solve.",
      },
      {
        title: "Rewrite the posting's words in your own evidence",
        body: "Take the six phrases that recur in the posting and write one sentence per phrase from your own work, with a number in it. Keep them next to you while you fill in the form: the screen is looking for those phrases and the human is looking for the evidence behind them.",
        check: "Six sentences, each with a real result and no adjectives.",
      },
      {
        title: "One page, five sections, no paragraph longer than three lines",
        body: "Contact, a two-line statement of what you do, three projects with a result each, work history with one line per role, and education last. Anything that does not support the application is deleted, including the hobbies and the objective statement.",
        check: "A stranger can find your strongest result in ten seconds.",
      },
      {
        title: "Put the portfolio where the reviewer already is",
        body: "A link at the top of the CV, a README that renders, and one project page that matches the role. Assume they will click exactly one thing: make that thing the closest match to the job, not your favourite work.",
        check: "The top link opens a page that matches this posting.",
      },
      {
        title: "Find a human, and make it one message",
        body: "An engineer on the team, not a recruiter, and not a form letter. One short message: what you have built that is relevant, one specific question about their work, and a line saying you applied. No attachment, no CV dump, no follow-up if they do not answer.",
        check: "One message sent to one person who does this job.",
      },
      {
        title: "Keep a tracker, because the pipeline is a funnel",
        body: "A spreadsheet: role, date, source, contact, stage, next action, outcome. Twenty applications produce about two conversations; knowing which source produced them is the only way to stop wasting the other eighteen.",
        check: "Every application has a stage and a next action.",
      },
      {
        title: "Treat the take-home as the interview",
        body: "Time-box it, state the box, and ship something that runs. A README with your assumptions, what you tested, what you skipped and why beats a larger half-finished submission. Never spend more than the stated hours; a company that expects a weekend is telling you something.",
        check: "It runs from a clean checkout and the README states the trade-offs.",
      },
      {
        title: "Log the rejections with the reason",
        body: "After every no, write one line: which stage, and what they said or what you infer. Patterns show up after ten: the same missing skill, the same level mismatch, the same silence after the screen. That list is your study plan, and it is more useful than another course.",
        check: "Ten logged outcomes with a stage and a suspected reason.",
      },
    ],
    links: [
      { label: "Ask a Manager", url: "https://www.askamanager.org/", note: "Years of real application, interview and offer questions answered plainly." },
      { label: "Hiring Without Whiteboards", url: "https://github.com/poteto/hiring-without-whiteboards", note: "Companies that do not use puzzle interviews, and what they do instead." },
      { label: "staffeng.com", url: "https://staffeng.com/", note: "What the levels above senior actually are, so you apply at the right one." },
    ],
  },
  {
    id: "offers",
    title: "The offer, the number, and the decision",
    accent: "amber",
    dek: "An offer is a negotiation between two parties who both want it to close. The leverage is information: the band, the level, and what you are comparing it against.",
    body: `Almost every number in an offer is a range the company already decided before you applied. Your job is not to win a contest, it is to land inside the top of the band that matches your evidence, and to know what the rest of the package is worth before you answer.

Two facts make this less frightening. Companies expect a negotiation and are not offended by a polite counter; and the level matters more than the base, because it sets the band for every year after this one.`,
    steps: [
      {
        title: "Know the band before the first call",
        body: "Look up the company, the level and the location on a public salary site, and write down a range. Ask the recruiter for the band for the role in the first conversation; in several jurisdictions they are required to give it, and everywhere it is a reasonable question.",
        check: "You have a written range and the level it belongs to.",
      },
      {
        title: "Let them name the number first",
        body: "When asked for expectations, say the truth in a shape that keeps the door open: 'I am targeting the range for a senior hardware security role here; I would rather hear where this role sits.' A number you give first is a ceiling you chose for yourself.",
        check: "You have an answer ready that does not contain a number.",
      },
      {
        title: "Negotiate the level before the money",
        body: "If the evidence supports it, ask whether the role can be at the next level. It is a different conversation from a salary ask, it is decided by a different person, and it changes the band, the bonus target and the scope of the work.",
        check: "The level is stated in writing in the offer.",
      },
      {
        title: "Price the whole package",
        body: "Base, bonus target and how it has actually paid, equity with the strike price and the vesting schedule, pension match, holiday, on-call and travel. Convert the equity to a range and write 'unknown' where it genuinely is. Then compare two offers on one page.",
        check: "Two offers are on one page with the same rows.",
      },
      {
        title: "Ask once, in one message, with a reason",
        body: "A single counter with a stated basis: 'Based on the band for this level and the scope we discussed, I am looking for X; I am ready to sign today if we can get there.' No multiple rounds, no auction, no invented competing offer.",
        check: "One message, one number, one reason, sent once.",
      },
      {
        title: "Ask the questions the offer letter does not answer",
        body: "Who reviews your work, how on-call is actually staffed, what the last two postmortems changed, and what happened to the last person in this role. These decide whether you stay, and they are far easier to ask now than in month three.",
        check: "You have spoken to a future teammate, not only the hiring manager.",
      },
      {
        title: "Resign without burning the bridge",
        body: "Tell your manager first, in person or on a call, before the email and before the team knows. Give the notice your contract states, offer a written handover, and do not relitigate the reasons. This industry is small and the reference is worth more than the last two weeks.",
        check: "A handover document exists before your last day.",
      },
      {
        title: "Decide against a written scorecard",
        body: "Write the five things you need from a job before you have an offer to be excited about: the work, the people, the learning, the money, the life. Score each offer against them on paper. The offer that makes you feel the most wanted is not automatically the one that is best.",
        check: "A scorecard exists, filled in before the deadline.",
      },
    ],
    links: [
      { label: "Levels.fyi", url: "https://www.levels.fyi/", note: "Crowdsourced bands by company, level and location." },
      { label: "Salary negotiation", url: "https://www.kalzumeus.com/2012/01/23/salary-negotiation/", note: "The long version of the advice above, written by someone who hired engineers." },
      { label: "Ask a Manager", url: "https://www.askamanager.org/", note: "Resignation, counter-offers and the awkward parts, answered repeatedly." },
    ],
  },
];

export const CAREER_STATS = {
  tracks: CAREER_TRACKS.length,
  steps: CAREER_TRACKS.reduce((n, t) => n + t.steps.length, 0),
  links: CAREER_TRACKS.reduce((n, t) => n + (t.links?.length || 0), 0),
};