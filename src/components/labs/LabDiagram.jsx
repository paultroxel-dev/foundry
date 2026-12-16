const HI = 56;
const LO = 108;

function wave(levels, { x0 = 60, w = 48, hi = HI, lo = LO } = {}) {
  let x = x0;
  const pts = [[x, hi]];
  levels.forEach((lvl) => {
    const y = lvl ? hi : lo;
    pts.push([x, y]);
    x += w;
    pts.push([x, y]);
  });
  return { d: pts.map(([px, py]) => `${px},${py}`).join(" "), endX: x };
}

import EXTRA_DIAGRAMS from "./LabDiagramExtra";

function Uart() {
  const levels = [0, 1, 0, 0, 0, 0, 0, 1, 0, 1];
  const { d } = wave(levels);
  return (
    <svg viewBox="0 0 640 170" className="h-auto w-full">
      <line x1="40" y1="130" x2="620" y2="130" stroke="rgba(255,255,255,0.08)" />
      <polyline points={d} fill="none" stroke="#5eead4" strokeWidth="2" strokeLinejoin="round" />
      {[
        [60, 84, "idle"],
        [108, 156, "start"],
        [156, 204, "bit 0"],
        [492, 540, "bit 7"],
        [540, 588, "stop"],
      ].map(([a, b, label]) => (
        <g key={label}>
          <line x1={a} y1="40" x2={a} y2="126" stroke="rgba(255,255,255,0.12)" strokeDasharray="3 4" />
          <text x={(a + b) / 2} y="34" fill="rgba(255,255,255,0.45)" fontSize="10" textAnchor="middle" fontFamily="monospace">
            {label}
          </text>
        </g>
      ))}
      <line x1="540" y1="40" x2="540" y2="126" stroke="rgba(255,255,255,0.12)" strokeDasharray="3 4" />
      <text x="330" y="152" fill="rgba(94,234,212,0.7)" fontSize="10" fontFamily="monospace">
        8.68 us per bit at 115200 · LSB first
      </text>
    </svg>
  );
}

function Spi() {
  const x0 = 70;
  const w = 40;
  const clk = [];
  const mosi = [];
  let x = x0;
  clk.push([x, LO]);
  mosi.push([x, LO]);
  for (let i = 0; i < 8; i++) {
    clk.push([x, HI]);
    x += w / 2;
    clk.push([x, HI]);
    clk.push([x, LO]);
    const bit = i % 2 === 0 ? HI : LO;
    mosi.push([x, bit]);
    x += w / 2;
    clk.push([x, LO]);
    mosi.push([x, bit]);
  }
  const path = (pts) => pts.map(([px, py]) => `${px},${py - 26}`).join(" ");
  return (
    <svg viewBox="0 0 640 180" className="h-auto w-full">
      <text x="24" y="34" fill="rgba(255,255,255,0.4)" fontSize="10" fontFamily="monospace">CS</text>
      <polyline
        points={`${x0 - 20},30 ${x0},30 ${x0},58 ${x + 10},58 ${x + 10},30 ${x + 40},30`}
        fill="none"
        stroke="#7dd3fc"
        strokeWidth="2"
      />
      <text x="24" y="88" fill="rgba(255,255,255,0.4)" fontSize="10" fontFamily="monospace">SCLK</text>
      <polyline points={path(clk)} fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinejoin="round" />
      <text x="24" y="146" fill="rgba(255,255,255,0.4)" fontSize="10" fontFamily="monospace">MOSI</text>
      <polyline points={path(mosi)} fill="none" stroke="#5eead4" strokeWidth="2" strokeLinejoin="round" />
      <text x="120" y="170" fill="rgba(94,234,212,0.65)" fontSize="10" fontFamily="monospace">
        mode 0 · sample on rising edge · MSB first
      </text>
    </svg>
  );
}

