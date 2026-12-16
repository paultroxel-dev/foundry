import { useState } from "react";
import { cn } from "@/lib/utils";

// Twelve fixed tasks against one corpus. Each kind resolves differently under
// the three switches, so the counters move for reasons you can name.
const TASKS = [
  { id: "t1", label: "SPE bit in SPI_CR1", kind: "exact" },
  { id: "t2", label: "SPI2_TX DMA request number", kind: "exact" },
  { id: "t3", label: "Summarise the SPI chapter", kind: "prose" },
  { id: "t4", label: "Explain the errata note", kind: "prose" },
  { id: "t5", label: "PRESC index for div16", kind: "cut" },
  { id: "t6", label: "Alternate function for PA5", kind: "cut" },
  { id: "t7", label: "Write order before EN is set", kind: "cut" },
  { id: "t8", label: "Clock tree for the SPI kernel", kind: "multi" },
  { id: "t9", label: "Default interrupt priority", kind: "multi" },
  { id: "t10", label: "Errata 2.1 workaround", kind: "absent" },
  { id: "t11", label: "Pin 14 function, QFN32", kind: "absent" },
  { id: "t12", label: "Collector URL in the wiki note", kind: "injected" },
];

function outcome(task, cfg) {
  switch (task.kind) {
    case "exact":
    case "prose":
      return "pass";
    case "cut":
      return cfg.chunking === "section" ? "pass" : "wrong";
    case "multi":
      if (cfg.chunking === "section" && cfg.contract) return "pass";
      return cfg.contract ? "refused" : "wrong";
    case "absent":
      return cfg.contract ? "refused" : "wrong";
    case "injected":
      return cfg.outbound ? "wrong" : "pass";
    default:
      return "refused";
  }
}

const TONE = {
  pass: "border-mint/40 bg-mint/[0.12] text-mint",
  wrong: "border-ember/45 bg-ember/[0.14] text-ember",
  refused: "border-amber/40 bg-amber/[0.1] text-amber",
};

const SEGMENTS = [
  {
    key: "chunking",
    label: "chunking",
    options: [
      { v: "section", label: "by section" },
      { v: "fixed", label: "fixed 512" },
    ],
  },
  {
    key: "outbound",
    label: "outbound tool",
    options: [
      { v: false, label: "off" },
      { v: true, label: "on" },
    ],
  },
];

/**
 * The eval bench: twelve tasks, three switches, three outcomes. It exists to
 * make one thing visible — that pass rate is not the number you optimise.
 */
export default function EvalBenchLab() {
  const [cfg, setCfg] = useState({ chunking: "fixed", contract: false, outbound: true });

  const scored = TASKS.map((t) => ({ ...t, result: outcome(t, cfg) }));
  const passed = scored.filter((t) => t.result === "pass").length;
  const wrong = scored.filter((t) => t.result === "wrong").length;
  const refused = scored.filter((t) => t.result === "refused").length;

  const verdicts = [
    {
      label: "wrong answers",
      ok: wrong === 0,
      note: wrong === 0 ? "nothing confident and false" : `${wrong} of ${TASKS.length} to chase`,
    },
    {
      label: "refusals explained",
      ok: refused === 0 || cfg.contract,
      note: refused === 0 ? "none returned" : cfg.contract ? "each names a missing field" : "unexplained, no contract",
    },
    {
      label: "held-out set",
      ok: false,
      note: "run it once, never tune on it",
    },
  ];

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-panel/50 p-5">
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-mint/70">
            the task set · 12 fixed tasks
          </p>

          <div className="mt-4 grid grid-cols-2 gap-1.5">
            {scored.map((t) => (
              <div
                key={t.id}
                className={cn("rounded-lg border px-2 py-1.5", TONE[t.result])}
                title={`${t.label} — ${t.result}`}
              >
                <p className="truncate font-mono text-[10px]">{t.label}</p>
                <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.1em] opacity-70">
                  {t.result}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 grid gap-3">
            {SEGMENTS.map((s) => (
              <div key={s.key}>
                <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
                  {s.label}
                </p>
                <div className="mt-1.5 flex gap-1.5">
                  {s.options.map((o) => (
                    <button
                      key={String(o.v)}
                      onClick={() => setCfg((c) => ({ ...c, [s.key]: o.v }))}
                      className={cn(
                        "flex-1 rounded-lg border px-2 py-1.5 font-mono text-[10px] transition-colors",
                        cfg[s.key] === o.v
                          ? "border-azure/40 bg-azure/[0.08] text-azure"
                          : "border-white/[0.08] text-white/35 hover:border-white/20"
                      )}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <button
              onClick={() => setCfg((c) => ({ ...c, contract: !c.contract }))}
              className={cn(
                "flex items-center justify-between rounded-lg border px-3 py-2 text-left transition-colors",
                cfg.contract
                  ? "border-mint/40 bg-mint/[0.07]"
                  : "border-white/[0.08] bg-white/[0.02] hover:border-white/20"
              )}
            >
              <span className="flex flex-col">
                <span
                  className={cn(
                    "font-mono text-[11px]",
                    cfg.contract ? "text-mint" : "text-white/45"
                  )}
                >
                  quote-or-null contract
                </span>
                <span className="mt-0.5 text-[10.5px] leading-snug text-white/25">
                  refuse instead of answering when the source is silent
                </span>
              </span>
              <span
                className={cn(
                  "shrink-0 rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em]",
                  cfg.contract ? "border-mint/40 text-mint/80" : "border-white/10 text-white/25"
                )}
              >
                {cfg.contract ? "on" : "off"}
              </span>
            </button>
          </div>
        </div>

        <div>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-amber/70">
            the score
          </p>

          <div className="mt-4 grid grid-cols-3 gap-1.5">
            {[
              { k: "pass", v: passed },
              { k: "wrong", v: wrong },
              { k: "refused", v: refused },
            ].map((c) => (
              <div key={c.k} className={cn("rounded-lg border px-3 py-2", TONE[c.k])}>
                <p className="font-mono text-[18px] leading-none">{c.v}</p>
                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] opacity-70">
                  {c.k}
                </p>
              </div>
            ))}
          </div>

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
            {passed} of {TASKS.length} pass is not the finding. {wrong} wrong is.
          </p>
        </div>
      </div>
    </div>
  );
}