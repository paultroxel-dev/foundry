import { getOwnerToken } from "@/lib/ownerToken";

/**
 * Sends one answer to the marking route. Resolves only with a scorecard, so a
 * failed call can never reach the score panel as a half-filled object.
 */
export async function requestMark(payload) {
  const token = getOwnerToken();
  const response = await fetch("/api/score-answer", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });

  const body = await response.json().catch(() => null);
  if (response.status === 401) throw new Error("sign in again to be marked");
  if (!response.ok || !body || typeof body.score !== "number") {
    throw new Error(body?.error || "the marker could not answer just now");
  }
  return {
    score: body.score,
    verdict: body.verdict || "",
    strengths: Array.isArray(body.strengths) ? body.strengths : [],
    gaps: Array.isArray(body.gaps) ? body.gaps : [],
    follow_up: body.follow_up || "",
    better: body.better || "",
  };
}