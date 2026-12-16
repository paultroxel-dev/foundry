import { useState } from "react";
import { Camera, Trash2 } from "lucide-react";

import { useBenchLog } from "@/lib/benchLog";

// Blob URL so the browser renders the image in its own tab (a data: URL
// top-level window is blocked by modern browsers as a navigational hazard).
function dataUriToBlob(uri) {
  try {
    const [meta, b64] = uri.split(",");
    const mime = meta.match(/^data:(image\/[a-z0-9.+-]+)/i)?.[1] || "image/jpeg";
    const bytes = atob(b64);
    const buf = new Uint8Array(bytes.length);
    for (let i = 0; i < bytes.length; i++) buf[i] = bytes.charCodeAt(i);
    return new Blob([buf], { type: mime });
  } catch {
    return null;
  }
}

export default function BenchEntryList() {
  const { entries, removeEntry } = useBenchLog();
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  const openPhoto = (entry) => {
    // Entries hold their own data URI now (no signed-url round trip).
    // Legacy entries with Base44 file URIs fail honestly.
    if (!entry.photo?.startsWith("data:image/")) {
      setError("This old entry's photo was stored on Base44 and cannot be reopened. Attach it again to keep a local copy.");
      return;
    }
    const blob = dataUriToBlob(entry.photo);
    if (!blob) {
      setError("That photo could not be opened.");
      return;
    }
    const url = URL.createObjectURL(blob);
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    window.open(url, "_blank", "noopener");
  };

  if (entries.length === 0) {
    return (
      <div className="rounded-2xl border border-white/[0.07] bg-white/[0.015] px-5 py-10 text-center">
        <p className="text-[13.5px] text-white/40">
          Nothing logged yet. The first entry is usually the device that made you buy a better probe.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {error && (
        <p className="rounded-lg border border-ember/30 bg-ember/[0.07] px-3 py-2 text-[12px] text-ember">
          {error}
        </p>
      )}
      {entries.map((e) => (
        <article
          key={e.id}
          className="rounded-2xl border border-white/[0.08] bg-panel/40 p-4"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-heading text-[15px] text-foreground">{e.device}</h3>
            <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/30">
              {e.date || e.created?.slice(0, 10)}
              {e.tool ? ` · ${e.tool}` : ""}
            </span>
          </div>
          <p className="mt-1.5 text-[13px] leading-relaxed text-foreground/80">{e.summary}</p>
          {e.notes && (
            <pre className="mt-2 whitespace-pre-wrap font-mono text-[11.5px] leading-relaxed text-white/45">
              {e.notes}
            </pre>
          )}
          <div className="mt-3 flex items-center gap-3">
            {e.photo && (
              <button
                onClick={() => openPhoto(e)}
                disabled={busyId === e.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/40 hover:border-azure/40 hover:text-azure disabled:opacity-40"
              >
                <Camera className="h-3 w-3" />
                {busyId === e.id ? "signing" : "open photo"}
              </button>
            )}
            <button
              onClick={() => removeEntry(e.id)}
              className="ml-auto inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/25 hover:text-ember"
            >
              <Trash2 className="h-3 w-3" /> delete
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}