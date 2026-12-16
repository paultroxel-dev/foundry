import { useState } from "react";
import { eng } from "@/components/tools/format";
import { Panel, Pills } from "@/components/tools/fields";

const DIMENSIONS = [
  {
    id: "voltage",
    label: "voltage",
    unit: "V",
    units: [["V", 1], ["mV", 1e-3], ["µV", 1e-6], ["kV", 1e3]],
  },
  {
    id: "current",
    label: "current",
    unit: "A",
    units: [["A", 1], ["mA", 1e-3], ["µA", 1e-6], ["nA", 1e-9]],
  },
  {
    id: "resistance",
    label: "resistance",
    unit: "Ω",
    units: [["Ω", 1], ["mΩ", 1e-3], ["kΩ", 1e3], ["MΩ", 1e6]],
  },
  {
    id: "capacitance",
    label: "capacitance",
    unit: "F",
    units: [["F", 1], ["mF", 1e-3], ["µF", 1e-6], ["nF", 1e-9], ["pF", 1e-12]],
  },
  {
    id: "inductance",
    label: "inductance",
    unit: "H",
    units: [["H", 1], ["mH", 1e-3], ["µH", 1e-6], ["nH", 1e-9]],
  },
  {
    id: "frequency",
    label: "frequency",
    unit: "Hz",
    units: [["Hz", 1], ["kHz", 1e3], ["MHz", 1e6], ["GHz", 1e9]],
  },
  {
    id: "period",
    label: "period",
    unit: "s",
    units: [["s", 1], ["ms", 1e-3], ["µs", 1e-6], ["ns", 1e-9]],
  },
  {
    id: "power",
    label: "power",
    unit: "W",
    units: [["W", 1], ["mW", 1e-3], ["µW", 1e-6], ["kW", 1e3]],
  },
  {
    id: "energy",
    label: "energy",
    unit: "J",
    units: [["J", 1], ["mWh", 3.6], ["Wh", 3600], ["kWh", 3.6e6]],
  },
  {
    id: "charge",
    label: "battery",
    unit: "mAh",
    units: [["mAh", 3.6], ["Ah", 3600], ["C", 1]],
  },
];

const TEMPERATURE = { id: "temp", label: "temperature", units: ["°C", "°F", "K"] };

function toCelsius(unit, value) {
  if (unit === "°F") return ((value - 32) * 5) / 9;
  if (unit === "K") return value - 273.15;
  return value;
}

function fromCelsius(unit, celsius) {
  if (unit === "°F") return (celsius * 9) / 5 + 32;
  if (unit === "K") return celsius + 273.15;
  return celsius;
}

