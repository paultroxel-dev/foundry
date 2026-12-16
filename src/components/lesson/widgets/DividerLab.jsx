import { useState } from "react";
import Frame from "./Frame";
import { Num, Verdict } from "./Field";

export default function DividerLab() {
  const [vin, setVin] = useState(3.3);
  const [r1, setR1] = useState(10);
  const [r2, setR2] = useState(10);
  const [probe, setProbe] = useState(false);

  const rProbe = 10000; // 10 MOhm, the usual 10x probe
  const rBottom = probe ? (r2 * rProbe) / (r2 + rProbe) : r2;
  const ideal = r1 + r2 > 0 ? (vin * r2) / (r1 + r2) : 0;
  const measured = r1 + rBottom > 0 ? (vin * rBottom) / (r1 + rBottom) : 0;
  const current = r1 + r2 > 0 ? vin / (r1 + r2) : 0;
  const error = ideal > 0 ? ((measured - ideal) / ideal) * 100 : 0;

  return (
    <Frame
      label="loading"
      title="A probe is a component, not an observer"
      hint="Set the divider, then attach a 10 MΩ probe across the lower leg. The reading you get is not the voltage that was there."
      right={probe ? "probe attached" : "no probe"}
    >
      <div className="grid gap-2 sm:grid-cols-3">
        <Num label="vin" value={vin} onChange={setVin} step={0.1} unit="V" />
        <Num label="r1" value={r1} onChange={setR1} step={1} unit="kΩ" />
        <Num label="r2" value={r2} onChange={setR2} step={1} unit="kΩ" />
      </div>

      <button
        onClick={() => setProbe((p) => !p)}
        className={`mt-3 rounded-lg border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors ${
          probe
            ? "border-amber/40 bg-amber/10 text-amber"
            : "border-white/12 bg-white/[0.03] text-foreground/75 hover:border-mint/40 hover:text-mint"
        }`}
      >
        {probe ? "remove probe" : "attach 10 MΩ probe"}
      </button>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-white/[0.07] bg-ink/60 p-3">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
            the divider
          </p>
          <div className="mt-2 grid gap-1.5 font-mono text-[11px]">
            <Line label="v out (ideal)" value={`${ideal.toFixed(4)} V`} />
            <Line label="v out (measured)" value={`${measured.toFixed(4)} V`} />
            <Line label="current" value={`${(current * 1000).toFixed(3)} mA`} />
            <Line label="p in r1" value={`${(current * current * r1 * 1000).toFixed(4)} mW`} />
          </div>
        </div>

        <div className="grid content-start gap-3">
          <Verdict ok={Math.abs(error) < 0.5}>
            {probe ? `${error.toFixed(2)} % loading error` : "no loading · exact"}
          </Verdict>
          <p className="text-[11.5px] leading-relaxed text-white/35">
            A 10 MΩ probe across 10 kΩ changes the lower leg by 0.1 %. Across 1 MΩ it changes it by
            about 9 %. The rule that saves you: keep the probe resistance at least 100× the
            Thevenin resistance of the node, or do the arithmetic and accept the correction.
          </p>
        </div>
      </div>
    </Frame>
  );
}

function Line({ label, value }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="text-white/40">{label}</span>
      <span className="text-foreground/85">{value}</span>
    </div>
  );
}