// Shared LLM client for every server function that used to call the Base44
// AI gateway (InvokeLLM). Calls the Venice API directly: OpenAI-compatible,
// billed to our own account, zero Base44 credits.
//
// Configure with either:
//   dev:  .dev.vars  (gitignored)  -> read from process.env
//   prod: platform secrets (Cloudflare Worker secrets)
// Key names: VENICE_API_KEY (or fallback OPENAI_API_KEY + OPENAI_BASE_URL
// for any OpenAI-compatible provider, e.g. a local llama.cpp/Ollama server).
//
// Mirrors the InvokeLLM shape: takes { prompt, response_json_schema, model?,
// file_urls? }, returns the parsed object (or raw string) the caller expects.

const DEFAULT_BASE = "https://api.venice.ai/api/v1";
const DEFAULT_MODEL = "qwen-3-8-27b"; // vision-capable default (only default_vision model on the catalog); override via LLM_MODEL

const clean = (raw) =>
  String(raw ?? "")
    .replace(/^\s*```(?:json)?\s*/i, "")
    .replace(/\s*```\s*$/, "")
    .trim();

/** Best-effort JSON extraction from a chatty model response. */
function parseMaybeJSON(text, schema) {
  const trimmed = clean(text);
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(trimmed.slice(start, end + 1));
      } catch {
        /* fall through */
      }
    }
  }
  // No schema: hand the raw text back for the caller to handle.
  if (!schema) return text;
  const err = new Error("the model did not return usable JSON, try it again");
  err.status = 502;
  throw err;
}

async function getConfig() {
  const env = process.env;
  const key = env.VENICE_API_KEY || env.OPENAI_API_KEY;
  const baseUrl = env.OPENAI_BASE_URL || DEFAULT_BASE;
  const model = env.LLM_MODEL || DEFAULT_MODEL;
  if (!key) {
    const err = new Error(
      "no LLM key configured: set VENICE_API_KEY in .dev.vars (dev) or as a platform secret (prod)"
    );
    err.status = 503;
    throw err;
  }
  return { key, baseUrl: baseUrl.replace(/\/$/, ""), model };
}

/**
 * Drop-in replacement for `...integrations.Core.InvokeLLM(...)`.
 * file_urls (circuit photographs) are sent as OpenAI-style image parts.
 */
export async function invokeLLM({ prompt, response_json_schema, model, file_urls }) {
  const { key, baseUrl, model: defaultModel } = await getConfig();
  const chosen = model || defaultModel;

  const contentParts = [{ type: "text", text: prompt }];
  for (const url of file_urls || []) {
    contentParts.push({ type: "image_url", image_url: { url } });
  }

  const body = {
    model: chosen,
    messages: [
      {
        role: "system",
        content: response_json_schema
          ? "You are a precise JSON-returning assistant. Respond with a single JSON object matching the schema described in the prompt. No markdown, no prose outside JSON."
          : "You are a helpful, precise assistant.",
      },
      { role: "user", content: contentParts.length === 1 ? prompt : contentParts },
    ],
    temperature: 0.2,
  };

  if (response_json_schema) {
    body.response_format = { type: "json_object" };
  }

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify(body),
  });

  if (response.status === 429) {
    const err = new Error("the model is busy right now, try again in a moment");
    err.status = 503;
    throw err;
  }
  if (response.status === 402) {
    const detail = await response.text().catch(() => "");
    const capped = /API_KEY_(?:USD|DIEM)_SPEND_LIMIT_EXCEEDED/.test(detail);
    console.error(
      "llm: 402 spend limit",
      capped ? "epoch budget cap tripped" : "insufficient account balance",
      detail.slice(0, 500)
    );
    const err = new Error(
      capped
        ? "AI budget cap reached for today — the key's daily spend limit tripped; it resets next epoch"
        : "AI provider balance is empty — top up at venice.ai or raise the key's spend limit"
    );
    err.status = 503;
    err.budgetCap = capped;
    throw err;
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    console.error("llm: provider error", response.status, detail.slice(0, 500));
    const err = new Error(`the model call failed (${response.status}), try again`);
    err.status = 502;
    throw err;
  }

  const data = await response.json();

  const usage = data?.usage;
  if (usage) {
    console.log(
      `llm: ${chosen} tokens=${usage.total_tokens ?? "?"} (in ${usage.prompt_tokens ?? "?"} / out ${usage.completion_tokens ?? "?"})`
    );
  }

  const text = data?.choices?.[0]?.message?.content;
  return parseMaybeJSON(text, response_json_schema);
}
