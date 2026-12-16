import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { rateLimit } from "@/lib/rate-limit.middleware";

/**
 * Marks a short explanation written by the visitor and returns the gap that is
 * worth fixing. Signed-in only: it spends model credits.
 */
export const explainBack = createServerFn({ method: "POST" })
  .middleware([requireUser, rateLimit({ capacity: 10, refillPerHour: 30 })])
  .validator(
    z.object({
      concept: z.string().min(2).max(120),
      text: z.string().min(20).max(2000),
    })
  )
  .handler(async ({ data, context }) => {
    const { invokeLLM } = await import("@/lib/llm.server");
    const raw = await invokeLLM({
        prompt: [
          "You are a hardware-security instructor marking a short explanation written by an experienced engineer.",
          `Concept: ${data.concept}`,
          `Their explanation: """${data.text}"""`,
          "Judge it for accuracy and for whether it would actually let someone use the idea.",
          "Be direct and specific. No praise padding, no restating their answer.",
          "verdict: one sentence on whether the explanation is correct and complete enough.",
          "strengths: 0 to 2 short phrases that are genuinely right.",
          "gaps: 1 or 2 short phrases naming exactly what is missing or wrong.",
          "next: one sentence naming the next thing worth studying.",
          "Keep the whole answer under 90 words.",
        ].join("\n"),
        response_json_schema: {
          type: "object",
          properties: {
            verdict: { type: "string" },
            strengths: { type: "array", items: { type: "string" } },
            gaps: { type: "array", items: { type: "string" } },
            next: { type: "string" },
          },
          required: ["verdict", "strengths", "gaps", "next"],
        },
      });

    // A model sometimes answers with the JSON as text, or drops a list field.
    let parsed = raw;
    if (typeof parsed === "string") {
      try {
        parsed = JSON.parse(parsed);
      } catch {
        parsed = { verdict: parsed };
      }
    }
    const lines = (value) =>
      Array.isArray(value)
        ? value.filter(Boolean).map((v) => String(v).trim())
        : value
          ? [String(value).trim()]
          : [];
    const answer = {
      verdict: String(parsed?.verdict || "").trim(),
      strengths: lines(parsed?.strengths),
      gaps: lines(parsed?.gaps),
      next: String(parsed?.next || "").trim(),
    };
    if (!answer.verdict && answer.gaps.length === 0) {
      throw Object.assign(new Error("the checker came back empty, try it again"), { status: 502 });
    }
    return answer;
  });

/**
 * The live wire: the newest posts from the public hardware-security feeds.
 * Public, cached for ten minutes, and empty rather than broken when a source
 * is unreachable.
 */
export const getNewsfeed = createServerFn({ method: "GET" }).handler(async () => {
  const { fetchFeedItems } = await import("@/lib/feeds.server");
  return fetchFeedItems();
});

/**
 * Runs one submission against its test cases on the sandboxed judge.
 * Signed-in only: it sends code to an execution service.
 */
export const runCode = createServerFn({ method: "POST" })
  .middleware([requireUser, rateLimit({ capacity: 8, refillPerHour: 15 })])
  .validator(
    z.object({
      language: z.enum(["python", "c", "cpp", "asm"]),
      code: z.string().min(1).max(20000),
      cases: z
        .array(
          z.object({
            stdin: z.string().max(4000).optional(),
            expected: z.string().max(4000).optional(),
          })
        )
        .min(1)
        .max(6),
    })
  )
  .handler(async ({ data }) => {
    const { runJudge } = await import("@/lib/judge.server");
    return runJudge(data);
  });

/**
 * Solves a circuit analysis problem from a photograph: transcribes the circuit,
 * then shows the working line by line. Signed-in only: it spends model credits.
 */
export const solveCircuitProblem = createServerFn({ method: "POST" })
  .middleware([requireUser, rateLimit({ capacity: 3, refillPerHour: 6 })])
  .validator(
    z.object({
      // full-resolution photo as a data URI (base64 ≈ 4/3 × bytes); 6M chars ≈ 4.5 MB
      file_uri: z.string().min(8).max(6_000_000),
      note: z.string().max(400).optional(),
      method: z.enum(["any", "nodal", "mesh", "thevenin", "superposition"]).optional(),
    })
  )
  .handler(async ({ data, context }) => {
    const { solveCircuitPhoto } = await import("@/lib/circuit-solver.server");
    return solveCircuitPhoto(data);
  });