import { useState } from "react";
import { Calculator } from "lucide-react";
import PageHead from "@/components/playground/PageHead";
import { cn } from "@/lib/utils";

function Field({ label, value, onChange, unit, step = 1 }) {
  return (
    <label className="grid gap-1">
      <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">{label}</span>
      <span className="flex items-center gap-1.5">
        <input
          type="number"
          value={value}
          step={step}
          onChange={(e) => onChange(Number(e.target.value))}
          className="min-w-0 flex-1 rounded-lg border border-white/10 bg-ink/60 px-2.5 py-1.5 font-mono text-[12px] text-foreground/85 outline-none focus:border-mint/40"
        />
        <span className="font-mono text-[10px] text-white/30">{unit}</span>
      </span>
    </label>
  );
}

function Result({ label, value, note }) {
  return (
    <div className="rounded-lg border border-white/[0.07] px-2.5 py-2">
      <p className="font-heading text-[15px] leading-none tracking-tight text-foreground">{value}</p>
      <p className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.1em] text-white/30">{label}</p>
      {note ? <p className="mt-1 font-mono text-[9px] leading-snug text-mint/60">{note}</p> : null}
    </div>
  );
}

function Divider() {
  const [vin, setVin] = useState(5);
  const [r1, setR1] = useState(10000);
  const [r2, setR2] = useState(4700);
  const vout = (vin * r2) / (r1 + r2 || 1);
  const current = vin / (r1 + r2 || 1);

  return (
    <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_180px]">
      <div className="grid gap-2.5 sm:grid-cols-3">
        <Field label="input" value={vin} onChange={setVin} unit="V" step={0.1} />
        <Field label="R1 (top)" value={r1} onChange={setR1} unit="Ω" step={100} />
        <Field label="R2 (bottom)" value={r2} onChange={setR2} unit="Ω" step={100} />
        <div className="sm:col-span-3 grid grid-cols-3 gap-2">
          <Result label="V out" value={`${vout.toFixed(3)} V`} />
          <Result label="current" value={`${(current * 1000).toFixed(2)} mA`} />
          <Result label="power" value={`${(vin * current * 1000).toFixed(1)} mW`} />
        </div>
      </div>
      <svg viewBox="0 0 160 130" className="w-full">
        <text x="8" y="14" fill="#5eead4" fontSize="10" fontFamily="monospace">
          {vin} V
        </text>
        <line x1="40" y1="20" x2="40" y2="34" stroke="rgba(255,255,255,0.4)" />
        <rect x="32" y="34" width="16" height="26" fill="none" stroke="#7dd3fc" strokeWidth="1.3" />
        <text x="54" y="50" fill="rgba(255,255,255,0.4)" fontSize="9" fontFamily="monospace">
          {r1}
        </text>
        <line x1="40" y1="60" x2="40" y2="76" stroke="rgba(255,255,255,0.4)" />
        <line x1="40" y1="76" x2="112" y2="76" stroke="#5eead4" strokeWidth="1.3" />
        <circle cx="112" cy="76" r="2.5" fill="#5eead4" />
        <text x="118" y="80" fill="#5eead4" fontSize="9" fontFamily="monospace">
          {vout.toFixed(2)} V
        </text>
        <line x1="40" y1="76" x2="40" y2="90" stroke="rgba(255,255,255,0.4)" />
        <rect x="32" y="90" width="16" height="26" fill="none" stroke="#7dd3fc" strokeWidth="1.3" />
        <text x="54" y="106" fill="rgba(255,255,255,0.4)" fontSize="9" fontFamily="monospace">
          {r2}
        </text>
        <line x1="40" y1="116" x2="40" y2="124" stroke="rgba(255,255,255,0.4)" />
        <line x1="26" y1="124" x2="54" y2="124" stroke="rgba(255,255,255,0.4)" />
      </svg>
    </div>
  );
}

