import { useState } from "react";
import { cn } from "@/lib/utils";
import GameShell from "./GameShell";
import { Panel, Select, ActionButton, Verdict } from "./parts";
import { useGameBest } from "@/lib/gameScores";

const OPTIONS = {
  mode: [
    { value: "ECB", label: "AES-ECB" },
    { value: "CBC", label: "AES-CBC, random IV" },
    { value: "CTR", label: "AES-CTR" },
    { value: "GCM", label: "AES-GCM" },
  ],
  nonce: [
    { value: "constant", label: "fixed nonce in firmware" },
    { value: "reset", label: "counter, reset at boot" },
    { value: "unseeded", label: "random, unseeded DRBG" },
    { value: "persisted", label: "counter, persisted in flash" },
    { value: "hwrandom", label: "random from hardware RNG" },
  ],
  kdf: [
    { value: "single", label: "one key for everything" },
    { value: "label", label: "label per purpose" },
    { value: "device", label: "label + device id + version" },
  ],
  compare: [
    { value: "memcmp", label: "memcmp on the tag" },
    { value: "constant", label: "constant-time compare" },
  ],
  rng: [
    { value: "fixed", label: "fixed seed at first boot" },
    { value: "hw", label: "hardware entropy at boot" },
  ],
};

const ATTACKS = [
  {
    id: "pattern",
    label: "Block pattern analysis",
    runs: (d) => d.mode === "ECB",
    why: "Identical plaintext blocks encrypt identically, so structure survives encryption.",
  },
  {
    id: "nonce",
    label: "Nonce reuse across reboot",
    runs: (d) => d.nonce === "constant" || d.nonce === "reset",
    why: "A nonce that repeats under one key breaks confidentiality and, for GCM, the tag.",
  },
  {
    id: "predict",
    label: "Nonce prediction",
    runs: (d) => d.nonce === "unseeded",
    why: "A generator with no entropy produces a predictable stream; the nonce is guessable.",
  },
  {
    id: "timing",
    label: "Tag forgery by timing",
    runs: (d) => d.compare === "memcmp",
    why: "An early-exit compare leaks the matching prefix, so the tag falls byte by byte.",
  },
  {
    id: "purpose",
    label: "Purpose confusion",
    runs: (d) => d.kdf === "single",
    why: "One key for every purpose means a MAC key is also an encryption key.",
  },
  {
    id: "cross",
    label: "Cross-device replay",
    runs: (d) => d.kdf !== "device",
    why: "Without a device identity in the derivation, one unit's message is valid on another.",
  },
  {
    id: "fleet",
    label: "Fleet key collision",
    runs: (d) => d.rng === "fixed",
    why: "A fixed seed at first boot gives every unit the same key material.",
  },
];

const ROUNDS = [
  {
    start: { mode: "ECB", nonce: "reset", kdf: "single", compare: "memcmp", rng: "fixed" },
    audits: 4,
    available: null,
    hint: "Five flaws. GCM, a persisted nonce, device-bound keys, a constant-time compare and real entropy.",
  },
  {
    start: { mode: "CBC", nonce: "unseeded", kdf: "label", compare: "memcmp", rng: "hw" },
    audits: 3,
    available: { nonce: ["constant", "reset", "unseeded", "hwrandom"] },
    hint: "No secure storage, so the counter cannot persist: hardware randomness is the only good nonce left.",
  },
  {
    start: { mode: "GCM", nonce: "constant", kdf: "single", compare: "constant", rng: "fixed" },
    audits: 3,
    available: { nonce: ["constant", "reset", "hwrandom"] },
    hint: "No flash write budget either. Three flaws left, and only one nonce option is safe.",
  },
];

