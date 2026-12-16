import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { runCode } from "@/lib/server-fns";
import { useAuth } from "@/lib/AuthContext";

/** One place to send a submission and keep the verdict, shared by every judge screen. */
export function useJudge() {
  const submit = useServerFn(runCode);
  const { isAuthenticated } = useAuth();
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const execute = async (language, code, cases) => {
    setRunning(true);
    setError(null);
    setResult(null);
    try {
      const answer = await submit({ data: { language, code, cases } });
      setResult(answer);
      return answer;
    } catch (err) {
      setError(err?.message || "the judge did not answer, try again");
      return null;
    } finally {
      setRunning(false);
    }
  };

  return { execute, running, result, error, isAuthenticated, reset: () => { setResult(null); setError(null); } };
}