function Rc() {
  const [r, setR] = useState(10);
  const [c, setC] = useState(100);
  const tau = r * c; // kΩ · µF = ms
  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      <Field label="resistance" value={r} onChange={setR} unit="kΩ" step={1} />
      <Field label="capacitance" value={c} onChange={setC} unit="µF" step={10} />
      <div className="sm:col-span-2 grid grid-cols-3 gap-2">
        <Result label="τ" value={`${tau.toFixed(2)} ms`} />
        <Result label="63% at" value={`${tau.toFixed(2)} ms`} />
        <Result label="99% at" value={`${(tau * 5).toFixed(1)} ms`} />
      </div>
      <p className="sm:col-span-2 font-mono text-[10px] leading-relaxed text-white/30">
        A square wave into this network starts to look like a triangle once the period drops below
        about {tau.toFixed(1)} ms, and the edge disappears entirely below that.
      </p>
    </div>
  );
}

function PullUp() {
  const [r, setR] = useState(4.7);
  const [c, setC] = useState(200);
  const [vdd, setVdd] = useState(3.3);
  const rise = 0.8473 * r * c; // kΩ · pF = ns
  const ok = rise < 300;
  return (
    <div className="grid gap-2.5 sm:grid-cols-3">
      <Field label="pull-up" value={r} onChange={setR} unit="kΩ" step={0.1} />
      <Field label="bus capacitance" value={c} onChange={setC} unit="pF" step={10} />
      <Field label="Vdd" value={vdd} onChange={setVdd} unit="V" step={0.1} />
      <div className="sm:col-span-3 grid grid-cols-3 gap-2">
        <Result label="rise time" value={`${rise.toFixed(0)} ns`} />
        <Result label="400 kHz limit" value={ok ? "passes" : "fails"} note={ok ? "under 300 ns" : "over 300 ns"} />
        <Result label="current at 0 V" value={`${((vdd / r) * 1000).toFixed(0)} µA`} />
      </div>
      <p className="sm:col-span-3 font-mono text-[10px] leading-relaxed text-white/30">
        t = 0.8473 · R · C for the 30% to 70% crossing. Halve the pull-up to halve the edge, and pay
        for it in sink current when the line is held low.
      </p>
    </div>
  );
}

function Load() {
  const [drive, setDrive] = useState(8);
  const [needs, setNeeds] = useState(0.4);
  const [z, setZ] = useState(25);
  const fanout = Math.floor(drive / (needs || 1));
  const droop = drive * z; // mA · Ω = mV
  return (
    <div className="grid gap-2.5 sm:grid-cols-3">
      <Field label="output drive" value={drive} onChange={setDrive} unit="mA" step={0.5} />
      <Field label="each load needs" value={needs} onChange={setNeeds} unit="mA" step={0.1} />
      <Field label="source impedance" value={z} onChange={setZ} unit="Ω" step={1} />
      <div className="sm:col-span-3 grid grid-cols-3 gap-2">
        <Result label="fanout" value={`${fanout} loads`} />
        <Result label="droop at full drive" value={`${droop.toFixed(0)} mV`} />
        <Result
          label="still a valid high?"
          value={droop < 400 ? "yes" : "no"}
          note={droop < 400 ? "under the 0.4 V margin" : "past the 0.4 V margin"}
        />
      </div>
      <p className="sm:col-span-3 font-mono text-[10px] leading-relaxed text-white/30">
        Drive current is not the only limit. The impedance in series with the output turns that
        current into a voltage you lose before the receiver ever sees it.
      </p>
    </div>
  );
}

const TABS = [
  { id: "divider", label: "divider", body: Divider },
  { id: "rc", label: "RC", body: Rc },
  { id: "pullup", label: "pull-up", body: PullUp },
  { id: "load", label: "load budget", body: Load },
];

export default function Calculators() {
  const [tab, setTab] = useState("divider");
  const Active = (TABS.find((t) => t.id === tab) || TABS[0]).body;

  return (
    <PageHead
      kicker="live maths"
      title="Calculator bench"
      blurb="The four numbers you reach for with a probe in one hand. Change an input and the schematic changes with it."
      icon={Calculator}
    >
      <div className="flex flex-wrap gap-1.5">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "rounded-full border px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-colors",
              tab === t.id
                ? "border-mint/40 bg-mint/[0.08] text-mint"
                : "border-white/[0.08] text-white/30 hover:border-white/25"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-2xl border border-white/[0.08] bg-panel/40 p-5">
        <Active />
      </div>
    </PageHead>
  );
}