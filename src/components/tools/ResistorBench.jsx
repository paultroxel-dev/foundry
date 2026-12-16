import { useState } from "react";
import { eng } from "@/components/tools/format";
import { Field, Panel, Pills, Result } from "@/components/tools/fields";
import { cn } from "@/lib/utils";

const COLORS = [
  { id: "black", hex: "#15181f", digit: 0, mult: 1 },
  { id: "brown", hex: "#7b4a24", digit: 1, mult: 10, tol: 1 },
  { id: "red", hex: "#e5484d", digit: 2, mult: 100, tol: 2 },
  { id: "orange", hex: "#f76b15", digit: 3, mult: 1e3 },
  { id: "yellow", hex: "#ffd60a", digit: 4, mult: 1e4 },
  { id: "green", hex: "#30a46c", digit: 5, mult: 1e5, tol: 0.5 },
  { id: "blue", hex: "#3b82f6", digit: 6, mult: 1e6, tol: 0.25 },
  { id: "violet", hex: "#8b5cf6", digit: 7, mult: 1e7, tol: 0.1 },
  { id: "grey", hex: "#8b8d98", digit: 8, mult: 1e8, tol: 0.05 },
  { id: "white", hex: "#f4f4f5", digit: 9, mult: 1e9 },
  { id: "gold", hex: "#d4a017", mult: 0.1, tol: 5 },
  { id: "silver", hex: "#c0c0c0", mult: 0.01, tol: 10 },
];

const BY_ID = Object.fromEntries(COLORS.map((c) => [c.id, c]));
const DIGIT_COLORS = COLORS.filter((c) => c.digit !== undefined);
const MULT_COLORS = COLORS.filter((c) => c.mult !== undefined);
const TOL_COLORS = COLORS.filter((c) => c.tol !== undefined);
const DIGIT_ID = ["black", "brown", "red", "orange", "yellow", "green", "blue", "violet", "grey", "white"];

const E24 = [10, 11, 12, 13, 15, 16, 18, 20, 22, 24, 27, 30, 33, 36, 39, 43, 47, 51, 56, 62, 68, 75, 82, 91];

function nearestE24(target) {
  if (!target || target <= 0) return null;
  const decade = Math.floor(Math.log10(target));
  let best = null;
  for (let e = decade - 1; e <= decade + 1; e++) {
    for (const mantissa of E24) {
      const value = mantissa * Math.pow(10, e - 1);
      const diff = Math.abs(value - target) / target;
      if (!best || diff < best.diff) best = { value, diff };
    }
  }
  return best;
}

function bandsFor(value) {
  const exponent = Math.floor(Math.log10(value));
  const pair = Math.round(value / Math.pow(10, exponent - 1));
  const mult = Math.pow(10, exponent - 1);
  const multColor = MULT_COLORS.find((c) => Math.abs(c.mult - mult) < mult * 1e-6);
  return {
    d1: DIGIT_ID[Math.floor(pair / 10)] || "black",
    d2: DIGIT_ID[pair % 10] || "black",
    mult: multColor ? multColor.id : "black",
  };
}

function Swatches({ colors, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {colors.map((color) => (
        <button
          key={color.id}
          onClick={() => onChange(color.id)}
          title={color.id}
          className={cn(
            "h-6 w-6 rounded-full border transition-transform",
            color.id === value ? "scale-110 border-mint ring-1 ring-mint/50" : "border-white/15 hover:scale-105"
          )}
          style={{ background: color.hex }}
        />
      ))}
    </div>
  );
}

