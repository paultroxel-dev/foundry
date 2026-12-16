import { useState } from "react";
import { Microscope, RotateCcw } from "lucide-react";
import PageHead from "@/components/playground/PageHead";
import { Meter } from "@/components/playground/kit";

const PARTS = [
  {
    id: "j1",
    short: "J1",
    x: 40,
    y: 196,
    w: 62,
    h: 116,
    name: "USB-C receptacle",
    what: "Power and data in. The two 5.1 kΩ resistors on CC1 and CC2 tell a USB-C charger to supply 5 V at all.",
    probe: "VBUS and GND at the connector pins, then the CC resistors to ground.",
    gotcha: "Without the CC pull-downs a USB-C charger gives you nothing, and the board looks dead with a perfectly good cable.",
  },
  {
    id: "d1",
    short: "D1",
    x: 118,
    y: 210,
    w: 34,
    h: 88,
    name: "ESD array",
    what: "Clamps transients on the data lines before they reach the microcontroller.",
    probe: "The board side of each line, unpowered, in diode mode.",
    gotcha: "A blown clamp often fails short, so the data line sits at 0 V and the MCU takes the blame.",
  },
  {
    id: "u1",
    short: "U1",
    x: 176,
    y: 92,
    w: 94,
    h: 94,
    name: "Buck converter",
    what: "Switches the 5 V input down to the 3.3 V rail. The inductor and output cap beside it do the smoothing.",
    probe: "Its output at the far side of the inductor, under load, on a scope rather than a meter.",
    gotcha: "A buck with no load can look perfect and still collapse the moment the radio transmits.",
  },
  {
    id: "l1",
    short: "L1",
    x: 288,
    y: 118,
    w: 78,
    h: 44,
    name: "Power inductor",
    what: "Stores energy every switching cycle. Its value sets the ripple current the converter has to swallow.",
    probe: "Not the part itself: look at the switching node for a clean square wave.",
    gotcha: "A saturated inductor becomes a wire, and the switch current runs away.",
  },
  {
    id: "u2",
    short: "U2",
    x: 394,
    y: 100,
    w: 64,
    h: 64,
    name: "LDO regulator",
    what: "A quiet second rail, usually feeding the analog or radio supply.",
    probe: "Input and output both: an LDO with no input is a mystery until you look.",
    gotcha: "It turns the drop into heat. Check the thermal pad's solder, not just the pins.",
  },
  {
    id: "u3",
    short: "U3",
    x: 200,
    y: 268,
    w: 130,
    h: 130,
    name: "Microcontroller",
    what: "The QFN in the middle. Every other part exists to feed it or be fed by it.",
    probe: "The rails at its own pins first, then reset, then the crystal.",
    gotcha: "A missing decoupling capacitor at one power pin shows up as a random crash, never as a dead board.",
  },
  {
    id: "y1",
    short: "Y1",
    x: 348,
    y: 306,
    w: 54,
    h: 34,
    name: "Crystal",
    what: "The reference the system clock is derived from, usually 8 to 32 MHz.",
    probe: "Both pins with a 10× probe: a 1× probe's capacitance can stop it oscillating.",
    gotcha: "A crystal with the wrong load capacitors starts on the bench and fails in the cold.",
  },
  {
    id: "u4",
    short: "U4",
    x: 432,
    y: 290,
    w: 78,
    h: 56,
    name: "SPI flash",
    what: "Firmware and keys. The part an attacker reads first.",
    probe: "Chip select, clock and data at the chip, with a logic analyser.",
    gotcha: "With the read-protect bit set the bus looks perfect and every read returns zeros.",
  },
  {
    id: "sh1",
    short: "SH1",
    x: 556,
    y: 88,
    w: 196,
    h: 148,
    name: "Shield can",
    what: "A metal lid over the radio. It is an antenna, a heatsink and a ground plane at once.",
    probe: "The test pads inside it through the lid's opening, not by prying it off first.",
    gotcha: "The can's ground tabs are part of the RF return path. One lifted tab becomes an emissions problem.",
  },
  {
    id: "r1",
    short: "R1",
    x: 130,
    y: 320,
    w: 28,
    h: 66,
    name: "Current shunt",
    what: "A milliohm resistor in the supply path, so a meter can read current as a voltage.",
    probe: "Across it in millivolts, with short twisted leads.",
    gotcha: "Probing a shunt with a long ground lead measures the loop, not the shunt.",
  },
];