function StackFrame() {
  const rows = [
    ["return address", "0x20000124", "ember"],
    ["saved frame pointer", "0x20000120", "amber"],
    ["stack canary", "0x20000110", "amber"],
    ["buffer 16 bytes", "0x20000100", "mint"],
  ];
  return (
    <svg viewBox="0 0 640 210" className="h-auto w-full">
      {rows.map(([label, addr, tone], i) => {
        const y = 24 + i * 42;
        const fill =
          tone === "ember" ? "rgba(251,113,133,0.12)" : tone === "amber" ? "rgba(251,191,36,0.1)" : "rgba(94,234,212,0.1)";
        const stroke =
          tone === "ember" ? "rgba(251,113,133,0.5)" : tone === "amber" ? "rgba(251,191,36,0.45)" : "rgba(94,234,212,0.45)";
        return (
          <g key={label}>
            <rect x="150" y={y} width="320" height="32" rx="6" fill={fill} stroke={stroke} />
            <text x="166" y={y + 21} fill="rgba(255,255,255,0.85)" fontSize="11" fontFamily="monospace">
              {label}
            </text>
            <text x="486" y={y + 21} fill="rgba(255,255,255,0.4)" fontSize="10" fontFamily="monospace">
              {addr}
            </text>
          </g>
        );
      })}
      <line x1="110" y1="24" x2="110" y2="186" stroke="rgba(255,255,255,0.2)" markerEnd="url(#arrowUp)" />
      <defs>
        <marker id="arrowUp" markerWidth="8" markerHeight="8" refX="4" refY="8" orient="auto">
          <path d="M0,8 L4,0 L8,8" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" />
        </marker>
      </defs>
      <text x="60" y="110" fill="rgba(255,255,255,0.4)" fontSize="10" fontFamily="monospace" transform="rotate(-90 60 110)">
        overflow writes up
      </text>
    </svg>
  );
}

function RcCircuit() {
  return (
    <svg viewBox="0 0 640 200" className="h-auto w-full">
      <text x="24" y="46" fill="rgba(255,255,255,0.45)" fontSize="10" fontFamily="monospace">Vin</text>
      <line x1="60" y1="42" x2="150" y2="42" stroke="rgba(255,255,255,0.35)" strokeWidth="1.6" />
      <polyline
        points="150,42 160,30 172,54 184,30 196,54 208,30 220,54 232,42 260,42"
        fill="none"
        stroke="#fbbf24"
        strokeWidth="1.8"
      />
      <text x="176" y="20" fill="rgba(251,191,36,0.8)" fontSize="10" fontFamily="monospace">R</text>
      <line x1="260" y1="42" x2="340" y2="42" stroke="rgba(255,255,255,0.35)" strokeWidth="1.6" />
      <text x="360" y="46" fill="rgba(255,255,255,0.45)" fontSize="10" fontFamily="monospace">Vout</text>
      <line x1="300" y1="42" x2="300" y2="70" stroke="rgba(255,255,255,0.35)" strokeWidth="1.6" />
      <line x1="284" y1="70" x2="316" y2="70" stroke="#5eead4" strokeWidth="2.4" />
      <line x1="284" y1="80" x2="316" y2="80" stroke="#5eead4" strokeWidth="2.4" />
      <line x1="300" y1="80" x2="300" y2="112" stroke="rgba(255,255,255,0.35)" strokeWidth="1.6" />
      <text x="322" y="80" fill="rgba(94,234,212,0.85)" fontSize="10" fontFamily="monospace">C</text>
      <line x1="60" y1="112" x2="300" y2="112" stroke="rgba(255,255,255,0.35)" strokeWidth="1.6" />
      <line x1="60" y1="42" x2="60" y2="112" stroke="rgba(255,255,255,0.35)" strokeWidth="1.6" />
      <path d="M400,150 L420,150 C440,150 448,60 470,60 L520,60 C540,60 552,120 600,128" fill="none" stroke="#5eead4" strokeWidth="1.8" />
      <line x1="400" y1="40" x2="400" y2="160" stroke="rgba(255,255,255,0.1)" />
      <line x1="400" y1="160" x2="610" y2="160" stroke="rgba(255,255,255,0.15)" />
      <line x1="470" y1="40" x2="470" y2="160" stroke="rgba(251,191,36,0.35)" strokeDasharray="3 4" />
      <text x="474" y="36" fill="rgba(251,191,36,0.8)" fontSize="9" fontFamily="monospace">fc</text>
      <text x="402" y="176" fill="rgba(255,255,255,0.35)" fontSize="9" fontFamily="monospace">1 Hz</text>
      <text x="570" y="176" fill="rgba(255,255,255,0.35)" fontSize="9" fontFamily="monospace">1 MHz</text>
      <text x="402" y="34" fill="rgba(255,255,255,0.35)" fontSize="9" fontFamily="monospace">0 dB</text>
    </svg>
  );
}

