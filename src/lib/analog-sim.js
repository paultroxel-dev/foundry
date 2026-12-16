/**
 * The analog bench's maths: a real transfer function for the AC sweep, and a
 * real integrator for the time domain. Nothing here is a lookup table.
 */

export const TOPOLOGIES = [
  { id: "lp", label: "RC low-pass", note: "output taken across the capacitor" },
  { id: "hp", label: "RC high-pass", note: "output taken across the resistor" },
  { id: "rlc", label: "series RLC", note: "output taken across the capacitor" },
];

/** Cutoff, natural frequency and damping for the current part values. */
export function characteristic({ topology, R, C, L }) {
  const tau = R * C;
  const fc = 1 / (2 * Math.PI * tau);
  if (topology !== "rlc") return { tau, fc, f0: null, q: null, zeta: null };

  const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C));
  const q = (1 / R) * Math.sqrt(L / C);
  return { tau, fc, f0, q, zeta: 1 / (2 * q) };
}

/** H(jw) as a complex number, for one frequency. */
export function transfer({ topology, R, C, L, f }) {
  const w = 2 * Math.PI * f;
  const x = w * R * C;
  let re;
  let im;

  if (topology === "hp") {
    const d = 1 + x * x;
    re = (x * x) / d;
    im = x / d;
  } else if (topology === "rlc") {
    const a = 1 - w * w * L * C;
    const b = w * R * C;
    const d = a * a + b * b;
    re = a / d;
    im = -b / d;
  } else {
    const d = 1 + x * x;
    re = 1 / d;
    im = -x / d;
  }

  const mag = Math.sqrt(re * re + im * im);
  return {
    re,
    im,
    mag,
    db: 20 * Math.log10(Math.max(mag, 1e-9)),
    phase: (Math.atan2(im, re) * 180) / Math.PI,
  };
}

/** Magnitude and phase across a decade-wide sweep, for the Bode plot. */
export function acSweep({ topology, R, C, L, fMin = 10, fMax = 1e7, points = 160 }) {
  const out = [];
  for (let i = 0; i <= points; i++) {
    const f = fMin * Math.pow(fMax / fMin, i / points);
    out.push({ f, ...transfer({ topology, R, C, L, f }) });
  }
  return out;
}

const stepInput = () => 1;
const squareInput = (freq) => (t) => ((t * freq) % 1 < 0.5 ? 1 : 0);

/**
 * Integrates the circuit with RK4 and returns the traces. The output is
 * whatever the bench would put a probe on, not an idealised formula.
 */
export function simulate({ topology, R, C, L, source = "step", driveFreq = 1000, samples = 420 }) {
  const { tau, f0 } = characteristic({ topology, R, C, L });
  const ring = topology === "rlc" ? (2 * L) / R : tau;

  let duration;
  if (source === "step") {
    duration = topology === "rlc" ? Math.min(6 * Math.max(tau, ring), 40 / f0) : 6 * tau;
  } else {
    // Six cycles, so the last one has settled and can be measured honestly.
    duration = 6 / driveFreq;
  }
  duration = Math.max(duration, 1e-9);

  const vin = source === "step" ? stepInput : squareInput(driveFreq);
  const output = (vc, il, input) =>
    topology === "hp" ? input - vc : vc;

  // state: [v_capacitor, i_inductor]
  const deriv = (state, input) => {
    const [vc, il] = state;
    if (topology === "rlc") return [il / C, (input - vc - il * R) / L];
    return [(input - vc) / (R * C), 0];
  };

  const t = [];
  const vinTrace = [];
  const voutTrace = [];

  const dt = duration / (samples - 1);
  const sub = 12;
  let state = [0, 0];

  for (let i = 0; i < samples; i++) {
    const time = i * dt;
    const input = vin(time);
    t.push(time);
    vinTrace.push(input);
    voutTrace.push(output(state[0], state[1], input));

    const h = dt / sub;
    for (let s = 0; s < sub; s++) {
      const local = time + s * h;
      const u0 = vin(local);
      const u1 = vin(local + h / 2);
      const u2 = vin(local + h);

      const k1 = deriv(state, u0);
      const k2 = deriv([state[0] + (h / 2) * k1[0], state[1] + (h / 2) * k1[1]], u1);
      const k3 = deriv([state[0] + (h / 2) * k2[0], state[1] + (h / 2) * k2[1]], u1);
      const k4 = deriv([state[0] + h * k3[0], state[1] + h * k3[1]], u2);

      state = [
        state[0] + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
        state[1] + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
      ];
    }
  }

  return { t, vin: vinTrace, vout: voutTrace, duration };
}

/** The numbers an engineer would read off the screen. */
export function measureStep({ t, vout }) {
  const tail = vout.slice(-Math.max(4, Math.round(vout.length * 0.05)));
  const finalValue = tail.reduce((a, b) => a + b, 0) / tail.length;
  if (Math.abs(finalValue) < 1e-9) return { finalValue, riseTime: null, overshoot: 0, settleTime: null };

  const peak = Math.max(...vout);
  const overshoot = Math.max(0, ((peak - finalValue) / Math.abs(finalValue)) * 100);

  const at = (fraction) => {
    const target = finalValue * fraction;
    for (let i = 1; i < vout.length; i++) {
      if (vout[i] >= target) {
        const span = vout[i] - vout[i - 1] || 1e-12;
        return t[i - 1] + ((target - vout[i - 1]) / span) * (t[i] - t[i - 1]);
      }
    }
    return null;
  };

  const t10 = at(0.1);
  const t90 = at(0.9);
  const riseTime = t10 != null && t90 != null ? t90 - t10 : null;

  let settleTime = t[t.length - 1];
  for (let i = vout.length - 1; i >= 0; i--) {
    if (Math.abs(vout[i] - finalValue) > 0.02 * Math.abs(finalValue)) {
      settleTime = i + 1 < t.length ? t[i + 1] : t[i];
      break;
    }
    settleTime = 0;
  }

  return { finalValue, peak, overshoot, riseTime, settleTime };
}

/** Amplitude and lag of the last complete cycle, for a square drive. */
export function measureSquare({ t, vin, vout }) {
  // Only the last cycle: the earlier ones are still settling.
  const start = Math.floor(t.length * 0.83);
  const window = vout.slice(start);
  const high = Math.max(...window);
  const low = Math.min(...window);
  const mid = (high + low) / 2;

  const rising = (trace, from) => {
    for (let i = from + 1; i < trace.length; i++) {
      if (trace[i - 1] < mid && trace[i] >= mid) return i;
    }
    return -1;
  };

  // The input edge first, then the output's first crossing after it: the lag
  // can then never come out negative, which a naive search does.
  const inIndex = rising(vin, start);
  const outIndex = inIndex >= 0 ? rising(vout, inIndex) : -1;
  const lag = inIndex >= 0 && outIndex > inIndex ? t[outIndex] - t[inIndex] : null;

  return { high, low, amplitude: high - low, lag, mid };
}