export default function TeardownBench() {
  const [found, setFound] = useState([]);
  const [selected, setSelected] = useState(null);
  const part = PARTS.find((p) => p.id === selected) || null;

  const pick = (id) => {
    setSelected(id);
    setFound((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <PageHead
      kicker="teardown"
      title="What is on this board"
      blurb="Ten parts, no silkscreen labels. Click each one to name it, then read what it does and what to probe first. This is the first ten minutes of every teardown."
      icon={Microscope}
      right={
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/30">
            {found.length} / {PARTS.length} identified
          </span>
          <button
            onClick={() => {
              setFound([]);
              setSelected(null);
            }}
            className="flex items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/40 hover:border-mint/35 hover:text-mint"
          >
            <RotateCcw className="h-3 w-3" /> reset
          </button>
        </div>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-3 sm:p-4">
          <svg viewBox="0 0 800 520" className="h-auto w-full" role="img" aria-label="A bare development board">
            <rect x="16" y="16" width="768" height="488" rx="18" fill="#0b1512" stroke="#1d2a26" strokeWidth="1.5" />

            {[
              "M 102 254 L 150 254 L 150 140 L 176 140",
              "M 102 214 L 140 214 L 140 352 L 158 352",
              "M 270 186 L 270 250 L 200 250 L 200 268",
              "M 366 140 L 394 140",
              "M 458 132 L 458 160 L 500 160 L 500 190",
              "M 330 398 L 330 430 L 470 430 L 470 346",
              "M 430 318 L 432 318",
              "M 556 160 L 520 160 L 520 240 L 470 240",
              "M 660 236 L 660 300 L 510 300",
            ].map((d) => (
              <path key={d} d={d} fill="none" stroke="#16302a" strokeWidth="2" strokeLinecap="round" />
            ))}

            {[[44, 44], [756, 44], [44, 476], [756, 476]].map(([cx, cy]) => (
              <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="7" fill="#0a1210" stroke="#243630" strokeWidth="1.5" />
            ))}

            <text x="70" y="70" fontFamily="ui-monospace, monospace" fontSize="10" fill="#2c4a42" letterSpacing="2">
              FOUNDRY DEV-1
            </text>
            <text x="640" y="470" fontFamily="ui-monospace, monospace" fontSize="9" fill="#2c4a42" letterSpacing="1.5">
              REV C
            </text>

            {PARTS.map((p) => {
              const isFound = found.includes(p.id);
              const isSelected = selected === p.id;
              return (
                <g key={p.id} onClick={() => pick(p.id)} className="cursor-pointer">
                  <rect
                    x={p.x}
                    y={p.y}
                    width={p.w}
                    height={p.h}
                    rx="7"
                    fill={isSelected ? "#1b3a33" : isFound ? "#152a25" : "#111c19"}
                    stroke={isSelected ? "#5eead4" : isFound ? "#2b4a42" : "#2a3a36"}
                    strokeWidth={isSelected ? 2 : 1.2}
                    strokeDasharray={isFound ? undefined : "4 4"}
                  />
                  <text
                    x={p.x + p.w / 2}
                    y={p.y + p.h / 2 + 3.5}
                    textAnchor="middle"
                    fontFamily="ui-monospace, monospace"
                    fontSize={isFound ? 9 : 12}
                    fill={isFound ? "#5eead4" : "#3a5650"}
                  >
                    {isFound ? p.short : "?"}
                  </text>
                </g>
              );
            })}

            {[
              [224, 300], [240, 300], [256, 300], [272, 300], [288, 300], [304, 300],
            ].map(([x, y]) => (
              <rect key={x} x={x} y={y} width="5" height="14" rx="1" fill="#243630" />
            ))}
            {[0, 1, 2, 3, 4].map((i) => (
              <line key={i} x1={580 + i * 36} y1={100} x2={580 + i * 36} y2={224} stroke="#1a2c27" strokeWidth="1" />
            ))}
          </svg>
          <p className="mt-2 px-1 font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
            click a shape · dashed means not yet named
          </p>
        </div>

        <div className="grid gap-3">
          {part ? (
            <div className="rounded-2xl border border-mint/25 bg-mint/[0.04] p-4">
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-mint/60">{part.short}</p>
              <h2 className="mt-1 font-heading text-[18px] font-medium tracking-tight text-foreground">{part.name}</h2>
              <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/60">{part.what}</p>
              <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">probe first</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-foreground/70">{part.probe}</p>
              <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.12em] text-amber/60">the trap</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-amber/80">{part.gotcha}</p>
            </div>
          ) : (
            <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-4">
              <p className="text-[12.5px] leading-relaxed text-foreground/55">
                Start with the connector and work inward: power, then the regulators, then the parts that need a clock. Click any
                shape to name it.
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <Meter label="parts named" value={`${found.length} / ${PARTS.length}`} />
            <Meter
              label="status"
              value={found.length === PARTS.length ? "board mapped" : "still looking"}
              tone={found.length === PARTS.length ? "good" : "default"}
            />
          </div>

          {found.length === PARTS.length ? (
            <p className="rounded-xl border border-mint/30 bg-mint/[0.06] px-3 py-2.5 text-[12px] leading-relaxed text-mint/85">
              That is the whole board. The bring-up order is the same every time: rails, reset, clock, then the buses.
            </p>
          ) : null}
        </div>
      </div>
    </PageHead>
  );
}