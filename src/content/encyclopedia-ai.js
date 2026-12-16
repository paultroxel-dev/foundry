// Two articles for the AI course. The encyclopedia explains a subject as a
// system rather than teaching it as a lesson, so these cover the model as a
// measuring instrument and the data boundary that surrounds it.
export const ENCYCLOPEDIA_AI = [
  {
    id: "model-as-instrument",
    title: "The Model as an Instrument",
    category: "AI",
    dek: "A language model is a fast, confident colleague with a known error budget. Used like an instrument it saves hours of reading; used like an oracle it manufactures plausible nonsense at scale.",
    read: 10,
    tags: ["llm", "triage", "grounding", "verification", "prompting"],
    sections: [
      {
        h: "What the thing actually does",
        body: `A language model predicts the next token given everything in its context. It has no database to look things up in, no memory between calls, and no way to check whether the sentence it is producing is true. The appearance of knowledge is compression: billions of documents reduced to weights that reproduce their patterns.

That single fact explains almost every useful and every dangerous behaviour. Useful, because pattern completion over text is exactly what reading a datasheet, mapping a register dump, drafting a report skeleton and writing a throwaway parser all are. Dangerous, because the same machinery will happily complete a pinout, a bitfield or a tool flag that never existed, in the same confident register as the parts that are correct.

The practical conclusion is a division of labour. Anything that must be exact, such as an address, a register bit, a timing figure or a command flag, has to come from a document you supplied or a measurement you made. Anything that is language work, such as summarising, restructuring, explaining or drafting, is where the instrument earns its place.`,
      },
      {
        h: "The token budget is a design constraint",
        body: `The context window holds your instructions, the documents you paste, the conversation so far and the answer it is about to write, all counted in tokens. A token is roughly four characters of English, so a 40-page datasheet is around 27,000 tokens: inside a large window, but paid for on every single call.

Attention is not uniform across that window. Material at the beginning and the end is used more reliably than material in the middle, which is why a critical constraint repeated at the end of a long prompt is followed more often than one stated once at the top. Filling a window because it exists is how a workflow becomes slow, expensive and less accurate at the same time.

Chunk on structure, never on character count. One register table must stay in one chunk with its header row, or the model reads half a table and answers from it confidently. Two hundred to four hundred tokens per chunk, split at headings and table boundaries, with the section title carried into every chunk, is the shape that works.`,
      },
      {
        h: "Grounding, and the quote-or-refuse rule",
        body: `Grounding means the answer has to come from text you supplied. Retrieve the few passages that matter, put them in the prompt, and require a verbatim quote for every claim plus an explicit refusal when the passages do not contain the answer.

The quote is the whole mechanism. A confident sentence costs you a minute of doubt; a quoted line costs you five seconds of checking against the datasheet in the next window. When the model cannot quote, the correct output is "not in the supplied text", and a prompt that says so out loud gets that behaviour far more often than one that only asks for accuracy.

Before trusting a workflow, build a twenty-question eval set from your own documents: ten the text answers, ten it does not. Score three outcomes, not two: answered correctly, refused correctly, and confidently wrong. The third number is the one that decides whether the workflow is safe to put in front of a client.`,
      },
      {
        h: "How it fails on hardware work",
        body: `The characteristic failure is specificity without a source: a bitfield position, an alternate-function number, a boot pin, a baud rate, a part number's suffix. Every one of them is plausible, none of them is checkable from the sentence itself, and the model has no way to flag which parts of its answer came from a pattern and which from a document.

The second failure is scope drift. Ask about an STM32H7 and the answer quietly describes an F4, because the F4 is better represented in training data. The third is arithmetic: models estimate numbers rather than compute them, so any division, unit conversion or offset calculation must be done by you or by a tool, and the model only writes down the result.

A fourth failure is specific to this field: confidently summarising a revision it has never seen. Datasheet revisions change bit positions. If the summary is not anchored to the revision number you supplied, it is a summary of some other document.`,
      },
      {
        h: "A workflow that survives review",
        body: `Classify the material first: public, internal, NDA or personal. Redact what should not leave the machine, decide local versus hosted from that classification, and write down which one you chose. Then ask for quotes, check each claim against the document, and keep the prompt alongside the deliverable so the work is reproducible.

The model drafts; the engineer signs. Nothing that goes into a client report should be a claim you have not verified yourself, and nothing measured should be a number the model produced. Used this way the tool is genuinely fast: a register dump mapped to a datasheet in minutes, a scope log turned into a table, a parser written in one pass, a first draft that is 70 per cent right and takes ten minutes to correct instead of two hours to write.`,
      },
    ],
    seeAlso: ["local-models", "bench-toolkit", "firmware-analysis"],
  },
  {
    id: "local-models",
    title: "Local Models and the Data Boundary",
    category: "AI",
    dek: "Firmware images carry keys, credentials and other people's intellectual property. A hosted model is another organisation's computer, so the decision about what to paste is a classification decision, made before the paste.",
    read: 9,
    tags: ["local models", "privacy", "quantization", "retrieval", "redaction"],
    sections: [
      {
        h: "Pasting a dump is a disclosure",
        body: `A firmware image is not just code. It holds keys, tokens, default credentials, customer identifiers, hostnames, third-party libraries under licence and often material covered by an NDA. Sending it to a hosted inference endpoint is a transfer to another organisation, governed by that organisation's retention, logging and training policy, not by your intent.

Contracts help and zero-retention settings help, but neither is a substitute for deciding what class of material this is before it leaves the bench. Public datasheets and your own notes are low risk. Client firmware, captured traffic, memory dumps and anything with a key in it are not, and belong on a machine you control or in a prompt you have redacted.

The honest test is simple: would you email this file to a vendor you have never met? If not, it does not go into a hosted prompt either.`,
      },
      {
        h: "What actually runs on a laptop",
        body: `A 7 to 14 billion parameter model at four bits per weight needs roughly 5 to 9 GB of memory, which fits a 16 GB laptop alongside the rest of the bench software. GGUF weights run under llama.cpp or a wrapper like Ollama, and the same file that runs on a CPU at five to fifteen tokens per second runs several times faster on a modest GPU.

That buys summarisation, extraction, structuring, drafting and single-file code generation, which is most of the value in a bench workflow. It does not buy frontier reasoning, precise long-context recall, or world knowledge past the model's training cutoff. Choosing a local model is choosing a smaller instrument with a hard data boundary, and for client material that trade is usually the right one.

The RAM arithmetic is worth memorising: parameters times bytes per weight, plus a gigabyte or two for the context. An 8B model at four bits is about 4 GB of weights; the same model at eight bits is 8 GB and buys a small quality improvement you can measure but rarely notice.`,
      },
      {
        h: "Quantization in one paragraph",
        body: `Quantization stores each weight in fewer bits: sixteen down to eight, or down to four with a block scheme such as Q4_K_M that keeps a scale per group of weights. Four bits is the usual sweet spot and eight is close to lossless; two-bit and three-bit models collapse in ways that show up as repetition and ignored instructions rather than as obviously wrong answers.

The degradation is not uniform. Prose survives compression well, code and multi-step reasoning degrade first, and instruction-following is the last thing to go but the most damaging when it does. Measure with your own twenty-question eval set rather than by feel, and remember that a smaller model with good retrieval routinely beats a larger model with none.`,
      },
      {
        h: "Local retrieval instead of local intelligence",
        body: `The cheapest way to make a small local model useful is to stop asking it to remember things. Embed your own corpus on the same machine, with a small embedding model such as nomic-embed-text or bge-small, and retrieve the three to five passages that matter before the model sees anything.

The corpus is the asset: your notes, the datasheets you actually use, past reports, the register maps you have already decoded. Chunk it on structure at a few hundred tokens, keep the section heading in each chunk, and store the source path beside every vector so an answer can point at the file it came from.

With retrieval in place the model's job shrinks to reading comprehension over supplied text, which small models do well and which is exactly the part you can check. The failure mode moves to retrieval, where it is visible: a chunk that splits a table produces an answer built from half a table, and the citation shows you which chunk it was.`,
      },
      {
        h: "Redaction that survives an audit",
        body: `Redaction is a preprocessing step with tests, not a habit. Strip long hexadecimal runs, base64 blobs, private key blocks, serial numbers, hostnames, MAC addresses, customer strings and anything matching your own key patterns; if you need reversibility, keep the mapping table offline and out of the prompt.

Test the redactor against your own corpus before trusting it, and count what it removed. The classic failure is a sixteen-byte key sitting inside a four-kilobyte configuration blob that looked harmless, or a password in a boot log that was "only a log". Log what left the machine and when, so the question can be answered later without guesswork.`,
      },
      {
        h: "A bench setup that stays air-gapped",
        body: `The setup that survives a client audit is boring: a second machine with no network, model weights carried across on removable media, transcription running locally with whisper.cpp, and an index built from your own notes on that same disk. Nothing about the workflow requires the internet once the weights are on the machine.

When material does need a hosted model, it goes through one review step: classify, redact, check the diff, then send the redacted text and keep the original on the bench. That single gate is what separates a workflow you can describe in a report from one you have to hope nobody asks about.`,
      },
    ],
    seeAlso: ["model-as-instrument", "bench-toolkit", "firmware-analysis"],
  },
];