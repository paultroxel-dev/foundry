/** Three spec sheets, a bin of parts, and the arithmetic that says no. */

export const PUZZLES = [
  {
    id: "buck",
    title: "3.3 V from 12 V",
    spec: ["12 V in", "3.3 V out at 500 mA", "under 40 mV of ripple", "no heatsink"],
    brief:
      "A 12 V wall supply feeds a sensor board. Pick a regulator, an inductor and an output capacitor that hold the spec at 500 mA.",
    slots: [
      { id: "reg", label: "regulator" },
      { id: "ind", label: "inductor" },
      { id: "cap", label: "output cap" },
    ],
    bin: [
      { id: "buck1", slot: "reg", label: "Buck, 1 A, 300 kHz", data: { kind: "buck", i: 1, f: 300e3 } },
      { id: "ldo3", slot: "reg", label: "LDO, 300 mA", data: { kind: "ldo", i: 0.3 } },
      { id: "buckmod", slot: "reg", label: "Buck module, 2 A, 500 kHz", data: { kind: "buck", i: 2, f: 500e3 } },
      { id: "l4u7", slot: "ind", label: "4.7 µH, 2 A", data: { l: 4.7e-6, i: 2 } },
      { id: "l22u", slot: "ind", label: "22 µH, 1 A", data: { l: 22e-6, i: 1 } },
      { id: "c22", slot: "cap", label: "22 µF ceramic, 5 mΩ", data: { c: 22e-6, esr: 0.005 } },
      { id: "c100", slot: "cap", label: "100 µF electrolytic, 200 mΩ", data: { c: 100e-6, esr: 0.2 } },
      { id: "c10", slot: "cap", label: "10 µF ceramic, 8 mΩ", data: { c: 10e-6, esr: 0.008 } },
    ],
    evaluate(picked) {
      const { reg, ind, cap } = picked;
      if (!reg) return { pass: false, reasons: [{ ok: false, text: "Pick a regulator to start." }], metrics: [] };
      if (reg.data.kind === "ldo") {
        const heat = (12 - 3.3) * 0.5;
        return {
          pass: false,
          metrics: [
            { label: "heat", value: `${heat.toFixed(1)} W` },
            { label: "ripple", value: "clean" },
          ],
          reasons: [
            { ok: false, text: `An LDO burns the difference: ${heat.toFixed(1)} W in a part with no heatsink.` },
            { ok: false, text: `Its ${Math.round(reg.data.i * 1000)} mA rating is under the 500 mA the load wants.` },
          ],
        };
      }
      const reasons = [];
      const f = reg.data.f;
      if (!ind) reasons.push({ ok: false, text: "A buck needs an inductor: pick one." });
      if (!cap) reasons.push({ ok: false, text: "A buck needs an output capacitor: pick one." });
      let ripple = null;
      let dI = null;
      if (ind && cap) {
        dI = ((12 - 3.3) * 3.3) / (12 * f * ind.data.l);
        ripple = dI * cap.data.esr + dI / (8 * f * cap.data.c);
        reasons.push({ ok: dI <= 0.6, text: `Inductor ripple ${dI.toFixed(2)} A peak to peak (keep under 0.6 A).` });
        reasons.push({ ok: ripple <= 0.04, text: `Output ripple ${(ripple * 1000).toFixed(1)} mV against a 40 mV spec.` });
        if (ind.data.i < 1) reasons.push({ ok: false, text: `That inductor is rated ${ind.data.i} A, under the 1 A peak.` });
        if (reg.data.i < 0.5) reasons.push({ ok: false, text: "The regulator cannot supply 500 mA." });
      }
      return {
        pass: reasons.length > 0 && reasons.every((r) => r.ok),
        reasons,
        metrics: [
          { label: "ripple", value: ripple === null ? "—" : `${(ripple * 1000).toFixed(0)} mV` },
          { label: "switch loss", value: "~0.3 W" },
        ],
      };
    },
  },
  {
    id: "led",
    title: "A 12 V indicator",
    spec: ["12 V nominal, 14 V worst case", "12 to 18 mA through the LED", "under 20 mA at 14 V", "one resistor, one LED"],
    brief:
      "A panel indicator on a 12 V system that can sit at 14 V while charging. Pick the resistor and the LED so the current stays in the window.",
    slots: [
      { id: "res", label: "series resistor" },
      { id: "led", label: "led" },
    ],
    bin: [
      { id: "r220", slot: "res", label: "220 Ω", data: { r: 220 } },
      { id: "r680", slot: "res", label: "680 Ω", data: { r: 680 } },
      { id: "r1k", slot: "res", label: "1 kΩ", data: { r: 1000 } },
      { id: "r2k2", slot: "res", label: "2.2 kΩ", data: { r: 2200 } },
      { id: "red", slot: "led", label: "Red, 2.0 V", data: { vf: 2.0 } },
      { id: "green", slot: "led", label: "Green, 2.1 V", data: { vf: 2.1 } },
      { id: "blue", slot: "led", label: "Blue, 3.2 V", data: { vf: 3.2 } },
    ],
    evaluate(picked) {
      const { res, led } = picked;
      if (!res || !led) {
        return { pass: false, reasons: [{ ok: false, text: "Pick a resistor and an LED." }], metrics: [] };
      }
      const i12 = (12 - led.data.vf) / res.data.r;
      const i14 = (14 - led.data.vf) / res.data.r;
      const reasons = [
        { ok: i12 >= 0.012 && i12 <= 0.018, text: `At 12 V: ${(i12 * 1000).toFixed(1)} mA (want 12 to 18).` },
        { ok: i14 < 0.02, text: `At 14 V: ${(i14 * 1000).toFixed(1)} mA (must stay under 20).` },
      ];
      return {
        pass: reasons.every((r) => r.ok),
        reasons,
        metrics: [
          { label: "at 12 V", value: `${(i12 * 1000).toFixed(1)} mA` },
          { label: "at 14 V", value: `${(i14 * 1000).toFixed(1)} mA` },
        ],
      };
    },
  },
  {
    id: "reset",
    title: "A reset that waits",
    spec: ["3.3 V logic", "reset held at least 10 ms after power-up", "released within 400 ms of a press", "one resistor, one capacitor"],
    brief:
      "The MCU needs its reset pin low while the rail settles. Pick the pull-up and the capacitor for an RC delay that is long enough to be safe and short enough to be usable.",
    slots: [
      { id: "res", label: "pull-up" },
      { id: "cap", label: "capacitor" },
    ],
    bin: [
      { id: "r10k", slot: "res", label: "10 kΩ", data: { r: 10e3 } },
      { id: "r47k", slot: "res", label: "47 kΩ", data: { r: 47e3 } },
      { id: "r100k", slot: "res", label: "100 kΩ", data: { r: 100e3 } },
      { id: "r1m", slot: "res", label: "1 MΩ", data: { r: 1e6 } },
      { id: "c100n", slot: "cap", label: "100 nF", data: { c: 100e-9 } },
      { id: "c470n", slot: "cap", label: "470 nF", data: { c: 470e-9 } },
      { id: "c1u", slot: "cap", label: "1 µF", data: { c: 1e-6 } },
      { id: "c10u", slot: "cap", label: "10 µF", data: { c: 10e-6 } },
    ],
    evaluate(picked) {
      const { res, cap } = picked;
      if (!res || !cap) {
        return { pass: false, reasons: [{ ok: false, text: "Pick a resistor and a capacitor." }], metrics: [] };
      }
      const tau = res.data.r * cap.data.c;
      const hold = -Math.log(0.7) * tau;
      const recovery = 5 * tau;
      const reasons = [
        { ok: hold >= 0.01, text: `Held low for ${(hold * 1000).toFixed(1)} ms (needs 10 ms).` },
        { ok: recovery <= 0.4, text: `Recovers in ${(recovery * 1000).toFixed(0)} ms (limit 400 ms).` },
      ];
      return {
        pass: reasons.every((r) => r.ok),
        reasons,
        metrics: [
          { label: "time constant", value: `${(tau * 1000).toFixed(0)} ms` },
          { label: "hold", value: `${(hold * 1000).toFixed(0)} ms` },
        ],
      };
    },
  },
];

export const partOf = (puzzle, id) => puzzle.bin.find((part) => part.id === id) || null;