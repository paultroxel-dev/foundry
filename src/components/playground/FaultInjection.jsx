import { useState } from "react";
import { Bug, ShieldCheck, Zap } from "lucide-react";
import PageHead from "@/components/playground/PageHead";
import { Panel, Field, Pills } from "@/components/tools/fields";
import { Verdict } from "@/components/playground/kit";
import { FAULTS, OUTCOME_LABEL, OUTCOME_TONE, TIMELINE, inject, sweepWidth } from "@/components/playground/faultModel";

const TONE = {
  bypass: "border-ember/50 bg-ember/[0.07] text-ember/90",
  reset: "border-amber/45 bg-amber/[0.06] text-amber/90",
  corrupt: "border-amber/35 bg-amber/[0.05] text-amber/80",
  locked: "border-mint/45 bg-mint/[0.06] text-mint/90",
  none: "border-white/[0.1] bg-white/[0.02] text-foreground/60",
};

export default function FaultInjection() {
  const [fault, setFault] = useState("clock");
  const [offset, setOffset] = useState(120);
  const [width, setWidth] = useState(6);
  const [depth, setDepth] = useState(1.6);
  const [bit, setBit] = useState(0);
  const [hardened, setHardened] = useState(false);
  const [result, setResult] = useState(null);
  const [sweep, setSweep] = useState(null);

  const run = () => {
    setResult(inject({ fault, offset, width, depth, bit, hardened }));
    setSweep(null);
  };

  const doSweep = () => {
    setSweep(sweepWidth({ fault, offset, depth, hardened }));
    setResult(null);
  };

  return (
    <PageHead
      kicker="fault injection"
      title="Break the boot"
      blurb="A secure boot has a few microseconds where a decision is made. Aim a fault at that instant and see what the silicon does, then turn on the countermeasure and try again."
      icon={Bug}
      right={
        <button
          onClick={() => setHardened((v) => !v)}
          className={
            "flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.1em] transition-colors " +
            (hardened ? "border-mint/50 bg-mint/[0.1] text-mint" : "border-white/10 text-white/40 hover:border-mint/35")
          }
        >
          <ShieldCheck className="h-3 w-3" /> {hardened ? "hardened" : "unprotected"}
        </button>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        <div className="grid gap-3">
          <Panel kicker="the target" title="Secure boot, 128 µs from power to app">
            <div className="relative">
              <div className="h-1.5 w-full rounded-full bg-white/[0.06]" />
              {TIMELINE.map((step) => (
                <div key={step.at} className="absolute top-0" style={{ left: `${(step.at / 160) * 100}%` }}>
                  <div className="h-1.5 w-px bg-white/25" />
                  <div className="mt-1.5 w-20 -translate-x-1/2 text-center font-mono text-[8px] uppercase leading-tight tracking-[0.04em] text-white/30">
                    {step.label}
                  </div>
                </div>
              ))}
              {fault !== "bitflip" ? (
                <div className="absolute top-0" style={{ left: `${(offset / 160) * 100}%` }}>
                  <div className="-mt-1 h-3.5 w-0.5 -translate-x-1/2 bg-mint" />
                </div>
              ) : null}
            </div>
            <p className="mt-10 font-mono text-[9px] uppercase tracking-[0.1em] text-white/25">
              the marker is where the fault lands · {fault === "bitflip" ? "at the compare, 120 µs" : `${offset} µs`}
            </p>

            <div className="mt-3 grid gap-2 border-t border-white/[0.06] pt-3 sm:grid-cols-3">
              <Pills options={FAULTS.map((f) => ({ id: f.id, label: f.label }))} value={fault} onChange={setFault} className="sm:col-span-3" />
              {fault === "clock" ? (
                <>
                  <Field label="offset" value={offset} onChange={setOffset} unit="µs" step={1} min={0} max={160} />
                  <Field label="width" value={width} onChange={setWidth} unit="ns" step={1} min={0} max={40} />
                </>
              ) : null}
              {fault === "voltage" ? (
                <>
                  <Field label="depth" value={depth} onChange={setDepth} unit="V" step={0.1} min={0.8} max={3.3} />
                  <Field label="width" value={width} onChange={setWidth} unit="ns" step={1} min={0} max={60} />
                </>
              ) : null}
              {fault === "bitflip" ? <Field label="bit index" value={bit} onChange={setBit} unit="/ 31" step={1} min={0} max={31} /> : null}
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                onClick={run}
                className="flex items-center gap-1.5 rounded-full border border-ember/45 bg-ember/[0.1] px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ember"
              >
                <Zap className="h-3 w-3" /> inject
              </button>
              {fault !== "bitflip" ? (
                <button
                  onClick={doSweep}
                  className="rounded-full border border-white/12 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-white/45 hover:border-mint/35 hover:text-mint"
                >
                  sweep the width
                </button>
              ) : null}
            </div>
          </Panel>

          {sweep ? (
            <Panel kicker="the window" title="Every width, one after another">
              <div className="flex items-end gap-[3px]">
                {sweep.map((bar) => (
                  <div key={bar.width} className="flex-1">
                    <div className={"h-8 rounded-sm " + OUTCOME_TONE[bar.outcome]} title={`${bar.width} ns · ${OUTCOME_LABEL[bar.outcome]}`} />
                  </div>
                ))}
              </div>
              <div className="mt-1.5 flex justify-between font-mono text-[8.5px] uppercase tracking-[0.08em] text-white/25">
                <span>0 ns</span>
                <span>{sweep[sweep.length - 1].width} ns</span>
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-foreground/55">
                The coloured band is the usable window: the widths where the check is bypassed. Everything to the left is absorbed,
                everything to the right resets the part. That band is the whole attack.
              </p>
            </Panel>
          ) : null}
        </div>

        <div className="grid gap-3">
          {result ? (
            <>
              <div className={"rounded-2xl border p-4 " + TONE[result.outcome]}>
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] opacity-70">{OUTCOME_LABEL[result.outcome]}</p>
                <h2 className="mt-1 font-heading text-[16px] font-medium tracking-tight">{result.headline}</h2>
                <p className="mt-2 text-[12.5px] leading-relaxed opacity-85">{result.detail}</p>
              </div>
              <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-4">
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-mint/60">the lesson</p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-foreground/65">{result.lesson}</p>
              </div>
            </>
          ) : (
            <Panel kicker="how this works" title="A fault is not a bug">
              <p className="text-[12.5px] leading-relaxed text-foreground/55">
                You are not looking for a broken component. You are looking for the exact instant a comparison decides the answer,
                and then disturbing the chip for a few nanoseconds so it decides differently.
              </p>
              <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/55">
                Try a clock glitch 6 ns wide at 120 µs. Then widen it and watch what breaks first.
              </p>
            </Panel>
          )}

          <Verdict pass={result?.outcome === "locked" || result?.outcome === "none"}>
            {hardened
              ? "The countermeasure is on. Faults still land, but a single one is no longer enough."
              : "No countermeasure. One precise fault is enough to change the outcome."}
          </Verdict>
        </div>
      </div>
    </PageHead>
  );
}