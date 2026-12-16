import { useState } from "react";
import { Ruler } from "lucide-react";
import PageHead from "@/components/playground/PageHead";
import { Knob } from "@/components/games/kit";
import { cn } from "@/lib/utils";

const W = 520;

/** A timing diagram you can break: setup, hold and the clock period. */
export default function TimingExplorer() {
  const [period, setPeriod] = useState(20);
  const [arrival, setArrival] = useState(15);
  const [setupReq, setSetupReq] = useState(4);
  const [holdReq, setHoldReq] = useState(2);

  const t = Math.min(arrival, period);
  const setupMargin = period - t - setupReq;
  const holdMargin = t - holdReq;
  const setupOk = setupMargin >= 0;
  const holdOk = holdMargin >= 0;

  const x = (ns) => (Math.min(ns, period) / period) * W;
  const edge = x(period);

  return (
    <PageHead
      kicker="timing"
      title="Datasheet explorer"
      blurb="The numbers on a datasheet are not decoration. Move the data transition until it breaks and read which failure you just caused."
      icon={Ruler}
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-5">
          <svg viewBox={`0 0 ${W} 170`} className="w-full">
            <line x1="0" y1="132" x2={W} y2="132" stroke="rgba(255,255,255,0.09)" strokeWidth="1" />

            {/* capture edge */}
            <rect
              x={Math.max(0, edge - x(setupReq))}
              y="24"
              width={Math.max(0, x(setupReq))}
              height="96"
              fill={setupOk ? "rgba(94,234,212,0.07)" : "rgba(251,113,133,0.14)"}
            />
            <line x1={edge} y1="20" x2={edge} y2="132" stroke="#5eead4" strokeWidth="1.4" />
            <text x={edge - 6} y="16" textAnchor="end" fill="#5eead4" fontSize="9" fontFamily="monospace">
              capture edge
            </text>

            {/* clock */}
            <path
              d={`M0 62 H${edge} V34 H${W} V62 H0`}
              fill="none"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="1.4"
            />
            <text x="4" y="28" fill="rgba(255,255,255,0.3)" fontSize="9" fontFamily="monospace">
              clock
            </text>

            {/* data */}
            <path
              d={`M0 108 H${x(t)} V88 H${W}`}
              fill="none"
              stroke={setupOk && holdOk ? "#7dd3fc" : "#fb7185"}
              strokeWidth="1.6"
            />
            <line
              x1={x(t)}
              y1="82"
              x2={x(t)}
              y2="114"
              stroke={setupOk && holdOk ? "#7dd3fc" : "#fb7185"}
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <text x={x(t) + 4} y="80" fill="rgba(255,255,255,0.35)" fontSize="9" fontFamily="monospace">
              data changes
            </text>

            <text x="4" y="126" fill="rgba(255,255,255,0.3)" fontSize="9" fontFamily="monospace">
              data
            </text>
          </svg>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Knob label="clock period" value={period} onChange={setPeriod} min={5} max={60} unit=" ns" />
            <Knob
              label="data arrival"
              value={t}
              onChange={setArrival}
              min={0}
              max={period}
              unit=" ns"
            />
            <Knob label="required setup" value={setupReq} onChange={setSetupReq} min={0} max={10} unit=" ns" />
            <Knob label="required hold" value={holdReq} onChange={setHoldReq} min={0} max={6} unit=" ns" />
          </div>
        </div>

        <div className="grid gap-3">
          {[
            {
              id: "setup",
              label: "setup margin",
              margin: setupMargin,
              ok: setupOk,
              fail: "Data is still moving when the edge arrives. The capture flop can latch a value that is neither the old one nor the new one: metastability, and it propagates.",
            },
            {
              id: "hold",
              label: "hold margin",
              margin: holdMargin,
              ok: holdOk,
              fail: "Data changes too soon after the edge. The flop can capture the new value on the same edge, which is the failure a fast path causes and a slower clock never fixes.",
            },
          ].map((row) => (
            <div
              key={row.id}
              className={cn(
                "rounded-2xl border p-4",
                row.ok ? "border-white/[0.08] bg-panel/40" : "border-ember/40 bg-ember/[0.06]"
              )}
            >
              <div className="flex items-baseline justify-between">
                <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
                  {row.label}
                </p>
                <span
                  className={cn(
                    "font-heading text-[15px] tracking-tight",
                    row.ok ? "text-mint" : "text-ember"
                  )}
                >
                  {row.margin.toFixed(1)} ns
                </span>
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-foreground/60">
                {row.ok
                  ? "inside the window the part guarantees"
                  : row.fail}
              </p>
            </div>
          ))}

          <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-4">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
              what the numbers mean
            </p>
            <p className="mt-2 text-[12px] leading-relaxed text-foreground/55">
              Setup is how long the data must be steady before the edge. Hold is how long it must stay
              steady after. Slowing the clock only buys you setup: hold violations survive every
              frequency change, which is why they are the ones that ship.
            </p>
          </div>
        </div>
      </div>
    </PageHead>
  );
}