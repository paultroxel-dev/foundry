// The career course, second half: the public record, the people, the interview,
// and the work after the offer.
import { EDU_VIDEO } from "../media";

export const LESSONS_B = [
  {
    id: "cw-05",
    sources: ["github-profile", "opensource-guide", "tech-resume"],
    video: EDU_VIDEO.gitGithub,
    title: "A GitHub that gets read",
    minutes: 17,
    summary:
      "The profile README, the four pinned repositories that matter, a README a stranger can run, and how to represent work you cannot show.",
    body: `A GitHub profile is read more often than a portfolio and understood less. The reviewer is not looking at the contribution graph. They are looking for one thing: **can I see how this person writes code and finishes things**. Four artefacts answer that.

## The profile README

A repository named after your username renders on your profile page. Five to eight lines is the right length:

\`\`\`text
# Dana Okonkwo

Firmware engineer, nine years, embedded security and secure boot.

I write about boot chains, provisioning, and the ways debug ports come
back after you think you closed them. Currently: an open logic-analyser
decoder for SPI flash, and a write-up of a partial-update failure that
bricked 1,400 units.

Site: danaokonkwo.example · Email: dana@example.com
\`\`\`

What it does: states the specialism, gives the reader a reason to click, and puts contact details where a stranger can find them. What it should not do: badge walls, animated GIFs of typing, a "currently listening to" widget, or a list of every technology you have touched.

## The four pinned repositories

Pin four to six, in this order of preference:

- **One thing that works and is documented.** The README's first command runs on a clean machine. This is rarer than it sounds and it is immediately visible.
- **One thing that is hard.** A driver, a parser, a tool with a real algorithm in it. The code should look like someone thought about failure paths.
- **One write-up or teaching repository.** A markdown-only repository explaining something you know well. Cheap to maintain and disproportionately persuasive.
- **One small utility that other people use**, even if "other people" is eleven people. A fork, a star, an issue from a stranger is social proof that costs you nothing.

Deprioritise: tutorial follow-alongs, unfinished coursework, and anything whose README is the default one.

## The README that makes a repository reviewable

A reviewer gives a repository ninety seconds. Structure the README so those ninety seconds produce a decision:

\`\`\`text
# spi-flash-decoder

Decodes SPI flash traffic captured with a cheap logic analyser and prints
the command stream, so you can see what a bootloader actually reads.

## Why

Reading raw captures by hand is slow and error-prone, and the vendor tools
are expensive. This is 400 lines of Python and a 12-line config file.

## Run it

    pip install -r requirements.txt
    python decode.py capture.sal --cs 2 --clk 5

Sample capture and expected output are in examples/. It should print
0x03 0x00 0x00 0x00 (READ) followed by 64 data bytes.

## What it does not do

No QSPI, no dual/quad mode, no timing analysis. It decodes one bus at a
time.

## Tested on

Saleae Logic 8 captures from an STM32F4 boot, at 12 MHz. Anything above
25 MHz aliases.

## License

MIT
\`\`\`

The sections that carry the weight are "Why", "Run it", and "What it does not do". The last one is the credibility signal: a person who names the limits of their own tool is a person whose other claims you can trust.

## Commits, branches and the record

The commit history is read as evidence of how you work, not as a diary:

- **Subject line in the imperative, under 72 characters:** "decode: handle CS asserted mid-byte". Not "fixed stuff".
- **The body explains why**, not what. The diff already shows what.
- **Small, coherent commits.** One logical change each. A commit that touches six unrelated files reads as someone who does not review their own work.
- **Branches and pull requests, even alone.** A pull request with a description, a test, and a review comment addressed is a demonstration of process. If you work solo, review your own PRs and say what you checked.
- **Issues as a work log.** An issue opened with a reproduction, then closed with the fix, is a complete unit of engineering evidence.

## The contribution graph, honestly

Nobody technical is impressed by a graph of green squares, and a suspiciously uniform one invites the question of what was committed to make it uniform. Two things genuinely help instead: a repository that a stranger can run, and an issue thread where you answered a question well.

If your work is private, the graph will look empty, and that is fine because the graph is not the artefact. Which brings us to the common problem.

## Work you cannot show

Most professional embedded and security work is under NDA, so the visible profile is empty by default. Three honest moves:

- **Recreate the class of work with toy data.** You cannot share the secure bootloader, but you can publish a 200-line reference implementation of the provisioning flow with fake keys, plus a write-up of the design trade-off. Nobody confuses this with the client work, and it demonstrates exactly the reasoning they want.
- **Write the write-up, redacted.** "How a partial update bricked 1,400 units, and the validation we added" with the vendor names removed is publishable in most companies and is a stronger artefact than any repository.
- **Say what you can say.** A line in the profile README: "Most of my work is under NDA; the write-ups here are sanitised recreations of the same problems." That sentence prevents the reader from concluding you have done nothing.

Ask before you publish, in writing, and take the answer seriously. A sanitised write-up that leaks a customer name is a career event.

## Reviewing other people's code, as practice

The fastest way to build a public record without a project is to review. Find a small project in your area, read its issues, and fix one properly: reproduce, test, a pull request with a clear description, and a response to review. Two of those a year produce more evidence of engineering judgement than a dozen abandoned repositories.

## Exercise

Open your profile in a private window, as a stranger. In ninety seconds, answer three questions: what does this person build, what is the best thing here, and can I run it. If any answer is "I cannot tell", that is your next hour of work: a profile README, then a README with a first command that works.`,
  },
  {
    id: "cw-06",
    sources: ["ask-a-manager", "opensource-guide"],
    video: EDU_VIDEO.defconHardware,
    title: "Networking without networking",
    minutes: 15,
    summary:
      "Not schmoozing: a small maintained list of people who know what you can do. The three-sentence email, what to ask for and when, and the follow-up that is not annoying.",
    body: `The word carries a smell of rooms full of strangers and business cards. The useful version is unglamorous: **a small number of people who know what you can do, kept warm by occasional, specific contact**. That is the whole mechanism, and it can be run in an hour a week.

## Why it works

Referrals are the highest-yield application path in almost every technical organisation, because they transfer trust. A hiring manager reading a referral is not asking "is this person good", they are asking "does the referrer believe it". That belief has to come from somewhere, and it comes from people who have seen your work or your reasoning.

You do not need many. Six to twelve people, spread across a few companies, is a functioning network for a career.

## The three-sentence email

Cold contact works if it is short, specific, and asks for something small. The template:

\`\`\`text
Subject: SPI flash decoder question

I built an open SPI flash decoder after reading your post on the
bootloader teardown, and it gets the command stream wrong when CS is
asserted mid-byte.

Would you have five minutes to tell me how you handled that case, or
point me at what you read to work it out?
\`\`\`

Three properties make it work: it proves you did something (a specific, informed question), it asks for a bounded amount of time, and it does not ask for a job. The ask for a job comes later, from the same thread, once you have a reason to make it.

What fails, in order of frequency: "I am passionate about embedded systems and would love to pick your brain"; a request to "hop on a call" with no topic; a resume attached to a first message; anything that takes more than four lines to reach the question.

## Where the warm paths are

Cold contact is the fallback. Most connections start warmer than that:

- **People you have worked with**, including the ones you did not like. A short message every six to twelve months: what you are doing, one thing you found interesting. That is the entire maintenance.
- **Alumni and former colleagues of former colleagues.** "We both worked at Halden" is a real opener.
- **Local meetups.** Hardware and security scenes are small and physical: a soldering night, a CTF, a maker space, a chip company's user group. The advantage of a room is that a conversation happens without an email.
- **Open source.** A good pull request review thread is a working relationship with a public record. Two or three of those and you can email the maintainer directly.
- **Conferences, on a budget.** Volunteer or speak rather than attend. A lightning talk is the cheapest credibility available: ten minutes, one problem, one result.

## What to ask for, and in what order

The sequence matters more than the wording:

1. **A specific question about their work.** Free, easy to answer, and it establishes that you are worth answering.
2. **Advice about a decision you are facing.** "Would you go deeper on crypto or wider on systems?" People enjoy this and it produces a real conversation.
3. **An introduction to a specific person or team.** Only after two exchanges, and only with a named target.
4. **A referral.** Once. With everything the referrer needs, in one message.

The referral message is a different document from the rest, because you are asking someone to spend their reputation. Make it one copy-paste:

\`\`\`text
Subject: Verity firmware role, would you refer me?

The senior firmware role at Verity (req 4471) is close to what I did at
Northwind: acquisition firmware, 8 KB RAM budget, medical.

If you are comfortable referring me, here is everything you need:
resume (attached), the three lines I would use to describe the fit, and
my availability for a call this week.

No problem at all if not.
\`\`\`

The "no problem if not" is not politeness. It is what makes the ask answerable, and it protects the relationship for the next time.

## Follow-up without being a nuisance

- **After a good conversation:** a two-line thank you within a day, naming the one thing you took away. No ask.
- **After an application:** one follow-up, seven to ten days later, one paragraph. Then stop. Two follow-ups is a signal about you that you do not want to send.
- **After a rejection:** one short message to the person who referred you, saying what happened and thanking them. This is the highest-value email in the whole system, because it costs nothing and almost nobody sends it.
- **Twice a year:** a genuine update to the six to twelve people on the list. What you shipped, what you are curious about. No ask.

## Mentors, and what to bring them

A mentor is not a person who gives you a plan. They are a person who will tell you the truth about a specific situation, repeatedly. The way to get one is to be easy to mentor:

- Bring a decision, not a feeling. "Two offers, here is how I am weighing them" gets an answer; "I do not know what to do with my career" gets sympathy.
- Do the thing they suggested, then report what happened. Mentors invest in people who close loops.
- Respect the container: thirty minutes, an agenda, a follow-up note.

## Give first

The people who have the best networks are the ones who answer questions. Write up the fix. Review a stranger's pull request. Explain the thing you just learned, publicly, badly, and then improve it. Every one of those is a deposit in a system where you will eventually need a withdrawal, and it is also the only part of networking that is pleasant.

## Exercise

Write down six names: two people you have worked with, two you have met once, two you have never spoken to but whose work you know. Send one message today, of the three-sentence kind, to the person you would least expect to reply. Then put a recurring hour in the calendar, once a month, labelled "keep in touch", and spend it on two messages and one write-up.`,
  },
  {
    id: "cw-07",
    sources: ["google-hiring", "tech-resume", "ask-a-manager"],
    title: "Studying for the interview",
    minutes: 19,
    summary:
      "A four-week plan that replaces hoping: the story bank, derivations over memorisation, two recorded mocks, and the questions that decide the offer.",
    body: `Interview preparation fails in a specific way: people read broadly, feel familiar, and then cannot produce anything under pressure. The fix is not more reading. It is retrieval, under conditions that resemble the room.

## What is actually being measured

Across almost every technical loop, four things are scored:

- **Can you do the work?** A technical screen: a derivation, a code problem, a debugging scenario, a design question at your level.
- **Can you reason when you do not know?** The follow-up question after your first answer. This is where most loops are decided.
- **Can you communicate?** Whether the interviewer can follow your reasoning without interrupting.
- **Would I work with you?** The behavioural round, which is really a scope check dressed as a conversation.

Preparation should be allocated in roughly that proportion, which is not how most people allocate it.

## The four-week plan

One hour a day, plus one longer session at the weekend. The shape:

**Week one, inventory and stories.** Write the story bank (below). List every technical topic the posting names and mark each one: can explain, can derive, can use, cannot discuss. The "cannot discuss" list is the syllabus.

**Week two, derivations.** One per day, on paper, from a blank page. Not reading a derivation: reproducing it. Setup and hold, an RC transient, a sampling and aliasing argument, a voltage divider with loading, a correlation attack on a power trace, a K-map to a gate netlist, the cost of a modular exponentiation. If you cannot get from the question to the answer in ten minutes without notes, it is not learned.

**Week three, mocks.** Two recorded sessions, using the mock-interview mode in this app or a person. Record them. Watch them. What you will see: you explain too fast, you skip the step where you state your assumption, and you fill silences with apologies. All three are fixable in one pass.

**Week four, the loop itself.** One full-length mock at the level you are applying for. Re-read the story bank. Prepare the questions you will ask. Prepare the two sentences about money. Then stop, a day early, and sleep.

## The story bank

Six stories, written down, each with four fields: **the situation, the constraint, the decision, the result**. Write them once, then rehearse the two-minute version out loud.

The six that cover almost every behavioural question:

- **A thing you shipped** and what made it hard.
- **A failure**, ideally one with a number attached, and what changed afterwards.
- **A conflict** with a colleague or a team, and how it resolved.
- **A decision under incomplete information**, and how you bounded the risk.
- **A time you influenced without authority**, which is the senior and principal question.
- **A time you learned something fast** because the work demanded it.

Rehearsed stories are not lies. An unrehearsed story, in an interview, comes out in the wrong order and buries the result, which is the same as not having it.

## The technical round, at each level

- **Intern and early:** fundamentals you can derive. Why a decoupling capacitor, what a setup violation looks like on a scope, what happens on a stack overflow, how a bus arbiter decides. Answer with the mechanism, not the vocabulary.
- **Senior:** design and diagnosis. "This board resets randomly at 40 degrees" is a better question than any trivia, and the answer is a plan: what you would measure, in what order, and what each result would rule out. Say the plan out loud.
- **Principal and above:** ambiguity, trade-offs, and other people. Expect "we have to choose between these two architectures, what do you need to know", and expect the answer to include what you would do about the team, the schedule, and the failure mode.

In every case, the habit that scores highest is **narrating the reasoning**: state the assumption, state the plan, then execute. An interviewer who can follow you will forgive a wrong answer. One who cannot follow you cannot score you at all.

## Using the material in this app

- **Quizzes and exams** for retrieval, not reading. Mark them, then revisit the ones you got wrong in a week, not the same day.
- **Flashcards** for the facts that must be instant: register bits, protocol timings, formula constants. Spaced repetition, ten minutes a day.
- **Explain it back** for the concepts you think you know. Writing the explanation exposes the gap faster than any reread.
- **Mock interview** for the loop itself: five questions, scored as you go, with the gaps named.

## The take-home

If there is one, timebox it and say so in the README. A submission with a working test, a short README explaining the trade-offs you chose, and a note about what you would do with more time beats a more complete submission with no explanation. Do not spend forty hours on it; the signal they need arrives in the first six.

## The day before

- Re-read the story bank, once, out loud.
- Re-derive the two derivations you are least sure of.
- Read the posting and the company's recent public work, so your questions are specific.
- Prepare three questions to ask, and ask two. Good ones: what does the first ninety days look like, what is the hardest current problem on the team, how are decisions recorded. Bad ones: anything answered on their website.
- Do not learn a new topic. It will not stick and it costs confidence.

## Money, in two sentences

Know the band before you talk, from public data and from the recruiter's own first number, and say a range rather than a figure: "based on what I have seen for this level in this city, I am looking at the upper half of that range, and I care about the whole package". Never name a number first if you can avoid it, and never negotiate against yourself by lowering the range you just gave.

## Exercise

Write the six stories today, badly, in twenty minutes. Tomorrow, rehearse one out loud with a timer, and cut it to two minutes. Then book a mock for this week, before you feel ready, because feeling ready is not a milestone you will reach by reading.`,
  },
  {
    id: "cw-08",
    sources: ["ask-a-manager", "google-hiring"],
    title: "Succeeding once you are in",
    minutes: 16,
    summary:
      "The first ninety days, the brag document, scope as the promotion mechanism, writing as leverage, and how to leave well.",
    body: `Getting the job is the easy half. The people who plateau are rarely the least capable; they are the ones who never learned how scope, evidence and visibility actually work inside an organisation.

## The first ninety days

Three goals, in order:

- **Learn the system, not the codebase.** Where the requirements come from, who decides, what ships and when, which failure has hurt them most recently. Ask each of your new colleagues one question: what took you longest to understand here? The answers are the map.
- **Ship something small and real**, in the first month. Not the big thing; a bug, a test, a document. Shipping anything teaches you the release path, which is the thing that actually slows new people down.
- **Ask for a review of your own work early.** A code review from a senior engineer in week three is worth more than three weeks of reading, and it signals that you take feedback.

Write down everything you are told for the first month: names, acronyms, where things live. You will be embarrassed by the notes and grateful for them in month four.

## The brag document

Keep one file, private, updated weekly. Three columns: what I did, what happened, who noticed. Two lines a week is enough.

This is not vanity. It is the raw material for three things that all arrive with no notice: the self-review, the promotion packet, and the interview you take in two years when you have forgotten what you built. Memory is a bad archivist, and the details that make evidence persuasive (the number, the constraint, the name of the person who used it) are exactly the details that evaporate.

## Scope is the promotion mechanism

Every level is defined by the size of the thing you are trusted with, so the way to move up is to take on a larger boundary, not to do more of the same work faster. In practice:

- **Own a boundary, not a task.** A driver, an interface, a build, a test rig, a release. Then be the person who answers questions about it, including the questions nobody asked you.
- **Make the trade-off explicit in writing.** "We can have A or B, here is the cost of each, I recommend A because" is the sentence that separates engineers who are trusted with scope from engineers who are trusted with tickets.
- **Find the recurring pain and remove it.** The test that flakes, the bring-up step done by hand, the doc that is wrong. Fixing a recurring cost is leverage, and leverage is what the next level is made of.
- **Hand work off.** A senior engineer who has never delegated looks like an engineer who cannot be given a team.

## Writing is the leverage

Inside a company, the document is how a decision gets made and how you get credit for it. Four formats cover almost everything:

- **The one-page decision record:** context, options, recommendation, consequences, and what would change your mind. One page, or nobody reads it.
- **The incident write-up:** what happened, the timeline, the contributing causes, what changed. Blameless in tone and specific in content.
- **The proposal:** the problem, the cost of not solving it, the plan, the ask. The cost of not solving it is the part engineers skip and the part that gets funding.
- **The review:** what you checked and what you found. Reviews are how judgement becomes visible.

If you write one good decision record a month, you will be the person others quote, which is a more reliable route to senior than any amount of overtime.

## Reviews, and the promotion packet

- **Ask for the level definition**, in writing, from your manager, and keep asking until you have it. "What does the next level look like here" has a specific answer at most companies, and the answer is usually about scope and influence rather than output.
- **Self-review with evidence.** For each expected behaviour, one artefact: a shipped project, a document, a mentee, a number. Adjective-free.
- **Find a sponsor, not just a mentor.** A mentor advises you; a sponsor argues for you in the room where the decision is made. Sponsors appear when your work has already reached them, which is why the writing and the visible fixes matter.
- **Raise the conversation early and often.** Twice a year, explicitly: "I want to be at the next level within eighteen months, what is missing". Surprises at review time are a process failure, and usually yours.

## Saying no, and staying well

The sustainable version of ambition is a pace you can hold for years, which means being able to decline work without being difficult:

\`\`\`text
I can take this on, and it will push the bring-up test rig to
the week after next. Which do you want first?
\`\`\`

That is a no to the deadline, not to the person, and it makes the cost visible instead of absorbing it silently. Absorbing it silently is how people become both overloaded and invisible.

The signals worth acting on: you are the only person who can do several things; you have not learned anything in a quarter; you dread the stand-up; your brag document has been empty for a month. Any one of those is a conversation with your manager, and the earlier the better.

## Leaving well

- **Tell your manager before anyone else**, in person, and give the notice the contract asks for.
- **Write the handover**: what you own, where it lives, what is fragile, who to ask. A good handover is remembered for years and is the cheapest reputation you will ever buy.
- **Leave the documentation better than you found it.** The last two weeks are the only time you will ever have the patience to do it.
- **Keep the people.** The colleagues are the network from the previous lesson, and the one you will call in five years is usually the one you handed work to.

## Exercise

Open a file called brag.md today and add three lines: something you shipped, something that broke and what you changed, and someone you unblocked. Then ask your manager, in writing, for the definition of the next level. Those two actions, repeated for a year, do more than any course.`,
  },
];