export default function NonceNecropolis() {
  const [best, submit] = useGameBest("nonce-necropolis");
  const [round, setRound] = useState(0);
  const [design, setDesign] = useState(ROUNDS[0].start);
  const [results, setResults] = useState(null);
  const [audits, setAudits] = useState(0);
  const [changes, setChanges] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [status, setStatus] = useState("playing");
  const [msg, setMsg] = useState(null);

  const r = ROUNDS[round];
  const available = (key) => (r.available?.[key] ? OPTIONS[key].filter((o) => r.available[key].includes(o.value)) : OPTIONS[key]);
  const breaches = results ? ATTACKS.filter((a) => a.runs(design)) : [];
  const auditsLeft = r.audits - audits;

  const change = (key, value) => {
    setDesign((d) => ({ ...d, [key]: value }));
    setChanges((c) => c + 1);
    setResults(null);
    setMsg(null);
  };

  const runAudit = () => {
    if (auditsLeft <= 0) return;
    const next = audits + 1;
    setAudits(next);
    setResults(ATTACKS.map((a) => ({ ...a, success: a.runs(design) })));
    const failed = ATTACKS.filter((a) => a.runs(design));
    if (failed.length === 0) {
      const points = 100 - 10 * (next - 1) - 2 * changes;
      const total = score + Math.max(20, points);
      setScore(total);
      if (round + 1 >= ROUNDS.length) {
        setStatus("won");
        submit(total);
      } else {
        setRound(round + 1);
        setDesign(ROUNDS[round + 1].start);
        setResults(null);
        setAudits(0);
        setChanges(0);
        setMsg({ ok: true, text: `design cleared · +${Math.max(20, points)}` });
      }
    } else if (next >= r.audits) {
      const left = lives - 1;
      setLives(left);
      setMsg({ ok: false, text: `${failed.length} attack(s) still land and the audit budget is gone` });
      if (left <= 0) {
        setStatus("lost");
        submit(score);
      } else {
        setDesign(r.start);
        setResults(null);
        setAudits(0);
        setChanges(0);
      }
    }
  };

  const restart = () => {
    setRound(0);
    setDesign(ROUNDS[0].start);
    setResults(null);
    setAudits(0);
    setChanges(0);
    setScore(0);
    setLives(3);
    setStatus("playing");
    setMsg(null);
  };

  return (
    <GameShell
      round={round}
      rounds={ROUNDS.length}
      score={score}
      best={best}
      status={status}
      hint={r.hint}
      debrief="Not one of these failures is a broken cipher. Each is a design decision that made a valid primitive useless."
      onRestart={restart}
    >
      <div className="grid gap-4 lg:grid-cols-[1fr_1.05fr]">
        <div className="grid gap-2">
          <Panel title="device design">
            <div className="grid gap-2">
              {[
                ["mode", "cipher mode"],
                ["nonce", "nonce source"],
                ["kdf", "key derivation"],
                ["compare", "tag comparison"],
                ["rng", "boot entropy"],
              ].map(([key, label]) => (
                <Select
                  key={key}
                  label={label}
                  value={design[key]}
                  onChange={(v) => change(key, v)}
                  options={available(key)}
                />
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
              <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
                audits left {Math.max(0, auditsLeft)} · changes {changes}
              </span>
              <ActionButton onClick={runAudit} disabled={auditsLeft <= 0}>
                run audit
              </ActionButton>
            </div>
          </Panel>

          {msg && <Verdict ok={msg.ok}>{msg.text}</Verdict>}
        </div>

        <Panel
          title={results ? "audit result" : "no audit yet"}
          right={
            results && (
              <span
                className={cn(
                  "font-mono text-[9px] uppercase tracking-[0.12em]",
                  breaches.length ? "text-ember" : "text-mint"
                )}
              >
                {breaches.length} landing
              </span>
            )
          }
        >
          <div className="grid gap-1">
            {!results && (
              <p className="font-mono text-[10.5px] leading-relaxed text-white/25">
                Run the audit to see which of the seven attacks succeed against this design. Changing
                anything invalidates the result — which is why an audit is a measurement, not an
                opinion.
              </p>
            )}
            {results &&
              results.map((a) => (
                <div
                  key={a.id}
                  className={cn(
                    "rounded-md border px-2 py-1.5",
                    a.success
                      ? "border-ember/40 bg-ember/[0.08]"
                      : "border-mint/25 bg-mint/[0.05]"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "font-mono text-[10.5px]",
                        a.success ? "text-ember" : "text-mint/80"
                      )}
                    >
                      {a.label}
                    </span>
                    <span
                      className={cn(
                        "font-mono text-[8.5px] uppercase tracking-[0.14em]",
                        a.success ? "text-ember/70" : "text-mint/50"
                      )}
                    >
                      {a.success ? "lands" : "blocked"}
                    </span>
                  </div>
                  {a.success && (
                    <p className="mt-1 text-[10.5px] leading-relaxed text-white/35">{a.why}</p>
                  )}
                </div>
              ))}
          </div>
          <p className="mt-3 font-mono text-[9.5px] text-white/20">lives {lives}</p>
        </Panel>
      </div>
    </GameShell>
  );
}