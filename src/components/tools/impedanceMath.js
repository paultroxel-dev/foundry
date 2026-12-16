const thicknessCorrection = (w, h, t) => {
  if (!(t > 0)) return 0;
  const tw = t / Math.max(w, 1e-4);
  const th = t / Math.max(h, 1e-4);
  return (t / Math.PI) * Math.log((4 * Math.E) / Math.sqrt(th * th + (1 / (Math.PI * (tw + 1.1))) ** 2));
};

/** Hammerstad microstrip, with the copper-thickness widening folded into the effective width. */
export function microstrip({ w, h, t = 0.035, er = 4.2 }) {
  const we = Math.max(w, 1e-4) + Math.max(thicknessCorrection(w, h, t), 0);
  const u = we / h;
  const eeff = (er + 1) / 2 + ((er - 1) / 2) * (1 / Math.sqrt(1 + 12 / u) + (u < 1 ? 0.04 * (1 - u) ** 2 : 0));
  const z0 =
    u < 1
      ? (60 / Math.sqrt(eeff)) * Math.log(8 / u + u / 4)
      : (120 * Math.PI) / (Math.sqrt(eeff) * (u + 1.393 + 0.667 * Math.log(u + 1.444)));
  return { z0, eeff, u };
}

/** Symmetric stripline between two planes, spacing b. */
export function stripline({ w, b, t = 0.035, er = 4.2 }) {
  const z0 = (60 / Math.sqrt(er)) * Math.log((4 * b) / (0.67 * Math.PI * w * (0.8 + t / w)));
  return { z0, eeff: er, u: w / b };
}

const withLine = (z0, eeff) => {
  const delay = 3.3356 * Math.sqrt(eeff);
  return { z0, eeff, delay, cap: delay / z0, ind: z0 * delay };
};

export function impedance(mode, params) {
  const warnings = [];
  if (mode === "stripline") {
    const { z0, eeff, u } = stripline(params);
    if (u > 0.35) warnings.push("width is over 0.35 × the plane spacing, where this formula loses accuracy");
    if (params.er < 1 || params.er > 15) warnings.push("εr outside the 1–15 range these equations are fitted to");
    return { ...withLine(z0, eeff), ratio: u, warnings };
  }
  const { z0, eeff, u } = microstrip(params);
  if (u < 0.1 || u > 3) warnings.push("width/height is outside 0.1–3, where this formula loses accuracy");
  if (params.er < 1 || params.er > 15) warnings.push("εr outside the 1–15 range these equations are fitted to");
  if (mode === "differential") {
    const zdiff = 2 * z0 * (1 - 0.48 * Math.exp((-0.96 * params.s) / params.h));
    return { ...withLine(z0, eeff), zdiff, ratio: u, warnings };
  }
  return { ...withLine(z0, eeff), ratio: u, warnings };
}

/** Bisect the width that lands on the target impedance. Z0 falls as the trace widens. */
export function solveWidth(mode, params, target) {
  let high = mode === "stripline" ? 3 * params.b : 20 * params.h;
  let low = mode === "stripline" ? 0.005 * params.b : 0.02 * params.h;
  let best = low;
  for (let i = 0; i < 60; i += 1) {
    const mid = (low + high) / 2;
    const value = impedance(mode, { ...params, w: mid });
    const measured = mode === "differential" ? value.zdiff : value.z0;
    if (measured > target) low = mid;
    else high = mid;
    best = mid;
  }
  return Number(best.toFixed(4));
}