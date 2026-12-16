// The other half of the interview. These are scored on the same four things as
// the technical questions, and the reference answers name what the interviewer
// is actually listening for.

export const SOFT_QUESTIONS = [
  {
    id: "s-01",
    area: "soft",
    levels: ["intern", "early", "senior", "staff"],
    q: "Tell me about a time you disagreed with a senior engineer. What happened?",
    why: "They are not testing whether you were right. They are testing whether you can hold a technical position without either folding or escalating, and whether you separate the argument from the person.",
    answer: `Pick a real disagreement, state both positions in one sentence each, then show the resolution mechanism.

1. **The disagreement.** "The lead wanted to keep the watchdog serviced from the main loop; I thought it should be serviced only from the state machine's healthy path, because the loop still ran when the state machine had hung."
2. **What you did.** "I wrote the failure case as a test: I forced the state machine into a stall and showed the watchdog being petted anyway. That took an hour and made it a fact rather than an opinion."
3. **How it landed.** "He changed his mind on the mechanism, and I changed mine on the timeout: his 2 s was better than my 500 ms for the flash-write path."
4. **What you took from it.** "Disagreements about behaviour are cheap to settle with a test; disagreements about taste are not worth having."

What they are listening for: you argued with evidence, you stayed on the technical question, you conceded something, and the relationship survived. "I was right and he was wrong" fails even when it is true.`,
    follow: [
      "What would you have done if he had overruled you?",
      "Did the test stay in the suite?",
    ],
    trap: "A story where you were right about everything. It reads as either fiction or inflexibility.",
  },
  {
    id: "s-02",
    area: "soft",
    levels: ["intern", "early", "senior", "staff"],
    q: "Tell me about feedback that was hard to hear. What did you do with it?",
    why: "They want to know whether criticism reaches you or bounces off. Engineers who cannot take feedback need a manager in the loop for every review, which is a cost.",
    answer: `The structure is: the feedback, why it stung, what you changed, what you noticed afterwards.

- **The feedback.** "My review comments were being read as dismissive. I had written 'this is wrong, use X' with no reasoning, in about forty comments."
- **Why it mattered.** "A junior on the team stopped asking me questions, which I only learned later. The comments were accurate and the delivery was costing the team."
- **What changed.** "I started writing the reason first and the suggestion second, and asking a question when I was not sure it was a defect. It made my reviews slower and shorter."
- **The evidence it worked.** "Two people started pushing back in reviews instead of quietly complying, which was the actual goal."

Name the specific behaviour and the specific change. "I learned to communicate better" is not a change anyone can verify, and it is the answer that makes an interviewer write "low self-awareness".`,
    follow: ["Who gave you that feedback, and did you tell them what you did with it?"],
    trap: "Feedback that turns out to be wrong. Even if it was, the answer is what you checked, not how you were misjudged.",
  },
  {
    id: "s-03",
    area: "soft",
    levels: ["early", "senior", "staff"],
    q: "You shipped a bug that reached customers. Walk me through it.",
    why: "Ownership under failure. They want the sequence: detect, contain, communicate, fix, prevent. Candidates who skip containment and go straight to the fix are describing debugging, not ownership.",
    answer: `Four beats, in this order, because this is the order it happens in.

1. **What broke, and how you found out.** "A firmware update bricked about 200 units in the field. We found out from support tickets two days later, which was itself the first failure."
2. **Containment before diagnosis.** "We stopped the rollout, pulled the update channel, and published a recovery procedure. We did not know the cause yet and that was fine."
3. **Communication.** "I wrote the customer-facing note and the internal one. The rule I used: what we know, what we do not know, when we will next update. No estimate we could not hold."
4. **Cause, fix, prevention.** "A flash write without a verify on a page that was marginal at low temperature. The fix was the verify; the prevention was a low-temperature soak in the release gate and a canary group at 5% before 100%."

The part interviewers mark highest: you name the process failure, not just the code failure.`,
    follow: ["What did the customer note say, in one sentence?", "What would you do differently in the first hour?"],
    trap: "Blaming a colleague, a vendor or a compiler. Even when true, it reads as a person who will do it again.",
  },
  {
    id: "s-04",
    area: "soft",
    levels: ["intern", "early", "senior", "staff"],
    q: "A project you were on was going to miss its date. What did you do?",
    why: "They are testing whether you can cut scope instead of quality, and whether you raise it early. Silent slipping is the failure mode this question exists to catch.",
    answer: `The answer is a decision, not a description of working harder.

- **Raise it early and with numbers.** "Three weeks before the date I could show the remaining work at the current rate: 11 days of bring-up left, 4 available. That is a conversation, not a confession."
- **Bring options, each with a cost.** "Ship the driver with two of five modes; slip two weeks and ship complete; add a second engineer, which costs someone else's project a week."
- **Name the recommendation.** "I recommended the reduced scope, because the two missing modes were used by one customer and the date was a contractual demo."
- **Record the decision.** "It went in the risk log with the date and who agreed, so the trade was visible later instead of looking like an oversight."

The strongest version of this answer names what you would have cut first and why, and admits what you had already tried. "We all worked weekends and made it" is not an answer to a scheduling question.`,
    follow: ["What did you cut?", "Who did you have to tell, and how did they take it?"],
    trap: "Heroics. It tells them you will hide a slipping schedule until it is unrecoverable.",
  },
  {
    id: "s-05",
    area: "soft",
    levels: ["early", "senior", "staff"],
    q: "You are handed a task with no specification. What do you do first?",
    why: "Ambiguity tolerance. They are watching whether you invent requirements silently or surface them cheaply. Both extremes fail: paralysis, and building the wrong thing confidently.",
    answer: `Three moves, in order, and each one is cheap.

1. **Write the spec you think you were given.** Half a page: the goal, the constraints you know, the interfaces, and what "done" means. Ambiguity is usually in the last part.
2. **Mark the assumptions you cannot verify and send them to the person who can.** "I am assuming the sensor is sampled at 1 kHz and the host polls over I2C; if either is wrong the buffer sizing changes." One message, not a meeting.
3. **Build the thinnest end-to-end version first.** A path from input to output that runs, even if it only handles one case. It converts the argument into something they can react to, which resolves more ambiguity than any question.

Then say what you would have done if nobody answered: pick the reversible option, write down the assumption, and keep going. Waiting is a decision too, and it is usually the expensive one.`,
    follow: ["What do you do when nobody answers?", "How do you record the assumption?"],
    trap: "Waiting for a spec, or writing one in isolation and treating it as agreed.",
  },
  {
    id: "s-06",
    area: "soft",
    levels: ["senior", "staff"],
    q: "How do you say no to a request from someone senior?",
    why: "At senior level the work is triage. They want to hear that a no is a trade made explicit, not a refusal or a silent yes that fails later.",
    answer: `Never "no". Always "not this, unless that".

- **Restate the request and its real cost.** "You want the extra diagnostic over UART. That is about three days including the protocol and the host-side parser."
- **Name what it displaces, concretely.** "Those three days are the same three as the calibration fix that is currently blocking the production line."
- **Offer the options.** "I can do it after the calibration fix, which is two weeks; or now, and calibration slips two weeks; or a stripped version now, read-only with no parser, for a day."
- **Let them choose, and record the choice.** The decision belongs to whoever owns both consequences. Your job is to make the consequences visible, not to absorb them silently.

The failure mode this replaces is the quiet yes: you agree, everything slips, and nobody can reconstruct why. A no that names the trade is a service; a yes that hides it is a debt.`,
    follow: ["What if they choose the thing you think is wrong?", "How do you record it?"],
    trap: "Either a flat refusal with no alternative, or agreeing to everything. Both are the same failure of visibility.",
  },
  {
    id: "s-07",
    area: "soft",
    levels: ["early", "senior", "staff"],
    q: "Explain a technical risk to someone who is not an engineer.",
    why: "Communication is a scored category and this is the direct test of it. They are listening for the analogy, the consequence, and the absence of jargon.",
    answer: `Pick a real one and use this shape: what it is, what happens if it happens, how likely, what it costs to remove.

- **What it is, without the words.** "The device can be made to skip a security check by briefly starving its power supply. The attacker needs the device in their hands for about an hour."
- **The consequence.** "Whoever does it can read the firmware and the keys stored on the chip, and then clone the product."
- **The likelihood.** "It takes equipment worth a few thousand dollars and it has been published against similar chips, so it is a matter of effort, not skill."
- **The options, priced.** "A newer chip with on-die monitoring removes most of it and adds about two dollars per unit; a software change reduces the window but does not close it."

Then stop talking. The most common failure is continuing into the mechanism, which re-opens the question you just answered. A non-technical listener needs the decision, not the physics.`,
    follow: ["What did they decide?", "What did you leave out, deliberately?"],
    trap: "Jargon with a light apology attached. If they have to ask what a term means, the answer failed.",
  },
  {
    id: "s-08",
    area: "soft",
    levels: ["senior", "staff"],
    q: "Tell me about changing a decision you had no authority over.",
    why: "Influence without hierarchy is the staff-level skill. They want the mechanism: data, a small experiment, an ally, and a cheap path to being wrong.",
    answer: `The mechanism matters more than the outcome.

- **The decision.** "The team had chosen to keep a blocking delay in the boot path because it had always worked. I thought it was the cause of a rare failure on fast power cycles."
- **Make it cheap to be wrong.** "I did not argue. I instrumented the delay and collected 40 power cycles, and the failure correlated with the delay being cut short by the reset supervisor."
- **Bring the smallest possible proposal.** "Not 'rewrite the boot path': 'replace the delay with a poll on the ready bit, five lines, behind a flag'. A small change is easy to accept and easy to revert."
- **Give the credit to the team.** "The owner of that code made the change and wrote it up, because he had to defend it after I moved on. That is what made it stick."

What interviewers score: you used evidence rather than escalation, you kept the change reversible, and the other person could own it.`,
    follow: ["What if the data had gone the other way?", "Who did you need on your side?"],
    trap: "Going to a manager to win. It works once and costs you every future argument.",
  },
  {
    id: "s-09",
    area: "soft",
    levels: ["senior", "staff"],
    q: "How do you bring someone up to speed on something you know well?",
    why: "Mentoring is a proxy for whether you can make a team faster instead of being the only person who can do the thing. The answer should show a method, not goodwill.",
    answer: `A method, with evidence.

- **Start from the task, not the theory.** "I gave him one real bug in the power path rather than the architecture document. The document made sense after the bug, never before."
- **Make the invisible visible.** "I sat with him for the first capture and said out loud what I was looking at and why I moved the probe. The narration is the teaching; the result is not."
- **Give the smallest whole thing.** "A complete loop he could close alone: measure, change, measure, write it up. Nothing that required me to be present at the end."
- **Set a bar that is not mine.** "The test was whether he could explain the finding to someone else, not whether he did it my way. He did it differently and faster."
- **Hand over the ownership, publicly.** "The write-up went out with his name, and I stopped being the person asked about that subsystem."

The failure mode is the indispensable expert. If you cannot be replaced on a topic, you cannot be promoted off it.`,
    follow: ["What did he get wrong that you let him get wrong?", "How long did it take?"],
    trap: "Explaining that you are patient and enjoy helping. That is a trait, not a method.",
  },
  {
    id: "s-10",
    area: "soft",
    levels: ["intern", "early", "senior"],
    q: "Two things needed you at once. How did you choose?",
    why: "Prioritisation. They want a criterion, applied, and the communication that went with it. A candidate with no criterion will be re-triaged by their manager every week.",
    answer: `Name the criterion, then apply it, then say who you told.

- **The collision.** "A customer escalation on a unit that would not boot, and a release gate I was the only one who could sign."
- **The criterion.** "Irreversible and time-boxed beats important and flexible. The customer had a production line stopped; the release gate could move a day at the cost of one person's schedule."
- **The action.** "I took the escalation, and sent the release owner a message with the two options and my recommendation before I started, not after."
- **The cost, stated.** "The release went out a day late. That was the trade, and it was visible to everyone affected."

The scored part is that you had a rule and you surfaced the consequence. "I just worked on both" is the answer of someone who will burn out and take a project with them.`,
    follow: ["What if both had been irreversible?", "Who did you tell, and when?"],
    trap: "Claiming you did both. It reads as either a fabrication or a person who cannot say no.",
  },
  {
    id: "s-11",
    area: "soft",
    levels: ["early", "senior", "staff"],
    q: "You were wrong in a technical argument. What happened?",
    why: "Intellectual honesty. This is the question that separates a person who can be corrected from one who cannot, and it is asked more often than candidates expect.",
    answer: `Choose one where the cost was real and you changed position.

- **The claim.** "I argued the timing failure was the flash write, and pushed for a rewrite of the driver's write path."
- **What changed your mind.** "A colleague asked me to show the failure with the flash disabled. It still failed, which took ten minutes and demolished my theory."
- **What you did next.** "I said so in the thread, in one line, and then we found the real cause in the reset supervisor's hold time. I wrote the note that closed the original theory out."
- **The cost you accepted.** "Two days of my work had gone into a path that was not the bug, and I said that out loud too."

The interviewer is checking one thing: can you be corrected by evidence in public, cheaply. A candidate who cannot name a time they were wrong is either unusually lucky or not paying attention, and they will assume the second.`,
    follow: ["Did anyone push back on you afterwards?", "How do you avoid that class of wrong theory?"],
    trap: "A story where you were only partly wrong, or where being wrong was someone else's fault.",
  },
  {
    id: "s-12",
    area: "soft",
    levels: ["intern", "early", "senior", "staff"],
    q: "Why are you leaving your current role, and what do you need from the next one?",
    why: "They are checking for a story that will repeat, and whether you know what you want. Someone who left because of a person will leave for a person again.",
    answer: `Two sentences of reason, one of need, and no blame.

- **The reason, structural.** "The team's work moved from bring-up to maintenance. The interesting problems now are process problems, and I want to be on a board that fails in new ways."
- **The need, specific.** "I want to own a subsystem end to end, including the part where it is measured and signed off, not just the part where it is written."
- **The evidence you did your homework.** "Your team publishes the fault-injection results, which tells me the work includes the measurement, not just the fix."
- **No criticism of people.** "My manager has been good to me; this is about the shape of the work, not the room."

Interviewers mark down vagueness ("looking for a new challenge") and mark up specificity. They also listen for what you are avoiding, because whatever you avoid now will be the reason you leave here.`,
    follow: ["What would make you stay?", "What do you need from a manager?"],
    trap: "Criticising a manager or a colleague. However justified, it predicts the next exit.",
  },
];