export default function ResistorBench() {
  const [five, setFive] = useState(false);
  const [bands, setBands] = useState({ d1: "brown", d2: "black", d3: "black", mult: "red", tol: "gold" });
  const [target, setTarget] = useState(4700);

  const digits = [bands.d1, bands.d2, ...(five ? [bands.d3] : [])].map((id) => BY_ID[id].digit ?? 0);
  const base = digits.reduce((n, d) => n * 10 + d, 0);
  const value = base * (BY_ID[bands.mult].mult || 1);
  const tol = BY_ID[bands.tol]?.tol ?? 20;
  const match = nearestE24(target);

  const set = (key, id) => setBands((current) => ({ ...current, [key]: id }));

  const apply = () => {
    if (!match) return;
    setBands((current) => ({ ...current, ...bandsFor(match.value) }));
  };

  const drawn = [
    { id: bands.d1, x: 44 },
    { id: bands.d2, x: 58 },
    ...(five ? [{ id: bands.d3, x: 72 }] : []),
    { id: bands.mult, x: five ? 88 : 74 },
    { id: bands.tol, x: five ? 106 : 92 },
  ];

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel kicker="color code" title="Read the bands">
        <svg viewBox="0 0 150 56" className="mb-4 w-full">
          <line x1="0" y1="28" x2="26" y2="28" stroke="rgba(255,255,255,0.35)" strokeWidth="2" />
          <line x1="124" y1="28" x2="150" y2="28" stroke="rgba(255,255,255,0.35)" strokeWidth="2" />
          <rect x="26" y="12" width="98" height="32" rx="9" fill="#d9c9a3" stroke="rgba(0,0,0,0.35)" />
          {drawn.map((band, i) => (
            <rect key={i} x={band.x} y="12" width="8" height="32" fill={BY_ID[band.id]?.hex || "#000"} />
          ))}
        </svg>

        <div className="grid gap-2.5">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">bands</span>
            <Pills
              options={[
                { id: "4", label: "4 band" },
                { id: "5", label: "5 band" },
              ]}
              value={five ? "5" : "4"}
              onChange={(id) => setFive(id === "5")}
            />
          </div>
          <div className="grid gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] text-white/40">band 1</span>
              <Swatches colors={DIGIT_COLORS} value={bands.d1} onChange={(id) => set("d1", id)} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] text-white/40">band 2</span>
              <Swatches colors={DIGIT_COLORS} value={bands.d2} onChange={(id) => set("d2", id)} />
            </div>
            {five ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10px] text-white/40">band 3</span>
                <Swatches colors={DIGIT_COLORS} value={bands.d3} onChange={(id) => set("d3", id)} />
              </div>
            ) : null}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] text-white/40">multiplier</span>
              <Swatches colors={MULT_COLORS} value={bands.mult} onChange={(id) => set("mult", id)} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] text-white/40">tolerance</span>
              <Swatches colors={TOL_COLORS} value={bands.tol} onChange={(id) => set("tol", id)} />
            </div>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          <Result label="resistance" value={eng(value, "Ω")} />
          <Result label="tolerance" value={`± ${tol}%`} />
          <Result label="range" value={`${eng(value * (1 - tol / 100), "Ω")}–${eng(value * (1 + tol / 100), "Ω")}`} />
        </div>
      </Panel>

      <Panel kicker="the other direction" title="Value to bands">
        <div className="grid gap-3">
          <Field label="what you need" value={target} step={100} unit="Ω" onChange={setTarget} />
          <div className="rounded-lg border border-white/[0.07] px-3 py-2">
            <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">nearest E24</p>
            <p className="mt-1 font-heading text-[20px] tracking-tight text-foreground">
              {match ? eng(match.value, "Ω") : "—"}
            </p>
            {match ? (
              <p className="mt-1 font-mono text-[9.5px] text-mint/60">
                {match.diff < 0.001 ? "exact" : `${(match.diff * 100).toFixed(1)}% off what you asked for`}
              </p>
            ) : null}
          </div>
          <button
            onClick={apply}
            className="rounded-lg border border-mint/40 bg-mint/10 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-mint hover:bg-mint/15"
          >
            show those bands
          </button>
          <p className="text-[12px] leading-relaxed text-white/40">
            E24 is what a parts drawer actually holds. A calculated 4.68 kΩ becomes 4.7 kΩ, and the
            bands on the left update to the part you would pick.
          </p>
        </div>
      </Panel>
    </div>
  );
}