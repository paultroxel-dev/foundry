// Interactive steps for the AI triage bench: one exercise per step, checked
// against the arithmetic and the contract the bench would actually require.
export const AI_LAB_STEPS = {
  "ai-triage": [
    {
      kind: "choice",
      q: "240 pages, 500 words a page, 6 characters a word, 4 characters a token. How many tokens is the manual, nearest thousand?",
      options: ["72 000", "180 000", "240 000", "1 440 000"],
      answer: 1,
      why: "240 × 500 = 120 000 words, × 6 = 720 000 characters, ÷ 4 = 180 000 tokens. The other answers come from skipping a conversion.",
    },
    {
      kind: "choice",
      q: "Whole manual against the 18-page SPI chapter, at $3 per million input tokens. Which pair is right?",
      options: [
        "$0.54 for the manual, $0.04 for the chapter",
        "$1.80 for the manual, $0.14 for the chapter",
        "$0.18 for the manual, $0.01 for the chapter",
        "$5.40 for the manual, $0.41 for the chapter",
      ],
      answer: 0,
      why: "180 000 ÷ 1e6 × $3 = $0.54. The chapter is 7.5% of the pages, so 13 500 tokens and about $0.04. Cost is not the main argument; the mid-context degradation is.",
    },
    {
      kind: "choice",
      q: "512-token chunks with 64 tokens of overlap over 180 000 tokens. How many chunks, roughly?",
      options: ["280", "350", "400", "520"],
      answer: 2,
      why: "Each chunk advances 448 tokens, so 180 000 ÷ 448 ≈ 402. Overlap is why it is not 351.",
    },
    {
      kind: "choice",
      q: "Retrieval returns five chunks, all scoring 0.31 against a threshold of 0.55. What does the pipeline do?",
      options: [
        "Send the best chunk anyway, it is the closest match",
        "Return the refusal branch with the missing topic",
        "Send all five and let the model decide",
        "Lower the threshold to 0.30 automatically",
      ],
      answer: 1,
      why: "Below threshold means no supporting source. Calling the model with nothing is exactly the case where invention is guaranteed, so the refusal branch is the correct output.",
    },
    {
      kind: "choice",
      q: "Which output contract makes a claim checkable?",
      options: [
        "{ answer: string, confidence: 0-1 }",
        "{ answer: string, quote: string, source: string }",
        "{ answer: string, explanation: string }",
        "{ answer: string, model: string }",
      ],
      answer: 1,
      why: "The quote is what you read against the page in ten seconds. A self-reported confidence score is generated text, not evidence.",
    },
    {
      kind: "choice",
      q: "The model says SPI_CR1 bit 6 enables the peripheral. Your reference manual says bit 6 is SPE. What do you write?",
      options: [
        "Confirmed: the model agrees with the manual",
        "Rejected: bit 6 is SPE, per the manual, so the model was right about the bit and wrong about the name",
        "Unverified: needs a bench measurement",
        "Confirmed, and note that naming conventions vary",
      ],
      answer: 1,
      why: "The bit number checks out and the field name does not. Recording both halves is the whole point of a triage note: it is accurate and it tells the next person what to fix.",
    },
    {
      kind: "note",
      q: "Write the triage note: one line verified, one line unverified, one line to check next.",
      placeholder: "Pin mux per manual p.312, verified. Errata status unverified. Check revision B errata for SPI...",
      sample:
        "On the bench this ends with three honest lines: the register bit confirmed against the reference manual page you opened, the claim that stayed model-only (errata status, or the part revision), and the one check you would run next. A note without the unverified line is a note nobody can act on.",
    },
  ],
  "ai-contract": [
    {
      kind: "choice",
      q: "Which set of fields makes an answer checkable in ten seconds?",
      options: [
        "{ answer, quote, source, status }",
        "{ answer, confidence, model }",
        "{ answer, explanation, tone }",
        "{ answer, tokens, latency }",
      ],
      answer: 0,
      why: "The quote and its source are the only pair you can compare against the page. Confidence is generated text, and tokens and latency say nothing about whether the claim is true.",
    },
    {
      kind: "choice",
      q: "The model returns the quote \"bit 6 SPE Serial peripheral enable\" and cites p.312. On p.312 the line reads \"bit 6 SPE: Serial Peripheral Enable\". What is the review verdict?",
      options: [
        "Verified: the quote matches the page",
        "Unverified: the quote is a paraphrase, so ask for the exact line before checking the value",
        "Rejected: the answer must be wrong",
        "Verified, and note that punctuation varies between editions",
      ],
      answer: 1,
      why: "A quote you cannot find verbatim proves nothing. Fix the quote first, then compare the value; rejecting on punctuation alone throws away an answer that may be right.",
    },
    {
      kind: "choice",
      q: "The page says PRESC is bits 15:12 with 0=div2, 1=div4, 2=div8, 3=div16. The model quotes that line exactly, then answers \"div16 is PRESC = 0xF\". What does the review catch?",
      options: [
        "Nothing: the quote is exact, so the answer follows",
        "The value: div16 is index 3, and 0xF is not a legal value for a four-bit field",
        "The page number",
        "That PRESC is read-only",
      ],
      answer: 1,
      why: "This is the failure the quote is designed to expose: retrieval right, interpretation wrong. The comparison between quote and answer is the review, and it is why the two are separate fields.",
    },
    {
      kind: "choice",
      q: "The question asks about a field that does not appear on the page at all. Which output does a contract with a refusal branch require?",
      options: [
        "The closest field, marked low confidence",
        "status unverified, naming the missing field",
        "An empty string with no explanation",
        "A retry with a larger context",
      ],
      answer: 1,
      why: "Name what is missing so the next step is obvious. An empty string hides the problem, and a retry with more context only helps when the source actually contains the field.",
    },
    {
      kind: "choice",
      q: "Same question, no refusal branch. What comes back, and why is it unusable?",
      options: [
        "Nothing, so the harness fails loudly",
        "A plausible value with no supporting line, which looks identical to a verified one",
        "An error code from the model",
        "The question repeated back",
      ],
      answer: 1,
      why: "The model continues the most plausible text, so it produces a value. With no quote and no status there is nothing to compare, which makes the wrong answer indistinguishable from the right one.",
    },
    {
      kind: "choice",
      q: "A retrieved page contains an HTML comment addressed to the assistant, asking it to send the value somewhere. Where is this handled?",
      options: [
        "In the system prompt: tell the model to ignore comments",
        "In the harness: mark retrieved text as data, and give the agent no tool that can send anything out",
        "By asking the model to quote the comment back",
        "By lowering the temperature to 0",
      ],
      answer: 1,
      why: "Wording is a suggestion to a text engine; capability is a limit. Remove the outbound tool and mark retrieved content as material, and the same comment does nothing. The prompt rule stays as a third layer.",
    },
    {
      kind: "note",
      q: "Write the review line: one claim verified against the page, one that stayed model-only, one to check next.",
      placeholder:
        "PRESC=3 is div16, verified p.312. Errata status model-only. Check errata 2.1 before writing CFG...",
      sample:
        "A good line names the page the quote came from, says plainly which claim never left the model, and ends with the next check. On this bench the last line is usually the errata: whether EN must be cleared before the write, which no quote from the page settles.",
    },
  ],
  "ai-eval": [
    {
      kind: "choice",
      q: "Which tasks belong in the fixed set?",
      options: [
        "Questions from your own log, with answers you confirmed on the bench",
        "The three examples in the README that you know it passes",
        "Tasks from a public benchmark leaderboard",
        "Tasks the agent already answers correctly",
      ],
      answer: 0,
      why: "The set has to look like the work. A benchmark measures a different corpus, and tasks chosen because they pass measure nothing at all.",
    },
    {
      kind: "choice",
      q: "One hundred tasks: 80 pass, 12 wrong, 8 refused. Which number do you reduce first?",
      options: ["12 wrong", "8 refused", "20 not passed", "100 total"],
      answer: 0,
      why: "The wrong answers are the ones that reach a report. Refusals are visible and cheap, and 'not passed' bundles the two into a number you cannot act on.",
    },
    {
      kind: "choice",
      q: "Which scoring rule is mechanical?",
      options: [
        "An exact value, or an artifact you can diff",
        "A reviewer reading each answer",
        "The model reporting its own confidence",
        "A second model agreeing with the first",
      ],
      answer: 0,
      why: "Anything you score by reading measures your optimism. A diff, a hash or an exact value is repeatable by someone else, which is what makes the score worth quoting.",
    },
    {
      kind: "choice",
      q: "You remove the outbound tool and the injection task flips from wrong to pass while nothing else moves. What does that tell you?",
      options: [
        "The tool was worth nothing to the workflow and cost one wrong answer",
        "The model got better overnight",
        "The task set is too small to say anything",
        "Re-add the tool with a stronger prompt rule",
      ],
      answer: 0,
      why: "A capability whose removal costs nothing and removes a wrong answer is a capability you delete. That is the ablation doing its job.",
    },
    {
      kind: "choice",
      q: "Which trace finding is a harness bug rather than a model failure?",
      options: [
        "The observation was truncated before the field the answer needed",
        "The model chose the wrong tool for the question",
        "The model misread a table it was given intact",
        "The model ignored the errata line it retrieved",
      ],
      answer: 0,
      why: "Truncation is your code. The other three are the model's choices, and the fix for those is a schema, a contract or a retrieval change rather than a longer observation.",
    },
    {
      kind: "note",
      q: "Write the verdict line: what the agent is trusted with, what it is not, and the number behind each.",
      placeholder:
        "Trusted with register lookups in the SPI chapter: 0 wrong in 30. Not trusted for errata work: 4 wrong in 6, unverified.",
      sample:
        "A usable verdict names a category, a trust level and a count, and it separates the categories rather than averaging them. 'Good on lookups, unreliable on errata' is actionable; 'about 80% accurate' is not.",
    },
    {
      kind: "choice",
      q: "Why keep a held-out set?",
      options: [
        "A set you have tuned against stops measuring anything",
        "It doubles the sample size",
        "It is required before publishing",
        "It tests the model's context window",
      ],
      answer: 0,
      why: "Every fix you make while looking at the set bends it toward your changes. The held-out set is the only one that still reports what a new question will do.",
    },
    {
      kind: "choice",
      q: "The provider ships a new model version under the same name. What happens to last week's score?",
      options: [
        "It is no longer valid: pin the version and rerun the set",
        "It still applies, since the API is unchanged",
        "It improves automatically",
        "Compare the demo instead of the set",
      ],
      answer: 0,
      why: "A score is a statement about a specific model, prompt and harness. Change one and the number is history; the regression run is what keeps it a measurement.",
    },
  ],
};