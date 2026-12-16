import { useState } from "react";
import { eng } from "@/components/tools/format";
import { Field, Panel, Result } from "@/components/tools/fields";

const TOLERANCE = { F: 1, G: 2, J: 5, K: 10, M: 20 };

function decodeResistor(raw) {
  const text = String(raw || "").trim().toUpperCase();
  if (!text) return null;
  const letter = /^(\d+)([RKM])(\d*)$/.exec(text);
  if (letter) {
    const scale = { R: 1, K: 1e3, M: 1e6 }[letter[2]];
    const value = Number(`${letter[1]}.${letter[3] || 0}`) * scale;
    return { value, kind: "resistor" };
  }
  if (!/^\d{3,4}$/.test(text)) return null;
  const digits = text.slice(0, -1);
  const exponent = Number(text.slice(-1));
  return { value: Number(digits) * Math.pow(10, exponent), kind: "resistor" };
}

function decodeCapacitor(raw) {
  const text = String(raw || "").trim().toUpperCase();
  if (!text) return null;
  const suffix = /^(\d+)([PNU])(\d*)$/.exec(text);
  if (suffix) {
    const scale = { P: 1e-12, N: 1e-9, U: 1e-6 }[suffix[2]];
    return Number(`${suffix[1]}.${suffix[3] || 0}`) * scale;
  }
  if (!/^\d{3}$/.test(text)) return null;
  return Number(text.slice(0, 2)) * Math.pow(10, Number(text.slice(-1))) * 1e-12;
}

function capacitorCode(farads) {
  if (!farads || farads <= 0) return "";
  const picofarads = farads * 1e12;
  const exponent = Math.floor(Math.log10(picofarads));
  let mantissa = Math.round(picofarads / Math.pow(10, exponent - 1));
  if (mantissa >= 100) {
    mantissa = 10;
    return `${mantissa}${exponent}`;
  }
  return `${mantissa}${exponent - 1}`;
}

export default function CodeDecoder() {
  const [smd, setSmd] = useState("472");
  const [cap, setCap] = useState("104");
  const [target, setTarget] = useState(100);

  const resistor = decodeResistor(smd);
  const capacitor = decodeCapacitor(cap);

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Panel kicker="smd resistor" title="The three digits">
        <input
          value={smd}
          onChange={(e) => setSmd(e.target.value)}
          placeholder="472, 4702, 4R7"
          className="w-full rounded-lg border border-white/10 bg-ink/60 px-3 py-2 font-mono text-[14px] uppercase tracking-[0.08em] text-foreground outline-none focus:border-mint/40"
        />
        <div className="mt-3 grid gap-2">
          <Result label="resistance" value={resistor ? eng(resistor.value, "Ω") : "—"} />
          <p className="text-[11.5px] leading-relaxed text-white/35">
            472 is 47 × 10², 4702 is 470 × 10², and 4R7 puts the decimal where the R is.
          </p>
        </div>
      </Panel>

      <Panel kicker="capacitor" title="Picofarads, always">
        <input
          value={cap}
          onChange={(e) => setCap(e.target.value)}
          placeholder="104, 4n7, 22p"
          className="w-full rounded-lg border border-white/10 bg-ink/60 px-3 py-2 font-mono text-[14px] uppercase tracking-[0.08em] text-foreground outline-none focus:border-mint/40"
        />
        <div className="mt-3 grid gap-2">
          <Result label="capacitance" value={capacitor ? eng(capacitor, "F") : "—"} />
          <p className="text-[11.5px] leading-relaxed text-white/35">
            104 is 10 × 10⁴ pF, which is 100 nF, which is 0.1 µF. Same part, three names.
          </p>
        </div>
      </Panel>

      <Panel kicker="reverse" title="Value to code">
        <Field label="capacitance" value={target} step={10} unit="nF" onChange={setTarget} />
        <div className="mt-3 grid gap-2">
          <Result label="marking" value={capacitorCode(target * 1e-9) || "—"} />
          <Result label="in picofarads" value={eng(target * 1e-9 * 1e12, "pF")} />
          <div className="grid grid-cols-2 gap-2">
            <Result label="tolerance J" value="± 5%" />
            <Result label="tolerance K" value="± 10%" />
          </div>
          <p className="text-[11.5px] leading-relaxed text-white/35">
            A trailing letter is the tolerance: F 1%, G 2%, J 5%, K 10%, M 20%. {Object.keys(TOLERANCE).join(" ")} all
            mean the same thing on a resistor and a capacitor.
          </p>
        </div>
      </Panel>
    </div>
  );
}