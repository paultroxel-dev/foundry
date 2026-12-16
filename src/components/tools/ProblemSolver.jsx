import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Camera, Loader2, ScanLine, X } from "lucide-react";
import { toDataURI } from "@/lib/imageDataURI";
import { useAuth } from "@/lib/AuthContext";
import { solveCircuitProblem } from "@/lib/server-fns";
import SolutionSteps from "@/components/tools/SolutionSteps";
import { Image } from "@/components/ui/image";

const METHODS = [
  { id: "any", label: "my choice" },
  { id: "nodal", label: "nodal" },
  { id: "mesh", label: "mesh" },
  { id: "thevenin", label: "thevenin" },
  { id: "superposition", label: "superposition" },
];

/** Photograph a circuit problem, get the reading, the method and every line of working. */
export default function ProblemSolver() {
  const { isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();
  const solve = useServerFn(solveCircuitProblem);
  const inputRef = useRef(null);
  const previewRef = useRef(null);
  const dimensionsRef = useRef(null);
  const requestRef = useRef(0);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [note, setNote] = useState("");
  const [method, setMethod] = useState("any");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => () => { if (previewRef.current) URL.revokeObjectURL(previewRef.current); }, []);

  const pick = (next) => {
    if (!next) return;
    if (!/^image\//.test(next.type)) {
      setError("that file is not an image - use a photo, a screenshot or a scan");
      return;
    }
    if (next.size > 8 * 1024 * 1024) {
      setError("that image is over 8 MB - crop it down to the circuit");
      return;
    }
    requestRef.current += 1;
    setBusy(false);
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = URL.createObjectURL(next);
    dimensionsRef.current = null;
    setPreview(previewRef.current);
    setFile(next);
    setResult(null);
    setError(null);
  };

  const clear = () => {
    requestRef.current += 1;
    setBusy(false);
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = null;
    setPreview(null);
    setFile(null);
    setResult(null);
    setError(null);
  };

  const submit = async () => {
    if (!file || busy) return;
    const requestId = ++requestRef.current;
    const sourceImage = preview;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      // Local-owner mode: no upload service. The full-resolution bytes ride the
      // server-fn payload as a data URI; the vision model reads the small print.
      const file_uri = await toDataURI(file);
      const answer = await Promise.race([
        solve({ data: { file_uri, note: note.trim() || undefined, method } }),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error("the solver took too long - try again with a sharper photo")), 180000)
        ),
      ]);
      if (requestRef.current === requestId) setResult({ ...answer, sourceImage, sourceSize: dimensionsRef.current });
    } catch (err) {
      if (requestRef.current === requestId) setError(err?.message || "the solver could not answer just now");
    } finally {
      if (requestRef.current === requestId) setBusy(false);
    }
  };

  return (
    <div className="grid gap-4">
      <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-5">
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            pick(e.dataTransfer.files?.[0]);
          }}
          className="rounded-xl border border-dashed border-white/12 bg-ink/40 p-4"
        >
          {preview ? (
            <div className="grid gap-3">
              <Image
                src={preview}
                fittingType="fit"
                alt="the circuit you are about to solve"
                onLoad={(event) => { dimensionsRef.current = { width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight }; }}
                className="max-h-72 w-full rounded-lg object-contain"
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="rounded-full border border-white/12 px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/45 hover:border-mint/35 hover:text-mint"
                >
                  replace photo
                </button>
                <button
                  type="button"
                  onClick={clear}
                  className="inline-flex items-center gap-1 rounded-full border border-white/12 px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/45 hover:border-ember/40 hover:text-ember"
                >
                  <X className="h-3 w-3" /> remove
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="flex w-full flex-col items-center gap-2 py-8 text-center"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-mint/10">
                <Camera className="h-4 w-4 text-mint" />
              </span>
              <span className="text-[13px] text-foreground/75">Drop a photo of the circuit, or choose one</span>
              <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/25">
                png, jpg or webp · up to 8 MB
              </span>
            </button>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => pick(e.target.files?.[0])}
          />
        </div>

        <label className="mt-4 grid gap-1.5">
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">
            anything the photo does not show · optional
          </span>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={400}
            placeholder="Find the current in R3, or: the source is 9 V RMS at 1 kHz"
            className="w-full rounded-lg border border-white/10 bg-ink/60 px-3 py-2 text-[13px] text-foreground/85 outline-none placeholder:text-white/20 focus:border-mint/40"
          />
        </label>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">solve by</span>
          {METHODS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMethod(m.id)}
              className={
                method === m.id
                  ? "rounded-full border border-mint/40 bg-mint/[0.08] px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-mint"
                  : "rounded-full border border-white/[0.08] px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/30 hover:border-white/25"
              }
            >
              {m.label}
            </button>
          ))}
        </div>

        {isLoadingAuth ? (
          <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-white/25">
            checking your session
          </p>
        ) : isAuthenticated ? (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={submit}
              disabled={!file || busy}
              className="flex items-center gap-1.5 rounded-full bg-mint px-4 py-1.5 text-[12.5px] font-medium text-ink transition-colors hover:bg-mint/85 disabled:opacity-40"
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ScanLine className="h-3.5 w-3.5" />}
              {busy ? "reading the circuit" : "solve it"}
            </button>
            <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/25">
              the photo is stored privately
            </span>
          </div>
        ) : (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => navigateToLogin()}
              className="rounded-full bg-mint px-4 py-1.5 text-[12.5px] font-medium text-ink hover:bg-mint/85"
            >
              Sign in to solve it
            </button>
            <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/25">
              the solver runs a model, so it needs an account
            </span>
          </div>
        )}

        {error && (
          <p className="mt-3 rounded-lg border border-ember/35 bg-ember/[0.07] px-3 py-2 font-mono text-[10.5px] leading-relaxed text-ember/85">
            {error}
          </p>
        )}
      </div>

      {busy && (
        <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-white/30">
          <Loader2 className="h-3 w-3 animate-spin" /> transcribing the circuit, then solving it line by line
        </p>
      )}

      {result && <SolutionSteps result={result} />}
    </div>
  );
}