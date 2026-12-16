import { useState } from "react";
import { cn } from "@/lib/utils";

function fnv(s) {
  let x = 2166136261;
  for (let i = 0; i < s.length; i++) {
    x ^= s.charCodeAt(i);
    x = Math.imul(x, 16777619) >>> 0;
  }
  return (x >>> 0).toString(16).padStart(8, "0");
}

const PURPOSES = [
  { key: "enc", label: "k_enc", use: "data at rest" },
  { key: "mac", label: "k_mac", use: "message integrity" },
  { key: "store", label: "k_store", use: "credential store" },
  { key: "attest", label: "k_attest", use: "attestation" },
];

const TOGGLES = [
  { key: "labels", label: "distinct labels", hint: "a key names its purpose" },
  { key: "bind", label: "bind device id + version", hint: "context string in the derivation" },
  { key: "oneKey", label: "one key for every purpose", hint: "the shortcut that collapses separation" },
  { key: "rotate", label: "rotate at 10k messages", hint: "cryptoperiod, enforced by the sender" },
];

export default function KeyringLab() {
  const [on, setOn] = useState({ labels: true, bind: true, oneKey: false, rotate: true });
  const [sent, setSent] = useState(12000);

  const context = on.bind ? "dev-7f3a|v3" : "";
  const keys = PURPOSES.map((p) => ({
    ...p,
    token: fnv(`master|${on.oneKey ? "key" : on.labels ? p.key : "k"}|${context}`),
  }));

  const collapsed = new Set(keys.map((k) => k.token)).size === 1;
  const stale = !on.rotate && sent >= 10000;

  const verdicts = [
    {
      label: "purpose separation",
      ok: !on.oneKey && on.labels && !collapsed,
      note: on.oneKey || collapsed ? "every purpose shares one key" : "unrelated key per purpose",
    },
    {
      label: "device binding",
      ok: on.bind,
      note: on.bind ? "one dump exposes one device" : "one dump exposes the fleet",
    },
    {
      label: "cryptoperiod",
      ok: !stale,
      note: stale ? `${sent.toLocaleString("en-US")} messages on one key` : "within limit",
    },
    {
      label: "revocable",
      ok: on.bind,
      note: on.bind ? "server can reject this device id" : "no identity to reject",
    },
  ];

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-panel/50 p-5">
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-mint/70">
            master → derived keys
          </p>

          <div className="mt-3 grid gap-1.5">
            {keys.map((k) => (
              <div
                key={k.key}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5",
                  collapsed && PURPOSES.length > 1
                    ? "border-ember/40 bg-ember/[0.1]"
                    : "border-white/[0.08] bg-white/[0.02]"
                )}
              >
                <span className="font-mono text-[10.5px] text-mint/85">{k.label}</span>
                <span className="truncate font-mono text-[10px] text-white/25">{k.use}</span>
                <span className="shrink-0 font-mono text-[10px] text-white/65">{k.token}</span>
              </div>
            ))}
          </div>

          <p className="mt-3 font-mono text-[9.5px] leading-relaxed text-white/25">
            context: {context || "none — the derivation is identical on every unit"}
          </p>

          <div className="mt-4 grid gap-1.5">
            {TOGGLES.map((t) => (
              <button
                key={t.key}
                onClick={() => setOn((o) => ({ ...o, [t.key]: !o[t.key] }))}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left transition-colors",
                  on[t.key]
                    ? "border-mint/35 bg-mint/[0.06]"
                    : "border-white/[0.08] bg-white/[0.02] hover:border-white/20"
                )}
              >
                <span className="flex flex-col">
                  <span
                    className={cn(
                      "font-mono text-[10.5px]",
                      on[t.key] ? "text-mint" : "text-white/45"
                    )}
                  >
                    {t.label}
                  </span>
                  <span className="mt-0.5 text-[10.5px] leading-snug text-white/25">{t.hint}</span>
                </span>
                <span
                  className={cn(
                    "shrink-0 rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em]",
                    on[t.key] ? "border-mint/40 text-mint/80" : "border-white/10 text-white/25"
                  )}
                >
                  {on[t.key] ? "on" : "off"}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-amber/70">
            what the key set survives
          </p>

          <div className="mt-3 grid gap-1.5">
            {verdicts.map((v) => (
              <div
                key={v.label}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-lg border px-3 py-2",
                  v.ok ? "border-mint/25 bg-mint/[0.05]" : "border-ember/30 bg-ember/[0.05]"
                )}
              >
                <span
                  className={cn(
                    "font-mono text-[10.5px] uppercase tracking-[0.1em]",
                    v.ok ? "text-mint/85" : "text-ember/85"
                  )}
                >
                  {v.label}
                </span>
                <span className="text-right font-mono text-[9.5px] text-white/35">{v.note}</span>
              </div>
            ))}
          </div>

          <div className="mt-4">
            <div className="flex items-baseline justify-between">
              <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
                messages on this key
              </p>
              <span className="font-mono text-[11px] text-white/60">
                {sent.toLocaleString("en-US")}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={20000}
              step={500}
              value={sent}
              onChange={(e) => setSent(Number(e.target.value))}
              className="mt-2 w-full accent-mint"
            />
            <div className="mt-1 flex justify-between font-mono text-[9px] text-white/20">
              <span>0</span>
              <span>rotation limit 10,000</span>
              <span>20,000</span>
            </div>
          </div>

          <p className="mt-4 border-t border-white/[0.06] pt-3 font-mono text-[10px] leading-relaxed text-white/30">
            {collapsed
              ? "every purpose shares one key: a MAC key is now an encryption key."
              : "four purposes, four unrelated keys, one secret to protect."}
          </p>
        </div>
      </div>
    </div>
  );
}