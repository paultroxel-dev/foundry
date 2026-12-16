import { useProgress } from "@/lib/progress";

export default function MeasurementTable({ labId, rows }) {
  const { measureSheet, setMeasurement, clearMeasurements } = useProgress();
  const sheet = measureSheet(labId);
  const filled = rows.filter((_, i) => sheet[i]).length;

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-panel/40">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
        <div>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-amber/70">
            lab notebook · record your measurements
          </p>
          <p className="mt-1 text-[12.5px] text-foreground/60">
            {filled} of {rows.length} rows filled. Values save in this browser as you type.
          </p>
        </div>
        {filled > 0 && (
          <button
            onClick={() => clearMeasurements(labId)}
            className="rounded-full border border-white/12 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/45 hover:text-white/80"
          >
            clear
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-left">
          <thead>
            <tr className="border-b border-white/[0.06]">
              <th className="px-5 py-2.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
                quantity
              </th>
              <th className="px-3 py-2.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
                unit
              </th>
              <th className="px-5 py-2.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
                measured
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.label} className="border-b border-white/[0.04] last:border-0">
                <td className="px-5 py-2.5 align-top">
                  <p className="text-[12.5px] leading-snug text-foreground/85">{r.label}</p>
                  {r.hint && (
                    <p className="mt-0.5 text-[11px] leading-snug text-white/30">{r.hint}</p>
                  )}
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 align-top font-mono text-[11.5px] text-mint/70">
                  {r.unit || "—"}
                </td>
                <td className="px-5 py-2.5 align-top">
                  <input
                    value={sheet[i] || ""}
                    onChange={(e) => setMeasurement(labId, i, e.target.value)}
                    aria-label={`${r.label} in ${r.unit || "value"}`}
                    className="w-full min-w-[120px] rounded-md border border-white/10 bg-[#07080c] px-2.5 py-1.5 font-mono text-[12.5px] text-foreground outline-none focus:border-amber/50"
                    placeholder="—"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}