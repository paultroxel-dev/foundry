import { Download } from "lucide-react";
import { getKit } from "@/content/kit";

const cell = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;

/**
 * The bill of materials, as a file. Every lab already lists its kit; this turns
 * that list into a CSV you can send to whoever buys the parts.
 */
export default function LabBomExport({ lab, hardware }) {
  if (!lab || !hardware) return null;
  const required = hardware.kit || [];
  const optional = hardware.optional || [];
  if (!required.length && !optional.length) return null;

  const rows = [
    ["lab", "lab_title", "section", "item_id", "item", "maker", "category"],
    ...required.map((id) => {
      const g = getKit(id);
      return [lab.id, lab.title, "required", id, g?.name || id, g?.maker || "", g?.category || ""];
    }),
    ...optional.map((id) => {
      const g = getKit(id);
      return [lab.id, lab.title, "optional", id, g?.name || id, g?.maker || "", g?.category || ""];
    }),
  ];

  const download = () => {
    const csv = rows.map((r) => r.map(cell).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${lab.id}-bom.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      onClick={download}
      className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/45 transition-colors hover:border-mint/40 hover:text-mint"
    >
      <Download className="h-3 w-3" /> bill of materials · csv
    </button>
  );
}