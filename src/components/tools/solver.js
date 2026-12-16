// A small linear circuit solver. Modified nodal analysis for the DC operating
// point, and backward-Euler companion models for the time domain, so the scope
// shows a real response rather than a drawing. Only linear parts (R, C, L, V, I)
// are stamped, which keeps every answer exact and instant.

const EPS = 1e-14;

function solveLinear(A, b) {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
    }
    if (Math.abs(M[pivot][col]) < EPS) return null;
    if (pivot !== col) {
      const held = M[col];
      M[col] = M[pivot];
      M[pivot] = held;
    }
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = M[r][col] / M[col][col];
      if (!factor) continue;
      for (let c = col; c <= n; c++) M[r][c] -= factor * M[col][c];
    }
  }
  return M.map((row, i) => row[n] / row[i]);
}

/** What a source puts out at time t: flat, sine, or square. */
export function sourceValue(part, t = 0) {
  const amp = Number(part.value) || 0;
  const offset = Number(part.offset) || 0;
  const omega = 2 * Math.PI * (Number(part.freq) || 0) * t;
  if (part.wave === "sine") return offset + amp * Math.sin(omega);
  if (part.wave === "square") return offset + amp * (Math.sin(omega) >= 0 ? 1 : -1);
  return amp;
}

function analyse(parts, { t = 0, dt = 0, prev } = {}) {
  const ground = new Set();
  for (const p of parts) {
    if (p.type === "GND") {
      ground.add(p.a);
      ground.add(p.b);
    }
  }

  const index = new Map();
  let count = 1;
  const idx = (coord) => {
    if (!coord) return 0;
    if (ground.has(coord)) return 0;
    if (!index.has(coord)) index.set(coord, count++);
    return index.get(coord);
  };

  const usable = parts.filter((p) => p.type !== "GND" && p.a && p.b && p.a !== p.b);
  for (const p of usable) {
    idx(p.a);
    idx(p.b);
  }

  if (!usable.length) return { ok: false, error: "Add a source and a ground to get a reading." };
  if (count === 1) return { ok: false, error: "Everything is grounded, so there is nothing to solve." };

  const sources = usable.filter((p) => p.type === "V" || (p.type === "L" && !dt));
  const size = count - 1 + sources.length;
  const A = Array.from({ length: size }, () => new Array(size).fill(0));
  const z = new Array(size).fill(0);

  // A trace of conductance to ground on every node (100 MΩ) keeps a part that is
  // drawn but not yet wired from making the whole circuit unsolvable.
  for (let i = 1; i < count; i++) A[i - 1][i - 1] += 1e-8;

  const conductance = (a, b, g) => {
    if (a) A[a - 1][a - 1] += g;
    if (b) A[b - 1][b - 1] += g;
    if (a && b) {
      A[a - 1][b - 1] -= g;
      A[b - 1][a - 1] -= g;
    }
  };
  const inject = (a, value) => {
    if (a) z[a - 1] += value;
  };

  for (const p of usable) {
    const a = idx(p.a);
    const b = idx(p.b);
    const value = Number(p.value) || 0;
    if (p.type === "R") {
      if (value > 0) conductance(a, b, 1 / value);
    } else if (p.type === "C" && dt > 0) {
      if (value > 0) {
        const g = value / dt;
        const held = g * (prev?.v?.[p.id] || 0);
        conductance(a, b, g);
        inject(a, held);
        inject(b, -held);
      }
    } else if (p.type === "L" && dt > 0) {
      if (value > 0) {
        const g = dt / value;
        const held = prev?.i?.[p.id] || 0;
        conductance(a, b, g);
        inject(a, -held);
        inject(b, held);
      }
    } else if (p.type === "I") {
      inject(a, -value);
      inject(b, value);
    }
  }

  sources.forEach((p, k) => {
    const a = idx(p.a);
    const b = idx(p.b);
    const row = count - 1 + k;
    if (a) {
      A[a - 1][row] += 1;
      A[row][a - 1] += 1;
    }
    if (b) {
      A[b - 1][row] -= 1;
      A[row][b - 1] -= 1;
    }
    z[row] = p.type === "L" ? 0 : sourceValue(p, t);
  });

  const x = solveLinear(A, z);
  if (!x) {
    return { ok: false, error: "No unique solution: look for a floating node or a source shorted out." };
  }

  const volts = (a) => (a ? x[a - 1] : 0);
  const nodes = [{ coord: null, name: "GND", volts: 0 }];
  for (const [coord, i] of index) nodes.push({ coord, name: `N${i}`, volts: x[i - 1] });

  const currents = {};
  sources.forEach((p, k) => {
    currents[p.id] = x[count - 1 + k];
  });
  for (const p of usable) {
    const a = idx(p.a);
    const b = idx(p.b);
    const value = Number(p.value) || 0;
    if (p.type === "R" && value > 0) currents[p.id] = (volts(a) - volts(b)) / value;
    else if (p.type === "C") {
      currents[p.id] = dt > 0 ? (value / dt) * (volts(a) - volts(b) - (prev?.v?.[p.id] || 0)) : 0;
    } else if (p.type === "L" && dt > 0) {
      currents[p.id] = (prev?.i?.[p.id] || 0) + (dt / value) * (volts(a) - volts(b));
    } else if (p.type === "I") currents[p.id] = value;
  }

  const state = { v: {}, i: {} };
  for (const p of usable) {
    const a = idx(p.a);
    const b = idx(p.b);
    if (p.type === "C") state.v[p.id] = volts(a) - volts(b);
    if (p.type === "L") state.i[p.id] = currents[p.id];
  }

  return { ok: true, nodes, currents, state };
}

/** The DC operating point: node voltages and the current in every part. */
export function solveDC(parts) {
  const result = analyse(parts);
  if (!result.ok) return { ok: false, error: result.error, nodes: [], currents: {}, volts: {} };
  const volts = {};
  for (const node of result.nodes) if (node.coord) volts[node.coord] = node.volts;
  return { ok: true, nodes: result.nodes, currents: result.currents, volts };
}

/** The time-domain run the scope draws, from a cold start. */
export function solveTransient(parts, { duration = 0.01, steps = 400 } = {}) {
  const dt = duration / steps;
  let prev = { v: {}, i: {} };
  let series = null;
  const t = [];

  for (let k = 1; k <= steps; k++) {
    const now = k * dt;
    const result = analyse(parts, { t: now, dt, prev });
    if (!result.ok) return { ok: false, error: result.error, t: [], series: [] };
    if (!series) {
      series = result.nodes
        .filter((n) => n.coord)
        .map((n) => ({ coord: n.coord, name: n.name, values: [] }));
    }
    for (const s of series) {
      const node = result.nodes.find((n) => n.coord === s.coord);
      s.values.push(node ? node.volts : 0);
    }
    t.push(now);
    prev = result.state;
  }

  return { ok: true, t, series };
}