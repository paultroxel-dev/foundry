import { useState } from "react";
import Frame from "./Frame";
import { Num, Verdict } from "./Field";

const YEARS = 3.15576e7;

function sci(x) {
  if (!Number.isFinite(x)) return "—";
  if (x === 0) return "0";
  if (x >= 1e6 || x < 1e-3) return x.toExponential(2).replace("e+", "e");
  return x.toFixed(x < 1 ? 4 : 2);
}

export default function TimingLab() {
  const [period, setPeriod] = useState(10);
  const [tcq, setTcq] = useState(1.2);
  const [tcomb, setTcomb] = useState(4.5);
  const [tsetup, setTsetup] = useState(0.8);

  const path = tcq + tcomb + tsetup;
  const slack = period - path;
  const fmax = path > 0 ? 1000 / path : 0;

  const [fclk, setFclk] = useState(100);
  const [fdata, setFdata] = useState(1);
  const [tau, setTau] = useState(20);
  const [tres, setTres] = useState(1);
  const mtbf =
    Math.exp((tres * 1e-9) / (tau * 1e-12)) / (1e-11 * fclk * 1e6 * fdata * 1e6);

  return (
    <Frame
      label="timing"
      title="Slack and MTBF, the two numbers that decide if it works"
      hint="Left: does the path fit inside one clock. Right: how long between metastability failures when an asynchronous signal meets your clock."
      right={`fmax ${sci(fmax)} MHz`}
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-white/[0.07] bg-ink/60 p-3">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
            setup slack · nanoseconds
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Num label="clock period" value={period} onChange={setPeriod} step={0.1} unit="ns" />
            <Num label="t_cq" value={tcq} onChange={setTcq} step={0.1} unit="ns" />
            <Num label="t_comb" value={tcomb} onChange={setTcomb} step={0.1} unit="ns" />
            <Num label="t_setup" value={tsetup} onChange={setTsetup} step={0.1} unit="ns" />
          </div>
          <div className="mt-3">
            <Verdict ok={slack >= 0}>
              {slack >= 0 ? `slack +${slack.toFixed(2)} ns` : `violation ${slack.toFixed(2)} ns`}
            </Verdict>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-white/30">
            slack = T − (t_cq + t_comb + t_setup). Negative slack means the flop samples data that
            is still moving: the design is wrong, not slow.
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-ink/60 p-3">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
            synchroniser MTBF
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Num label="f_clk" value={fclk} onChange={setFclk} step={1} unit="MHz" />
            <Num label="f_data" value={fdata} onChange={setFdata} step={0.1} unit="MHz" />
            <Num label="tau" value={tau} onChange={setTau} step={1} unit="ps" />
            <Num label="resolve time" value={tres} onChange={setTres} step={0.1} unit="ns" />
          </div>
          <div className="mt-3">
            <Verdict ok={mtbf / YEARS > 1}>
              {sci(mtbf / YEARS)} years between failures
            </Verdict>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-white/30">
            MTBF = e^(t_r/τ) / (T0 · f_clk · f_data), with T0 taken as 10 ps. Doubling the
            resolution time squares the exponent, which is why one extra flop buys decades.
          </p>
        </div>
      </div>
    </Frame>
  );
}