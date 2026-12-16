import { getOwnerToken } from "@/lib/ownerToken";

/**
 * Sends one resume to the grading route. Resolves only with a full grade, so a
 * failed call can never reach the panel as a half-filled object.
 */
export async function requestResumeGrade(payload) {
  const token = getOwnerToken();
  const response = await fetch("/api/grade-resume", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });

  const body = await response.json().catch(() => null);
  if (response.status === 401) throw new Error("sign in again to grade a resume");
  if (!response.ok || !body || typeof body.score !== "number") {
    throw new Error(body?.error || "the screener could not answer just now");
  }
  return {
    score: body.score,
    verdict: body.verdict || "",
    strengths: Array.isArray(body.strengths) ? body.strengths : [],
    gaps: Array.isArray(body.gaps) ? body.gaps : [],
    ats_flags: Array.isArray(body.ats_flags) ? body.ats_flags : [],
    rewrites: Array.isArray(body.rewrites) ? body.rewrites : [],
    next: body.next || "",
  };
}