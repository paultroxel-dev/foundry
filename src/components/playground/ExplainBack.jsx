import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, PenLine } from "lucide-react";
import PageHead from "@/components/playground/PageHead";
import { explainBack } from "@/lib/server-fns";
import { useAuth } from "@/lib/AuthContext";

const CONCEPTS = [
  "setup and hold time",
  "why a voltage glitch works",
  "Hamming weight leakage",
  "what an agent actually is",
];

/** Write it in your own words, get the gap back. */
export default function ExplainBack() {
  const { isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();
  const check = useServerFn(explainBack);
  const [concept, setConcept] = useState(CONCEPTS[0]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const submit = async () => {
    if (text.trim().length < 20 || busy) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      // A stalled call used to leave the panel waiting forever, so give it a limit.
      const answer = await Promise.race([
        check({ data: { concept, text } }),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error("the checker took too long, try it again")), 20000)
        ),
      ]);
      setResult(answer);
    } catch (err) {
      setError(err?.message || "the checker could not answer just now");
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageHead
      kicker="production"
      title="Explain it back"
      blurb="Reading is not knowing. Write the concept in your own words and get told the one thing you left out, not a round of applause."
      icon={PenLine}
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-5">
          <div className="flex flex-wrap gap-1.5">
            {CONCEPTS.map((c) => (
              <button
                key={c}
                onClick={() => {
                  setConcept(c);
                  setResult(null);
                }}
                className={
                  concept === c
                    ? "rounded-full border border-mint/40 bg-mint/[0.08] px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-mint"
                    : "rounded-full border border-white/[0.08] px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/30 hover:border-white/25"
                }
              >
                {c}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <label className="mt-4 grid gap-1.5">
              <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">
                your explanation · {text.trim().length} characters
              </span>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={7}
                placeholder="Explain it as if to a colleague who has never met the term."
                className="w-full resize-y rounded-lg border border-white/10 bg-ink/60 px-3 py-2 text-[13px] leading-relaxed text-foreground/85 outline-none placeholder:text-white/20 focus:border-mint/40"
              />
            </label>

            {isLoadingAuth ? (
              <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-white/25">
                checking your session
              </p>
            ) : isAuthenticated ? (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="submit"
                  disabled={busy || text.trim().length < 20}
                  className="flex items-center gap-1.5 rounded-full bg-mint px-4 py-1.5 text-[12.5px] font-medium text-ink transition-colors hover:bg-mint/85 disabled:opacity-40"
                >
                  {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                  {busy ? "reading it" : "check my explanation"}
                </button>
                {text.trim().length > 0 && text.trim().length < 20 && (
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/25">
                    a sentence or two, at least
                  </span>
                )}
              </div>
            ) : (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigateToLogin()}
                  className="rounded-full bg-mint px-4 py-1.5 text-[12.5px] font-medium text-ink hover:bg-mint/85"
                >
                  Sign in to check it
                </button>
                <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/25">
                  the checker runs a model, so it needs an account
                </span>
              </div>
            )}

            {error && (
              <p className="mt-3 rounded-lg border border-ember/35 bg-ember/[0.07] px-3 py-2 font-mono text-[10.5px] leading-relaxed text-ember/85">
                {error}
              </p>
            )}
          </form>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-4">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
            what came back
          </p>

          {!result && !busy && (
            <p className="mt-3 text-[12.5px] leading-relaxed text-foreground/55">
              Nothing yet. Pick a concept, write two or three sentences, and send it.
            </p>
          )}

          {busy && (
            <p className="mt-3 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-white/30">
              <Loader2 className="h-3 w-3 animate-spin" /> reading your explanation
            </p>
          )}

          {result && (
            <div className="mt-3 grid gap-3">
              <p className="text-[12.5px] leading-relaxed text-foreground/80">{result.verdict}</p>

              {result.gaps?.length > 0 && (
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-ember/70">
                    the gap
                  </p>
                  <ul className="mt-1.5 grid gap-1 text-[12px] leading-relaxed text-foreground/60">
                    {result.gaps.map((g) => (
                      <li key={g}>· {g}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.strengths?.length > 0 && (
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-mint/60">
                    what held up
                  </p>
                  <ul className="mt-1.5 grid gap-1 text-[12px] leading-relaxed text-foreground/60">
                    {result.strengths.map((s) => (
                      <li key={s}>· {s}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.next && (
                <p className="border-t border-white/[0.06] pt-3 font-mono text-[10.5px] leading-relaxed text-azure/70">
                  next: {result.next}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </PageHead>
  );
}