import { useState } from "react";
import { Loader2, ScanText } from "lucide-react";
import { requestResumeGrade } from "@/lib/gradeResume";
import { useAuth } from "@/lib/AuthContext";
import ResumeGradeResult from "@/components/career/ResumeGradeResult";

const LEVELS = [
  { id: "intern", label: "Intern" },
  { id: "early career", label: "Early career" },
  { id: "senior", label: "Senior" },
  { id: "principal", label: "Principal" },
];

const SAMPLE = `ALEX MORENO
Firmware Engineer · 4 years

EXPERIENCE
Firmware Engineer, Northwind Instruments (2022 - present)
- Worked on the firmware for a new sensor board.
- Fixed bugs reported by the test team.
- Used C, Python and a logic analyser.

Junior Engineer, Halden Controls (2020 - 2022)
- Helped with board bring-up.
- Wrote some test scripts.

EDUCATION
BSc Electrical Engineering, State University, 2020`;

/** Paste a resume, get the screen decision a hiring manager would make. */
export default function ResumeGrader() {
  const { isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();
  const [level, setLevel] = useState("early career");
  const [role, setRole] = useState("");
  const [resume, setResume] = useState("");
  const [busy, setBusy] = useState(false);
  const [grade, setGrade] = useState(null);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e?.preventDefault();
    if (resume.trim().length < 120 || busy) return;
    setBusy(true);
    setError(null);
    setGrade(null);
    try {
      setGrade(await requestResumeGrade({ resume, level, role }));
    } catch (err) {
      setError(err?.message || "the screener could not answer just now");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
      <form
        onSubmit={submit}
        className="rounded-2xl border border-white/[0.08] bg-panel/40 p-5"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">
            applying at
          </span>
          {LEVELS.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setLevel(l.id)}
              className={
                level === l.id
                  ? "rounded-full border border-mint/40 bg-mint/[0.08] px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-mint"
                  : "rounded-full border border-white/[0.08] px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/30 hover:border-white/25"
              }
            >
              {l.label}
            </button>
          ))}
        </div>

        <label className="mt-4 grid gap-1.5">
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">
            target role · optional
          </span>
          <input
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Embedded security engineer, medical devices"
            className="w-full rounded-lg border border-white/10 bg-ink/60 px-3 py-2 text-[13px] text-foreground/85 outline-none placeholder:text-white/20 focus:border-mint/40"
          />
        </label>

        <label className="mt-3 grid gap-1.5">
          <span className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">
            <span>the resume, pasted as text · {resume.trim().length} characters</span>
            <button
              type="button"
              onClick={() => setResume(SAMPLE)}
              className="normal-case tracking-normal text-white/25 underline decoration-white/20 underline-offset-2 hover:text-mint/70"
            >
              use a weak example
            </button>
          </span>
          <textarea
            value={resume}
            onChange={(e) => setResume(e.target.value)}
            rows={12}
            placeholder="Paste the whole thing: headings, bullets, dates. Tables and columns become messy text, which is exactly what a screener sees."
            className="w-full resize-y rounded-lg border border-white/10 bg-ink/60 px-3 py-2 font-mono text-[12px] leading-relaxed text-foreground/80 outline-none placeholder:text-white/20 focus:border-mint/40"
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
              disabled={busy || resume.trim().length < 120}
              className="flex items-center gap-1.5 rounded-full bg-mint px-4 py-1.5 text-[12.5px] font-medium text-ink transition-colors hover:bg-mint/85 disabled:opacity-40"
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ScanText className="h-3.5 w-3.5" />}
              {busy ? "screening it" : "grade my resume"}
            </button>
            {resume.trim().length > 0 && resume.trim().length < 120 && (
              <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/25">
                paste the whole resume, not one line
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
              Sign in to grade it
            </button>
            <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/25">
              the screener runs a model, so it needs an account
            </span>
          </div>
        )}

        {error && (
          <p className="mt-3 rounded-lg border border-ember/35 bg-ember/[0.07] px-3 py-2 font-mono text-[10.5px] leading-relaxed text-ember/85">
            {error}
          </p>
        )}
      </form>

      <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-4">
        <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
          the screen decision
        </p>

        {!grade && !busy && (
          <p className="mt-3 text-[12.5px] leading-relaxed text-foreground/55">
            Nothing graded yet. Paste a resume and pick the level it is applying at: the same
            bullets are strong for an intern and thin for a principal, and the marker knows it.
          </p>
        )}

        {busy && (
          <p className="mt-3 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-white/30">
            <Loader2 className="h-3 w-3 animate-spin" /> reading it the way a screener does
          </p>
        )}

        {grade && (
          <div className="mt-3">
            <ResumeGradeResult grade={grade} />
          </div>
        )}
      </div>
    </div>
  );
}