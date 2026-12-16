import { useMemo, useRef, useState } from "react";
import { CircuitBoard, RotateCcw, Trash2 } from "lucide-react";
import SchematicGrid from "@/components/tools/SchematicGrid";
import Multimeter from "@/components/tools/Multimeter";
import Scope from "@/components/tools/Scope";
import { solveDC, solveTransient } from "@/components/tools/solver";
import { Field, Panel, Pills } from "@/components/tools/fields";
import { cn } from "@/lib/utils";

const TOOLS = [
  { id: "R", label: "R" },
  { id: "C", label: "C" },
  { id: "L", label: "L" },
  { id: "V", label: "V" },
  { id: "I", label: "I" },
  { id: "GND", label: "gnd" },
];

const DEFAULTS = { R: 1000, C: 1e-7, L: 1e-3, V: 5, I: 0.001 };

const SCALE = { R: 1, C: 1e9, L: 1e3, V: 1, I: 1e3 };
const UNIT = { R: "Ω", C: "nF", L: "mH", V: "V", I: "mA" };

const PRESETS = [
  {
    id: "rc",
    label: "RC low-pass",
    parts: [
      { id: "v1", type: "V", a: "0,1", b: "0,4", value: 3, offset: 2.5, wave: "sine", freq: 500 },
      { id: "r1", type: "R", a: "0,1", b: "4,1", value: 1000 },
      { id: "c1", type: "C", a: "4,1", b: "4,4", value: 1e-7 },
      { id: "g1", type: "GND", a: "0,4", b: "0,4" },
      { id: "g2", type: "GND", a: "4,4", b: "4,4" },
    ],
  },
  {
    id: "divider",
    label: "Divider",
    parts: [
      { id: "v1", type: "V", a: "0,1", b: "0,4", value: 9, wave: "dc", freq: 0 },
      { id: "r1", type: "R", a: "0,1", b: "4,1", value: 10000 },
      { id: "r2", type: "R", a: "4,1", b: "4,4", value: 4700 },
      { id: "g1", type: "GND", a: "0,4", b: "0,4" },
      { id: "g2", type: "GND", a: "4,4", b: "4,4" },
    ],
  },
  {
    id: "rlc",
    label: "Series RLC",
    parts: [
      { id: "v1", type: "V", a: "0,1", b: "0,4", value: 1, wave: "sine", freq: 5000 },
      { id: "r1", type: "R", a: "0,1", b: "3,1", value: 100 },
      { id: "l1", type: "L", a: "3,1", b: "6,1", value: 0.01 },
      { id: "c1", type: "C", a: "6,1", b: "6,4", value: 1e-7 },
      { id: "g1", type: "GND", a: "0,4", b: "0,4" },
      { id: "g2", type: "GND", a: "6,4", b: "6,4" },
    ],
  },
  { id: "blank", label: "Blank", parts: [] },
];

