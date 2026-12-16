function Jtag() {
  return (
    <svg viewBox="0 0 560 200" className="w-full" role="img" aria-label="JTAG TAP state machine">
      <text x="12" y="22" fill="#5eead4" fontSize="10" letterSpacing="2">
        TAP STATE MACHINE
      </text>
      {[
        { x: 30, y: 50, w: 120, h: 34, label: "Run-Test / Idle" },
        { x: 210, y: 50, w: 120, h: 34, label: "Select-DR" },
        { x: 210, y: 120, w: 120, h: 34, label: "Select-IR" },
        { x: 390, y: 50, w: 110, h: 34, label: "Shift-DR" },
        { x: 390, y: 120, w: 110, h: 34, label: "Shift-IR" },
      ].map((b) => (
        <g key={b.label}>
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="6" fill="#0f1319" stroke="#2a323d" />
          <text x={b.x + b.w / 2} y={b.y + 21} textAnchor="middle" fill="#d6dee8" fontSize="9">
            {b.label}
          </text>
        </g>
      ))}
      <path d="M150 67 H210" stroke="#5eead4" strokeWidth="1.4" />
      <path d="M330 67 H390" stroke="#5eead4" strokeWidth="1.4" />
      <path d="M150 67 C 180 67, 180 137, 210 137" stroke="#fb7185" strokeWidth="1.4" fill="none" />
      <path d="M330 137 H390" stroke="#fb7185" strokeWidth="1.4" />
      <path d="M270 84 V120" stroke="#7dd3fc" strokeWidth="1.4" />
      <text x="250" y="72" fill="#5eead4" fontSize="8">TMS=0</text>
      <text x="176" y="132" fill="#fb7185" fontSize="8">TMS=1</text>
      <text x="280" y="106" fill="#7dd3fc" fontSize="8">TMS=1</text>
      <text x="392" y="184" fill="#6b7480" fontSize="8.5">
        TCK clocks every transition · TDI and TDO shift only in a Shift state
      </text>
    </svg>
  );
}

function Heap() {
  return (
    <svg viewBox="0 0 560 200" className="w-full" role="img" aria-label="Heap chunk layout">
      <text x="12" y="22" fill="#5eead4" fontSize="10" letterSpacing="2">
        CHUNK LAYOUT
      </text>
      {[
        { x: 20, label: "chunk A" },
        { x: 210, label: "chunk B" },
        { x: 400, label: "chunk C" },
      ].map((c) => (
        <g key={c.label}>
          <rect x={c.x} y="50" width="60" height="70" rx="4" fill="#141a22" stroke="#2a323d" />
          <rect x={c.x + 60} y="50" width="80" height="70" rx="4" fill="#0b0f14" stroke="#2a323d" />
          <text x={c.x + 30} y="88" textAnchor="middle" fill="#fbbf24" fontSize="8.5">
            size
          </text>
          <text x={c.x + 100} y="88" textAnchor="middle" fill="#6b7480" fontSize="8.5">
            user data
          </text>
          <text x={c.x + 70} y="140" textAnchor="middle" fill="#3f4854" fontSize="8">
            {c.label}
          </text>
        </g>
      ))}
      <path d="M140 60 C 175 40, 185 40, 210 58" stroke="#fb7185" strokeWidth="1.6" fill="none" />
      <polygon points="210,58 202,52 204,62" fill="#fb7185" />
      <text x="150" y="34" fill="#fb7185" fontSize="8.5">
        overflow writes the next header
      </text>
      <text x="20" y="168" fill="#6b7480" fontSize="8.5">
        free a chunk and its first 16 bytes become the free list links
      </text>
      <text x="20" y="184" fill="#6b7480" fontSize="8.5">
        control both links and unlink becomes two arbitrary writes
      </text>
    </svg>
  );
}

function Wiring() {
  return (
    <svg viewBox="0 0 560 200" className="w-full" role="img" aria-label="Adapter to target wiring">
      <rect x="20" y="40" width="120" height="130" rx="10" fill="#0f1319" stroke="#232a35" />
      <text x="80" y="60" textAnchor="middle" fill="#5eead4" fontSize="9" letterSpacing="1.5">
        ADAPTER
      </text>
      <rect x="420" y="40" width="120" height="130" rx="10" fill="#0f1319" stroke="#232a35" />
      <text x="480" y="60" textAnchor="middle" fill="#7dd3fc" fontSize="9" letterSpacing="1.5">
        TARGET
      </text>
      {["GND", "TX", "RX"].map((p, i) => (
        <text key={`a${p}`} x="80" y={90 + i * 26} textAnchor="middle" fill="#d6dee8" fontSize="9">
          {p}
        </text>
      ))}
      {["GND", "RX", "TX"].map((p, i) => (
        <text key={`t${p}`} x="480" y={90 + i * 26} textAnchor="middle" fill="#d6dee8" fontSize="9">
          {p}
        </text>
      ))}
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M100 ${88 + i * 26} H 460`}
          stroke="#5eead4"
          strokeWidth="1.3"
          opacity="0.65"
        />
      ))}
      <text x="280" y="184" textAnchor="middle" fill="#6b7480" fontSize="8.5">
        ground shared · transmit crosses to receive · supply left off a self-powered target
      </text>
    </svg>
  );
}

function Scope() {
  const pts = [];
  for (let i = 0; i <= 60; i++) {
    const x = 20 + (i / 60) * 520;
    const high = Math.floor(i / 6) % 2 === 0;
    pts.push(`${x.toFixed(1)},${high ? 70 : 130}`);
    if (i < 60) {
      const nx = 20 + ((i + 1) / 60) * 520;
      pts.push(`${nx.toFixed(1)},${high ? 70 : 130}`);
    }
  }
  return (
    <svg viewBox="0 0 560 200" className="w-full" role="img" aria-label="Scope trace with trigger">
      <text x="12" y="22" fill="#5eead4" fontSize="10" letterSpacing="2">
        TRIGGERED SWEEP
      </text>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <line key={`v${i}`} x1={20 + i * 65} x2={20 + i * 65} y1="40" y2="160" stroke="rgba(255,255,255,0.05)" />
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={`h${i}`} x1="20" x2="540" y1={40 + i * 30} y2={40 + i * 30} stroke="rgba(255,255,255,0.05)" />
      ))}
      <polyline points={pts.join(" ")} fill="none" stroke="#5eead4" strokeWidth="1.5" />
      <line x1="20" x2="540" y1="100" y2="100" stroke="#fbbf24" strokeDasharray="4 4" strokeWidth="1" opacity="0.7" />
      <text x="24" y="96" fill="#fbbf24" fontSize="8">
        trigger level
      </text>
      <text x="20" y="180" fill="#6b7480" fontSize="8.5">
        an edge trigger starts the sweep at the same point in the signal every time
      </text>
    </svg>
  );
}

const EXTRA_DIAGRAMS = {
  jtag: { svg: Jtag, caption: "TAP state machine · TCK clocks it, TMS chooses the next state" },
  heap: { svg: Heap, caption: "Chunk headers sit next to your data · an overflow writes the next one" },
  wiring: { svg: Wiring, caption: "Ground, then transmit to receive · the supply stays off a self-powered target" },
  scope: { svg: Scope, caption: "Triggered sweep · the trigger point is what makes the trace stable" },
};

export default EXTRA_DIAGRAMS;