function Kmap() {
  const cells = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
  const on = new Set([0, 1, 2, 5, 6, 7]);
  const labels = ["00", "01", "11", "10"];
  return (
    <svg viewBox="0 0 640 230" className="h-auto w-full">
      <text x="150" y="22" fill="rgba(255,255,255,0.4)" fontSize="10" fontFamily="monospace" textAnchor="middle">AB</text>
      <text x="34" y="118" fill="rgba(255,255,255,0.4)" fontSize="10" fontFamily="monospace" textAnchor="middle">CD</text>
      {labels.map((l, i) => (
        <text key={"c" + l} x={188 + i * 76} y="48" fill="rgba(255,255,255,0.4)" fontSize="10" fontFamily="monospace" textAnchor="middle">
          {l}
        </text>
      ))}
      {labels.map((l, i) => (
        <text key={"r" + l} x="118" y={82 + i * 42} fill="rgba(255,255,255,0.4)" fontSize="10" fontFamily="monospace" textAnchor="middle">
          {l}
        </text>
      ))}
      {cells.map((c) => {
        const row = Math.floor(c / 4);
        const col = c % 4;
        const x = 152 + col * 76;
        const y = 60 + row * 42;
        const active = on.has(c);
        return (
          <g key={c}>
            <rect
              x={x}
              y={y}
              width="72"
              height="38"
              rx="4"
              fill={active ? "rgba(94,234,212,0.14)" : "rgba(255,255,255,0.02)"}
              stroke={active ? "rgba(94,234,212,0.5)" : "rgba(255,255,255,0.1)"}
            />
            <text x={x + 36} y={y + 24} fill={active ? "#5eead4" : "rgba(255,255,255,0.35)"} fontSize="12" fontFamily="monospace" textAnchor="middle">
              {active ? "1" : "0"}
            </text>
          </g>
        );
      })}
      <text x="152" y="224" fill="rgba(255,255,255,0.35)" fontSize="9.5" fontFamily="monospace">
        gray order: adjacent cells differ in exactly one variable
      </text>
    </svg>
  );
}

function Cpu() {
  const box = (x, y, w, h, label, tone = "rgba(255,255,255,0.12)") => (
    <g key={label}>
      <rect x={x} y={y} width={w} height={h} rx="6" fill="rgba(255,255,255,0.025)" stroke={tone} />
      <text x={x + w / 2} y={y + h / 2 + 4} fill="rgba(255,255,255,0.7)" fontSize="10.5" fontFamily="monospace" textAnchor="middle">
        {label}
      </text>
    </g>
  );
  return (
    <svg viewBox="0 0 640 190" className="h-auto w-full">
      {box(40, 70, 90, 46, "PC", "rgba(94,234,212,0.4)")}
      {box(170, 70, 110, 46, "instr mem", "rgba(125,211,252,0.35)")}
      {box(320, 70, 90, 46, "decode")}
      {box(450, 30, 130, 46, "ALU", "rgba(167,139,250,0.4)")}
      {box(450, 110, 130, 46, "registers", "rgba(251,191,36,0.4)")}
      <line x1="130" y1="93" x2="170" y2="93" stroke="rgba(255,255,255,0.25)" markerEnd="url(#a1)" />
      <line x1="280" y1="93" x2="320" y2="93" stroke="rgba(255,255,255,0.25)" markerEnd="url(#a1)" />
      <line x1="410" y1="93" x2="450" y2="53" stroke="rgba(255,255,255,0.25)" markerEnd="url(#a1)" />
      <line x1="410" y1="93" x2="450" y2="133" stroke="rgba(255,255,255,0.25)" markerEnd="url(#a1)" />
      <path d="M580,110 L600,110 L600,20 L85,20 L85,70" fill="none" stroke="rgba(251,113,133,0.5)" strokeDasharray="4 4" markerEnd="url(#a2)" />
      <text x="330" y="16" fill="rgba(251,113,133,0.7)" fontSize="9.5" fontFamily="monospace">branch: write a new PC</text>
      <defs>
        <marker id="a1" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8" fill="rgba(255,255,255,0.35)" />
        </marker>
        <marker id="a2" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8" fill="rgba(251,113,133,0.5)" />
        </marker>
      </defs>
    </svg>
  );
}

