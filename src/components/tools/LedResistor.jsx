import { useState } from "react";
import { eng } from "@/components/tools/format";
import { Field, Panel, Result } from "@/components/tools/fields";

const E24 = [10, 11, 12, 13, 15, 16, 18, 20, 22, 24, 27, 30, 33, 36, 39, 43, 47, 51, 56, 62, 68, 75, 82, 91];

function nearestE24(target) {
  if (!target || target <= 0) return null;
  const decade = Math.floor(Math.log10(target));
  let best = null;
  for (let e = decade - 1; e <= decade + 1; e++) {
    for (const mantissa of E24) {
      const value = mantissa * Math.pow(10, e - 1);
      const diff = Math.abs(value - target) / target;
      if (!best || diff < best.diff) best = { value, diff };
    }
  }
  return best;
}

/** The series resistor an LED needs, and what it does to the LED. */
export default function LedResistor() {
  const [supply, setSupply] = useState(5);
  const [forward, setForward] = useState(2);
  const [milliamps, setMilliamps] = useState(10);

  const current = milliamps / 1000;
  const ideal = current > 0 ? (supply - forward) / current : 0;
  const pick = nearestE24(ideal);
  const actual = pick && pick.value > 0 ? (supply - forward) / pick.value : 0;
  const power = actual * actual * (pick?.value || 0);
  const shorted = supply <= forward;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel kicker="led" title="The resistor that keeps it alive">
        <div className="grid grid-cols-3 gap-2.5">
          <Field label="supply" value={supply} step={0.1} unit="V" onChange={setSupply} />
          <Field label="forward drop" value={forward} step={0.1} unit="V" onChange={setForward} />
          <Field label="wanted" value={milliamps} step={1} unit="mA" onChange={setMilliamps} />
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Result label="ideal R" value={shorted ? "—" : eng(ideal, "Ω")} />
          <Result label="use" value={pick ? eng(pick.value, "Ω") : "—"} note="nearest E24" />
          <Result label="actual current" value={shorted ? "—" : eng(actual, "A")} />
          <Result label="in the resistor" value={eng(power, "W")} />
        </div>

        {shorted ? (
          <p className="mt-3 rounded-lg border border-ember/30 bg-ember/[0.07] px-3 py-2 text-[12px] text-ember/90">
            The supply is at or below the LED's forward drop: no resistor makes this light.
          </p>
        ) : (
          <p className="mt-3 text-[12px] leading-relaxed text-white/40">
            R = (supply − forward drop) ÷ current. With {eng(pick?.value || 0, "Ω")} the LED sees{" "}
            {eng(actual, "A")}, and the resistor burns {eng(power, "W")}, so a ¼ W part is fine
            anywhere under {eng(0.25, "W")}.
          </p>
        )}
      </Panel>

      <Panel kicker="why it matters" title="What the resistor is doing">
        <div className="grid gap-3 text-[12.5px] leading-relaxed text-white/45">
          <p>
            An LED is a diode: once it is past its forward voltage its current rises almost
            vertically. The resistor is not there to drop the voltage nicely, it is there to make the
            current predictable.
          </p>
          <p>
            Halve the resistor and you roughly double the current. Double the supply and you more than
            double it, because the forward drop does not move with it.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Result label="2 mA" value="dim indicator" />
            <Result label="10 mA" value="normal indicator" />
            <Result label="20 mA" value="bright, hot" />
            <Result label="> 25 mA" value="past the rating" />
          </div>
        </div>
      </Panel>
    </div>
  );
}