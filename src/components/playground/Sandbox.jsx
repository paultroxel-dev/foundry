import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, FolderOpen, Plus, Save, Trash2, Zap } from "lucide-react";
import PageHead from "@/components/playground/PageHead";
import { PART_TYPES, SANDBOX_PRESETS } from "@/content/playground";
import { cn } from "@/lib/utils";

const KEY = "foundry.sandbox.v1";

const TYPE = Object.fromEntries(PART_TYPES.map((t) => [t.id, t]));

function newPart(type) {
  const def = TYPE[type];
  return {
    uid: `${type}-${Math.random().toString(36).slice(2, 8)}`,
    type,
    value: def?.values ? def.values[1] : undefined,
    on: type === "switch",
  };
}

// One series loop from +V to ground. No target, no scoring: the model answers
// and the answer is the lesson.
function solve(parts, volts) {
  const resistance = parts
    .filter((p) => p.type === "resistor")
    .reduce((n, p) => n + (p.value || 0), 0);
  const vf = parts.reduce(
    (n, p) => n + (p.type === "led" ? 2 : p.type === "diode" ? 0.7 : 0),
    0
  );
  const cap = parts.find((p) => p.type === "capacitor");
  const open = parts.some((p) => p.type === "switch" && !p.on);
  const warnings = [];

  let current = 0;
  if (!parts.length) warnings.push("nothing in the loop yet");
  else if (open) warnings.push("the loop is open: no current flows");
  else if (vf >= volts) warnings.push("the supply is below the total forward drop");
  else if (resistance === 0) {
    current = 0;
    warnings.push("no series resistance: this is a short, and the LED would be destroyed");
  } else current = (volts - vf) / resistance;

  const milliamps = current * 1000;
  if (current > 0 && !parts.some((p) => p.type === "resistor")) {
    warnings.push("an LED with no series resistor draws whatever the supply can give");
  }
  if (milliamps > 25) warnings.push("over 25 mA, past what an indicator LED is rated for");
  else if (milliamps > 0 && milliamps < 2) warnings.push("under 2 mA: the LED will be barely visible");

  return {
    resistance,
    vf,
    current,
    milliamps,
    open,
    warnings,
    tau: cap ? (resistance * cap.value) / 1000 : null,
    brightness:
      milliamps >= 5 && milliamps <= 20 ? "bright" : milliamps > 20 ? "overdriven" : milliamps > 0 ? "dim" : "dark",
  };
}