function Glitch() {
  const x0 = 60;
  const w = 56;
  const pts = [[x0, 70]];
  let x = x0;
  for (let i = 0; i < 8; i++) {
    const width = i === 4 ? w * 0.35 : w;
    pts.push([x, 40]);
    pts.push([x + width / 2, 40]);
    pts.push([x + width / 2, 70]);
    pts.push([x + width, 70]);
    x += width;
  }
  return (
    <svg viewBox="0 0 640 210" className="h-auto w-full">
      <text x="24" y="60" fill="rgba(255,255,255,0.4)" fontSize="10" fontFamily="monospace">CLK</text>
      <polyline points={pts.map(([a, b]) => `${a},${b}`).join(" ")} fill="none" stroke="#a78bfa" strokeWidth="2" />
      <line x1="300" y1="26" x2="300" y2="86" stroke="rgba(251,113,133,0.5)" strokeDasharray="3 4" />
      <text x="304" y="24" fill="rgba(251,113,133,0.85)" fontSize="9.5" fontFamily="monospace">glitched period</text>

      <text x="24" y="140" fill="rgba(255,255,255,0.4)" fontSize="10" fontFamily="monospace">sweep</text>
      {Array.from({ length: 40 }).map((_, i) => {
        const hit = i >= 24 && i <= 28;
        return (
          <rect
            key={i}
            x={80 + i * 13}
            y="120"
            width="10"
            height="34"
            rx="2"
            fill={hit ? "rgba(94,234,212,0.8)" : "rgba(255,255,255,0.07)"}
          />
        );
      })}
      <text x="392" y="142" fill="rgba(94,234,212,0.8)" fontSize="9.5" fontFamily="monospace">success window</text>
      <text x="80" y="176" fill="rgba(255,255,255,0.3)" fontSize="9" fontFamily="monospace">offset 0</text>
      <text x="536" y="176" fill="rgba(255,255,255,0.3)" fontSize="9" fontFamily="monospace">offset max</text>
    </svg>
  );
}

