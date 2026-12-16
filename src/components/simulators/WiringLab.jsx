import { useState } from "react";
import SimShell, { Readout } from "./SimShell";

const APINS = ["GND", "TX", "RX", "VCC"];
const TPADS = ["GND", "TX", "RX", "5V"];
const ROW_Y = [72, 122, 172, 222];

export default function WiringLab() {
  const [selected, setSelected] = useState(null);
  const [wires, setWires] = useState({});
  const [powered, setPowered] = useState(false);

  const connect = (pad) => {
    if (!selected) return;
    setWires((w) => ({ ...w, [selected]: pad }));
    setSelected(null);
    setPowered(false);
  };

  const disconnect = (pin) => {
    setWires((w) => {
      const next = { ...w };
      delete next[pin];
      return next;
    });
    setPowered(false);
  };

  const errors = [];
  if (wires.GND !== "GND")
    errors.push(
      "No common ground. Without a shared reference every level is meaningless, and the signal finds its return path through the target's protection diodes."
    );
  if (wires.TX && wires.TX !== "RX")
    errors.push(
      "TX into TX. Both ends are outputs driving the same line; at best you read nothing, at worst you cook a pin."
    );
  if (wires.RX && wires.RX !== "TX")
    errors.push("RX into RX. Two listeners and no talker, so the line sits idle forever.");
  if (wires.VCC === "5V")
    errors.push(
      "3.3 V adapter supply onto a 5 V rail. The target's regulator is now being back-fed, which is the fastest way to kill it."
    );
  if (wires.VCC && wires.VCC !== "5V")
    errors.push("Adapter supply wired into a signal pad. A rail on a data line destroys the input buffer.");

  const wiredCorrectly =
    errors.length === 0 && wires.GND === "GND" && wires.TX === "RX" && wires.RX === "TX";
  const ok = powered && wiredCorrectly;
  const hasWires = Object.keys(wires).length > 0;

  return (
    <SimShell
      subtitle="simulator · wiring canvas"
      title="Ground first, then listen"
      onReset={() => {
        setWires({});
        setSelected(null);
        setPowered(false);
      }}
      footer={
        <span>
          Click an adapter pin, then a target pad. A console needs ground and one signal path to
          listen; the second path is only for typing. The adapter's supply is the wire that kills
          boards.
        </span>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[1fr_250px]">
        <div className="rounded-xl border border-white/[0.07] bg-[#07080c] p-3">
          <svg viewBox="0 0 460 300" className="w-full" role="img" aria-label="Wiring canvas">
            <rect x="8" y="24" width="134" height="252" rx="12" fill="#0f1319" stroke="#232a35" />
            <text x="75" y="46" textAnchor="middle" fill="#5eead4" fontSize="9" letterSpacing="2">
              BUS PIRATE
            </text>
            <rect x="318" y="24" width="134" height="252" rx="12" fill="#0f1319" stroke="#232a35" />
            <text x="385" y="46" textAnchor="middle" fill="#7dd3fc" fontSize="9" letterSpacing="2">
              TARGET
            </text>

            {Object.entries(wires).map(([pin, pad]) => {
              const i = APINS.indexOf(pin);
              const j = TPADS.indexOf(pad);
              const y1 = ROW_Y[i];
              const y2 = ROW_Y[j];
              const bad =
                (pin === "GND" && pad !== "GND") ||
                (pin === "TX" && pad !== "RX") ||
                (pin === "RX" && pad !== "TX") ||
                pin === "VCC";
              return (
                <path
                  key={pin}
                  d={`M142 ${y1} C 220 ${y1}, 240 ${y2}, 318 ${y2}`}
                  fill="none"
                  stroke={bad ? "#fb7185" : "#5eead4"}
                  strokeWidth="1.6"
                  opacity="0.85"
                />
              );
            })}

            {APINS.map((pin, i) => (
              <g
                key={pin}
                onClick={() => setSelected(selected === pin ? null : pin)}
                style={{ cursor: "pointer" }}
              >
                <rect
                  x="22"
                  y={ROW_Y[i] - 15}
                  width="106"
                  height="30"
                  rx="6"
                  fill={selected === pin ? "rgba(94,234,212,0.16)" : "rgba(255,255,255,0.03)"}
                  stroke={selected === pin ? "#5eead4" : "#2a323d"}
                />
                <text x="75" y={ROW_Y[i] + 4} textAnchor="middle" fill="#d6dee8" fontSize="10">
                  {pin}
                </text>
              </g>
            ))}

            {TPADS.map((pad, j) => (
              <g key={pad} onClick={() => connect(pad)} style={{ cursor: "pointer" }}>
                <rect
                  x="332"
                  y={ROW_Y[j] - 15}
                  width="106"
                  height="30"
                  rx="6"
                  fill={selected ? "rgba(125,211,252,0.1)" : "rgba(255,255,255,0.03)"}
                  stroke={selected ? "#7dd3fc" : "#2a323d"}
                />
                <text x="385" y={ROW_Y[j] + 4} textAnchor="middle" fill="#d6dee8" fontSize="10">
                  {pad}
                </text>
              </g>
            ))}
          </svg>
          <p className="mt-1 text-center font-mono text-[9px] uppercase tracking-[0.14em] text-white/25">
            {selected ? `pin ${selected} selected · click a target pad` : "click a pin to start a wire"}
          </p>
        </div>

        <div className="grid content-start gap-2">
          <div className="rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">
              wires
            </p>
            <div className="mt-1.5 grid gap-1">
              {Object.entries(wires).length === 0 && (
                <p className="font-mono text-[10px] text-white/25">none yet</p>
              )}
              {Object.entries(wires).map(([pin, pad]) => (
                <div key={pin} className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10.5px] text-white/60">
                    {pin} → {pad}
                  </span>
                  <button
                    onClick={() => disconnect(pin)}
                    className="font-mono text-[9px] uppercase tracking-[0.1em] text-white/30 hover:text-ember"
                  >
                    cut
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            data-testid="power-on"
            onClick={() => setPowered((p) => !p)}
            className={`rounded-lg border py-2 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
              powered
                ? "border-mint/60 bg-mint/20 text-mint"
                : "border-mint/40 bg-mint/10 text-mint"
            }`}
          >
            {powered ? "power off" : "power on"}
          </button>

          <div
            className={`rounded-lg border px-3 py-2 ${
              ok
                ? "border-mint/30 bg-mint/[0.07]"
                : powered
                ? "border-ember/30 bg-ember/[0.07]"
                : "border-white/[0.07] bg-white/[0.02]"
            }`}
          >
            <p
              className={`font-mono text-[10px] uppercase tracking-[0.12em] ${
                ok ? "text-mint" : powered ? "text-ember" : "text-white/40"
              }`}
            >
              {!powered
                ? hasWires
                  ? `${errors.length} connection${errors.length === 1 ? "" : "s"} to check · power on`
                  : "no wires · power on to test"
                : ok
                ? "link up · readable console"
                : `${errors.length} fault${errors.length === 1 ? "" : "s"}`}
            </p>
            {powered && (
              <div className="mt-1.5 grid gap-1.5">
                {errors.map((e) => (
                  <p key={e} className="text-[11px] leading-relaxed text-foreground/70">
                    {e}
                  </p>
                ))}
                {ok && (
                  <p className="text-[11px] leading-relaxed text-foreground/70">
                    Ground shared, TX crossed to RX, RX crossed to TX, and the adapter's supply left
                    out of it because the target is self-powered. That is a console you can read.
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Readout label="wires" value={Object.keys(wires).length} />
            <Readout label="state" value={ok ? "linked" : powered ? "fault" : "idle"} accent={ok ? "text-mint" : "text-white/60"} />
          </div>
        </div>
      </div>
    </SimShell>
  );
}