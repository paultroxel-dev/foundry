// Practice for the AI course. Every problem is arithmetic you can check or a
// specification you have to write — the two things an engineer is actually
// asked to do with these tools.

export const AI_PROBLEMS = [
  {
    id: "course-ai-tokens",
    course: "ai",
    lesson: "ai-01",
    kind: "worked",
    level: "intro",
    title: "What a datasheet costs you",
    prompt:
      "A 200-page datasheet averages 500 words a page, 6 characters a word, and 4 characters a token. Input costs $3 per million tokens.\n\n**(a)** How many tokens is the whole document?\n**(b)** What does sending it whole cost, in dollars?\n**(c)** You only need the SPI chapter, 22 pages. What does that cost?\n**(d)** Why is sending the whole thing a bad idea even when it fits in the window?",
    hint: "Words × characters per word ÷ characters per token. Then divide by a million and multiply by the price.",
    solution:
      "**(a)** 200 × 500 = 100 000 words. 100 000 × 6 = 600 000 characters. 600 000 ÷ 4 = **150 000 tokens**.\n\n**(b)** 150 000 ÷ 1 000 000 × $3 = **$0.45** for one question. Ask six questions and you have spent $2.70 to answer something a search box would answer for nothing.\n\n**(c)** 22 pages is 11% of the document: **16 500 tokens**, about **$0.05**.\n\n**(d)** Cost is the smaller problem. Long contexts are not attended uniformly — material in the middle is used far less reliably than material at the start and end — so a 150k-token paste actively *degrades* the answer compared with the 16k-token section. And a bigger window gives the model more places to pull a plausible wrong number from.",
    refs: ["ai_rag", "ai_rmf"],
  },
  {
    id: "course-ai-sampling",
    course: "ai",
    lesson: "ai-01",
    kind: "practice",
    level: "core",
    title: "Why the second run disagreed",
    prompt:
      "You send the same prompt twice with the same inputs and get two different answers.\n\n**(a)** Name two parameters that cause this.\n**(b)** What does temperature 0 actually guarantee?\n**(c)** Give two engineering responses that make the difference irrelevant.\n**(d)** Which of your tasks is genuinely harmed by non-determinism, and why?",
    hint: "Think about what is being sampled, and about what a hosted endpoint can promise across a fleet of machines.",
    solution:
      "**(a)** **Temperature** (scales the distribution before sampling) and **top-p / top-k** (truncate the tail). A provider-side seed also affects it, as does any change to the model version behind the endpoint.\n\n**(b)** Temperature 0 means greedy selection — the highest-probability token each step. It removes *random* variation, not all variation: floating-point differences across hardware, batching, and a silent model upgrade still change the output. It is a strong default, not a guarantee.\n\n**(c)** Two responses that work: (1) require a **fixed output schema** and validate it in code, so a differently-worded answer still parses or is rejected; (2) wrap the call in an **evaluation set** and a diff, so a changed output is caught before a human reads it. A third: make the answer checkable — a test, a checksum, a row count.\n\n**(d)** Tasks where the artifact *is* the deliverable and a change is expensive: generated code you have already reviewed, a report paragraph you have signed, a header file another team builds against. For those, pin the model, keep the prompt in the repo, and treat an output change as a review event.",
    refs: ["ai_rmf", "ai_cot"],
  },
  {
    id: "course-ai-spec",
    course: "ai",
    lesson: "ai-02",
    kind: "worked",
    level: "intro",
    title: "Rewrite the vague prompt",
    prompt:
      "This prompt produces a plausible, useless answer:\n\n> *\"Help me debug my SPI flash problem, it's not working.\"*\n\n**(a)** Name what is missing from each of the five slots: context, task, inputs, constraints, output contract.\n**(b)** Rewrite it in under 120 words.\n**(c)** Which single line in your rewrite most reduces the chance of an invented answer, and why?",
    hint: "The model cannot see your board, your wiring or your log. Every one of those is a slot.",
    solution:
      "**(a)** Context: what board, what part, what you have already ruled out. Task: no verb — \"debug\" is a mood; *classify*, *list* or *compare* is a task. Inputs: no log, no register dump, no schematic. Constraints: no statement of what not to assume. Output contract: no shape for the answer, so you get prose.\n\n**(b)** A rewrite that works:\n\n```text\nContext: bringing up an STM32L4 talking to a W25Q64 over SPI1, mode 0,\nCS on PA4, 1 MHz. Board is custom, second revision.\n\nTask: classify the most likely cause of a failed JEDEC ID read.\n\nInputs: <log> the exact bytes returned, plus the SPI_CR1 and SPI_SR\nvalues after the transfer </log>\n\nConstraints: assume the wiring is correct and the part is powered.\nOnly use the log; do not invent register values. Rank by likelihood.\n\nOutput: a markdown table, one row per hypothesis, columns: cause,\nevidence from the log, one test that would confirm it.\n```\n\n**(c)** *\"Only use the log; do not invent register values.\"* The log contains the answer to most SPI bring-up problems, and the clause turns the failure mode from invention into a smaller, honest list. The second most valuable line is the output table — it makes the answer falsifiable row by row.",
    refs: ["ai_cot", "sigrok"],
  },
  {
    id: "course-ai-cot",
    course: "ai",
    lesson: "ai-02",
    kind: "practice",
    level: "core",
    title: "Where reasoning helps and where it does not",
    prompt:
      "Four requests:\n\n1. \"A 12-bit ADC reads 0x9C3 on a 3.3 V reference. What is the voltage?\"\n2. \"What is the I2C address of the BME280?\"\n3. \"Given these 40 timing numbers, which two paths violate setup?\"\n4. \"Which errata apply to revision B of this part?\"\n\n**(a)** Which two benefit from asking for intermediate steps?\n**(b)** Which two should never be answered from the model at all, and what should you use instead?\n**(c)** Solve (1) yourself and state the rounding.\n**(d)** What does a confident derivation prove?",
    hint: "Reasoning helps where the steps are the work. It does nothing where the fact is in a table.",
    solution:
      "**(a)** **(1)** and **(3)**. Both are computations over given data: showing the intermediate values lets you audit where a wrong answer came from.\n\n**(b)** **(2)** and **(4)**. Both are lookups with an authoritative source — the datasheet's address table, and the vendor's errata document. A model that has memorised the BME280 address may still be wrong about your variant, and errata are dated documents. Use the PDF, a live vendor index, or a part-number search.\n\n**(c)** 0x9C3 = 2499. 2499 / 4095 × 3.3 V = 2.0139… V → **2.014 V** to three decimals (2.01 V to three significant figures). A model that gives 2.015 has used 4096 as the divisor; both conventions exist, so state which one you want.\n\n**(d)** Nothing about the answer's truth. A derivation is a *trace you can check* — its value is that a wrong premise or a wrong step is visible, which a bare number hides.",
    refs: ["ai_cot", "aac_digital"],
  },
  {
    id: "course-ai-chunking",
    course: "ai",
    lesson: "ai-03",
    kind: "worked",
    level: "core",
    title: "Chunking a manual for retrieval",
    prompt:
      "A 480-page manual is about 240 000 tokens. You split it into fixed 512-token chunks with 64 tokens of overlap.\n\n**(a)** How many chunks, roughly?\n**(b)** The SPI_CR1 register table sits on page 312. What are the odds a fixed-size chunk boundary cuts through it?\n**(c)** Describe the chunking scheme you would use instead, in three rules.\n**(d)** Why does every chunk need its page and heading stored with it?",
    hint: "Overlap means each chunk advances by 448 tokens, not 512. For (b), think about how many boundaries fall inside one page.",
    solution:
      "**(a)** Each chunk advances 512 − 64 = 448 tokens, so 240 000 ÷ 448 ≈ **536 chunks**.\n\n**(b)** A page is about 500 tokens, so roughly **one boundary per page** — and the boundary lands at an arbitrary point, which is exactly where a table gets split. The header row stays in one chunk and the rows land in the next, so retrieval returns rows whose meaning was in the previous chunk.\n\n**(c)** Three rules that fix it:\n1. **Split on structure**: one chunk per heading, one per register table, never across a table.\n2. **Carry the parent**: prepend the section title and register name to every chunk, so `0x18 | EN | RW | 0` arrives labelled `SPI_CR1`.\n3. **Store metadata**: source file, page, heading path, part number — with every chunk, not just the document.\n\n**(d)** Because a chunk without a page is a claim without a source. The citation is what lets you check the answer, and checking is the only thing that separates retrieval from a confident guess.",
    refs: ["ai_rag", "ai_rmf"],
  },
  {
    id: "course-ai-contract",
    course: "ai",
    lesson: "ai-03",
    kind: "practice",
    level: "core",
    title: "Write the refusal into the contract",
    prompt:
      "You are answering pin-mux questions from a supplied datasheet section.\n\n**(a)** Write the instruction that forces a quote behind every claim.\n**(b)** Specify the exact JSON shape for a successful answer and for a refusal.\n**(c)** Your retrieval returns nothing above the score threshold. What must the pipeline do, and what must it never do?\n**(d)** A citation points at the right page but the wrong paragraph. Why is that worse than a refusal?",
    hint: "The refusal branch is part of the schema, not an error path.",
    solution:
      "**(a)** *\"Answer only from the <sources> below. For every claim, include a `quote` field containing the exact line that supports it. If the sources do not answer the question, return the refusal object. Do not use outside knowledge.\"*\n\n**(b)**\n\n```json\n{\"answer\": \"PA9 is USART1_TX (AF7).\", \"quote\": \"PA9 | AF7 | USART1_TX\", \"source\": \"p.312, Table 41\"}\n{\"answer\": null, \"missing\": \"pin mux table for port B\"}\n```\n\nTwo shapes, both valid outputs. The model is never asked to be silent — it is asked to say what is missing.\n\n**(c)** Return the refusal **without calling the model**, and log the query as a coverage gap. It must never fall back to the model's own memory, because that is precisely the case where invention is guaranteed and undetectable.\n\n**(d)** Because a citation is a credibility signal that survives a skim. A refusal gets investigated; a citation to the wrong paragraph gets copied into a report. That is why the quote field matters more than the reference field.",
    refs: ["ai_rag", "ai_owasp"],
  },
  {
    id: "course-ai-review",
    course: "ai",
    lesson: "ai-04",
    kind: "worked",
    level: "advanced",
    title: "Review a generated register write",
    prompt:
      "A model produced this for an STM32-style part:\n\n```c\n#define SPI1_CR1 (*(uint32_t *)0x40013000)\n\nvoid spi_enable(void) {\n    SPI1_CR1 |= (1 << 6);\n    for (int i = 0; i < 1000; i++);\n}\n```\n\n**(a)** Which qualifier is missing, and what can the compiler legally do without it?\n**(b)** What is wrong with the cast itself?\n**(c)** The delay loop. What does the optimiser do to it, and what should it be?\n**(d)** The bit position is 6. How do you verify that, and why is that not a code-review question?",
    hint: "(a) is about caching a read; (b) is about what a pointer cast promises; (c) is about observable side effects.",
    solution:
      "**(a)** **`volatile`**. Without it the compiler may cache the read in a register, elide the write entirely if nothing reads it back, or reorder it past unrelated code. A register access looks exactly like dead code to an optimiser.\n\n**(b)** The cast claims a `uint32_t` lives at that address with 4-byte alignment. On a peripheral base that is usually true, but the portable form is a `volatile uint32_t *` (and a struct type for a block of registers), so every access is volatile by construction rather than by remembering.\n\n**(c)** An empty loop with no observable side effects is **deleted** at -O1 and above. Use a documented delay (`DWT->CYCCNT`, a timer, or `__NOP()` in a counted loop the compiler cannot elide), and say what the delay is for.\n\n**(d)** Open the reference manual, find SPI_CR1, read the bit field. That is a document lookup, and a model cannot do it reliably — a plausible-looking wrong bit is the single most common generated-code defect in embedded work. The check is `assert`/static assert against a vendor header where one exists, and a manual read where it does not.",
    refs: ["csapp3", "aoe"],
  },
  {
    id: "course-ai-loop",
    course: "ai",
    lesson: "ai-05",
    kind: "worked",
    level: "core",
    title: "Cost and bound an agent loop",
    prompt:
      "An agent runs up to 12 steps. Each step sends 8 000 prompt tokens and returns 500 output tokens. Input costs $3 per million, output $15 per million.\n\n**(a)** Cost of a full 12-step run?\n**(b)** A bug makes it loop on the same tool for 200 steps. Cost of that run?\n**(c)** Which single control would have caught it, and at what point?\n**(d)** The prompt grows every step because results are appended. Redo (a) assuming 1 500 extra prompt tokens per completed step.",
    hint: "Prompt tokens accumulate in (d): step n sends 8 000 + 1 500(n−1). Sum the arithmetic series.",
    solution:
      "**(a)** Input: 12 × 8 000 = 96 000 tokens → $0.288. Output: 12 × 500 = 6 000 → $0.09. **$0.378**, about 38 cents.\n\n**(b)** 200 × 8 000 = 1.6 M input → $4.80. Output 100 000 → $1.50. **$6.30** — and that is one user, one task. Twenty such runs is $126.\n\n**(c)** A **step cap** (12) plus a **no-progress detector**. The cap fires at step 13, before step 200 exists; the progress check fires earlier, when the same tool returns the same result twice. Cost without them is unbounded, which is why they are not optional.\n\n**(d)** Extra input per step: 1 500 × (0 + 1 + … + 11) = 1 500 × 66 = 99 000 tokens. Total input 96 000 + 99 000 = 195 000 → $0.585, plus $0.09 output = **$0.675**. Growth is quadratic in the step count: doubling the cap roughly quadruples the input cost.",
    refs: ["ai_rmf", "ai_owasp"],
  },
  {
    id: "course-ai-guardrail",
    course: "ai",
    lesson: "ai-05",
    kind: "practice",
    level: "advanced",
    title: "Design the tool boundary",
    prompt:
      "You are giving a model one tool that disassembles a firmware image you already extracted.\n\n**(a)** Write the schema: name, three parameters with types and bounds, and the return shape.\n**(b)** List four validations your code performs before the tool runs.\n**(c)** What does the tool return for a 4 MB output, and why?\n**(d)** The model asks to run `objdump -D --start-address=0` on the whole image. Accept or refuse, and how does your design decide without you in the loop?",
    hint: "One verb, narrow scope, bounded output, no shell.",
    solution:
      "**(a)**\n\n```text\nname: disassemble_range\nparams:\n  start: integer, 0..0xFFFFFFFF\n  length: integer, 1..65536        # 64 KiB hard ceiling\n  arch: enum [arm, thumb, riscv32]  # no free-form string\nreturns: { address: hex, mnemonic: string, operands: string }[]\n```\n\n**(b)** Any four of: `start`+`length` inside the image bounds; `length` ≤ 65536; `arch` in the enum; the image path taken from a server-side constant, never from the model; the command built as an **argument array** (no shell, no string interpolation); a 10-second timeout; output truncated and the truncation reported.\n\n**(c)** The first 64 KiB with a `truncated: true` and `total_bytes` field. An unbounded result fills the context window and destroys the next step — the model then spends the rest of its budget re-reading what it already has.\n\n**(d)** **Refuse.** The schema rejects `length` above 65536 and `arch` is required, so the invalid call never reaches the binary. The model gets a typed error, which it can recover from by asking for a smaller range. That is the design goal: the safe path is the only path, and no human is needed at 3 a.m. to enforce it.",
    refs: ["ai_owasp", "arm_adi"],
  },
  {
    id: "course-ai-protocol",
    course: "ai",
    lesson: "ai-06",
    kind: "worked",
    level: "core",
    title: "Infer a framing from a capture",
    prompt:
      "A logic capture shows: CS goes low; eight clock pulses; MISO reads `1001 1111`; CS high. Then a second frame: CS low, eight clocks, MISO `0000 0000`, CS high. A third: `0000 0000`. Then CS low, 24 clocks, MISO `1110 1111 0100 0000 0001 1000`.\n\n**(a)** What protocol and mode is this?\n**(b)** What command byte was sent in the first frame, and what does it usually mean on a serial flash?\n**(c)** Decode the third transaction into a manufacturer and part hint.\n**(d)** What would falsify your reading, and what would you check next?",
    hint: "One command byte, then dummy bytes, then an ID. Mode 0 idles low and samples on the rising edge.",
    solution:
      "**(a)** **SPI**, mode 0 — CS frames each transaction, data changes on one edge and is sampled on the other, and the byte widths are multiples of eight. (Mode 3 would look identical in a decode; only the idle clock level distinguishes them.)\n\n**(b)** **0x9F** — the standard JEDEC ID command on serial NOR flash. The two zero bytes that follow are dummy bytes while the part fetches its ID.\n\n**(c)** **EF 40 18**: manufacturer `0xEF` is **Winbond**, and `0x4018` is the capacity/part code for a **W25Q128** class part (128 Mbit). The decoded string is what you would then confirm against the markings on the package.\n\n**(d)** Falsifiers: a clock idling high (mode 3), a CS that stays low across what you called two frames, or an ID that does not match any Winbond part in the datasheet. Check next: the clock idle level on the analyser, the CS line during the gap, and the part markings against the datasheet's ID table. Any one of those disagreeing means the framing, not the model, is wrong.",
    refs: ["kernel_spi_nor", "sigrok"],
  },
  {
    id: "course-ai-verify",
    course: "ai",
    lesson: "ai-06",
    kind: "practice",
    level: "core",
    title: "Sort the claims by how they get checked",
    prompt:
      "Six statements came out of one session with a model. For each, name the cheapest thing that settles it:\n\n1. \"0x40013000 is SPI1's base address on this part.\"\n2. \"This function returns 1 when the signature matches.\"\n3. \"The image contains a SquashFS at 0x00240000.\"\n4. \"This AES implementation is vulnerable to first-order CPA.\"\n5. \"The boot ROM verifies the first stage before jumping to it.\"\n6. \"Holding BOOT0 high enters the ROM bootloader.\"\n\n**(a)** Classify each as document-check, bench-check, or tool-check.\n**(b)** Which two cannot be settled by reading anything?\n**(c)** What is the failure mode of getting (4) wrong in each direction?\n**(d)** Write the one-line rule that covers all six.",
    hint: "A document settles what a part is specified to do; an instrument settles what this device actually does.",
    solution:
      "**(a)** 1 **document** (reference manual memory map). 2 **bench or tool** — read the disassembly and confirm with a breakpoint. 3 **tool** — `binwalk` on your own dump. 4 **bench** — a capture and a correlation, or a TVLA run. 5 **bench** — trace the boot, or read the ROM. 6 **document** — the datasheet's boot configuration table.\n\n**(b)** **(4)** and **(5)**. Both are claims about behaviour of a specific device that no document can settle: a datasheet says what the design intends, and leakage or a boot check is an empirical property. Everything else has a written or tool-readable answer.\n\n**(c)** False positive: you spend a week on an attack that does not exist, and if it reaches a report, you have published a finding that will not reproduce. False negative: you tell a client their key storage is sound when it is not — the expensive direction, and the one that only a measured negative (TVLA with enough traces) can support.\n\n**(d)** *The model proposes, the bench disposes*: any claim about this device's state or behaviour is settled by an instrument, and any claim about its specification by the document that specifies it.",
    refs: ["nist_aes", "chipwhisperer"],
  },
  {
    id: "course-ai-eval",
    course: "ai",
    lesson: "ai-08",
    kind: "worked",
    level: "core",
    title: "Read your own evaluation honestly",
    prompt:
      "Your assistant answers 40 golden questions: 26 correct, 5 wrong, 9 refused. Your rule is to ship only when wrong answers are under 5%.\n\n**(a)** What are the accuracy, wrong rate and refusal rate?\n**(b)** Does it pass the rule?\n**(c)** You improve retrieval and get 31 correct, 2 wrong, 7 refused. Now what?\n**(d)** Which number would you report to a colleague who asks \"can I trust it on the power chapter?\", and why not the accuracy?",
    hint: "Wrong answers and refusals are different failures. A refusal is a coverage problem; a wrong answer is a trust problem.",
    solution:
      "**(a)** Accuracy 26/40 = **65%**. Wrong 5/40 = **12.5%**. Refused 9/40 = **22.5%**.\n\n**(b)** **No.** 12.5% wrong is two and a half times the 5% threshold. The 65% accuracy figure looks respectable and hides the number that matters.\n\n**(c)** Accuracy 31/40 = **77.5%**, wrong **5%**, refused 17.5%. It now sits exactly on the threshold — which means one more wrong answer on a different sample fails it. Report it as *at* the limit, not comfortably under it, and widen the set before claiming a pass.\n\n**(d)** Report the **wrong-answer rate on that chapter's questions specifically**, with the count: \"2 wrong out of 14 power-chapter questions, both on register offsets.\" Overall accuracy hides where the failures cluster; the per-category wrong rate is the only number that tells a colleague what to check. Refusals are the second number to quote, because they tell them where the assistant will simply stop and they should go to the manual.",
    refs: ["ai_rmf", "ai_owasp"],
  },
];