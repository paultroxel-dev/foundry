// The marking rubric for one mock-interview answer. Kept out of the server
// function so the prompt, the schema and the normalisation sit together.
export const ANSWER_SCHEMA = {
  type: "object",
  properties: {
    score: { type: "integer" },
    verdict: { type: "string" },
    strengths: { type: "array", items: { type: "string" } },
    gaps: { type: "array", items: { type: "string" } },
    follow_up: { type: "string" },
    better: { type: "string" },
  },
  required: ["score", "verdict", "strengths", "gaps", "follow_up", "better"],
};

export function buildPrompt({ question, intent, reference, trap, level, answer }) {
  return [
    "You are the interviewer in a mock hardware and embedded-security interview. Mark one answer the candidate typed, the way an interviewer fills in the scorecard.",
    `Level being interviewed: ${level}.`,
    `Question: ${question}`,
    intent ? `What this question is really testing: ${intent}` : "",
    `Reference answer from the question bank: """${reference}"""`,
    trap ? `The trap most candidates fall into: ${trap}` : "",
    `Candidate's answer: """${answer}"""`,
    "Score 0-100:",
    "0-29 wrong, or no mechanism at all.",
    "30-49 memorised phrases, no mechanism and no consequence.",
    "50-69 correct but shallow: it stops before the consequence or the trade-off.",
    "70-84 correct, specific, states what it costs and when it breaks.",
    "85-100 unusually good: the interviewer would dig deeper instead of moving on.",
    "Be direct. No praise padding, no restating their answer, no hedging.",
    "verdict: one sentence, second person, on whether this holds up at that level.",
    "strengths: 0 to 2 short phrases that are genuinely right.",
    "gaps: 1 to 3 short phrases naming exactly what was missing or wrong.",
    "follow_up: the single next question a real interviewer would ask after this answer.",
    "better: at most two sentences giving the strongest version of the part they missed, not the whole reference answer.",
    "Keep verdict, strengths, gaps and follow_up under 80 words together.",
  ]
    .filter(Boolean)
    .join("\n");
}

const lines = (value) =>
  Array.isArray(value)
    ? value.filter(Boolean).map((v) => String(v).trim())
    : value
      ? [String(value).trim()]
      : [];

/** Marks one answer and returns a shape the scorecard can always render. */
export async function markAnswer(data) {
  const { invokeLLM } = await import("@/lib/llm.server");
  const raw = await invokeLLM({
    prompt: buildPrompt(data),
    response_json_schema: ANSWER_SCHEMA,
  });

  // A model sometimes answers with the JSON as text, or drops a field.
  let parsed = raw;
  if (typeof parsed === "string") {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      parsed = { verdict: parsed };
    }
  }
  const number = Number(parsed?.score);
  if (!Number.isFinite(number)) {
    const error = new Error("the marker came back without a score, try it again");
    error.status = 502;
    throw error;
  }
  return {
    score: Math.max(0, Math.min(100, Math.round(number))),
    verdict: String(parsed?.verdict || "").trim(),
    strengths: lines(parsed?.strengths),
    gaps: lines(parsed?.gaps),
    follow_up: String(parsed?.follow_up || "").trim(),
    better: String(parsed?.better || "").trim(),
  };
}