export default function CircuitStudio() {
  const [presetId, setPresetId] = useState("rc");
  const [parts, setParts] = useState(PRESETS[0].parts);
  const [tool, setTool] = useState("R");
  const [pending, setPending] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [black, setBlack] = useState(null);
  const [red, setRed] = useState(null);
  const [duration, setDuration] = useState(0.01);
  const counter = useRef(1);

  const dc = useMemo(() => solveDC(parts), [parts]);
  const run = useMemo(() => solveTransient(parts, { duration, steps: 400 }), [parts, duration]);
  const selected = parts.find((p) => p.id === selectedId) || null;
  const redProbe = red ?? dc.nodes.find((n) => n.coord)?.coord ?? null;

  const loadPreset = (id) => {
    const preset = PRESETS.find((p) => p.id === id);
    setPresetId(id);
    setParts(preset ? preset.parts : []);
    setPending(null);
    setSelectedId(null);
    setRed(null);
    setBlack(null);
  };

  const addPart = (type, a, b) => {
    const id = `p${counter.current++}`;
    const part = { id, type, a, b, value: DEFAULTS[type] };
    if (type === "V") part.wave = "dc";
    setParts((current) => [...current, part]);
    setSelectedId(id);
  };

  const onDot = (coord) => {
    if (tool === "GND") {
      if (parts.some((p) => p.type === "GND" && p.a === coord)) return;
      addPart("GND", coord, coord);
      return;
    }
    if (!pending) {
      setPending(coord);
      return;
    }
    if (pending === coord) {
      setPending(null);
      return;
    }
    addPart(tool, pending, coord);
    setPending(null);
  };

  const patch = (id, next) => {
    setParts((current) => current.map((p) => (p.id === id ? { ...p, ...next } : p)));
  };

  const remove = (id) => {
    setParts((current) => current.filter((p) => p.id !== id));
    setSelectedId(null);
  };

  const scale = selected ? SCALE[selected.type] || 1 : 1;

  return (
    <div className="grid gap-4">
      <Panel
        kicker="schematic"
        title="Draw it, then read it"
        right={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={presetId}
              onChange={(e) => loadPreset(e.target.value)}
              className="rounded-lg border border-white/10 bg-ink/60 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-white/60 outline-none focus:border-mint/40"
            >
              {PRESETS.map((p) => (
                <option key={p.id} value={p.id}>{p.label}</option>
              ))}
            </select>
            <button
              onClick={() => loadPreset("blank")}
              className="flex items-center gap-1 rounded-lg border border-white/10 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-white/45 hover:border-ember/40 hover:text-ember"
            >
              <RotateCcw className="h-3 w-3" /> clear
            </button>
          </div>
        }
      >
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">
            <CircuitBoard className="h-3.5 w-3.5 text-mint/60" /> place
          </span>
          {TOOLS.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setTool(t.id);
                setPending(null);
              }}
              className={cn(
                "rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-colors",
                tool === t.id
                  ? "border-mint/50 bg-mint/12 text-mint"
                  : "border-white/10 text-white/50 hover:border-mint/30 hover:text-white/80"
              )}
            >
              {t.label}
            </button>
          ))}
          <span className="font-mono text-[9.5px] text-white/25">
            {tool === "GND" ? "click a dot to ground it" : pending ? "now click the second dot" : "click two dots"}
          </span>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="rounded-xl border border-white/[0.07] bg-ink/50">
            <SchematicGrid
              parts={parts}
              dc={dc}
              pending={pending}
              selectedId={selectedId}
              onDot={onDot}
              onPart={(id) => setSelectedId(id)}
            />
          </div>

          <div className="grid gap-3">
            {selected ? (
              <div className="rounded-xl border border-mint/20 bg-mint/[0.04] p-3">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-mint/70">
                    {selected.type} selected
                  </p>
                  <button
                    onClick={() => remove(selected.id)}
                    className="text-white/30 hover:text-ember"
                    title="remove this part"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                {selected.type !== "GND" ? (
                  <div className="mt-2 grid gap-2">
                    <Field
                      label="value"
                      value={Number((selected.value * scale).toFixed(4))}
                      step="any"
                      unit={UNIT[selected.type]}
                      onChange={(v) => patch(selected.id, { value: v / scale })}
                    />
                    {selected.type === "V" ? (
                      <>
                        <Pills
                          options={[
                            { id: "dc", label: "dc" },
                            { id: "sine", label: "sine" },
                            { id: "square", label: "square" },
                          ]}
                          value={selected.wave || "dc"}
                          onChange={(wave) => patch(selected.id, { wave })}
                        />
                        {selected.wave && selected.wave !== "dc" ? (
                          <div className="grid grid-cols-2 gap-2">
                            <Field
                              label="frequency"
                              value={selected.freq || 0}
                              step={10}
                              unit="Hz"
                              onChange={(freq) => patch(selected.id, { freq })}
                            />
                            <Field
                              label="offset"
                              value={selected.offset || 0}
                              step={0.5}
                              unit="V"
                              onChange={(offset) => patch(selected.id, { offset })}
                            />
                          </div>
                        ) : null}
                      </>
                    ) : null}
                  </div>
                ) : (
                  <p className="mt-2 font-mono text-[10.5px] text-white/40">
                    this node is 0 V, the reference for every reading
                  </p>
                )}
              </div>
            ) : (
              <p className="rounded-xl border border-white/[0.07] px-3 py-2 font-mono text-[10.5px] leading-relaxed text-white/30">
                click a part to change its value. every junction shows its solved voltage.
              </p>
            )}

            <Multimeter
              dc={dc}
              parts={parts}
              black={black}
              red={redProbe}
              setBlack={setBlack}
              setRed={setRed}
            />
          </div>
        </div>
      </Panel>

      <Panel kicker="oscilloscope" title="Every node, over time">
        <Scope run={run} duration={duration} onDuration={setDuration} />
      </Panel>
    </div>
  );
}