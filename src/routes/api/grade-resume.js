import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";
import { rateLimitRoute } from "@/lib/rate-limit.middleware";
const LIMITS = { capacity: 4, refillPerHour: 8 };
import { gradeResume } from "@/lib/resume-grader.server";

const text = (value, min, max) =>
  typeof value === "string" && value.length >= min && value.length <= max ? value : null;

function readInput(body) {
  if (!body || typeof body !== "object") return null;
  const resume = text(body.resume, 120, 20000);
  if (!resume) return null;
  return {
    resume,
    level: text(body.level, 2, 40) ?? "early career",
    role: text(body.role, 0, 120) ?? "",
  };
}

// Grades one resume against the level it is applying at. Signed-in only: it
// spends model credits.
export const Route = createFileRoute("/api/grade-resume")({
  server: {
    middleware: [requireUserRoute, rateLimitRoute(LIMITS)],
    handlers: {
      POST: async ({ request, context }) => {
        const body = await request.json().catch(() => null);
        const input = readInput(body);
        if (!input) {
          return Response.json(
            { error: "paste at least a few lines of the resume" },
            { status: 400 }
          );
        }
        try {
          return Response.json(await gradeResume(input));
        } catch (error) {
          return Response.json(
            { error: error?.message || "the screener could not answer just now" },
            { status: error?.status || 502 }
          );
        }
      },
    },
  },
});