function Shunt() {
  return (
    <svg viewBox="0 0 640 200" className="h-auto w-full">
      <text x="40" y="46" fill="rgba(255,255,255,0.45)" fontSize="10" fontFamily="monospace">VCC</text>
      <line x1="80" y1="42" x2="230" y2="42" stroke="rgba(255,255,255,0.35)" strokeWidth="1.6" />
      <rect x="230" y="32" width="46" height="20" rx="3" fill="rgba(251,191,36,0.15)" stroke="rgba(251,191,36,0.6)" />
      <text x="253" y="24" fill="rgba(251,191,36,0.85)" fontSize="9.5" fontFamily="monospace" textAnchor="middle">Rshunt</text>
      <line x1="276" y1="42" x2="420" y2="42" stroke="rgba(255,255,255,0.35)" strokeWidth="1.6" />
      <rect x="420" y="24" width="120" height="76" rx="6" fill="rgba(94,234,212,0.07)" stroke="rgba(94,234,212,0.4)" />
      <text x="480" y="58" fill="rgba(94,234,212,0.85)" fontSize="10" fontFamily="monospace" textAnchor="middle">target</text>
      <text x="480" y="74" fill="rgba(255,255,255,0.4)" fontSize="9" fontFamily="monospace" textAnchor="middle">SoC + flash</text>
      <line x1="480" y1="100" x2="480" y2="150" stroke="rgba(255,255,255,0.35)" strokeWidth="1.6" />
      <line x1="80" y1="150" x2="480" y2="150" stroke="rgba(255,255,255,0.35)" strokeWidth="1.6" />
      <line x1="80" y1="42" x2="80" y2="150" stroke="rgba(255,255,255,0.35)" strokeWidth="1.6" />
      <text x="100" y="166" fill="rgba(255,255,255,0.3)" fontSize="9.5" fontFamily="monospace">GND</text>
      <path d="M253,52 L253,120 L340,120" fill="none" stroke="rgba(125,211,252,0.6)" strokeWidth="1.4" />
      <rect x="340" y="104" width="86" height="32" rx="5" fill="rgba(125,211,252,0.08)" stroke="rgba(125,211,252,0.45)" />
      <text x="383" y="124" fill="rgba(125,211,252,0.9)" fontSize="9.5" fontFamily="monospace" textAnchor="middle">amp + ADC</text>
    </svg>
  );
}

