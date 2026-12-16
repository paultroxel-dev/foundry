import { useRef, useState } from "react";
import { Download, Upload } from "lucide-react";
import { getSnapshot, replaceAll } from "@/lib/progress";

/**
 * Progress lives in this browser, so it can vanish with a cleared cache. Two
 * buttons: a JSON file out, and the same file back in.
 */
export default function ProgressTransfer() {
  const input = useRef(null);
  const [note, setNote] = useState(null);

  const exportFile = () => {
    const blob = new Blob([JSON.stringify(getSnapshot(), null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "foundry-progress.json";
    a.click();
    URL.revokeObjectURL(url);
    setNote("saved");
  };

  const importFile = async (file) => {
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!data || typeof data !== "object" || !("lessons" in data || "labs" in data)) {
        setNote("not a progress file");
        return;
      }
      replaceAll(data);
      setNote("restored");
    } catch {
      setNote("could not read that file");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        onClick={exportFile}
        className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-white/40 transition-colors hover:border-mint/40 hover:text-mint"
      >
        <Download className="h-3 w-3" /> export
      </button>
      <button
        onClick={() => input.current?.click()}
        className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-white/40 transition-colors hover:border-azure/40 hover:text-azure"
      >
        <Upload className="h-3 w-3" /> import
      </button>
      <input
        ref={input}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => {
          importFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {note && (
        <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/30">
          {note}
        </span>
      )}
    </div>
  );
}