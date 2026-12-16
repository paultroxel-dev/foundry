// One procedure for the software side of the bench: standing up a local model
// and a local index so client material never leaves the machine.
export const SOPS_AI = [
  {
    id: "local-model-bench",
    tool: "Local model runtime",
    variant: "Ollama or llama.cpp with a local index",
    category: "ai",
    difficulty: "Core",
    minutes: 30,
    kit: [
      "Laptop with 16 GB of RAM (32 GB if you want a 14B model at four bits)",
      "Ollama, or a llama.cpp build plus a GGUF model file",
      "whisper.cpp build and a ggml transcription model",
      "A private notes folder: your write-ups, datasheets, past reports",
      "Removable media for moving weights onto an offline machine",
    ],
    purpose:
      "Put a usable model, transcription and retrieval on the bench laptop so that firmware, captures and client notes are summarised and searched without ever being sent to a hosted endpoint.",
    risk: "low",
    riskNote:
      "The procedure itself is safe. The risk is procedural: a workflow that quietly forwards files to a hosted API because a default or a plugin was left on.",
    steps: [
      {
        title: "Classify the material before installing anything",
        detail:
          "Sort what you intend to feed the model into public, internal, NDA and personal. Public datasheets may go anywhere. Client firmware, captured traffic and anything with a key in it is NDA or personal, and is local-only unless you have written permission and a redacted copy.",
        checkpoint:
          "A one-line rule written down: which classes never leave the machine",
      },
      {
        title: "Install the runtime and pick a model that fits the RAM",
        detail:
          "Ollama for convenience, llama.cpp when you want to control the exact build. Parameters times bytes per weight, plus a gigabyte or two of context: an 8B model at four bits is about 4 GB. Load it and confirm it answers with the network disconnected.",
        checkpoint:
          "Model answers a prompt with Wi-Fi off and no outbound connection in the logs",
      },
      {
        title: "Fix the harness before you trust an answer",
        detail:
          "Temperature 0, a system prompt that requires a verbatim quote for every claim and an explicit refusal when the supplied text does not contain the answer, and the question repeated after the documents. Run the same prompt twice and compare.",
        checkpoint:
          "Two runs give the same answer, and a question outside the text is refused rather than answered",
      },
      {
        title: "Move bench audio onto the machine",
        detail:
          "whisper.cpp with a base or small English model transcribes a voice note or a recording of your own commentary in seconds on CPU, with timestamps. Keep the audio and the transcript on the same disk so a write-up can cite the moment.",
        checkpoint:
          "A test recording transcribes with timestamps, produced with the network off",
      },
      {
        title: "Build the index you will actually retrieve from",
        detail:
          "Chunk your own corpus at a few hundred tokens on headings and table boundaries, embed with a small model such as nomic-embed-text, and store the source path beside every vector. A register table split in half produces an answer built from half a table.",
        checkpoint:
          "A query about a known register returns the passage that actually contains it, with its file path",
      },
      {
        title: "Keep the source of truth and the log",
        detail:
          "Every claim in a report is checked against the datasheet, not against the model's summary of it. Save the prompt next to the deliverable and note which model and which weights produced it, so the work can be repeated or withdrawn later.",
        checkpoint:
          "A finished note whose claims each cite a document you opened yourself",
      },
    ],
    failures: [
      {
        symptom: "Five tokens per second and the fan never stops",
        cause: "Model larger than RAM, so it is paging, or no GPU acceleration in the build",
        fix: "Drop to a four-bit 7B or 8B model, raise the context only as far as you need it, and check the runtime log for the offload line",
      },
      {
        symptom: "Answers ignore the documents and invent details",
        cause: "No quote requirement, temperature above zero, or documents pasted after the question with no repetition",
        fix: "Set temperature 0, require a verbatim quote per claim, and repeat the question after the documents",
      },
      {
        symptom: "Retrieval returns passages that do not contain the answer",
        cause: "Chunks split on character count rather than structure, or a table broken across two chunks",
        fix: "Re-chunk on headings and table boundaries, keep the section title in every chunk, and store the source path so a bad hit is visible",
      },
      {
        symptom: "Sensitive material reaches a hosted endpoint",
        cause: "A plugin, telemetry setting or cloud fallback left enabled, or a redaction step skipped under time pressure",
        fix: "Disable cloud fallbacks, block outbound traffic from the runtime, and make redaction a step in the procedure rather than a habit",
      },
    ],
    safety: [
      "Decide the data class before the paste, not after the answer.",
      "Assume any hosted endpoint retains and may train on what you send unless a contract says otherwise.",
      "Verify every technical claim against the document, never against the model's summary of the document.",
    ],
    related: ["bench-toolkit", "model-as-instrument", "local-models"],
  },
];