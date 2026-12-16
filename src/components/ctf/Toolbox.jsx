import { useMemo, useState } from "react";
import { Binary, Braces, KeyRound } from "lucide-react";

const printable = (b) => b >= 32 && b < 127;

function hexToBytes(hex) {
  const clean = String(hex).replace(/[^0-9a-fA-F]/g, "");
  const out = [];
  for (let i = 0; i + 1 < clean.length; i += 2) out.push(parseInt(clean.slice(i, i + 2), 16));
  return out;
}

const toHex = (bytes) =>
  bytes.map((b) => b.toString(16).toUpperCase().padStart(2, "0")).join(" ");

const toText = (bytes) => bytes.map((b) => (printable(b) ? String.fromCharCode(b) : "·")).join("");

const TABS = [
  { id: "xor", label: "XOR", icon: KeyRound },
  { id: "bytes", label: "Bytes", icon: Braces },
  { id: "bits", label: "Bits", icon: Binary },
];

export default function Toolbox() {
  const [tab, setTab] = useState("xor");

  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.09] bg-gradient-to-b from-panel/80 to-ink/70">
      <div className="flex items-center gap-1 border-b border-white/[0.07] px-3 py-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
              tab === t.id ? "bg-white/[0.07] text-mint" : "text-white/40 hover:text-white/70"
            }`}
          >
            <t.icon className="h-3 w-3" /> {t.label}
          </button>
        ))}
        <span className="ml-auto pr-1 font-mono text-[9px] uppercase tracking-[0.14em] text-white/20">
          toolbox
        </span>
      </div>
      <div className="p-4">
        {tab === "xor" && <XorTool />}
        {tab === "bytes" && <BytesTool />}
        {tab === "bits" && <BitsTool />}
      </div>
    </div>
  );
}

function XorTool() {
  const [input, setInput] = useState("");
  const [key, setKey] = useState("5A");
  const [out, setOut] = useState("");

  const bytes = useMemo(() => hexToBytes(input), [input]);
  const keyBytes = useMemo(() => {
    const kb = hexToBytes(key);
    return kb.length ? kb : [0];
  }, [key]);

  const apply = () => {
    if (!bytes.length) return;
    const res = bytes.map((b, i) => b ^ keyBytes[i % keyBytes.length]);
    setOut(toHex(res) + "   |   " + toText(res));
  };

  const brute = useMemo(() => {
    if (!bytes.length) return [];
    const rows = [];
    for (let k = 0; k < 256; k++) {
      const res = bytes.map((b) => b ^ k);
      const score = res.filter(printable).length / res.length;
      rows.push({ k, res, score });
    }
    return rows.sort((a, b) => b.score - a.score).slice(0, 6);
  }, [bytes]);

  return (
    <div className="grid gap-3">
      <div className="grid gap-2 sm:grid-cols-[1fr_100px]">
        <label className="block">
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">
            ciphertext (hex)
          </span>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={3}
            spellCheck={false}
            className="mt-1 w-full resize-none rounded-lg border border-white/12 bg-[#07080c] px-3 py-2 font-mono text-[11.5px] leading-relaxed text-white/80 outline-none focus:border-mint/40"
            placeholder="paste hex here"
          />
        </label>
        <label className="block">
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">key</span>
          <input
            value={key}
            onChange={(e) => setKey(e.target.value)}
            className="mt-1 w-full rounded-lg border border-white/12 bg-[#07080c] px-3 py-2 font-mono text-[11.5px] uppercase text-white/80 outline-none focus:border-mint/40"
          />
        </label>
      </div>

      <button
        onClick={apply}
        className="rounded-lg bg-mint py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink transition-colors hover:bg-mint/85"
      >
        xor
      </button>

      {out && (
        <p className="break-all rounded-lg border border-white/[0.08] bg-[#07080c] px-3 py-2 font-mono text-[11px] text-mint">
          {out}
        </p>
      )}

      {brute.length > 0 && (
        <div className="rounded-lg border border-white/[0.08]">
          <p className="border-b border-white/[0.06] px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">
            single byte brute force · top 6
          </p>
          {brute.map((r) => (
            <button
              key={r.k}
              onClick={() => {
                setKey(r.k.toString(16).toUpperCase().padStart(2, "0"));
                setOut(toHex(r.res) + "   |   " + toText(r.res));
              }}
              className="flex w-full items-center gap-3 px-3 py-1.5 text-left font-mono text-[10.5px] transition-colors hover:bg-white/[0.05]"
            >
              <span className="w-8 text-white/35">0x{r.k.toString(16).toUpperCase().padStart(2, "0")}</span>
              <span className="w-10 text-white/25">{Math.round(r.score * 100)}%</span>
              <span className="truncate text-mint/80">{toText(r.res)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function BytesTool() {
  const [text, setText] = useState("");
  const bytes = useMemo(() => Array.from(text).map((c) => c.charCodeAt(0) & 0xff), [text]);

  return (
    <div className="grid gap-3">
      <label className="block">
        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">input</span>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
          className="mt-1 w-full resize-none rounded-lg border border-white/12 bg-[#07080c] px-3 py-2 font-mono text-[11.5px] text-white/80 outline-none focus:border-mint/40"
          placeholder="type text, or paste a hex string to decode"
        />
      </label>
      {[
        ["hex", bytes.length ? toHex(bytes) : "—"],
        ["decimal", bytes.length ? bytes.join(" ") : "—"],
        ["binary", bytes.length ? bytes.map((b) => b.toString(2).padStart(8, "0")).join(" ") : "—"],
        ["length", `${bytes.length} bytes`],
      ].map(([k, v]) => (
        <div key={k} className="rounded-lg border border-white/[0.07] bg-[#07080c] px-3 py-2">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/25">{k}</p>
          <p className="mt-0.5 break-all font-mono text-[11px] text-white/70">{v}</p>
        </div>
      ))}
      <button
        onClick={() => {
          const h = hexToBytes(text);
          setText(h.map((b) => (printable(b) ? String.fromCharCode(b) : "·")).join(""));
        }}
        className="rounded-lg border border-white/12 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-white/50 hover:border-mint/40 hover:text-mint"
      >
        decode hex as text
      </button>
    </div>
  );
}

function BitsTool() {
  const [value, setValue] = useState("0x4A3C0F21");
  const [lo, setLo] = useState(20);
  const [hi, setHi] = useState(27);

  const n = useMemo(() => {
    const v = Number(value);
    return Number.isFinite(v) ? v >>> 0 : 0;
  }, [value]);

  const width = Math.max(1, hi - lo + 1);
  const mask = width >= 32 ? 0xffffffff : ((1 << width) - 1) >>> 0;
  const extracted = (n >>> lo) & mask;

  return (
    <div className="grid gap-3">
      <label className="block">
        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">value</span>
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="mt-1 w-full rounded-lg border border-white/12 bg-[#07080c] px-3 py-2 font-mono text-[11.5px] text-white/80 outline-none focus:border-mint/40"
        />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className="block">
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">low bit</span>
          <input
            type="number"
            min={0}
            max={31}
            value={lo}
            onChange={(e) => setLo(Math.max(0, Math.min(31, Number(e.target.value))))}
            className="mt-1 w-full rounded-lg border border-white/12 bg-[#07080c] px-3 py-2 font-mono text-[11.5px] text-white/80 outline-none focus:border-mint/40"
          />
        </label>
        <label className="block">
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">high bit</span>
          <input
            type="number"
            min={0}
            max={31}
            value={hi}
            onChange={(e) => setHi(Math.max(0, Math.min(31, Number(e.target.value))))}
            className="mt-1 w-full rounded-lg border border-white/12 bg-[#07080c] px-3 py-2 font-mono text-[11.5px] text-white/80 outline-none focus:border-mint/40"
          />
        </label>
      </div>
      <div className="rounded-lg border border-white/[0.07] bg-[#07080c] px-3 py-2">
        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/25">
          bits {lo}..{hi}
        </p>
        <p className="mt-0.5 font-mono text-[12px] text-mint">
          0x{extracted.toString(16).toUpperCase()} · {extracted}
        </p>
        <p className="mt-1 font-mono text-[10px] text-white/30">
          ({value} &gt;&gt; {lo}) &amp; 0x{mask.toString(16).toUpperCase()}
        </p>
      </div>
    </div>
  );
}