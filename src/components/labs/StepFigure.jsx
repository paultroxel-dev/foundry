// A vector how-to panel for a single lab or SOP step. It is drawn, not
// photographed, so every step in the academy has a visual that stays crisp,
// loads instantly, and can be labelled with the exact action being described.
const MINT = "#5eead4";
const VIO = "#a78bfa";
const AMB = "#fbbf24";
const AZ = "#7dd3fc";
const EMB = "#fb7185";
const DIM = "rgba(255,255,255,0.28)";
const FAINT = "rgba(255,255,255,0.12)";

const mono = { fontFamily: "monospace", fontSize: 8, fill: DIM };
const label = (x, y, text, fill = MINT, size = 8) => (
  <text x={x} y={y} fontFamily="monospace" fontSize={size} fill={fill} letterSpacing="0.6">
    {text}
  </text>
);

const Board = ({ x = 40, y = 40, w = 150, h = 74 }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="4" fill="#0d1117" stroke={FAINT} />
    <rect x={x + 22} y={y + 16} width="52" height="34" rx="2" fill="#131a22" stroke="rgba(255,255,255,0.2)" />
    {Array.from({ length: 6 }).map((_, i) => (
      <rect key={i} x={x + 30} y={y + 56} width="5" height="9" fill="rgba(255,255,255,0.18)" transform={`translate(${i * 9} 0)`} />
    ))}
    <rect x={x + 96} y={y + 22} width="34" height="14" rx="2" fill="#131a22" stroke="rgba(255,255,255,0.14)" />
  </g>
);

const Probe = ({ x, y, label: l }) => (
  <g>
    <path d={`M${x} ${y} L${x + 44} ${y - 34} L${x + 52} ${y - 42}`} stroke={MINT} strokeWidth="1.6" fill="none" />
    <circle cx={x} cy={y} r="3" fill={MINT} className="fig-blink" />
    {l && label(x + 56, y - 44, l)}
  </g>
);

