import { useMemo, useState } from "react";
import SimShell from "./SimShell";

const W = 620;

function parseBytes(hexStr) {
  const clean = String(hexStr).replace(/[^0-9a-fA-F]/g, "");
  const out = [];
  for (let i = 0; i + 1 < clean.length; i += 2) out.push(parseInt(clean.slice(i, i + 2), 16));
  return out.length ? out.slice(0, 4) : [0];
}

const bitsMSB = (b) => Array.from({ length: 8 }, (_, i) => (b >> (7 - i)) & 1);
const bitsLSB = (b) => Array.from({ length: 8 }, (_, i) => (b >> i) & 1);

function Wave({ name, segments, total, labels, accent = "#5eead4" }) {
  const x = (v) => (v / total) * W;
  const hi = 10;
  const lo = 26;
  const pts = [];
  let pos = 0;
  let prev = null;
  for (const s of segments) {
    const y = s.level ? hi : lo;
    if (prev !== null && prev !== y) {
      pts.push(`${x(pos).toFixed(1)},${prev}`, `${x(pos).toFixed(1)},${y}`);
    }
    pts.push(`${x(pos).toFixed(1)},${y}`);
    pos += s.len;
    pts.push(`${x(pos).toFixed(1)},${y}`);
    prev = y;
  }
  return (
    <div className="flex items-center gap-3">
      <span className="w-12 shrink-0 text-right font-mono text-[10px] text-white/35">{name}</span>
      <svg viewBox={`0 0 ${W} 36`} className="h-9 flex-1" preserveAspectRatio="none">
        <polyline points={pts.join(" ")} fill="none" stroke={accent} strokeWidth="1.6" />
        {labels &&
          labels.map((l, i) => (
            <text
              key={i}
              x={x(l.at + 0.5)}
              y={34}
              textAnchor="middle"
              fontSize="7"
              fontFamily="monospace"
              fill="rgba(255,255,255,0.35)"
            >
              {l.text}
            </text>
          ))}
      </svg>
    </div>
  );
}

export default function BusLab({ config = {} }) {
  const [protocol, setProtocol] = useState(config.protocol || "spi");
  const [payload, setPayload] = useState(config.payload || "A5");
  const [hidden, setHidden] = useState(false);

  const bytes = useMemo(() => parseBytes(payload), [payload]);
  const hex = bytes.map((b) => b.toString(16).toUpperCase().padStart(2, "0")).join(" ");

  const build = () => {
    if (protocol === "uart") {
      const total = 10 * bytes.length;
      const segs = [];
      const labels = [];
      bytes.forEach((b, bi) => {
        const base = bi * 10;
        segs.push({ len: 1, level: 0 });
        labels.push({ at: base, text: "S" });
        bitsLSB(b).forEach((bit, i) => {
          segs.push({ len: 1, level: bit });
          labels.push({ at: base + 1 + i, text: String(bit) });
        });
        segs.push({ len: 1, level: 1 });
        labels.push({ at: base + 9, text: "P" });
      });
      return { signals: [{ name: "TX", segments: segs, accent: "#5eead4" }], total, labels };
    }

    if (protocol === "i2c") {
      const total = 9 * bytes.length;
      const scl = [];
      const sda = [];
      const labels = [];
      bytes.forEach((b, bi) => {
        bitsMSB(b).forEach((bit, i) => {
          scl.push({ len: 0.5, level: 0 }, { len: 0.5, level: 1 });
          sda.push({ len: 1, level: bit });
          labels.push({ at: bi * 9 + i, text: String(bit) });
        });
        scl.push({ len: 0.5, level: 0 }, { len: 0.5, level: 1 });
        sda.push({ len: 1, level: 0 });
        labels.push({ at: bi * 9 + 8, text: "A" });
      });
      return {
        signals: [
          { name: "SCL", segments: scl, accent: "#7dd3fc" },
          { name: "SDA", segments: sda, accent: "#5eead4" },
        ],
        total,
        labels,
      };
    }

    const total = 8 * bytes.length;
    const clk = [];
    const mosi = [];
    const labels = [];
    bytes.forEach((b, bi) => {
      bitsMSB(b).forEach((bit, i) => {
        clk.push({ len: 0.5, level: 0 }, { len: 0.5, level: 1 });
        mosi.push({ len: 1, level: bit });
        labels.push({ at: bi * 8 + i, text: String(bit) });
      });
    });
    const cs = [
      { len: 0.35, level: 1 },
      { len: Math.max(0.1, total - 0.7), level: 0 },
      { len: 0.35, level: 1 },
    ];
    return {
      signals: [
        { name: "CS", segments: cs, accent: "#fb7185" },
        { name: "CLK", segments: clk, accent: "#7dd3fc" },
        { name: "MOSI", segments: mosi, accent: "#5eead4" },
      ],
      total,
      labels,
    };
  };

  const wave = useMemo(build, [protocol, payload]);

  return (
    <SimShell
      subtitle="simulator · bus protocols"
      title="Frame decoder"
      onReset={() => {
        setProtocol("spi");
        setPayload("A5");
        setHidden(false);
      }}
      footer={
        <span>
          SPI and I2C send the most significant bit first. UART sends the least significant bit
          first, framed by a start bit low and a stop bit high.
        </span>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        {[
          ["spi", "SPI"],
          ["i2c", "I2C"],
          ["uart", "UART"],
        ].map(([k, label]) => (
          <button
            key={k}
            onClick={() => setProtocol(k)}
            className={`rounded-full border px-3 py-1.5 font-mono text-[11px] transition-colors ${
              protocol === k
                ? "border-mint/40 bg-mint/12 text-mint"
                : "border-white/10 text-white/45 hover:border-white/25 hover:text-white/75"
            }`}
          >
            {label}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-2">
          <input
            value={payload}
            onChange={(e) => setPayload(e.target.value)}
            className="w-24 rounded-lg border border-white/12 bg-[#07080c] px-2.5 py-1.5 font-mono text-[11px] uppercase text-foreground/80 outline-none focus:border-mint/40"
            aria-label="Payload in hex"
          />
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">hex</span>
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-white/[0.07] bg-[#07080c] p-4">
        <div className="grid gap-2">
          {wave.signals.map((s) => (
            <Wave key={s.name} {...s} total={wave.total} labels={wave.labels} />
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">
            decoded {protocol.toUpperCase()}
          </p>
          <p className="mt-1 font-mono text-[13px] text-mint">
            {hidden ? (
              <span className="text-white/25">• • • • •</span>
            ) : (
              <>
                {hex}
                <span className="ml-3 text-white/35">
                  {bytes.map((b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : "·")).join("")}
                </span>
              </>
            )}
          </p>
        </div>
        <button
          onClick={() => setHidden((v) => !v)}
          className="rounded-full border border-white/12 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-white/50 transition-colors hover:border-mint/40 hover:text-mint"
        >
          {hidden ? "reveal decode" : "hide and read it yourself"}
        </button>
      </div>
    </SimShell>
  );
}