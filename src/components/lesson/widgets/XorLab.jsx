import { useMemo, useState } from "react";
import Frame from "./Frame";

const DEMO = "foundry{xor_is_its_own_inverse}";
const DEMO_KEY = 0x5a;

function toHex(str, key) {
  return Array.from(str)
    .map((ch) => (ch.charCodeAt(0) ^ key).toString(16).toUpperCase().padStart(2, "0"))
    .join(" ");
}

function parse(hex) {
  return (hex.match(/[0-9a-f]{2}/gi) || []).map((h) => parseInt(h, 16));
}

function printableScore(bytes) {
  if (!bytes.length) return -1;
  let good = 0;
  for (const b of bytes) if (b >= 32 && b <= 126) good++;
  return good / bytes.length;
}

// Letter frequencies, so "all printable" candidates can be ranked against
// something that actually looks like text instead of just looking printable.
const FREQ = {
  a: 8.2, b: 1.5, c: 2.8, d: 4.3, e: 12.7, f: 2.2, g: 2.0, h: 6.1, i: 7.0,
  j: 0.15, k: 0.8, l: 4.0, m: 2.4, n: 6.7, o: 7.5, p: 1.9, q: 0.1, r: 6.0,
  s: 6.3, t: 9.1, u: 2.8, v: 1.0, w: 2.4, x: 0.15, y: 2.0, z: 0.07, " ": 13.0,
};

function englishScore(bytes) {
  if (!bytes.length) return -1;
  let total = 0;
  for (const b of bytes) {
    if (b < 32 || b > 126) return -1;
    const ch = String.fromCharCode(b);
    if (ch >= "A" && ch <= "Z") {
      total += 0.4; // shouting is not English, it is usually a wrong key
      continue;
    }
    total += FREQ[ch] ?? 0.6;
  }
  return total / bytes.length;
}

function render(bytes) {
  return bytes.map((b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : "·")).join("");
}

export default function XorLab() {
  const [hex, setHex] = useState(toHex(DEMO, DEMO_KEY));
  const [key, setKey] = useState(DEMO_KEY);

  const bytes = useMemo(() => parse(hex), [hex]);
  const decoded = useMemo(() => bytes.map((b) => b ^ key), [bytes, key]);
  const score = printableScore(decoded);

  const best = useMemo(() => {
    let top = { k: 0, s: -1, text: "" };
    for (let k = 0; k < 256; k++) {
      const out = bytes.map((b) => b ^ k);
      const s = englishScore(out);
      if (s > top.s) top = { k, s, text: render(out) };
    }
    return top;
  }, [bytes]);

  return (
    <Frame
      label="single byte xor"
      title="256 keys, one of them reads as English"
      hint="Paste a hex blob, drag the key, then let the scorer find the printable one. This is the whole challenge, mechanised."
      right={`${bytes.length} bytes`}
    >
      <label className="block">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
          ciphertext (hex)
        </span>
        <textarea
          value={hex}
          onChange={(e) => setHex(e.target.value)}
          rows={3}
          spellCheck={false}
          className="mt-1 w-full rounded-lg border border-white/10 bg-ink px-2.5 py-2 font-mono text-[11.5px] leading-relaxed text-foreground outline-none focus:border-mint/40"
        />
      </label>

      <label className="mt-3 block">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
          key · 0x{key.toString(16).toUpperCase().padStart(2, "0")} · {Math.round(score * 100)} %
          printable
        </span>
        <input
          type="range"
          min="0"
          max="255"
          step="1"
          value={key}
          onChange={(e) => setKey(Number(e.target.value))}
          className="mt-1 w-full accent-mint"
        />
      </label>

      <div className="mt-3 rounded-lg border border-white/[0.07] bg-ink/70 px-3 py-2">
        <p className="break-all font-mono text-[12px] leading-relaxed text-mint/90">
          {bytes.length ? render(decoded) : "no bytes yet"}
        </p>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          onClick={() => {
            setHex(toHex(DEMO, DEMO_KEY));
            setKey(DEMO_KEY);
          }}
          className="rounded-lg border border-white/12 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/50 hover:border-mint/40 hover:text-mint"
        >
          load example
        </button>
        <button
          onClick={() => setKey(best.k)}
          className="rounded-lg border border-amber/30 bg-amber/[0.07] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-amber hover:bg-amber/15"
        >
          brute force · 0x{best.k.toString(16).toUpperCase().padStart(2, "0")}
        </button>
      </div>

      <p className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-white/30">
        best candidate · {best.s < 0 ? "—" : `${Math.round(best.s * 100)} % printable`}
      </p>
    </Frame>
  );
}