import { useState } from "react";
import { cn } from "@/lib/utils";

// Two records, four blocks each, differing in one field.
const REC_A = ["SECRET_HEADER_00", "BALANCE=00000100", "OWNER=ACME-CORP", "SECRET_HEADER_00"];
const REC_B = ["SECRET_HEADER_00", "BALANCE=00009999", "OWNER=ACME-CORP", "SECRET_HEADER_00"];
const MODES = ["ECB", "CBC", "CTR", "GCM"];

function fnv(s) {
  let x = 2166136261;
  for (let i = 0; i < s.length; i++) {
    x ^= s.charCodeAt(i);
    x = Math.imul(x, 16777619) >>> 0;
  }
  return (x >>> 0).toString(16).padStart(8, "0");
}

const xorHex = (a, b) =>
  a
    .split("")
    .map((c, i) => (parseInt(c, 16) ^ parseInt(b[i], 16)).toString(16))
    .join("");

function encrypt(blocks, mode, reuse, tag) {
  if (mode === "ECB") return blocks.map((b) => fnv(`K|${b}`));
  if (mode === "CBC") {
    let prev = fnv(`IV|${reuse ? "iv0" : tag}`);
    return blocks.map((b) => {
      const t = fnv(`K|${prev}|${b}`);
      prev = t;
      return t;
    });
  }
  const nonce = reuse ? "n0" : tag;
  return blocks.map((b, i) => xorHex(fnv(`P|${b}`), fnv(`KS|${nonce}|${i}`)));
}

const BLOCK_TONE = "border-white/[0.08] bg-white/[0.02]";
const HIT_TONE = "border-ember/45 bg-ember/[0.12]";

export default function ModeLab() {
  const [mode, setMode] = useState("ECB");
  const [reuse, setReuse] = useState(false);

  const a = encrypt(REC_A, mode, reuse, "mA");
  const b = encrypt(REC_B, mode, reuse, "mB");
  const stream = mode === "CTR" || mode === "GCM";

  const dupA = a.map((t, i) => a.findIndex((x) => x === t) !== i);
  const sameAcross = a.map((t, i) => t === b[i]);
  const keystreamReuse = stream && reuse;

  const findings = [];
  if (mode === "ECB") {
    const dupes = dupA.filter(Boolean).length;
    findings.push(
      dupes
        ? `${dupes} ciphertext block(s) repeat because the plaintext blocks repeat`
        : "no repeated blocks in this record"
    );
    findings.push(`${sameAcross.filter(Boolean).length} block(s) identical across the two records`);
  }
  if (mode === "CBC") {
    findings.push(
      reuse
        ? `${sameAcross.filter(Boolean).length} leading block identical across the two records — shared prefix visible`
        : "fresh IV: nothing matches across the two records"
    );
    findings.push("confidentiality only: a changed ciphertext is not detected");
  }
  if (keystreamReuse) {
    findings.push("keystream reused: XOR of the ciphertexts equals the XOR of the plaintexts");
    findings.push(
      mode === "GCM"
        ? "authentication key H recoverable from two message-tag pairs — tags can be forged"
        : "every message under this nonce is readable by XOR"
    );
  }
  if (stream && !reuse) {
    findings.push("fresh nonce: keystream distinct per message, no plaintext relation exposed");
  }
  if (mode === "GCM" && !reuse) {
    findings.push("tag covers ciphertext and associated data — integrity intact");
  }

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-panel/50 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5">
          {MODES.map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={cn(
                "rounded-lg border px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.1em] transition-colors",
                mode === m
                  ? "border-mint/45 bg-mint/[0.1] text-mint"
                  : "border-white/[0.08] text-white/35 hover:border-white/20"
              )}
            >
              {m}
            </button>
          ))}
        </div>

        <button
          onClick={() => setReuse((r) => !r)}
          className={cn(
            "rounded-lg border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors",
            reuse
              ? "border-ember/45 bg-ember/[0.1] text-ember"
              : "border-white/[0.08] text-white/35 hover:border-white/20"
          )}
        >
          {mode === "ECB" ? "iv/nonce reuse (n/a)" : reuse ? "reusing iv/nonce" : "fresh iv/nonce"}
        </button>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {[
          { key: "A", rec: REC_A, out: a, marks: dupA },
          { key: "B", rec: REC_B, out: b, marks: sameAcross },
        ].map((side) => (
          <div key={side.key}>
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">
              record {side.key} → ciphertext
            </p>
            <div className="mt-1.5 grid gap-1">
              {side.out.map((t, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex items-center justify-between rounded-md border px-2 py-1",
                    side.marks[i] && !(mode === "ECB" && side.key === "B") ? HIT_TONE : BLOCK_TONE
                  )}
                >
                  <span className="truncate font-mono text-[10px] text-white/45">{side.rec[i]}</span>
                  <span className="ml-2 shrink-0 font-mono text-[10px] text-white/70">{t}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-1.5 border-t border-white/[0.06] pt-3">
        {findings.map((f) => (
          <p key={f} className="flex gap-2 font-mono text-[10.5px] leading-relaxed text-white/45">
            <span className="text-amber/70">·</span>
            {f}
          </p>
        ))}
      </div>

      <p className="mt-3 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/20">
        tokens are 8-hex stand-ins for 16-byte blocks — the equality is the lesson
      </p>
    </div>
  );
}