export default function UnitConverter() {
  const [dimId, setDimId] = useState("resistance");
  const [value, setValue] = useState(4700);
  const [from, setFrom] = useState("Ω");
  const [to, setTo] = useState("kΩ");

  const dimension = DIMENSIONS.find((d) => d.id === dimId);
  const isTemp = dimId === TEMPERATURE.id;

  const chooseDimension = (id) => {
    setDimId(id);
    if (id === TEMPERATURE.id) {
      setFrom("°C");
      setTo("°F");
      setValue(25);
      return;
    }
    const next = DIMENSIONS.find((d) => d.id === id);
    setFrom(next.units[0][0]);
    setTo(next.units[next.units.length - 1][0]);
  };

  const factor = (unit) => (dimension?.units.find((u) => u[0] === unit) || [unit, 1])[1];
  const result = isTemp
    ? fromCelsius(to, toCelsius(from, value))
    : (value * factor(from)) / factor(to);

  return (
    <div className="grid gap-4">
      <Panel kicker="convert" title="Every unit on the bench">
        <Pills
          options={[...DIMENSIONS, TEMPERATURE].map((d) => ({ id: d.id, label: d.label }))}
          value={dimId}
          onChange={chooseDimension}
        />

        <div className="mt-4 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-end">
          <label className="grid gap-1">
            <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">from</span>
            <span className="flex gap-1.5">
              <input
                type="number"
                step="any"
                value={Number.isFinite(value) ? value : ""}
                onChange={(e) => setValue(Number(e.target.value))}
                className="min-w-0 flex-1 rounded-lg border border-white/10 bg-ink/60 px-2.5 py-1.5 font-mono text-[13px] text-foreground/85 outline-none focus:border-mint/40"
              />
              <select
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="rounded-lg border border-white/10 bg-ink/60 px-2 py-1.5 font-mono text-[11px] text-foreground/70 outline-none focus:border-mint/40"
              >
                {(isTemp ? TEMPERATURE.units : dimension.units.map((u) => u[0])).map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </span>
          </label>

          <span className="hidden pb-2 text-center font-mono text-[11px] text-white/25 sm:block">→</span>

          <label className="grid gap-1">
            <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">to</span>
            <span className="flex gap-1.5">
              <span className="flex min-w-0 flex-1 items-center rounded-lg border border-mint/25 bg-mint/[0.06] px-2.5 py-1.5 font-mono text-[13px] text-mint">
                {Number.isFinite(result) ? Number(result.toFixed(6)).toString() : "—"}
              </span>
              <select
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="rounded-lg border border-white/10 bg-ink/60 px-2 py-1.5 font-mono text-[11px] text-foreground/70 outline-none focus:border-mint/40"
              >
                {(isTemp ? TEMPERATURE.units : dimension.units.map((u) => u[0])).map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </span>
          </label>
        </div>

        {!isTemp ? (
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {dimension.units.map(([unit, scale]) => {
              const base = value * factor(from);
              const converted = base / scale;
              return (
                <button
                  key={unit}
                  onClick={() => setTo(unit)}
                  className="rounded-lg border border-white/[0.07] px-2.5 py-2 text-left transition-colors hover:border-mint/30"
                >
                  <p className="font-heading text-[14px] leading-none tracking-tight text-foreground">
                    {Number(converted.toFixed(6)).toString()}
                  </p>
                  <p className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.1em] text-white/30">{unit}</p>
                </button>
              );
            })}
          </div>
        ) : null}

        <p className="mt-3 font-mono text-[10px] text-white/25">
          engineering: {eng(isTemp ? toCelsius(from, value) : value * factor(from), isTemp ? "°C" : dimension.unit)}
        </p>
      </Panel>

      <Decibels />
    </div>
  );
}

function Decibels() {
  const [ratio, setRatio] = useState(2);
  const [kind, setKind] = useState("voltage");
  const [db, setDb] = useState(6);
  const [milliwatts, setMilliwatts] = useState(1);

  const gain = kind === "voltage" ? 20 * Math.log10(ratio || 1e-9) : 10 * Math.log10(ratio || 1e-9);
  const back = Math.pow(10, db / (kind === "voltage" ? 20 : 10));

  return (
    <Panel kicker="decibels" title="Ratios in dB">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="grid gap-2">
          <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">ratio → dB</p>
          <input
            type="number"
            step="any"
            value={ratio}
            onChange={(e) => setRatio(Number(e.target.value))}
            className="rounded-lg border border-white/10 bg-ink/60 px-2.5 py-1.5 font-mono text-[13px] text-foreground/85 outline-none focus:border-mint/40"
          />
          <Pills
            options={[
              { id: "voltage", label: "voltage" },
              { id: "power", label: "power" },
            ]}
            value={kind}
            onChange={setKind}
          />
          <p className="font-mono text-[13px] text-mint">{Number.isFinite(gain) ? `${gain.toFixed(2)} dB` : "—"}</p>
        </div>

        <div className="grid gap-2">
          <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">dB → ratio</p>
          <input
            type="number"
            step="any"
            value={db}
            onChange={(e) => setDb(Number(e.target.value))}
            className="rounded-lg border border-white/10 bg-ink/60 px-2.5 py-1.5 font-mono text-[13px] text-foreground/85 outline-none focus:border-mint/40"
          />
          <p className="font-mono text-[9.5px] text-white/30">
            {kind === "voltage" ? "20 log₁₀" : "10 log₁₀"}
          </p>
          <p className="font-mono text-[13px] text-mint">
            {Number.isFinite(back) ? `${Number(back.toFixed(4))}×` : "—"}
          </p>
        </div>

        <div className="grid gap-2">
          <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">dBm ↔ mW</p>
          <input
            type="number"
            step="any"
            value={milliwatts}
            onChange={(e) => setMilliwatts(Number(e.target.value))}
            className="rounded-lg border border-white/10 bg-ink/60 px-2.5 py-1.5 font-mono text-[13px] text-foreground/85 outline-none focus:border-mint/40"
          />
          <p className="font-mono text-[9.5px] text-white/30">0 dBm = 1 mW into 50 Ω</p>
          <p className="font-mono text-[13px] text-mint">
            {milliwatts > 0 ? `${(10 * Math.log10(milliwatts)).toFixed(2)} dBm` : "—"}
          </p>
        </div>
      </div>
    </Panel>
  );
}