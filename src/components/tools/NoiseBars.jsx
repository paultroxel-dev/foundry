import { formatEng } from "@/components/tools/eng";

const ROWS = [
  { key: "source", label: "source", tone: "bg-mint" },
  { key: "amplifier", label: "amplifier", tone: "bg-azure" },
  { key: "adc", label: "ADC, referred back", tone: "bg-violet" },
];

/** Every noise contribution referred to the input, so they can be compared honestly. */
export default function NoiseBars({ noise, total }) {
  const peak = Math.max(noise.source, noise.amplifier, noise.adc, 1e-9);
  return (
    <div className="grid gap-2.5">
      {ROWS.map((row) => (
        <div key={row.key}>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-white/35">{row.label}</span>
            <span className="font-mono text-[10px] text-foreground/65">{formatEng(noise[row.key], "µVrms")}</span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
            <div className={`h-full rounded-full ${row.tone}`} style={{ width: `${Math.max((noise[row.key] / peak) * 100, 1.5)}%` }} />
          </div>
        </div>
      ))}
      <div className="mt-1 flex items-baseline justify-between border-t border-white/[0.07] pt-2">
        <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-mint/70">total at the input</span>
        <span className="font-mono text-[11px] text-mint">{formatEng(total, "µVrms")}</span>
      </div>
    </div>
  );
}