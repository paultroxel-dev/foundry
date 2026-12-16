// Prelab and measurement table for the AI triage bench.
export const LAB_EXTRAS_AI = {
  "ai-triage": {
    diagram: "spi",
    prelab: `### What this bench is actually testing

A model is a text continuation engine with a very good memory of the public internet. Two consequences follow, and they organise everything here.

First, **anything it can plausibly continue, it will**. A register bit layout is plausible text, so it gets written whether or not it is right. The answer looks the same either way, which is why confidence is worthless as evidence.

Second, **anything you supply, it can use**. That is the useful half: retrieval turns the task from "remember the datasheet" into "read these three paragraphs and answer from them". The model stops being an oracle and starts being a reader, which is a job it is good at.

### The arithmetic that decides the design

Tokens are roughly four characters. A page of prose is about 500 words, 3 000 characters, 750 tokens. That makes a 240-page manual 180 000 tokens, and at $3 per million input tokens, $0.54 per question. Six questions is $3.24 to answer something a search box answers for nothing.

Cost is the smaller problem. Long contexts are not attended uniformly, so a whole manual in the prompt actively degrades the answer compared with the eighteen pages that matter. **Retrieval is a quality technique that happens to save money**, not the other way round.

### Chunking is where it succeeds or fails

Fixed 512-token chunks cut at an arbitrary point. A register table is a header row plus rows, so a boundary leaves rows in one chunk whose meaning was in the previous one, and the retrieved text is confidently wrong. Split on structure instead: one chunk per heading, one per table, never across a table, with the section title and register name prepended to every chunk.

### The refusal is part of the contract

If retrieval returns nothing above threshold, the correct output is *what is missing*, not the model's best guess. Write that branch into the schema. A refusal is a visible, cheap failure; a confident wrong bit is an invisible, expensive one.

### What to record

Every claim in the triage note gets one of three states: verified against a page, model-only, or checked on the bench. Anything you cannot put in one of those boxes is not a finding.`,
    measurements: [
      { label: "Manual tokens (240 pages)", unit: "tokens" },
      { label: "Cost of the whole manual at $3/M", unit: "USD" },
      { label: "Chunks at 512/64 overlap", unit: "count" },
      { label: "Retrieval score of the correct chunk", unit: "0-1" },
      { label: "Chosen threshold", unit: "0-1" },
      { label: "Claims verified against the manual", unit: "count" },
    ],
  },
  "ai-contract": {
    prelab: `### The problem a contract solves

A language model returns prose. Prose cannot be checked in ten seconds, and the work you are doing is full of values that are wrong in a way that reads correctly: a bit position one field over, a prescaler index treated as a divider, an errata that invalidates the whole write.

A contract turns prose into claims. Ask for the answer, the exact line it rests on, and where that line lives, and the review becomes a comparison between two short strings. **The quote is the feature.** Everything else in the schema exists to point at it.

### Review is a separate pass, on purpose

Never check an answer by re-reading the answer. Read the quote against the page. The failure this catches is the common one: an accurate quote followed by a wrong reading of it. The model did the retrieval correctly and the interpretation incorrectly, and only the comparison catches that.

A quote that is a paraphrase is not a quote. If it cannot be found verbatim on the page, the citation proves nothing and the status is unverified, however confident the surrounding sentence is.

### Silence needs a branch

If the page does not contain the field, the correct output is the name of the missing field, not the closest guess. Write that branch into the schema and test it by asking something the page cannot answer. A refusal is visible and cheap. A confident invention is invisible until it is on a bench.

### Where injections are actually handled

Retrieved text is data. It arrives in the same string as your instructions, which is why a comment in a wiki page can read as an order. Two defences, in this order: **the tool set**, because an agent that cannot send anything anywhere cannot be talked into it, and **the boundary**, because retrieved content is quoted to the model as material rather than concatenated as instruction. Prompt wording comes third, and only as a third.

### Temperature 0 is not a determinism guarantee

The same prompt twice can still return the same facts in a different order, or with the sentence rebuilt. Parse by field name, compare the quote and the value, and never diff the whole response.`,
    measurements: [
      { label: "Fields in the contract", unit: "count" },
      { label: "Quote characters checked against the page", unit: "count" },
      { label: "Questions the page could not answer", unit: "count" },
      { label: "Refusals returned by the branch", unit: "count" },
      { label: "Runs at temperature 0", unit: "count" },
      { label: "Claims left model-only", unit: "count" },
    ],
  },
  "ai-eval": {
    prelab: `### An eval is two things

A fixed task set and a scoring rule. Everything else — dashboards, leaderboards, benchmark names — is decoration around those two. If you cannot say what the tasks are and how a run is scored, you do not have an evaluation, you have an impression.

The question that starts it is always the same: *can I trust it on this part of the work*. That question has an answer, and the answer is a number with a denominator.

### The three outcomes

Every run lands in one of three boxes.

- **Pass.** The answer matches what you know to be right.
- **Wrong.** A definite answer that is not right.
- **Refused.** No answer, with the missing piece named.

Pass rate is the number people report and it is the least useful of the three. A refusal is visible, cheap and recoverable: you go and look it up. A wrong answer is invisible until it is in a report, and it costs more than every refusal combined. **Wrong answers per hundred tasks is the number to minimise**, and a contract that converts a wrong answer into a refusal is an improvement even though the pass rate does not move.

### Build the set from your own log

The tasks come from questions you actually asked, artifacts you actually had, and answers you actually confirmed on the bench. Three rules:

1. **Known answer, known source.** If you cannot say where the right answer came from, it is not a task, it is an opinion.
2. **Include tasks the corpus cannot answer.** Otherwise you are measuring recall, not honesty, and invention goes unmeasured.
3. **Category each task** — exact lookup, paraphrase, multi-section assembly, absent from corpus — so a score can be read per category rather than as one average that hides everything.

### Ablation is where the value is

A score on its own tells you whether to ship. Ablation tells you what to keep. Run the same set with one component removed at a time: retrieval, the contract, an outbound tool, the bigger model. Each delta is that component's worth in wrong answers.

Anything whose removal changes nothing is a component you can delete. That is the cheapest maintenance decision available to you, and most people never make it because they never ran the ablation.

### Read the trace, not the sentence

A wrong answer is a bug report with a recording attached. The cause is almost never in the final sentence. It is in a table cut by a chunk boundary, an argument the schema allowed, an observation truncated before the field that mattered, or an errata retrieval never surfaced. Fix the cause, rerun the whole set, and never tune on a single task.

### Regression and publication

Version the task set beside the harness and rerun on every change to the prompt, the model, the chunking or the tool schema. Hosted models change under you; a pinned version is testable and "latest" tests you.

Publish the number: pass, wrong and refused per category, cost and latency per task, the tasks that fail, the failure modes you already know. "It works well" is not a finding, and a colleague cannot act on it.`,
    measurements: [
      { label: "Tasks in the fixed set", unit: "count" },
      { label: "Passed", unit: "count" },
      { label: "Wrong", unit: "count" },
      { label: "Refused", unit: "count" },
      { label: "Wrong per hundred tasks", unit: "count" },
      { label: "Cost per task", unit: "USD" },
      { label: "Trace steps per task", unit: "count" },
      { label: "Held-out set score", unit: "%" },
    ],
  },
};