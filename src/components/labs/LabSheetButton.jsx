import { FileDown } from "lucide-react";

const MARGIN = 56;
const WIDTH = 595 - MARGIN * 2;

export default function LabSheetButton({ lab, extras }) {
  const build = async () => {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    let y = MARGIN;

    const line = (text, { size = 10, gap = 14, bold = false, color = "#333333" } = {}) => {
      doc.setFont("helvetica", bold ? "bold" : "normal");
      doc.setFontSize(size);
      doc.setTextColor(color);
      const parts = doc.splitTextToSize(String(text), WIDTH);
      parts.forEach((p) => {
        if (y > 780) {
          doc.addPage();
          y = MARGIN;
        }
        doc.text(p, MARGIN, y);
        y += gap;
      });
    };

    const rule = () => {
      if (y > 770) {
        doc.addPage();
        y = MARGIN;
      }
      doc.setDrawColor("#cccccc");
      doc.line(MARGIN, y, MARGIN + WIDTH, y);
      y += 16;
    };

    line("FOUNDRY · LAB WORKSHEET", { size: 8, color: "#888888", gap: 18 });
    line(lab.title, { size: 18, bold: true, color: "#111111", gap: 20 });
    line(`${lab.category} · ${lab.difficulty} · ${lab.minutes} minutes`, {
      size: 9,
      color: "#777777",
      gap: 18,
    });
    rule();

    line("OBJECTIVES", { size: 9, bold: true, color: "#555555", gap: 14 });
    lab.objectives.forEach((o, i) => line(`${i + 1}. ${o}`, { size: 10, gap: 13 }));
    y += 8;

    line("PROCEDURE", { size: 9, bold: true, color: "#555555", gap: 14 });
    lab.steps.forEach((s, i) => line(`${i + 1}. ${s}`, { size: 10, gap: 13 }));
    y += 8;

    if (extras?.measurements?.length) {
      if (y > 640) {
        doc.addPage();
        y = MARGIN;
      }
      line("MEASUREMENTS", { size: 9, bold: true, color: "#555555", gap: 16 });

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor("#666666");
      doc.text("QUANTITY", MARGIN, y);
      doc.text("UNIT", MARGIN + 320, y);
      doc.text("VALUE", MARGIN + 390, y);
      y += 6;
      doc.setDrawColor("#cccccc");
      doc.line(MARGIN, y, MARGIN + WIDTH, y);
      y += 16;

      extras.measurements.forEach((m) => {
        if (y > 790) {
          doc.addPage();
          y = MARGIN;
        }
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor("#333333");
        const label = doc.splitTextToSize(m.label, 290);
        doc.text(label[0], MARGIN, y);
        doc.setTextColor("#777777");
        doc.text(m.unit || "", MARGIN + 320, y);
        doc.setDrawColor("#bbbbbb");
        doc.line(MARGIN + 390, y + 2, MARGIN + WIDTH, y + 2);
        y += 20;
      });
    }

    y += 12;
    line(
      "Record the real numbers, including the ones that surprised you. A worksheet with every value filled in and no corrections is a worksheet you did not do.",
      { size: 8, color: "#888888", gap: 11 }
    );

    doc.save(`${lab.id}-worksheet.pdf`);
  };

  return (
    <button
      onClick={build}
      className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-white/45 transition-colors hover:border-violet/40 hover:text-violet"
    >
      <FileDown className="h-3 w-3" /> printable sheet
    </button>
  );
}