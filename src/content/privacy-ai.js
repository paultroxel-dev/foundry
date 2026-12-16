// Privacy-friendly AI: where the model runs decides almost everything, so the
// list is grouped by that first and ranked by what actually stays yours.
// Ratings are 1–5. Privacy = how little of your input survives the session.
// Security = how hard it is for someone else to read, poison or hijack it.

const ai = (name, url, tag, price, what, pros, cons, privacy, security, level) => ({
  name,
  url,
  tag,
  price,
  what,
  pros,
  cons,
  privacy,
  security,
  level,
});

export const AI_PRINCIPLES = [
  {
    q: "Does it train on what you give it?",
    detail:
      "Check the account setting, not the landing page. Consumer assistants have shipped with training on by default, and API tiers usually do not.",
  },
  {
    q: "Where does inference actually run?",
    detail:
      "On your device, inside your own cloud tenancy, or on their servers. This one answer decides more than any privacy policy sentence.",
  },
  {
    q: "What is retained, and for how long?",
    detail:
      "Chat history, abuse-review logs, embeddings, fine-tuning data. A 30-day safety window is normal; a permanent history is a decision.",
  },
  {
    q: "Who can read it?",
    detail:
      "Provider staff, human raters, subprocessors, and anyone with legal process against the provider. Ask which of these apply.",
  },
  {
    q: "What does the client send that you did not type?",
    detail:
      "The page you were on, your open files, clipboard, telemetry, account identity. Browser and IDE assistants send more than the prompt.",
  },
];