function CpaTrace() {
  const trace = Array.from({ length: 120 }).map((_, i) => {
    const x = 40 + i * 4.6;
    const y = 90 - 22 * Math.exp(-Math.pow((i - 74) / 6, 2)) - 8 * Math.sin(i * 0.7) - 4 * Math.sin(i * 2.3);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const bars = Array.from({ length: 40 }).map((_, i) => {
    const isPeak = i === 12;
    const h = isPeak ? 46 : 6 + ((i * 37) % 11);
    return { i, h, isPeak };
  });
  return (
    <svg viewBox="0 0 640 250" className="h-auto w-full">
      <text x="24" y="26" fill="rgba(255,255,255,0.4)" fontSize="10" fontFamily="monospace">power</text>
      <polyline points={trace.join(" ")} fill="none" stroke="#5eead4" strokeWidth="1.6" />
      <line x1="380" y1="40" x2="380" y2="140" stroke="rgba(251,191,36,0.5)" strokeDasharray="3 4" />
      <text x="384" y="50" fill="rgba(251,191,36,0.85)" fontSize="9" fontFamily="monospace">leakage point</text>
      <line x1="40" y1="150" x2="600" y2="150" stroke="rgba(255,255,255,0.08)" />

      <text x="24" y="182" fill="rgba(255,255,255,0.4)" fontSize="10" fontFamily="monospace">corr</text>
      {bars.map((b) => (
        <rect
          key={b.i}
          x={70 + b.i * 12}
          y={230 - b.h}
          width="9"
          height={b.h}
          rx="1.5"
          fill={b.isPeak ? "#5eead4" : "rgba(167,139,250,0.35)"}
        />
      ))}
      <line x1="70" y1="230" x2="560" y2="230" stroke="rgba(255,255,255,0.15)" />
      <text x="70" y="246" fill="rgba(255,255,255,0.3)" fontSize="9" fontFamily="monospace">0x00</text>
      <text x="530" y="246" fill="rgba(255,255,255,0.3)" fontSize="9" fontFamily="monospace">0xFF</text>
      <text x="238" y="200" fill="rgba(94,234,212,0.85)" fontSize="9.5" fontFamily="monospace">correct guess</text>
    </svg>
  );
}

function LogicGates() {
  return (
    <svg viewBox="0 0 640 190" className="h-auto w-full">
      <path d="M60,50 L100,50 A34,34 0 0 1 100,118 L60,118 Z" fill="rgba(94,234,212,0.1)" stroke="rgba(94,234,212,0.55)" strokeWidth="1.6" />
      <line x1="36" y1="66" x2="60" y2="66" stroke="rgba(255,255,255,0.35)" />
      <line x1="36" y1="102" x2="60" y2="102" stroke="rgba(255,255,255,0.35)" />
      <line x1="134" y1="84" x2="160" y2="84" stroke="rgba(255,255,255,0.35)" />
      <text x="96" y="150" fill="rgba(255,255,255,0.5)" fontSize="10" fontFamily="monospace" textAnchor="middle">AND</text>

      <path d="M250,50 L288,50 A34,34 0 0 1 288,118 L250,118 Z" fill="rgba(167,139,250,0.1)" stroke="rgba(167,139,250,0.55)" strokeWidth="1.6" />
      <path d="M240,44 Q256,84 240,124" fill="none" stroke="rgba(167,139,250,0.55)" strokeWidth="1.6" />
      <line x1="222" y1="66" x2="244" y2="66" stroke="rgba(255,255,255,0.35)" />
      <line x1="222" y1="102" x2="244" y2="102" stroke="rgba(255,255,255,0.35)" />
      <line x1="322" y1="84" x2="348" y2="84" stroke="rgba(255,255,255,0.35)" />
      <text x="288" y="150" fill="rgba(255,255,255,0.5)" fontSize="10" fontFamily="monospace" textAnchor="middle">XOR</text>

      <path d="M440,50 L478,50 A34,34 0 0 1 478,118 L440,118 Z" fill="rgba(251,191,36,0.1)" stroke="rgba(251,191,36,0.55)" strokeWidth="1.6" />
      <circle cx="518" cy="84" r="7" fill="none" stroke="rgba(251,191,36,0.55)" strokeWidth="1.6" />
      <line x1="416" y1="66" x2="440" y2="66" stroke="rgba(255,255,255,0.35)" />
      <line x1="416" y1="102" x2="440" y2="102" stroke="rgba(255,255,255,0.35)" />
      <line x1="525" y1="84" x2="552" y2="84" stroke="rgba(255,255,255,0.35)" />
      <text x="484" y="150" fill="rgba(255,255,255,0.5)" fontSize="10" fontFamily="monospace" textAnchor="middle">NAND</text>
      <text x="60" y="176" fill="rgba(255,255,255,0.3)" fontSize="9.5" fontFamily="monospace">
        the bubble inverts · NAND and NOR are universal
      </text>
    </svg>
  );
}

const DIAGRAMS = {
  ...EXTRA_DIAGRAMS,
  uart: { svg: Uart, caption: "UART frame · idle high, start bit, eight data bits LSB first, stop bit" },
  spi: { svg: Spi, caption: "SPI mode 0 · chip select defines the frame, data sampled on the rising edge" },
  stack: { svg: StackFrame, caption: "Stack frame · overflow writes upward into canary, frame pointer, return address" },
  rc: { svg: RcCircuit, caption: "RC low-pass · cutoff at 1/(2 pi R C), -3 dB and -45 degrees" },
  kmap: { svg: Kmap, caption: "Four-variable K-map in Gray order · minterms 0,1,2,5,6,7" },
  cpu: { svg: Cpu, caption: "Datapath · a branch is just a conditional write to the program counter" },
  glitch: { svg: Glitch, caption: "Clock glitch and sweep · the success window is contiguous, not random" },
  shunt: { svg: Shunt, caption: "Shunt measurement · the resistor sits in the target's ground return" },
  cpa: { svg: CpaTrace, caption: "One trace with its leakage point, and the 256-guess correlation histogram" },
  gates: { svg: LogicGates, caption: "Gate symbols · the bubble inverts the output" },
};

export default function LabDiagram({ name }) {
  const d = DIAGRAMS[name];
  if (!d) return null;
  const Svg = d.svg;
  return (
    <figure className="mt-6">
      <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#07080c] px-2 py-3">
        <Svg />
      </div>
      <figcaption className="mt-2 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
        {d.caption}
      </figcaption>
    </figure>
  );
}