function readSaves() {
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export default function Sandbox() {
  const [parts, setParts] = useState(() =>
    SANDBOX_PRESETS[0].parts.map((p) => ({ ...newPart(p.type), ...p }))
  );
  const [volts, setVolts] = useState(5);
  const [saves, setSaves] = useState([]);
  const [name, setName] = useState("");

  useEffect(() => {
    setSaves(readSaves());
  }, []);

  const model = solve(parts, volts);

  const add = (type) => setParts((p) => [...p, newPart(type)]);
  const remove = (uid) => setParts((p) => p.filter((x) => x.uid !== uid));
  const move = (index, delta) =>
    setParts((p) => {
      const next = [...p];
      const target = index + delta;
      if (target < 0 || target >= next.length) return p;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  const patch = (uid, change) =>
    setParts((p) => p.map((x) => (x.uid === uid ? { ...x, ...change } : x)));

  const persist = (next) => {
    setSaves(next);
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* storage blocked: the save lasts this visit */
    }
  };

  const save = () => {
    const label = name.trim() || `circuit ${saves.length + 1}`;
    persist([{ name: label, volts, parts }, ...saves].slice(0, 20));
    setName("");
  };

  const load = (entry) => {
    setParts(entry.parts.map((p) => ({ ...newPart(p.type), ...p })));
    setVolts(entry.volts);
  };

  const loadPreset = (preset) => {
    setParts(preset.parts.map((p) => ({ ...newPart(p.type), ...p })));
    setVolts(preset.volts);
  };

  return (
    <PageHead
      kicker="sandbox"
      title="Free-form workbench"
      blurb="One series loop from the supply to ground. Drop parts in, reorder them, watch the readout. Nothing here is scored."
      icon={Zap}
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
              parts tray
            </p>
            <div className="flex flex-wrap gap-1.5">
              {PART_TYPES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => add(t.id)}
                  className="flex items-center gap-1 rounded-full border border-white/[0.1] px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/45 transition-colors hover:border-mint/40 hover:text-mint"
                >
                  <Plus className="h-2.5 w-2.5" /> {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-white/[0.07] bg-ink/50 p-4">
            <div className="flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
              <span>+ {volts.toFixed(1)} V</span>
              <span className="text-mint/60">{parts.length} parts</span>
              <span>ground</span>
            </div>

            <div className="mt-3 grid gap-2">
              {parts.length === 0 && (
                <p className="rounded-lg border border-dashed border-white/10 px-3 py-6 text-center font-mono text-[10px] uppercase tracking-[0.12em] text-white/25">
                  the loop is empty
                </p>
              )}
              {parts.map((p, i) => {
                const def = TYPE[p.type];
                const drop =
                  p.type === "resistor"
                    ? model.current * (p.value || 0)
                    : p.type === "led"
                      ? model.current > 0
                        ? 2
                        : 0
                      : p.type === "diode"
                        ? model.current > 0
                          ? 0.7
                          : 0
                        : 0;
                return (
                  <div
                    key={p.uid}
                    className="flex flex-wrap items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.02] px-2.5 py-2"
                  >
                    <span className="font-mono text-[9px] text-white/20">{i + 1}</span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-foreground/80">
                      {def?.label || p.type}
                    </span>

                    {p.type === "resistor" && (
                      <select
                        value={p.value}
                        onChange={(e) => patch(p.uid, { value: Number(e.target.value) })}
                        className="rounded-md border border-white/10 bg-panel px-1.5 py-1 font-mono text-[10px] text-white/70"
                      >
                        {def.values.map((v) => (
                          <option key={v} value={v}>
                            {v >= 1000 ? `${v / 1000} kΩ` : `${v} Ω`}
                          </option>
                        ))}
                      </select>
                    )}

                    {p.type === "capacitor" && (
                      <select
                        value={p.value}
                        onChange={(e) => patch(p.uid, { value: Number(e.target.value) })}
                        className="rounded-md border border-white/10 bg-panel px-1.5 py-1 font-mono text-[10px] text-white/70"
                      >
                        {def.values.map((v) => (
                          <option key={v} value={v}>
                            {v} µF
                          </option>
                        ))}
                      </select>
                    )}

                    {p.type === "switch" && (
                      <button
                        onClick={() => patch(p.uid, { on: !p.on })}
                        className={cn(
                          "rounded-md border px-2 py-1 font-mono text-[9.5px] uppercase tracking-[0.1em]",
                          p.on
                            ? "border-mint/40 bg-mint/10 text-mint"
                            : "border-white/10 text-white/35"
                        )}
                      >
                        {p.on ? "closed" : "open"}
                      </button>
                    )}

                    <span className="ml-auto font-mono text-[10px] text-white/30">
                      {drop > 0 ? `${drop.toFixed(2)} V` : "—"}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => move(i, -1)}
                        aria-label="Move earlier in the loop"
                        className="rounded p-1 text-white/25 hover:text-white/70"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => move(i, 1)}
                        aria-label="Move later in the loop"
                        className="rounded p-1 text-white/25 hover:text-white/70"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => remove(p.uid)}
                        aria-label="Remove part"
                        className="rounded p-1 text-white/25 hover:text-ember"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <label className="mt-4 block">
            <span className="flex items-baseline justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">
              <span>supply</span>
              <span className="text-mint/85">{volts.toFixed(1)} V</span>
            </span>
            <input
              type="range"
              min={3.3}
              max={12}
              step={0.1}
              value={volts}
              onChange={(e) => setVolts(Number(e.target.value))}
              className="mt-2 w-full accent-mint"
            />
          </label>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-4">
            {SANDBOX_PRESETS.map((p) => (
              <button
                key={p.name}
                onClick={() => loadPreset(p)}
                className="rounded-full border border-white/[0.1] px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/40 hover:border-mint/35 hover:text-mint"
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3">
          <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-4">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
              live readout
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {[
                ["current", `${model.milliamps.toFixed(1)} mA`],
                ["series R", model.resistance ? `${model.resistance} Ω` : "—"],
                ["total Vf", model.vf ? `${model.vf.toFixed(1)} V` : "—"],
                ["LED", model.brightness],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg border border-white/[0.07] px-2.5 py-2">
                  <p className="font-heading text-[15px] leading-none tracking-tight text-foreground">
                    {value}
                  </p>
                  <p className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.1em] text-white/30">
                    {label}
                  </p>
                </div>
              ))}
            </div>

            {model.tau !== null && (
              <p className="mt-3 font-mono text-[10px] leading-relaxed text-azure/70">
                τ = {model.tau.toFixed(2)} ms · settles in about {(model.tau * 5).toFixed(1)} ms
              </p>
            )}

            <div className="mt-3 grid gap-1.5">
              {model.warnings.length ? (
                model.warnings.map((w) => (
                  <p key={w} className="font-mono text-[10px] leading-relaxed text-ember/80">
                    · {w}
                  </p>
                ))
              ) : (
                <p className="font-mono text-[10px] leading-relaxed text-mint/70">
                  · the loop is healthy
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-4">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
              saved circuits
            </p>
            <div className="mt-3 flex items-center gap-1.5">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="name this circuit"
                className="min-w-0 flex-1 rounded-lg border border-white/10 bg-ink/60 px-2.5 py-1.5 text-[12px] text-foreground outline-none placeholder:text-white/20 focus:border-mint/40"
              />
              <button
                onClick={save}
                className="flex items-center gap-1 rounded-lg border border-mint/40 bg-mint/10 px-2.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-mint"
              >
                <Save className="h-3 w-3" /> save
              </button>
            </div>

            <div className="mt-3 grid gap-1.5">
              {saves.length === 0 && (
                <p className="font-mono text-[10px] text-white/25">nothing saved yet</p>
              )}
              {saves.map((s, i) => (
                <div
                  key={`${s.name}-${i}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.07] bg-ink/40 px-2.5 py-1.5"
                >
                  <span className="min-w-0 truncate text-[12px] text-foreground/75">{s.name}</span>
                  <span className="flex items-center gap-1">
                    <button
                      onClick={() => load(s)}
                      aria-label={`Load ${s.name}`}
                      className="rounded p-1 text-white/30 hover:text-mint"
                    >
                      <FolderOpen className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => persist(saves.filter((_, j) => j !== i))}
                      aria-label={`Delete ${s.name}`}
                      className="rounded p-1 text-white/25 hover:text-ember"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PageHead>
  );
}