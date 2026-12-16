// Shared LLM client for every server function that used to call the Base44
// AI gateway (InvokeLLM). Multi-provider gateway: Venice primary, Lumo API
// (OpenAI-compatible, https://lumo-api.proton.me/v1) as opt-in fallback.
//
// Configure with either:
//   dev:  .dev.vars  (gitignored)  -> read from process.env
//   prod: platform secrets (Cloudflare Worker secrets)
// Key names: VENICE_API_KEY (primary), LUMO_API_KEY (fallback provider).
// Behavior knobs:
//   LLM_FALLBACK_ENABLED=1    -> enable the provider chain (default: primary only)
//   LLM_PROVIDER              -> re-pin the primary ("venice" | "lumo")
//   VENICE_MODEL / LUMO_MODEL -> per-provider default model overrides
//
// Mirrors the InvokeLLM shape: takes { prompt, response_json_schema, model?,
// file_urls? }, returns the parsed object (or raw string) the caller expects.
// Fallback policy: 402 / 429 / 5xx / network errors defer to the next enabled
// provider; other 4xx client errors (bad schema, bad auth) fail LOUD and are
// never silently rescued.

const VENICE_DEFAULT_BASE = "https://api.venice.ai/api/v1";
const VENICE_DEFAULT_MODEL = "qwen-3-8-27b"; // vision-capable default (only default_vision model on the catalog); override via VENICE_MODEL
const LUMO_DEFAULT_BASE = "https://lumo-api.proton.me/v1";
const LUMO_DEFAULT_MODEL = "lumo-lite"; // pinned after live catalog probe 2026-12-16 (fn-calling + vision confirmed, cheapest tier)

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

function httpError(status, message, extra) {
  const err = new Error(message);
  err.status = status;
  if (extra) Object.assign(err, extra);
  return err;
}

const PROVIDERS = {
  venice: {
    keyName: "VENICE_API_KEY",
    baseUrl: () => (process.env.VENICE_BASE_URL || VENICE_DEFAULT_BASE).replace(/\/$/, ""),
    defaultModel: () => process.env.VENICE_MODEL || VENICE_DEFAULT_MODEL,
    describe402(detail) {
      const capped = /API_KEY_(?:USD|DIEM)_SPEND_LIMIT_EXCEEDED/.test(detail);
      console.error(
        "llm: 402 spend limit",
        capped ? "epoch budget cap tripped" : "insufficient account balance",
        detail.slice(0, 500)
      );
      return {
        budgetCap: capped,
        message: capped
          ? "AI budget cap reached for today \u2014 the key's daily spend limit tripped; it resets next epoch"
          : "AI provider balance is empty \u2014 top up at venice.ai or raise the key's spend limit",
      };
    },
  },
  lumo: {
    keyName: "LUMO_API_KEY",
    baseUrl: () => LUMO_DEFAULT_BASE,
    defaultModel: () => process.env.LUMO_MODEL || LUMO_DEFAULT_MODEL,
    describe402(detail) {
      console.error("llm: 402 from lumo (credits exhausted?)", detail.slice(0, 500));
      return {
        budgetCap: false,
        message:
          "Lumo API credits are exhausted \u2014 check API credit usage in your Proton account settings",
      };
    },
  },
};

/** Provider chain: pinned primary first; others only when LLM_FALLBACK_ENABLED=1. */
function providerOrder() {
  const all = ["venice", "lumo"];
  const first = process.env.LLM_PROVIDER || "venice";
  const order = [first, ...all.filter((p) => p !== first)];
  if (process.env.LLM_FALLBACK_ENABLED !== "1") return [order[0]];
  return order;
}

/**
 * Drop-in replacement for the Base44 ...integrations.Core.InvokeLLM(...) call.
 * file_urls (circuit photographs) are sent as OpenAI-style image parts.
 */
export async function invokeLLM({ prompt, response_json_schema, model, file_urls }) {
  const order = providerOrder();
  let lastErr = null;

  for (let i = 0; i < order.length; i++) {
    const name = order[i];
    const prov = PROVIDERS[name];
    if (!prov) throw httpError(500, "unknown LLM_PROVIDER: " + name);
    const key = process.env[prov.keyName];
    if (!key) {
      console.error("llm: skipping " + name + " (no " + prov.keyName + " configured)");
      continue;
    }
    const moreLeft = i < order.length - 1;
    const baseUrl = prov.baseUrl();
    const chosen = model || prov.defaultModel();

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

    let response;
    try {
      response = await fetch(baseUrl + "/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
        body: JSON.stringify(body),
      });
    } catch (e) {
      console.error("llm: network error via " + name, e?.message);
      if (moreLeft) console.error("llm: " + name + " unreachable -> trying next provider");
      lastErr = httpError(502, "the model call failed (network), try again");
      continue;
    }

    if (response.status === 429) {
      lastErr = httpError(503, "the model is busy right now, try again in a moment");
      if (moreLeft) console.error("llm: " + name + " busy (429) -> trying next provider");
      continue;
    }

    if (response.status === 402) {
      const detail = await response.text().catch(() => "");
      const info = prov.describe402(detail);
      lastErr = httpError(503, info.message, { budgetCap: info.budgetCap, provider: name });
      if (moreLeft) console.error("llm: " + name + " 402 -> trying next provider");
      continue;
    }

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error("llm: provider error via " + name, response.status, detail.slice(0, 500));
      const err = httpError(502, "the model call failed (" + response.status + "), try again");
      if (response.status >= 500) {
        lastErr = err;
        if (moreLeft) console.error("llm: " + name + " " + response.status + " -> trying next provider");
        continue;
      }
      throw err; // 4xx client error: loud, never silently rescued
    }

    const data = await response.json();

    const usage = data?.usage;
    if (usage) {
      console.log(
        "llm: " +
          name +
          ":" +
          chosen +
          " tokens=" +
          (usage.total_tokens ?? "?") +
          " (in " +
          (usage.prompt_tokens ?? "?") +
          " / out " +
          (usage.completion_tokens ?? "?") +
          ")"
      );
    }

    const text = data?.choices?.[0]?.message?.content;
    return parseMaybeJSON(text, response_json_schema);
  }

  if (lastErr) throw lastErr;
  throw httpError(
    503,
    "no LLM key configured: set VENICE_API_KEY (and/or LUMO_API_KEY) in .dev.vars (dev) or as platform secrets (prod)"
  );
}
