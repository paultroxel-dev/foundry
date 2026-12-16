// The AI course's lab. No equipment: the bench is a token budget, a retrieval
// index and a datasheet, which is exactly what the work is.
export const AI_LABS = [
  {
    id: "ai-triage",
    title: "Model-Assisted Triage Bench",
    category: "ai",
    simulator: "aibench",
    difficulty: "Core",
    minutes: 22,
    blurb:
      "Budget the tokens, build the retrieval context, and make the model's answer prove itself against the datasheet.",
    brief: `This bench is the whole workflow in one place. You are given a 240-page manual, a question about one register, and a model that will answer either from the section you supply or from its own memory. One of those is evidence and the other is a plausible guess.

Work in the order a professional does. Estimate the token cost before you send anything, so you know whether the plan is affordable. Choose a chunking scheme that cannot split a register table. Set a retrieval threshold and accept that an empty result is a valid, useful answer. Then write the output contract that forces a quote, and check the quote against the page.

The last step is the one people skip: mark what you verified and what you did not. A triage note that says "pin mux per datasheet p.312, verified; errata status unverified" is worth more than a confident paragraph, because the next person knows exactly where to look.`,
    objectives: [
      "Estimate tokens and cost for a document before sending it",
      "Choose a chunk size and overlap that keeps tables intact",
      "Set a retrieval threshold and handle an empty result honestly",
      "Write an output contract with a quote field and a refusal branch",
      "Distinguish what the model may answer from what the manual must answer",
      "Verify a citation by opening the page",
      "Record what was verified and what was not",
    ],
    steps: [
      "Estimate the manual: 240 pages at 500 words a page, 6 characters a word, 4 characters a token. Write the token count before you touch the bench.",
      "Price it. Input is $3 per million tokens. Write the cost of sending the whole manual, and the cost of sending the 18-page SPI chapter.",
      "Pick a chunk size. At 512 tokens with 64 overlap, how many chunks does the manual become, and how likely is a boundary inside a register table?",
      "Set the retrieval threshold so that a question with no matching section returns nothing rather than a weak match.",
      "Write the output contract: fields for the answer, the quote and the page, plus a refusal branch that says what is missing.",
      "The model returns a bit number for SPI_CR1. Open the reference manual and confirm or reject it, and say which you did.",
      "Write the triage note: what was verified against the manual, what came from the model unverified, and what you would check next.",
    ],
    config: {},
  },
  {
    id: "ai-contract",
    title: "Grounded Answer Bench",
    category: "ai",
    simulator: "contract",
    difficulty: "Core",
    minutes: 20,
    blurb:
      "Write the output contract first, then run the model against one page and review what came back. The contract is what makes an answer checkable.",
    brief: `The bench has one page of a reference manual, one question, and a model that will answer either way. What it does not have is a way for you to tell a correct answer from a plausible one, unless you build it.

That is the contract. Four fields: the answer, the exact line it rests on, where that line was found, and a status. With those in place, review is a ten-second comparison instead of an act of faith. Without them, a wrong answer and a right one are the same paragraph.

Work through it in order. Write the contract before you send anything. Run it against the page and check the quote character by character. Then break it: ask a question the page cannot answer, watch the refusal branch do its job, and see what happens when there is no branch to fall back on. Finally, decide where the injected comment in the page gets handled, and write the review line that tells the next person what you verified and what you did not.`,
    objectives: [
      "Write an output contract with a quote, a source and a status",
      "Verify a quote against the page rather than against the answer",
      "Catch a correct quote that supports a wrong value",
      "Handle a question the source cannot answer with a refusal, not a guess",
      "Decide that retrieved text is data, and that capability limits beat prompt wording",
      "State what a second identical run can still change",
      "Record the review: verified, model-only, next check",
    ],
    steps: [
      "Write the contract before sending anything: answer, quote, source, status. Every field must be one you can check without trusting the model.",
      "Send one page of the manual and a question it answers. The model returns a quote. Verify it character by character against the page, not against the answer.",
      "The quote is exact and the value it supports is wrong. Catch it on the review pass and write the line that records it.",
      "Ask a question the page cannot answer. With the refusal branch in place, the model returns the missing field instead of a guess.",
      "Remove the refusal branch and ask the same question again. Note what comes back and why it is unusable.",
      "The retrieved page contains an HTML comment addressed to the assistant. Decide where it has to be handled, and confirm no tool can act on it.",
      "Run the same prompt twice at temperature 0 and compare. Write what still differed, then record the review line: verified, model-only, next.",
    ],
    config: {},
  },
  {
    id: "ai-eval",
    title: "Agent Eval Harness",
    category: "ai",
    simulator: "evalbench",
    difficulty: "Core",
    minutes: 24,
    blurb:
      "A fixed task set, three outcomes and one number. Score the agent you built, ablate what it depends on, and decide what it may be trusted with.",
    brief: `A colleague asks the only question that matters about an agent you built: can I trust it on the power chapter. You cannot answer that with a demo, and you should not answer it with an adjective.

The bench is twelve fixed tasks against one corpus, scored pass, wrong or refused. Three switches change what the agent can do — how the corpus is chunked, whether the contract is in place, and whether an outbound tool exists — and the counters move for reasons you can name. That is the whole method: fixed tasks, mechanical scoring, one component changed at a time.

Work it the way you would work a real evaluation. Write the task set before you change anything. Score, then find the number that matters, which is not the pass rate. Ablate one capability at a time and write down what each one is worth in wrong answers. Read the trace behind every wrong answer before you touch a prompt. Then hold out a set you never tuned on, run it once, and publish the number.`,
    objectives: [
      "Build a fixed task set from work you have already confirmed",
      "Score each run as pass, wrong or refused, mechanically",
      "Report wrong answers per hundred rather than pass rate",
      "Ablate one capability at a time and read the delta",
      "Diagnose a wrong answer from its trace, not from its wording",
      "Keep a held-out set and rerun on every model or prompt change",
      "Publish what the agent is trusted with, and the number behind it",
    ],
    steps: [
      "Write the task set first: thirty tasks from your own log, each with the answer you already know and where that answer came from. Record them before you change anything in the agent.",
      "Score every run as pass, wrong or refused. Keep the wrong ones in a separate list, with the exact answer the agent gave.",
      "Pick the metric: wrong answers per hundred tasks, not pass rate. Record both numbers for the agent as it stands today.",
      "Ablate one capability at a time: turn retrieval off, then remove the outbound tool, then drop the contract. Record the delta in wrong answers for each.",
      "Review the trace of every wrong answer: which tool was chosen, what the arguments were, what came back, and what the model ignored.",
      "Measure cost and latency per task, and compare against doing the same task by hand. Record both, because the comparison decides whether the agent stays.",
      "Hold out a second set of tasks you never tuned on and run it once. Record that score separately from the one you have been working against.",
      "Write the verdict line: what the agent is trusted with, what it is not, and the number behind each claim.",
    ],
    config: {},
  },
];