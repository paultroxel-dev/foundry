import { useState } from "react";
import { cn } from "@/lib/utils";

const FIELDS = [
  { key: "quote", label: "quote", hint: "the exact line the answer rests on" },
  { key: "source", label: "source", hint: "which page the quote came from" },
  { key: "refusal", label: "refusal branch", hint: "what to return when the page is silent" },
];

const PAGE = "PRESC  bits 15:12  prescaler: 0=div2  1=div4  2=div8  3=div16";

/**
 * The contract bench: three fields and a temperature, and the answer on the
 * right changes from checkable prose into an assertion you can verify or throw
 * away. The silent-page switch is the interesting one.
 */
export default function ContractLab() {
  const [fields, setFields] = useState({ quote: true, source: true, refusal: false });
  const [hasField, setHasField] = useState(true);
  const [temp, setTemp] = useState(0);

  const toggle = (key) => setFields((f) => ({ ...f, [key]: !f[key] }));
  const silent = !hasField;
  const refused = silent && fields.refusal;

  const response = refused
    ? { status: "unverified", missing: "PRESC field, not present on p.312" }
    : silent
      ? {
          answer: "PRESC = 2 selects div8",
          ...(fields.quote ? { quote: "2=div8" } : {}),
          ...(fields.source ? { source: "p.312" } : {}),
          note: "no line on the page supports this value",
        }
      : {
          answer: "PRESC = 3 selects div16",
          ...(fields.quote ? { quote: "3=div16" } : {}),
          ...(fields.source ? { source: "p.312" } : {}),
          status: "verified",
        };

  const verdicts = [
    {
      label: "claim checkable",
      ok: Boolean(fields.quote && fields.source) && !silent,
      note: fields.quote && fields.source ? "quote and source present" : "nothing to compare",
    },
    {
      label: "silence handled",
      ok: !silent || refused,
      note: silent ? (refused ? "refused, field named" : "invented a value") : "page answers the question",
    },
    {
      label: "runs repeat",
      ok: temp === 0,
      note: temp === 0 ? "same facts, parse by field name" : "wording and order drift between runs",
    },
  ];

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-panel/50 p-5">
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-mint/70">
            the contract
          </p>

          <div className="mt-4 grid gap-1.5">
            {FIELDS.map((f) => (
              <button
                key={f.key}
                onClick={() => toggle(f.key)}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left transition-colors",
                  fields[f.key]
                    ? "border-mint/40 bg-mint/[0.07]"
                    : "border-white/[0.08] bg-white/[0.02] hover:border-white/20"
                )}
              >
                <span className="flex flex-col">
                  <span
                    className={cn(
                      "font-mono text-[11px]",
                      fields[f.key] ? "text-mint" : "text-white/45"
                    )}
                  >
                    {f.label}
                  </span>
                  <span className="mt-0.5 text-[10.5px] leading-snug text-white/25">{f.hint}</span>
                </span>
                <span
                  className={cn(
                    "shrink-0 rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em]",
                    fields[f.key]
                      ? "border-mint/40 text-mint/80"
                      : "border-white/10 text-white/25"
                  )}
                >
                  {fields[f.key] ? "in" : "out"}
                </span>
              </button>
            ))}
          </div>

          <p className="mt-5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
            the page
          </p>
          <div className="mt-2 flex gap-1.5">
            {[
              { v: true, label: "contains the field" },
              { v: false, label: "silent" },
            ].map((o) => (
              <button
                key={String(o.v)}
                onClick={() => setHasField(o.v)}
                className={cn(
                  "flex-1 rounded-lg border px-2 py-1.5 font-mono text-[10px] transition-colors",
                  hasField === o.v
                    ? "border-azure/40 bg-azure/[0.08] text-azure"
                    : "border-white/[0.08] text-white/35 hover:border-white/20"
                )}
              >
                {o.label}
              </button>
            ))}
          </div>
          <p className="mt-2 rounded-lg border border-white/[0.06] bg-[#07080c] px-3 py-2 font-mono text-[10.5px] leading-relaxed text-white/40">
            {hasField ? PAGE : "p.312 · peripheral overview, no register table on this page"}
          </p>

          <p className="mt-5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
            temperature
          </p>
          <div className="mt-2 flex gap-1.5">
            {[0, 0.7].map((t) => (
              <button
                key={t}
                onClick={() => setTemp(t)}
                className={cn(
                  "flex-1 rounded-lg border px-2 py-1.5 font-mono text-[10px] transition-colors",
                  temp === t
                    ? "border-amber/40 bg-amber/[0.08] text-amber"
                    : "border-white/[0.08] text-white/35 hover:border-white/20"
                )}
              >
                {t.toFixed(1)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-amber/70">
            what came back
          </p>
          <pre className="mt-4 overflow-x-auto rounded-xl border border-white/[0.08] bg-[#07080c] p-4 font-mono text-[11.5px] leading-relaxed text-white/70">
            {JSON.stringify(response, null, 2)}
          </pre>

          <div className="mt-4 grid gap-1.5">
            {verdicts.map((v) => (
              <div
                key={v.label}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-lg border px-3 py-2",
                  v.ok ? "border-mint/25 bg-mint/[0.05]" : "border-ember/25 bg-ember/[0.05]"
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

          <p className="mt-4 border-t border-white/[0.06] pt-3 font-mono text-[10px] leading-relaxed text-white/30">
            the answer is only as good as the field you can check it against
          </p>
        </div>
      </div>
    </div>
  );
}