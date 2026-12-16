import { useState } from "react";
import { Camera, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useBenchLog } from "@/lib/benchLog";

export default function BenchEntryList() {
  const { entries, removeEntry } = useBenchLog();
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  const openPhoto = async (entry) => {
    setBusyId(entry.id);
    setError("");
    try {
      const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({
        file_uri: entry.photo,
      });
      window.open(signed_url, "_blank", "noopener");
    } catch (err) {
      setError(err?.message || "That photo could not be opened.");
    } finally {
      setBusyId(null);
    }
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