import { useState } from "react";
import SimShell, { Readout, Slider } from "./SimShell";

export default function StackLab({ config = {} }) {
  const capacity = config.capacity || 16;
  const gap = config.canaryAfterGap ? 4 : 0;
  const canaryOff = capacity + gap;
  const rbpOff = canaryOff + 4;
  const retOff = rbpOff + 4;
  const end = retOff + 4;

  const [pad, setPad] = useState(0);
  const [addr, setAddr] = useState("08000119");
  const [canary, setCanary] = useState(true);

  const parsed = (() => {
    const n = parseInt(addr.replace(/^0x/i, ""), 16);
    return Number.isFinite(n) ? n >>> 0 : 0;
  })();
  const addrBytes = [parsed & 0xff, (parsed >>> 8) & 0xff, (parsed >>> 16) & 0xff, (parsed >>> 24) & 0xff];

  const writeLen = pad + 4;
  const overlaps = (start, len) => writeLen > start && pad < start + len;

  const canaryHit = canary && overlaps(canaryOff, 4);
  const rbpHit = overlaps(rbpOff, 4);
  const retHit = overlaps(retOff, 4);
  const beyond = writeLen > end;

  const byteAt = (i) => {
    if (i < pad) return 0x41;
    if (i < pad + 4) return addrBytes[i - pad];
    return 0x00;
  };

  const regionOf = (i) => {
    if (i < capacity) return "buffer";
    if (i < canaryOff) return "gap";
    if (i < canaryOff + 4) return "canary";
    if (i < rbpOff + 4) return "rbp";
    if (i < retOff + 4) return "ret";
    return "beyond";
  };

  const tone = {
    buffer: "border-white/[0.08] bg-white/[0.02] text-white/45",
    gap: "border-white/[0.06] bg-white/[0.01] text-white/20",
    canary: "border-amber/30 bg-amber/10 text-amber",
    rbp: "border-violet/30 bg-violet/10 text-violet",
    ret: "border-ember/30 bg-ember/10 text-ember",
    beyond: "border-white/10 bg-white/[0.03] text-white/25",
  };

  const verdict = canaryHit && canary
    ? { text: "stack smashing detected — canary corrupted, the process aborts", color: "border-amber/40 bg-amber/10 text-amber" }
    : retHit
    ? { text: `control flow hijacked — return address is now 0x${parsed.toString(16).toUpperCase().padStart(8, "0")}`, color: "border-ember/40 bg-ember/10 text-ember" }
    : rbpHit
    ? { text: "frame pointer corrupted — the next return will unwind somewhere else", color: "border-violet/40 bg-violet/10 text-violet" }
    : writeLen > capacity
    ? { text: "canary region reached — a real build would abort here", color: "border-amber/40 bg-amber/10 text-amber" }
    : { text: "buffer intact — nothing outside the buffer changed", color: "border-mint/30 bg-mint/[0.07] text-mint" };

  return (
    <SimShell
      subtitle="simulator · stack memory"
      title="Buffer overflow bench"
      onReset={() => {
        setPad(0);
        setAddr("08000119");
        setCanary(true);
      }}
      footer={
        <span>
          Bytes write upward from the buffer start. The offset is not a guess: it is the distance
          from the buffer to the field you want to reach.
        </span>
      }
    >
      <div className="grid gap-5 lg:grid-cols-[1fr_240px]">
        <div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10px]">
            <span className="text-white/35">char buf[{capacity}] @ +0</span>
            {gap > 0 && <span className="text-white/20">pad @ +{capacity}</span>}
            <span className="text-amber/70">canary @ +{canaryOff}</span>
            <span className="text-violet/70">saved rbp @ +{rbpOff}</span>
            <span className="text-ember/70">ret @ +{retOff}</span>
          </div>

          <div className="mt-3 grid grid-cols-8 gap-1">
            {Array.from({ length: end }).map((_, i) => {
              const r = regionOf(i);
              const touched = i < writeLen;
              return (
                <div
                  key={i}
                  className={`relative rounded border px-1 py-1.5 text-center font-mono text-[10px] transition-colors ${
                    touched ? tone[r] : "border-white/[0.05] bg-white/[0.01] text-white/15"
                  }`}
                  title={`offset ${i} · ${r}`}
                >
                  {byteAt(i).toString(16).toUpperCase().padStart(2, "0")}
                  {touched && <span className="absolute right-0.5 top-0 h-1 w-1 rounded-full bg-current opacity-60" />}
                </div>
              );
            })}
          </div>

          <div className={`mt-4 rounded-xl border px-4 py-3 text-[12.5px] ${verdict.color}`}>
            {verdict.text}
          </div>

          <div className="mt-3 rounded-lg border border-white/[0.07] bg-[#07080c] px-3 py-2">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">payload</p>
            <p className="mt-1 break-all font-mono text-[11px] leading-relaxed text-white/55">
              {"A".repeat(Math.min(pad, 64))}
              {pad > 64 ? "…" : ""}
              <span className="text-ember">
                {"\\x" + addrBytes.map((b) => b.toString(16).toUpperCase().padStart(2, "0")).join("\\x")}
              </span>
            </p>
          </div>
        </div>

        <div className="grid content-start gap-3">
          <Slider
            label="padding before address"
            min={0}
            max={end + 8}
            value={pad}
            onChange={setPad}
            display={`${pad} bytes`}
          />
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/40">
              target address
            </p>
            <input
              value={addr}
              onChange={(e) => setAddr(e.target.value.replace(/[^0-9a-fA-Fx]/g, ""))}
              className="mt-2 w-full rounded-lg border border-white/12 bg-[#07080c] px-3 py-2 font-mono text-[12px] text-ember outline-none focus:border-ember/40"
              aria-label="Target return address in hex"
            />
          </div>
          <Readout label="bytes written" value={`${writeLen} / ${capacity} cap`} />
          <button
            onClick={() => setCanary((v) => !v)}
            className={`rounded-lg border px-3 py-2 text-left font-mono text-[10px] transition-colors ${
              canary
                ? "border-amber/30 bg-amber/[0.07] text-amber"
                : "border-white/10 text-white/40 hover:border-white/25"
            }`}
          >
            canary {canary ? "enabled" : "disabled"}
            <span className="mt-1 block text-[9px] normal-case tracking-normal text-white/30">
              {canary ? "click to model a build without stack protection" : "click to re-enable"}
            </span>
          </button>
        </div>
      </div>
    </SimShell>
  );
}