export const AI_GROUPS = [
  {
    id: "ai-local",
    label: "Runs on your machine",
    blurb:
      "The only category where the answer to “who can read my prompt” is nobody, because the prompt never leaves the device. The trade is model quality and the RAM you are willing to spend.",
    note: "A local model is still software: download weights from a source you can name, and remember the machine's own security is now the whole security model.",
    tools: [
      ai(
        "Ollama",
        "https://ollama.com",
        "open source",
        "free",
        "A one-command runner for open models — Llama, Qwen, Mistral, Gemma — with an OpenAI-compatible API on localhost.",
        ["Prompts, files and outputs never leave the machine", "Models swap in one command and quantise to fit ordinary hardware"],
        ["Well below frontier quality on hard reasoning", "Useful sizes want 16–32 GB of RAM or a real GPU"],
        5,
        4,
        4
      ),
      ai(
        "LM Studio",
        "https://lmstudio.ai",
        "freemium",
        "free for personal use",
        "A desktop GUI for local GGUF models, with a chat window and a local server other tools can point at.",
        ["The same offline guarantee with none of the command line", "Easy model browsing and side-by-side comparison"],
        ["Closed source, and the licence restricts commercial use without a paid tier", "Large models load slowly on laptop hardware"],
        5,
        4,
        4
      ),
      ai(
        "llama.cpp",
        "https://github.com/ggml-org/llama.cpp",
        "open source",
        "free",
        "The C/C++ inference engine most local tools are built on: quantised models on CPU, Metal, CUDA or Vulkan.",
        ["Auditable and tiny, with no network calls in the core", "Runs on hardware you already own, including a Raspberry Pi"],
        ["You build and configure it; there is no UX and no guardrails", "Model formats and flags change between releases"],
        5,
        4,
        4
      ),
      ai(
        "GPT4All",
        "https://www.nomic.ai/gpt4all",
        "open source",
        "free",
        "Desktop chat with local models plus LocalDocs, which answers questions over a folder without uploading it.",
        ["Offline retrieval over your own documents", "Simple installer on macOS, Windows and Linux"],
        ["Smaller model selection than Ollama", "Release cadence is slower than the leaders"],
        5,
        4,
        4
      ),
      ai(
        "Jan",
        "https://jan.ai",
        "open source",
        "free",
        "A local-first desktop assistant with a model hub and a local API server.",
        ["Offline by default and able to run fully air-gapped", "Open source client you can audit"],
        ["Feature set trails the hosted assistants", "Hub downloads deserve a provenance check before you run them"],
        5,
        4,
        4
      ),
      ai(
        "Open WebUI",
        "https://openwebui.com",
        "open source",
        "free (self-hosted)",
        "A ChatGPT-shaped web interface you host, over Ollama or any OpenAI-compatible endpoint, with users, roles and document retrieval.",
        ["Gives a whole team one private assistant", "Documents and embeddings stay on your server; SSO supported"],
        ["You are the operator: auth, patches and backups are yours", "A misconfigured instance is an open door to your models"],
        4,
        4,
        4
      ),
      ai(
        "vLLM",
        "https://docs.vllm.ai",
        "open source",
        "free",
        "A high-throughput serving engine for self-hosted models — the usual choice when you have GPUs and users.",
        ["OpenAI-compatible API with batching and tensor parallelism", "Nothing leaves your network"],
        ["Needs real hardware and ops skill", "It is infrastructure, not a product: monitoring is on you"],
        5,
        4,
        4
      ),
      ai(
        "LibreChat",
        "https://www.librechat.ai",
        "open source",
        "free (self-hosted)",
        "Self-hosted multi-user chat with SSO, per-user API keys, agents and file search.",
        ["One deployment for a team with real access control", "Logs and retention are yours to configure"],
        ["A Docker stack to maintain and patch", "Every integration you enable is another key on your server"],
        4,
        4,
        3
      ),
      ai(
        "AnythingLLM",
        "https://anythingllm.com",
        "freemium",
        "free desktop; paid cloud",
        "A desktop or Docker assistant that indexes your documents into workspaces you control.",
        ["Local embeddings and local models in the desktop build", "Documents never need to leave the machine"],
        ["The desktop build is single-user", "The hosted tier is a different trust model entirely"],
        4,
        3,
        3
      ),
    ],
  },
  {
    id: "ai-hosted-private",
    label: "Hosted, but private by contract",
    blurb:
      "Someone else's computer, with terms you can read and settings that change the outcome. This is where most working engineers should sit: better models than a laptop can run, with retention and training turned off deliberately.",
    note: "“No training on your data” and “no retention” are two different promises. Ask for both, in writing, and check the admin console rather than the blog post.",
    tools: [
      ai(
        "DuckDuckGo AI Chat",
        "https://duckduckgo.com/aichat",
        "freemium",
        "free",
        "An anonymous proxy in front of several models that strips your account and IP from the request.",
        ["No account, and chats are not used for training", "Reachable from the search bar in a few seconds"],
        ["DuckDuckGo still relays the prompt, so it is a trust shift, not encryption", "Rate-limited, with no files and short context"],
        4,
        3,
        2
      ),
      ai(
        "Brave Leo",
        "https://brave.com/leo/",
        "freemium",
        "free; $14.99/mo Premium",
        "The assistant inside Brave: page-aware chat that is not retained, with local models available on the paid tier.",
        ["No account needed and conversations discarded by default", "Can run open models locally through Ollama"],
        ["Brave is the intermediary for the cloud models", "The free tier is a smaller model with tighter limits"],
        4,
        3,
        3
      ),
      ai(
        "Proton Lumo",
        "https://lumo.proton.me",
        "freemium",
        "free tier; bundled with Proton Unlimited",
        "Proton's assistant: zero-access encryption, no logs kept for training, open-source clients, Swiss jurisdiction.",
        ["Chats are encrypted so the provider cannot read them", "Usable for a session without an account"],
        ["Smaller models than the frontier, and a deliberately narrow feature set", "You still trust Proton's client code to encrypt honestly"],
        5,
        4,
        3
      ),
      ai(
        "Apple Private Cloud Compute",
        "https://security.apple.com/blog/private-cloud-compute/",
        "commercial",
        "included with Apple Intelligence",
        "The cloud half of Apple Intelligence: requests run on Apple silicon in stateless nodes, with a published transparency log and no privileged runtime access.",
        ["Independent researchers can inspect the published software images", "Nothing is retained after the request completes"],
        ["You cannot verify your own request was served that way", "Apple hardware only, and the model is fixed"],
        4,
        5,
        3
      ),
      ai(
        "Kagi Assistant",
        "https://kagi.com/assistant",
        "paid",
        "from $10/mo",
        "An assistant inside a paid search engine, with model choice and search-grounded answers, no ads and no training on your queries.",
        ["No ad model optimising against you", "Your search and chat history stay out of training"],
        ["Paid and account-bound", "Kagi sees both your queries and your prompts"],
        4,
        3,
        2
      ),
      ai(
        "Mistral Le Chat",
        "https://chat.mistral.ai",
        "freemium",
        "free tier; paid Pro",
        "A French assistant from an EU provider that also sells API access with no training on business data.",
        ["EU jurisdiction and a GDPR posture you can point at", "Strong open-weight model line you can also self-host"],
        ["The consumer chat still holds your history", "European legal process can compel a European company"],
        3,
        3,
        2
      ),
      ai(
        "Azure OpenAI Service",
        "https://azure.microsoft.com/en-us/products/ai-services/openai-service",
        "enterprise",
        "consumption priced",
        "OpenAI models inside your own Azure tenant, with abuse monitoring that can be disabled, regional residency and private networking.",
        ["Data stays in your subscription and is not used for training", "Bring your own key and isolate the network"],
        ["Enterprise paperwork and cost", "The tenant admin can read what you choose to log"],
        4,
        5,
        3
      ),
      ai(
        "AWS Bedrock",
        "https://aws.amazon.com/bedrock/",
        "enterprise",
        "consumption priced",
        "Third-party and Amazon models behind your AWS account, with PrivateLink, KMS and no training on your prompts.",
        ["Strong tenancy and key controls, plus guardrails you configure", "No prompt retention by default"],
        ["IAM mistakes are your mistakes", "The provider still processes plaintext during inference"],
        4,
        5,
        3
      ),
      ai(
        "Google Vertex AI",
        "https://cloud.google.com/vertex-ai",
        "enterprise",
        "consumption priced",
        "Gemini and partner models with enterprise data governance, customer-managed keys and no training on customer prompts.",
        ["Mature governance, residency and audit controls", "Fits an existing Google Cloud IAM setup"],
        ["The consumer Google account is a different trust model entirely", "Configuration surface is large enough to get wrong"],
        3,
        4,
        3
      ),
      ai(
        "OpenAI API with zero data retention",
        "https://platform.openai.com/docs",
        "enterprise",
        "per token",
        "The API rather than the ChatGPT product: no training on API data, with zero data retention available to approved organisations.",
        ["Retention can be reduced to nothing for approved accounts", "The consumer product's memory and training defaults do not apply"],
        ["Default API retention is about 30 days for abuse review", "Zero retention is approval-gated and excludes some features"],
        3,
        4,
        3
      ),
      ai(
        "Anthropic API",
        "https://www.anthropic.com/api",
        "enterprise",
        "per token",
        "Claude through the API: inputs and outputs are not used for training by default, with a short retention window for trust and safety.",
        ["No training on API traffic by default", "Clear usage policies and enterprise agreements"],
        ["Prompts sit in a retention window for safety review", "The consumer app has different defaults"],
        3,
        4,
        3
      ),
      ai(
        "Hugging Face Inference Endpoints",
        "https://huggingface.co/inference-endpoints",
        "enterprise",
        "hourly",
        "Dedicated model endpoints in your own cloud account or Hugging Face's, with private networking.",
        ["You pick the model, the region and the hardware", "Scale-to-zero keeps idle cost down"],
        ["Still a hosted plaintext service", "Model licences vary, and some forbid commercial use"],
        4,
        4,
        3
      ),
    ],
  },
  {
    id: "ai-consumer",
    label: "Consumer assistants",
    blurb:
      "The best models in the world, on the least private terms, joined to the identity you already use for mail. They are fine for public questions and wrong for anything you would not say in a meeting.",
    note: "Temporary or incognito chats reduce what is stored, not what is processed. Assume anything you paste is read by a machine and, on some plans, by a person.",
    tools: [
      ai(
        "Claude (consumer)",
        "https://claude.ai",
        "freemium",
        "free; $20/mo Pro",
        "Anthropic's assistant with projects, files and artifacts.",
        ["No training on your conversations by default", "Data controls are stated plainly in settings"],
        ["Conversations are retained for safety review", "Account and payment identity are attached"],
        2,
        3,
        2
      ),
      ai(
        "ChatGPT",
        "https://chatgpt.com",
        "freemium",
        "free; $20/mo Plus",
        "OpenAI's assistant, with memory, file analysis and browsing.",
        ["Best-in-class breadth, and temporary chat exists", "Wide ecosystem and integrations"],
        ["Chats are stored and used for training unless you opt out", "Memory persists across sessions, tied to your account"],
        1,
        3,
        1
      ),
      ai(
        "Perplexity",
        "https://www.perplexity.ai",
        "freemium",
        "free; $20/mo Pro",
        "An answer engine that searches for you and cites its sources.",
        ["Fast, well-cited, and usable without an account", "Good for research you would otherwise do in a search engine"],
        ["Queries and threads are stored on their servers", "It routes to third-party models you do not choose"],
        2,
        3,
        1
      ),
      ai(
        "Gemini",
        "https://gemini.google.com",
        "freemium",
        "free; paid tiers",
        "Google's assistant across Search, Workspace and Android.",
        ["Deep integration with documents and mail", "Activity can be turned off with an auto-delete window"],
        ["Activity is on by default and some conversations are reviewed by humans", "Everything is tied to a Google identity"],
        1,
        3,
        1
      ),
      ai(
        "Microsoft Copilot",
        "https://copilot.microsoft.com",
        "freemium",
        "free; Microsoft 365 Copilot paid",
        "Microsoft's assistant in Windows, Edge and Office.",
        ["Enterprise data protection exists in the paid Microsoft 365 tier", "Ubiquitous on Windows machines"],
        ["Consumer defaults are not the enterprise ones", "Assume prompts are retained and reviewed unless your tenant says otherwise"],
        1,
        3,
        1
      ),
      ai(
        "Meta AI",
        "https://www.meta.ai",
        "commercial",
        "free",
        "Meta's assistant inside WhatsApp, Instagram and Facebook.",
        ["Reachable inside apps you already have open", "No separate account to create"],
        ["Meta trains on public posts and interactions", "The assistant is joined to your social graph by design"],
        1,
        2,
        1
      ),
      ai(
        "Grok",
        "https://grok.com",
        "freemium",
        "free; X Premium",
        "xAI's assistant, wired into X.",
        ["Real-time access to posts on X", "No separate identity if you already use X"],
        ["Your posts and interactions feed the model", "The assistant is bound to an X account you may want separate"],
        1,
        2,
        1
      ),
    ],
  },
  {
    id: "ai-on-device",
    label: "On-device, in the OS",
    blurb:
      "Assistants shipped by the platform vendor that run on the phone's own silicon. The privacy claim is real for the on-device half and quietly becomes a cloud request for the rest, so read each feature's settings rather than the launch keynote.",
    note: "The vendor decides which half runs where. If a feature works with the network off, it is on-device; if it needs a connection, it is not.",
    tools: [
      ai(
        "Apple Intelligence (on-device)",
        "https://www.apple.com/apple-intelligence/",
        "commercial",
        "included",
        "The on-device half of Apple's assistant: summaries, writing tools and photo search on the phone's own model.",
        ["Nothing leaves the device for these tasks", "Works offline and in airplane mode"],
        ["A small model with shallow reasoning", "Some features fall back to the cloud without saying so"],
        4,
        4,
        3
      ),
      ai(
        "Gemini Nano (Pixel)",
        "https://deepmind.google/models/gemini/nano/",
        "commercial",
        "included",
        "Google's on-device model for recorder summaries, call notes and scam detection on Pixel hardware.",
        ["Runs locally and works offline", "No account round-trip for the on-device tasks"],
        ["Pixel-only with a narrow task list", "The surrounding apps still sync to a Google account"],
        3,
        3,
        2
      ),
      ai(
        "Samsung Galaxy AI (on-device)",
        "https://www.samsung.com/us/galaxy-ai/",
        "commercial",
        "included",
        "On-device translation and transcription on recent Galaxy phones, with cloud processing for some features.",
        ["Live translate runs on the device and works offline", "Useful defaults for travel"],
        ["The feature list blurs on-device and cloud", "Settings are per-feature and hard to audit"],
        2,
        3,
        1
      ),
      ai(
        "Microsoft Recall",
        "https://support.microsoft.com/windows/recall",
        "commercial",
        "Copilot+ PCs",
        "Screenshots the screen every few seconds, OCRs it and stores a searchable local index.",
        ["Local-only by default and encrypted at rest", "App and site exclusions you can configure"],
        ["It is a searchable record of everything you saw, including passwords and medical pages", "Early versions shipped with insecure defaults"],
        2,
        2,
        1
      ),
      ai(
        "Browser AI (Edge Copilot, Chrome)",
        "https://www.microsoft.com/edge",
        "commercial",
        "free",
        "Page-aware assistants built into the browser that send page content to a cloud model.",
        ["Convenient for summarising a long page", "One click from the toolbar"],
        ["Page content leaves the browser", "Enabled by default in several builds"],
        1,
        2,
        1
      ),
    ],
  },
  {
    id: "ai-specialist",
    label: "Local specialists and coding assistants",
    blurb:
      "The highest-value privacy wins are boring: transcribing audio, generating images, translating text and writing code. Each of these has a local implementation that is good enough that the cloud version is a choice, not a requirement.",
    note: "For coding assistants, the question is not only retention but context: an agent with repo access reads more than the line you asked about.",
    tools: [
      ai(
        "whisper.cpp / faster-whisper",
        "https://github.com/ggml-org/whisper.cpp",
        "open source",
        "free",
        "Local speech-to-text: the Whisper models running on your own CPU or GPU.",
        ["Audio never uploads, which matters for interviews and medical calls", "Works on a laptop with no network"],
        ["Accuracy trails the paid services on bad audio", "You manage model files and formats yourself"],
        5,
        4,
        4
      ),
      ai(
        "MacWhisper",
        "https://goodsnooze.gumroad.com/l/macwhisper",
        "freemium",
        "free; ~€40 Pro licence",
        "A Mac app that runs Whisper locally on files and recordings.",
        ["Drag-and-drop transcription with no upload", "Good batch and podcast workflows"],
        ["Apple-only", "The free tier limits batch work"],
        5,
        4,
        4
      ),
      ai(
        "Superwhisper",
        "https://superwhisper.com",
        "freemium",
        "free tier; paid Pro",
        "Local dictation for macOS and iOS with on-device models and custom modes.",
        ["Dictation that never leaves the device", "System-wide and fast enough to use all day"],
        ["Apple platforms only", "The better models need a recent chip"],
        5,
        4,
        4
      ),
      ai(
        "Piper TTS",
        "https://github.com/rhasspy/piper",
        "open source",
        "free",
        "Fast local text-to-speech with downloadable voices.",
        ["Offline speech synthesis with no service in the loop", "Light enough for a Raspberry Pi"],
        ["Voices are less natural than the commercial cloud ones", "Few languages compared with the paid APIs"],
        5,
        4,
        4
      ),
      ai(
        "ComfyUI + Stable Diffusion",
        "https://github.com/comfyanonymous/ComfyUI",
        "open source",
        "free",
        "Local image generation with full control over the pipeline.",
        ["Prompts and reference images stay local", "No content filter between you and the model"],
        ["GPU-hungry and model downloads are large", "Weights come from unvetted sources, so check provenance"],
        5,
        3,
        4
      ),
      ai(
        "Draw Things",
        "https://drawthings.ai",
        "commercial",
        "free",
        "Local image generation on Apple hardware with a curated model list.",
        ["Runs entirely on-device, including on an iPhone", "Simpler than ComfyUI and just as private"],
        ["Limited by Apple silicon memory", "Fewer knobs for advanced pipelines"],
        5,
        4,
        4
      ),
      ai(
        "LibreTranslate (self-hosted)",
        "https://libretranslate.com",
        "open source",
        "free (self-hosted); paid cloud",
        "A self-hostable machine-translation API.",
        ["Text never leaves your server", "A drop-in replacement for the commercial translation APIs"],
        ["Quality trails DeepL for less common pairs", "The public instance is rate-limited and shared"],
        5,
        4,
        4
      ),
      ai(
        "Continue.dev",
        "https://continue.dev",
        "open source",
        "free",
        "An IDE assistant that can point at a local model or at your own API key.",
        ["Model-agnostic and auditable", "Local mode keeps code on the machine"],
        ["Setup is manual", "Only as private as the model you point it at"],
        4,
        4,
        3
      ),
      ai(
        "Aider",
        "https://aider.chat",
        "open source",
        "free",
        "A terminal coding agent that edits your repo and commits, with local or hosted models.",
        ["Git-native and transparent about every change", "Works fully offline with a local model"],
        ["Command-line workflow", "Context windows limit large refactors"],
        4,
        4,
        3
      ),
      ai(
        "Zed",
        "https://zed.dev",
        "open source",
        "free; paid Pro",
        "A fast editor whose AI features can use your own keys or a local model.",
        ["Open source, with AI optional rather than load-bearing", "Native performance"],
        ["Hosted AI features still send context", "Local model support is newer than the rest"],
        4,
        4,
        3
      ),
      ai(
        "Cursor (privacy mode)",
        "https://cursor.com",
        "paid",
        "$20/mo",
        "A VS Code fork with an AI agent; privacy mode stops code retention and training.",
        ["Strong editor integration and a documented privacy mode", "Familiar to anyone who uses VS Code"],
        ["Your code still goes to their servers to be processed", "The mode is a contractual promise, not a cryptographic one"],
        3,
        3,
        2
      ),
      ai(
        "GitHub Copilot",
        "https://github.com/features/copilot",
        "freemium",
        "free tier; $10/mo",
        "Completion and chat inside your editor and on github.com.",
        ["Ubiquitous, with policy controls for organisations", "Content exclusion rules for sensitive repositories"],
        ["Snippets and context are sent to GitHub's service", "Consumer defaults differ from business ones"],
        2,
        3,
        2
      ),
    ],
  },
];

export const AI_CAUTION =
  "None of these are secret-keepers. A prompt is plaintext wherever it runs, so it is visible to the model operator, anyone with process against them, and any malware on the machine that renders the answer. Never paste credentials, customer records or source you are contractually barred from disclosing, and strip metadata before you attach a file.";

export function ratingLabel(score) {
  return ["", "hostile", "weak", "conditional", "strong", "airtight"][score] || "unknown";
}

// One ranked list across every group: privacy first, then security, because a
// private tool that leaks sideways is still a liability.
export const AI_RANKED = AI_GROUPS.flatMap((g) =>
  g.tools.map((t) => ({ ...t, groupId: g.id, groupLabel: g.label }))
).sort(
  (a, b) => b.privacy - a.privacy || b.security - a.security || a.name.localeCompare(b.name)
);