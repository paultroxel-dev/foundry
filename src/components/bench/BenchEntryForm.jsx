import { useEffect, useState } from "react";
import { ImagePlus, Plus } from "lucide-react";
import { toThumbnail } from "@/lib/imageDataURI";
import { useBenchLog } from "@/lib/benchLog";

const EMPTY = { device: "", date: "", tool: "", summary: "", notes: "", photo: null };

export default function BenchEntryForm() {
  const { addEntry } = useBenchLog();
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setForm((f) => (f.date ? f : { ...f, date: new Date().toISOString().slice(0, 10) }));
  }, []);

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setError("");
    setSaved(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.device.trim() || !form.summary.trim()) {
      setError("A device and a one-line summary are the minimum.");
      return;
    }
    setBusy(true);
    try {
      let photo = null;
      if (form.photo) {
        // No upload service: downscaled JPEG data URI stored inline in the
        // entry (localStorage quota ~5MB/origin is why we thumbnail).
        photo = await toThumbnail(form.photo, { maxEdge: 1280, quality: 0.82 });
      }
      addEntry({
        device: form.device.trim(),
        date: form.date,
        tool: form.tool.trim(),
        summary: form.summary.trim(),
        notes: form.notes.trim(),
        photo,
      });
      setForm({ ...EMPTY, date: form.date });
      setSaved(true);
    } catch (err) {
      setError(err?.message || "The entry did not save. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="rounded-2xl border border-white/[0.08] bg-panel/40 p-5">
      <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-mint/70">new entry</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/30">
            device
          </span>
          <input
            value={form.device}
            onChange={(e) => set("device", e.target.value)}
            placeholder="TP-Link Archer C7, rev 2"
            className="mt-1 w-full rounded-lg border border-white/10 bg-ink px-3 py-2 text-[13px] text-foreground outline-none placeholder:text-white/20 focus:border-mint/50"
          />
        </label>
        <label className="block">
          <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/30">
            date
          </span>
          <input
            type="date"
            value={form.date}
            onChange={(e) => set("date", e.target.value)}
            className="mt-1 w-full rounded-lg border border-white/10 bg-ink px-3 py-2 text-[13px] text-foreground outline-none focus:border-mint/50"
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/30">
            tool
          </span>
          <input
            value={form.tool}
            onChange={(e) => set("tool", e.target.value)}
            placeholder="Bus Pirate, CH341A clip, hot air"
            className="mt-1 w-full rounded-lg border border-white/10 bg-ink px-3 py-2 text-[13px] text-foreground outline-none placeholder:text-white/20 focus:border-mint/50"
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/30">
            what happened
          </span>
          <input
            value={form.summary}
            onChange={(e) => set("summary", e.target.value)}
            placeholder="Console at 115200, root shell, SPI flash is a W25Q64"
            className="mt-1 w-full rounded-lg border border-white/10 bg-ink px-3 py-2 text-[13px] text-foreground outline-none placeholder:text-white/20 focus:border-mint/50"
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/30">
            notes, pinouts, measurements
          </span>
          <textarea
            value={form.notes}
            onChange={(e) => set("notes", e.target.value)}
            rows={3}
            placeholder="J2 pin 1 GND, pin 2 TX, pin 3 RX, 3.3 V rail measured 3.28 V"
            className="mt-1 w-full resize-y rounded-lg border border-white/10 bg-ink px-3 py-2 text-[13px] leading-relaxed text-foreground outline-none placeholder:text-white/20 focus:border-mint/50"
          />
        </label>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <label className="flex cursor-pointer items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-white/40 hover:border-azure/40 hover:text-azure">
          <ImagePlus className="h-3 w-3" />
          {form.photo ? form.photo.name.slice(0, 24) : "attach a photo"}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => set("photo", e.target.files?.[0] || null)}
            className="hidden"
          />
        </label>
        <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/20">
          stored privately
        </span>
        <button
          type="submit"
          disabled={busy}
          className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-mint px-4 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink hover:bg-mint/85 disabled:opacity-40"
        >
          <Plus className="h-3 w-3" /> {busy ? "saving" : "add to log"}
        </button>
      </div>

      {error && (
        <p className="mt-3 rounded-lg border border-ember/30 bg-ember/[0.07] px-3 py-2 text-[12px] text-ember">
          {error}
        </p>
      )}
      {saved && (
        <p className="mt-3 rounded-lg border border-mint/25 bg-mint/[0.06] px-3 py-2 text-[12px] text-mint">
          Entry added. It stays on this browser until you delete it.
        </p>
      )}
    </form>
  );
}