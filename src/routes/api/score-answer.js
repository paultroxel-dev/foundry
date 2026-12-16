import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";
import { rateLimitRoute } from "@/lib/rate-limit.middleware";
const LIMITS = { capacity: 10, refillPerHour: 30 };
import { markAnswer } from "@/lib/score-answer.server";

// Bounded by hand rather than by a schema library: this route only ever takes
// four strings, and it stays loadable on its own.
const text = (value, min, max) =>
  typeof value === "string" && value.length >= min && value.length <= max ? value : null;

function readInput(body) {
  if (!body || typeof body !== "object") return null;
  const question = text(body.question, 5, 400);
  const reference = text(body.reference, 20, 4000);
  const answer = text(body.answer, 20, 4000);
  if (!question || !reference || !answer) return null;
  return {
    question,
    reference,
    answer,
    intent: text(body.intent, 0, 800) ?? "",
    trap: text(body.trap, 0, 800) ?? "",
    level: text(body.level, 1, 40) ?? "early career",
  };
}

// Marks one mock-interview answer. Signed-in callers only: it spends model credits.
export const Route = createFileRoute("/api/score-answer")({
  server: {
    middleware: [requireUserRoute, rateLimitRoute(LIMITS)],
    handlers: {
      POST: async ({ request, context }) => {
        const body = await request.json().catch(() => null);
        const input = readInput(body);
        if (!input) {
          return Response.json({ error: "that answer could not be read" }, { status: 400 });
        }
        try {
          return Response.json(await markAnswer(input));
        } catch (error) {
          return Response.json(
            { error: error?.message || "the marker could not answer just now" },
            { status: error?.status || 502 }
          );
        }
      },
    },
  },
});