function Scene({ kind }) {
  switch (kind) {
    case "clip":
      return (
        <>
          <rect x="40" y="46" width="120" height="66" rx="3" fill="#0d1117" stroke={FAINT} />
          <rect x="96" y="60" width="34" height="38" rx="2" fill="#131a22" stroke="rgba(255,255,255,0.28)" />
          {Array.from({ length: 4 }).map((_, i) => (
            <g key={i}>
              <rect x={96 + i * 9} y="96" width="5" height="9" fill="rgba(255,255,255,0.22)" />
              <rect x={96 + i * 9} y="52" width="5" height="9" fill="rgba(255,255,255,0.22)" />
            </g>
          ))}
          <circle cx="92" cy="99" r="2.6" fill={AMB} />
          <path d="M112 46 l-16 -16 h40 l16 16 z" fill="rgba(94,234,212,0.12)" stroke={MINT} />
          <path d="M136 30 c18 -6 26 -14 34 -22" stroke={MINT} strokeWidth="1.4" fill="none" className="fig-dash" />
          {label(38, 128, "pin 1 dot on the left · clip over the body, not the legs")}
          {label(150, 128, "8 pins", DIM, 7)}
        </>
      );
    case "pins":
      return (
        <>
          <rect x="30" y="74" width="256" height="30" rx="3" fill="#0d1117" stroke={FAINT} />
          {Array.from({ length: 9 }).map((_, i) => (
            <rect key={i} x={44 + i * 27} y="58" width="4" height="20" fill="rgba(255,255,255,0.26)" />
          ))}
          <rect x="44" y="40" width="4" height="20" fill={AMB} />
          {label(36, 34, "pin 1", AMB, 7)}
          <path d="M152 26 v26" stroke={MINT} strokeWidth="1.6" className="fig-blink" />
          <path d="M146 46 l6 10 6 -10" fill={MINT} />
          <rect x="140" y="16" width="24" height="12" rx="2" fill="rgba(94,234,212,0.18)" stroke={MINT} />
          {label(170, 24, "one jumper at a time", MINT, 7.5)}
          {label(30, 128, "count from pin 1 every time · never a whole row at once")}
        </>
      );
    case "iron":
      return (
        <>
          <rect x="20" y="92" width="280" height="20" rx="3" fill="#0d1117" stroke={FAINT} />
          <rect x="150" y="82" width="6" height="20" fill="rgba(255,255,255,0.3)" />
          <circle cx="153" cy="86" r="6" fill={AMB} opacity="0.9" />
          <path d="M262 26 L168 78" stroke="rgba(255,255,255,0.55)" strokeWidth="3.5" />
          <path d="M262 26 l16 -10" stroke="rgba(255,255,255,0.35)" strokeWidth="6" />
          <path d="M300 60 c-14 6 -22 12 -30 20" stroke={MINT} strokeWidth="1.6" fill="none" />
          {label(196, 52, "solder fed behind the tip", MINT, 7.5)}
          <path d="M170 70 c-8 -8 2 -14 -4 -22" stroke="rgba(255,255,255,0.22)" fill="none" className="fig-blink" />
          {label(20, 128, "heat the pad and the lead together, then feed solder")}
        </>
      );
    case "header":
      return (
        <>
          <rect x="70" y="46" width="180" height="58" rx="3" fill="#0d1117" stroke={FAINT} />
          {Array.from({ length: 10 }).map((_, i) => (
            <rect
              key={i}
              x={82 + (i % 5) * 32}
              y={i < 5 ? 54 : 76}
              width="16"
              height="16"
              rx="2"
              fill="#131a22"
              stroke="rgba(255,255,255,0.2)"
            />
          ))}
          <rect x="82" y="54" width="16" height="16" rx="2" fill={AMB} opacity="0.75" />
          {label(58, 44, "pin 1", AMB, 7)}
          {["TCK", "TMS", "TDI", "TDO", "GND"].map((p, i) => (
            <text key={p} x={90 + i * 32} y="118" textAnchor="middle" fontFamily="monospace" fontSize="7" fill="rgba(255,255,255,0.4)">
              {p}
            </text>
          ))}
          {label(70, 136, "check the silkscreen against the pinout before you connect")}
        </>
      );
    case "ground":
      return (
        <>
          <rect x="30" y="40" width="120" height="70" rx="3" fill="#0d1117" stroke={FAINT} />
          <circle cx="66" cy="76" r="3" fill={MINT} />
          <path d="M66 76 L120 40 L164 22" stroke={MINT} strokeWidth="1.6" fill="none" />
          <circle cx="112" cy="94" r="3" fill={AZ} />
          <path d="M112 94 L160 96 L206 96" stroke={AZ} strokeWidth="1.6" fill="none" />
          {label(170, 20, "probe tip", MINT, 7.5)}
          {label(212, 92, "ground clip", AZ, 7.5)}
          {label(30, 130, "two connections: the tip, and the shortest ground you can make")}
        </>
      );
    case "power":
      return (
        <>
          <Board x={30} y={44} w={140} h={70} />
          <path d="M196 78 h34" stroke={FAINT} strokeDasharray="4 4" />
          <path d="M232 70 l14 8 -14 8 z" fill={FAINT} />
          <rect x="250" y="58" width="44" height="40" rx="4" fill="none" stroke={EMB} />
          <path d="M258 62 l28 32" stroke={EMB} strokeWidth="2" />
          {label(252, 50, "UNPLUGGED", EMB)}
          {label(30, 132, "supply isolated · no rail live")}
          <circle cx="196" cy="78" r="3" fill={EMB} className="fig-blink" />
        </>
      );
    case "wire":
      return (
        <>
          <rect x="28" y="60" width="264" height="48" rx="4" fill="#0d1117" stroke={FAINT} />
          {Array.from({ length: 12 }).map((_, i) => (
            <g key={i}>
              <circle cx={44 + i * 20} cy="74" r="2.5" fill="rgba(255,255,255,0.16)" />
              <circle cx={44 + i * 20} cy="94" r="2.5" fill="rgba(255,255,255,0.16)" />
            </g>
          ))}
          <path d="M84 74 C104 44, 164 44, 184 94" stroke={MINT} strokeWidth="2" fill="none" className="fig-dash" />
          {label(96, 44, "jumper · TX to RX")}
          {label(28, 132, "ground first, signal second")}
        </>
      );
    case "scope":
      return (
        <>
          <rect x="34" y="26" width="252" height="96" rx="4" fill="#070a0e" stroke={FAINT} />
          <path d="M34 74 H286" stroke="rgba(255,255,255,0.06)" />
          <path d="M160 26 V122" stroke="rgba(255,255,255,0.06)" />
          <path d="M44 92 h30 l8 -46 h26 l8 46 h30 l8 -46 h26 l8 46 h30" fill="none" stroke={MINT} strokeWidth="1.8" />
          <path d="M120 26 V122" stroke={AMB} strokeDasharray="3 3" />
          {label(122, 36, "trigger", AMB)}
          {label(42, 118, "CH1 · 2 V/div · 1 ms/div", DIM)}
        </>
      );
    case "meter":
      return (
        <>
          <rect x="34" y="34" width="96" height="80" rx="4" fill="#0d1117" stroke={FAINT} />
          <rect x="46" y="46" width="72" height="26" rx="2" fill="#04120f" stroke="rgba(94,234,212,0.4)" />
          {label(56, 64, "3.301", MINT, 12)}
          {label(46, 88, "DC V", DIM, 7)}
          <path d="M130 70 C160 70, 168 96, 196 96" stroke={MINT} strokeWidth="1.4" fill="none" />
          <path d="M130 82 C160 82, 172 108, 200 108" stroke={AZ} strokeWidth="1.4" fill="none" />
          <rect x="196" y="86" width="52" height="16" rx="2" fill="#131a22" stroke={FAINT} />
          {label(200, 98, "R1 10k", DIM, 7)}
          {label(150, 132, "red to the high side, black to ground")}
        </>
      );
    case "solder":
      return (
        <>
          <rect x="60" y="96" width="200" height="14" rx="3" fill="#0d1117" stroke={FAINT} />
          <rect x="130" y="88" width="30" height="10" rx="2" fill="rgba(255,255,255,0.14)" />
          <circle cx="145" cy="92" r="5" fill={AMB} opacity="0.85" />
          <path d="M232 24 L156 84" stroke="rgba(255,255,255,0.5)" strokeWidth="3" />
          <path d="M156 84 l-8 8" stroke={MINT} strokeWidth="2" />
          <path d="M148 76 c-6 -10 4 -16 -2 -26" stroke="rgba(255,255,255,0.2)" fill="none" className="fig-blink" />
          {label(238, 30, "iron 350 °C", AMB)}
          {label(60, 132, "heat the pad and the lead, then feed solder")}
        </>
      );
    case "dump":
      return (
        <>
          <rect x="28" y="24" width="264" height="100" rx="4" fill="#070a0e" stroke={FAINT} />
          {label(38, 40, "$ flashrom -p ch341a_spi -r dump.bin", MINT)}
          {["0x000000  7f 45 4c 46 01 01 01 00  .ELF....", "0x000010  03 00 28 00 01 00 00 00  ..(.....", "0x000020  00 00 01 20 00 00 01 20  ... ..."].map(
            (line, i) => (
              <text key={line} x="38" y={58 + i * 14} fontFamily="monospace" fontSize="7.5" fill="rgba(255,255,255,0.4)">
                {line}
              </text>
            )
          )}
          <rect x="38" y="104" width="8" height="9" fill={MINT} className="fig-blink" />
          {label(52, 112, "verify the dump before you trust it", DIM, 7.5)}
        </>
      );
    case "clock":
      return (
        <>
          <path d="M34 52 h24 v-16 h24 v16 h24 v-16 h24 v16 h24 v-16 h24 v16 h24 v-16 h24" fill="none" stroke={MINT} strokeWidth="1.6" />
          <path d="M34 96 h34 v-16 h12 v16 h40 v-16 h24 v16 h46 v-16 h24 v16 h34" fill="none" stroke={VIO} strokeWidth="1.6" />
          <path d="M118 30 V112" stroke={AMB} strokeDasharray="3 3" />
          {label(122, 40, "edge", AMB)}
          {label(34, 128, "data must be stable inside the window", DIM, 7.5)}
          {label(34, 44, "CLK", MINT, 7)}
          {label(34, 88, "DATA", VIO, 7)}
        </>
      );
    case "trigger":
      return (
        <>
          <path d="M32 92 h44 v-40 h20 v40 h14 l10 -52 l10 52 h16 v-40 h22 v40 h44 v-40 h24 v40 h32" fill="none" stroke={MINT} strokeWidth="1.6" />
          <path d="M32 52 H288" stroke={EMB} strokeDasharray="3 3" />
          {label(240, 48, "threshold", EMB, 7.5)}
          <circle cx="160" cy="40" r="3.5" fill={AMB} className="fig-blink" />
          {label(120, 128, "the spike is the fault, not the clock", DIM, 7.5)}
        </>
      );
    case "capture":
      return (
        <>
          <rect x="28" y="34" width="130" height="76" rx="3" fill="#070a0e" stroke={FAINT} />
          {["1,204,17,88", "2,209,19,91", "3,198,16,86", "4,211,20,93"].map((row, i) => (
            <text key={row} x="38" y={50 + i * 14} fontFamily="monospace" fontSize="8" fill="rgba(255,255,255,0.42)">
              {row}
            </text>
          ))}
          <path d="M162 72 h44" stroke={MINT} strokeDasharray="5 4" className="fig-dash" />
          <path d="M206 64 l14 8 -14 8 z" fill={MINT} />
          <rect x="224" y="52" width="66" height="40" rx="3" fill="#0d1117" stroke="rgba(94,234,212,0.35)" />
          {label(232, 70, "traces.csv", MINT, 7.5)}
          {label(232, 82, "N = 240", DIM, 7)}
          {label(28, 132, "record the settings with the data", DIM, 7.5)}
        </>
      );
    case "sample":
      return (
        <>
          <path d="M32 84 c20 -40 40 -40 60 0 s40 40 60 0 s40 -40 60 0 s40 40 60 0" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1.4" />
          {[52, 92, 132, 172, 212, 252].map((x, i) => (
            <circle key={x} cx={x} cy={[58, 70, 92, 96, 74, 62][i]} r="3" fill={AMB} />
          ))}
          <path d="M52 58 H92 V70 H132 V92 H172 V96 H212 V74 H252" fill="none" stroke={MINT} strokeWidth="1.4" />
          {label(32, 128, "sample first, reconstruct second", DIM, 7.5)}
        </>
      );
    case "register":
      return (
        <>
          {Array.from({ length: 8 }).map((_, i) => (
            <g key={i}>
              <rect x={46 + i * 28} y="52" width="26" height="30" rx="2" fill={i >= 4 ? "rgba(167,139,250,0.14)" : "#0d1117"} stroke={i >= 4 ? VIO : FAINT} />
              <text x={59 + i * 28} y="72" textAnchor="middle" fontFamily="monospace" fontSize="11" fill={i >= 4 ? VIO : "rgba(255,255,255,0.5)"}>
                {i >= 4 ? 1 : 0}
              </text>
            </g>
          ))}
          {label(46, 44, "bit 7", DIM, 7)}
          {label(230, 44, "bit 0", DIM, 7)}
          {label(46, 102, "field = bits 7..4 · mask 0xF0", VIO, 8)}
          {label(46, 128, "read the mask before you write", DIM, 7.5)}
        </>
      );
    case "entropy":
      return (
        <>
          <path d="M40 106 H282" stroke={FAINT} />
          {[18, 34, 52, 74, 52, 34, 20, 12].map((h, i) => (
            <rect key={i} x={48 + i * 30} y={106 - h} width="20" height={h} rx="2" fill="rgba(94,234,212,0.35)" />
          ))}
          <path d="M48 76 H268" stroke={AMB} strokeDasharray="3 3" />
          {label(212, 70, "uniform", AMB, 7.5)}
          {label(40, 128, "flat means no bias to exploit", DIM, 7.5)}
        </>
      );
    case "optics":
      return (
        <>
          <path d="M28 96 L140 62" stroke={EMB} strokeWidth="1.8" />
          <rect x="140" y="34" width="70" height="82" rx="3" fill="rgba(125,211,252,0.09)" stroke="rgba(125,211,252,0.5)" />
          <path d="M140 62 L246 92" stroke={EMB} strokeWidth="1.8" />
          <path d="M140 62 L200 62" stroke={FAINT} strokeDasharray="3 3" />
          {label(96, 82, "θ1", EMB, 9)}
          {label(170, 58, "θ2", AZ, 9)}
          {label(28, 128, "n = sin θ1 / sin θ2", DIM, 7.5)}
        </>
      );
    case "bus":
      return (
        <>
          <rect x="26" y="36" width="70" height="34" rx="3" fill="#0d1117" stroke={FAINT} />
          {label(34, 56, "host", DIM, 8)}
          <rect x="224" y="36" width="70" height="34" rx="3" fill="#0d1117" stroke={FAINT} />
          {label(234, 56, "target", DIM, 8)}
          <path d="M96 48 H224" stroke={MINT} strokeWidth="1.4" />
          <path d="M96 62 H224" stroke={AZ} strokeWidth="1.4" />
          {label(100, 44, "SDA", MINT, 7)}
          {label(100, 76, "SCL", AZ, 7)}
          {["S", "0x50", "A", "data", "A", "P"].map((b, i) => (
            <g key={`${b}-${i}`}>
              <rect x={54 + i * 36} y="92" width="30" height="18" rx="2" fill="rgba(255,255,255,0.04)" stroke={FAINT} />
              <text x={69 + i * 36} y="104" textAnchor="middle" fontFamily="monospace" fontSize="7.5" fill="rgba(255,255,255,0.55)">
                {b}
              </text>
            </g>
          ))}
          {label(26, 132, "start, address, ack, data, ack, stop", DIM, 7.5)}
        </>
      );
    case "verify":
      return (
        <>
          <rect x="92" y="28" width="130" height="88" rx="4" fill="#0d1117" stroke={FAINT} />
          {[44, 58, 72, 86].map((y) => (
            <rect key={y} x="106" y={y} width={y === 86 ? 54 : 100} height="5" rx="2" fill="rgba(255,255,255,0.12)" />
          ))}
          <circle cx="196" cy="96" r="14" fill="rgba(94,234,212,0.12)" stroke={MINT} />
          <path d="M189 96 l5 5 l10 -11" stroke={MINT} strokeWidth="2" fill="none" />
          <path d="M60 72 h20" stroke={FAINT} strokeDasharray="3 3" />
          {label(24, 132, "the check must fail closed", DIM, 7.5)}
        </>
      );
    default:
      return (
        <>
          <Board />
          <Probe x={112} y={88} label="probe" />
          <path d="M112 88 v18" stroke={MINT} strokeDasharray="3 3" />
          {label(40, 132, "probe the pin, not the pad beside it", DIM, 7.5)}
        </>
      );
  }
}

export default function StepFigure({ kind = "probe", caption, legend, className = "" }) {
  return (
    <figure className={`overflow-hidden rounded-xl border border-white/[0.08] bg-[#07080c] ${className}`}>
      <svg viewBox="0 0 320 150" className="h-auto w-full" role="img" aria-label={legend || caption || "step illustration"}>
        <rect width="320" height="150" fill="#07080c" />
        <path d="M0 24 H320" stroke="rgba(255,255,255,0.04)" />
        <path d="M0 126 H320" stroke="rgba(255,255,255,0.04)" />
        <Scene kind={kind} />
      </svg>
      {(legend || caption) && (
        <figcaption className="border-t border-white/[0.06] px-3 py-2 text-[10.5px] leading-snug text-white/35">
          {legend || caption}
        </figcaption>
      )}
    </figure>
  );
}