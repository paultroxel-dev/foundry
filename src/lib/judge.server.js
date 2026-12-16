/**
 * The judge. Code runs on a sandboxed execution service, never in this app:
 * we submit one program per test case and compare what comes back with the
 * expected output. Everything is sent base64 encoded, because source code and
 * program output are bytes, not necessarily valid text.
 */

const BASE = "https://ce.judge0.com";
const LANGUAGE_IDS = { python: 71, c: 50, cpp: 54, asm: 45 };
/* The C++ runtime defaults to C++14, and the track teaches optional and clamp. */
const COMPILER_OPTIONS = { cpp: "-std=c++17" };

const fail = (message, status = 502) => Object.assign(new Error(message), { status });

const toBase64 = (text) => {
  const bytes = new TextEncoder().encode(String(text ?? ""));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
};

const fromBase64 = (text) => {
  if (!text) return "";
  const binary = atob(text);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
};

/** Trailing spaces and blank lines are not part of an answer. */
export const normalizeOutput = (text) =>
  String(text ?? "")
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[ \t]+$/, ""))
    .join("\n")
    .replace(/\n+$/, "");

/** One case, one request: `wait=true` returns the finished result, so nothing polls. */
async function runCase(language, code, stdin) {
  const response = await fetch(`${BASE}/submissions?base64_encoded=true&wait=true`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      language_id: LANGUAGE_IDS[language],
      source_code: toBase64(code),
      stdin: toBase64(stdin || ""),
      ...(COMPILER_OPTIONS[language] ? { compiler_options: COMPILER_OPTIONS[language] } : {}),
    }),
  });

  if (response.status === 429) throw fail("the judge is busy right now, try again in a moment", 503);
  if (!response.ok) throw fail("the judge could not take the submission, try again", 502);

  const result = await response.json();
  if (!result?.status) throw fail("the judge returned nothing usable, try again", 502);

  return {
    statusId: result.status.id ?? 0,
    status: result.status.description || "unknown",
    stdout: fromBase64(result.stdout),
    stderr: fromBase64(result.stderr),
    compileOutput: fromBase64(result.compile_output),
    time: result.time || null,
  };
}

export async function runJudge({ language, code, cases }) {
  const language_id = LANGUAGE_IDS[language];
  if (!language_id) throw fail("unsupported language", 400);

  const graded = [];
  let compileOutput = "";

  for (const test of cases) {
    const result = await runCase(language, code, test.stdin);
    if (!compileOutput && result.compileOutput) compileOutput = result.compileOutput.slice(0, 2000);
    graded.push({
      passed: result.statusId === 3 && normalizeOutput(result.stdout) === normalizeOutput(test.expected),
      status: result.status,
      stdout: result.stdout.slice(0, 2000),
      expected: String(test.expected ?? "").slice(0, 2000),
      stderr: result.stderr.slice(0, 800),
      time: result.time,
    });
    // A compile error fails every case the same way: report it once.
    if (result.statusId === 6) break;
  }

  let verdict = "accepted";
  if (!graded.every((c) => c.passed)) {
    if (compileOutput) verdict = "compile";
    else if (graded.some((c) => c.status.includes("Runtime") || c.status.includes("Time"))) verdict = "runtime";
    else verdict = "wrong";
  }

  return {
    verdict,
    compileOutput,
    cases: graded,
    passed: graded.filter((c) => c.passed).length,
    total: cases.length,
  };
}