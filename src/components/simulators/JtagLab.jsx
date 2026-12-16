import { useState } from "react";
import SimShell, { Readout } from "./SimShell";

const ROLES = ["TCK", "TDI", "GND", "TMS", "VCC", "TDO", "NC", "TRST", "NC", "NC"];

const OBS = {
  GND: "0.0 V · continuity to the ground plane",
  VCC: "3.30 V steady · continuity to the supply rail",
  TCK: "1.00 MHz square wave · 3.3 V swing",
  TMS: "idles high · toggles on every clock edge",
  TDI: "idles high · changes only during a transfer",
  TDO: "floats at 1.6 V idle · drives during a transfer",
  TRST: "pulled low through 10 k · no activity",
  NC: "floating · no continuity · no activity",
};

const TARGETS = ["TCK", "TMS", "TDI", "TDO", "GND", "VCC"];

export default function JtagLab() {
  const [probed, setProbed] = useState({});
  const [assign, setAssign] = useState({});
  const [result, setResult] = useState(null);

  const probe = (i) => setProbed((p) => ({ ...p, [i]: true }));

  const probeAll = () => {
    const next = {};
    ROLES.forEach((_, i) => (next[i] = true));
    setProbed(next);
  };

  const check = () => {
    const correct = TARGETS.filter((r) => assign[r] !== undefined && ROLES[Number(assign[r])] === r).length;
    setResult(correct);
  };

  const solved = result === TARGETS.length;

  return (
    <SimShell
      subtitle="simulator · jtag pin discovery"
      title="Ten pads, no silkscreen"
      onReset={() => {
        setProbed({});
        setAssign({});
        setResult(null);
      }}
      footer={
        <span>
          Ground first, always. Then the rail. TCK is the only pin with a clock on it, TMS moves with
          the clock, TDI only during a transfer, and TDO floats when idle because it is an output.
        </span>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
        <div>
          <div className="rounded-xl border border-white/[0.07] bg-[#07080c] p-4">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">
                2x5 header · click to probe
              </p>
              <button
                onClick={probeAll}
                className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.1em] text-white/40 hover:text-mint"
              >
                probe all
              </button>
            </div>
            <div className="mt-3 grid grid-cols-5 gap-2">
              {ROLES.map((role, i) => (
                <button
                  key={i}
                  onClick={() => probe(i)}
                  className={`flex flex-col items-center gap-1 rounded-lg border px-1 py-2 transition-colors ${
                    probed[i]
                      ? "border-mint/30 bg-mint/[0.06]"
                      : "border-white/[0.09] bg-white/[0.02] hover:border-white/25"
                  }`}
                >
                  <span className="font-mono text-[10px] text-white/70">{i + 1}</span>
                  <span
                    className={`h-2 w-2 rounded-full ${
                      probed[i] ? "bg-mint" : "bg-white/15"
                    }`}
                  />
                </button>
              ))}
            </div>
            <div className="mt-4 grid gap-1.5">
              {ROLES.map((role, i) =>
                probed[i] ? (
                  <p key={i} className="font-mono text-[10.5px] text-white/55">
                    <span className="text-white/30">pin {i + 1} · </span>
                    {OBS[role]}
                  </p>
                ) : null
              )}
              {Object.keys(probed).length === 0 && (
                <p className="font-mono text-[10.5px] text-white/25">
                  no observations yet · every measurement is relative to ground, so find that first
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="grid content-start gap-3">
          <div className="rounded-xl border border-white/[0.07] bg-panel/40 p-4">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">
              your assignment
            </p>
            <div className="mt-3 grid gap-2">
              {TARGETS.map((role) => (
                <label key={role} className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-white/60">{role}</span>
                  <select
                    value={assign[role] ?? ""}
                    onChange={(e) => {
                      setAssign((a) => ({ ...a, [role]: e.target.value }));
                      setResult(null);
                    }}
                    aria-label={`pin for ${role}`}
                    className="rounded-md border border-white/10 bg-ink px-2 py-1 font-mono text-[11px] text-foreground outline-none focus:border-mint/50"
                  >
                    <option value="">—</option>
                    {ROLES.map((_, i) => (
                      <option key={i} value={i}>
                        pin {i + 1}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            <button
              onClick={check}
              className="mt-3 w-full rounded-lg border border-mint/40 bg-mint/10 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-mint"
            >
              open the tap
            </button>
          </div>

          {result !== null && (
            <div
              className={`rounded-lg border px-3 py-2 font-mono text-[11px] ${
                solved
                  ? "border-mint/30 bg-mint/[0.07] text-mint"
                  : "border-amber/30 bg-amber/[0.07] text-amber"
              }`}
            >
              {solved
                ? "6 of 6 · IDCODE read, the TAP is open"
                : `${result} of 6 correct · probe the pins you skipped`}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <Readout label="pins probed" value={`${Object.keys(probed).length}/10`} />
            <Readout label="assigned" value={`${Object.values(assign).filter(Boolean).length}/6`} />
          </div>
        </div>
      </div>
    </SimShell>
  );
}