// The grading rubric for one resume, kept beside the prompt so the schema and
// the normalisation cannot drift apart.
export const RESUME_SCHEMA = {
  type: "object",
  properties: {
    score: { type: "integer" },
    verdict: { type: "string" },
    strengths: { type: "array", items: { type: "string" } },
    gaps: { type: "array", items: { type: "string" } },
    ats_flags: { type: "array", items: { type: "string" } },
    rewrites: {
      type: "array",
      items: {
        type: "object",
        properties: { before: { type: "string" }, after: { type: "string" } },
        required: ["before", "after"],
      },
    },
    next: { type: "string" },
  },
  required: ["score", "verdict", "strengths", "gaps", "ats_flags", "rewrites", "next"],
};

export function buildPrompt({ resume, level, role }) {
  return [
    "You are a hiring manager for hardware, embedded and security engineering roles. You are screening one resume, the way a real screener does: seven seconds, then a decision.",
    `The candidate is applying at this level: ${level}.`,
    role ? `The target role: ${role}.` : "No specific posting was given, so judge it for the level alone.",
    "Score 0-100 for whether this resume earns a first-round screen:",
    "0-29 no evidence of engineering work, or unreadable.",
    "30-49 claims with no mechanism, no numbers, no scope.",
    "50-69 relevant but generic: it could be anyone's resume at that level.",
    "70-84 specific, evidenced, and scoped correctly for the level.",
    "85-100 unusually strong: the screener would forward it with a note.",
    "Be direct. No praise padding, no restating the resume.",
    "verdict: one sentence, second person, on the decision you would actually make.",
    "strengths: 0 to 3 short phrases that genuinely earn the screen.",
    "gaps: 1 to 3 short phrases naming what a screener cannot tell from this resume.",
    "ats_flags: 0 to 4 short phrases naming anything that breaks machine parsing or a fast scan (tables or columns, graphics or skill bars, missing or inconsistent dates, non-standard section headings, headers and footers holding content, no keywords from the target level). Empty if the format is clean.",
    "rewrites: 1 to 3 objects, each a weak line quoted from the resume (before) and the stronger version (after). Use only facts already present. Where a number is missing, write a placeholder in square brackets, never an invented figure.",
    "next: one sentence naming the single change that would move the score most.",
    "Keep verdict, strengths, gaps, ats_flags and next under 110 words together.",
    `Resume: """${resume}"""`,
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

const rewrites = (value) =>
  Array.isArray(value)
    ? value
        .filter((r) => r && (r.before || r.after))
        .map((r) => ({ before: String(r.before || "").trim(), after: String(r.after || "").trim() }))
        .slice(0, 3)
    : [];

/** Grades one resume and returns a shape the panel can always render. */
export async function gradeResume(data) {
  const { invokeLLM } = await import("@/lib/llm.server");
  const raw = await invokeLLM({
    prompt: buildPrompt(data),
    response_json_schema: RESUME_SCHEMA,
  });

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
    const error = new Error("the screener came back without a score, try it again");
    error.status = 502;
    throw error;
  }
  return {
    score: Math.max(0, Math.min(100, Math.round(number))),
    verdict: String(parsed?.verdict || "").trim(),
    strengths: lines(parsed?.strengths),
    gaps: lines(parsed?.gaps),
    ats_flags: lines(parsed?.ats_flags),
    rewrites: rewrites(parsed?.rewrites),
    next: String(parsed?.next || "").trim(),
  };
}