// Grading for quiz answers. Multiple choice is exact; written answers are
// judged on meaning, not formatting: case, spacing, LaTeX vs plain text,
// fractions vs decimals, and word order in a conceptual answer all pass.

const UNICODE = [
  [/[−–—]/g, "-"],
  [/[×·⋅∙]/g, "*"],
  [/÷/g, "/"],
  [/√/g, "sqrt"],
  [/π/g, "pi"],
  [/θ/g, "theta"],
  [/λ/g, "lambda"],
  [/μ/g, "mu"],
  [/Ω/g, "ohm"],
  [/≤/g, "<="],
  [/≥/g, ">="],
  [/≠/g, "!="],
  [/²/g, "^2"],
  [/³/g, "^3"],
  [/⁴/g, "^4"],
  [/⁻¹/g, "^-1"],
  [/⁻/g, "^-"],
  [/[’‘]/g, "'"],
  [/[“”]/g, '"'],
  [/\u00a0/g, " "],
];

/** Plain, comparable form of an answer: no case, spaces, LaTeX or decoration. */
export function normalizeAnswer(input) {
  let s = String(input ?? "");
  for (const [re, to] of UNICODE) s = s.replace(re, to);
  s = s.replace(/\\left|\\right|\\displaystyle|\\,|\\!|\\;|\\quad|\\ /g, "");
  for (let i = 0; i < 4; i++) {
    s = s
      .replace(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, "(($1)/($2))")
      .replace(/\\sqrt\s*\{([^{}]*)\}/g, "sqrt($1)");
  }
  s = s
    .replace(/\\cdot|\\times|\\ast/g, "*")
    .replace(/\\div/g, "/")
    .replace(/\\[a-zA-Z]+/g, (m) => m.slice(1))
    .replace(/\{/g, "(")
    .replace(/\}/g, ")")
    .replace(/\$/g, "")
    .toLowerCase()
    .replace(/\*\*/g, "^")
    .replace(/\s+/g, "")
    .replace(/,/g, "")
    .replace(/[.。]+$/g, "");
  return s;
}

function stripUnits(text, units = []) {
  let s = String(text ?? "");
  const list = [...units].sort((a, b) => b.length - a.length);
  for (const u of list) {
    const escaped = u.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`\\s*${escaped}\\s*$`, "i");
    if (re.test(s)) {
      s = s.replace(re, "");
      break;
    }
  }
  return s;
}

const CONSTANTS = { pi: Math.PI, e: Math.E };
const FUNCTIONS = {
  sqrt: Math.sqrt,
  abs: Math.abs,
  ln: Math.log,
  log: Math.log10,
  exp: Math.exp,
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
};

function tokenize(s) {
  const out = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/[0-9.]/.test(c)) {
      let j = i;
      while (j < s.length && /[0-9.]/.test(s[j])) j++;
      const value = parseFloat(s.slice(i, j));
      if (!Number.isFinite(value)) return null;
      out.push({ t: "num", v: value });
      i = j;
      continue;
    }
    if (/[a-z]/.test(c)) {
      let j = i;
      while (j < s.length && /[a-z0-9_]/.test(s[j])) j++;
      out.push({ t: "id", v: s.slice(i, j) });
      i = j;
      continue;
    }
    if ("+-*/^()".includes(c)) {
      out.push({ t: c });
      i++;
      continue;
    }
    return null;
  }
  return out;
}

/** Evaluate a small arithmetic expression. Returns null when it is not one. */
export function toNumber(input) {
  const tokens = tokenize(normalizeAnswer(input));
  if (!tokens || !tokens.length) return null;
  let pos = 0;
  const peek = () => tokens[pos];

  function expr() {
    let v = term();
    while (peek() && (peek().t === "+" || peek().t === "-")) {
      const op = tokens[pos++].t;
      const r = term();
      if (v == null || r == null) return null;
      v = op === "+" ? v + r : v - r;
    }
    return v;
  }

  function term() {
    let v = unary();
    while (peek()) {
      const tk = peek();
      if (tk.t === "*" || tk.t === "/") {
        pos++;
        const r = unary();
        if (v == null || r == null) return null;
        v = tk.t === "*" ? v * r : v / r;
      } else if (tk.t === "num" || tk.t === "id" || tk.t === "(") {
        const r = unary();
        if (v == null || r == null) return null;
        v = v * r;
      } else break;
    }
    return v;
  }

  function unary() {
    if (peek() && peek().t === "-") {
      pos++;
      const v = unary();
      return v == null ? null : -v;
    }
    if (peek() && peek().t === "+") {
      pos++;
      return unary();
    }
    return power();
  }

  function power() {
    const base = primary();
    if (peek() && peek().t === "^") {
      pos++;
      const ex = unary();
      if (base == null || ex == null) return null;
      return Math.pow(base, ex);
    }
    return base;
  }

  function primary() {
    const tk = peek();
    if (!tk) return null;
    if (tk.t === "num") {
      pos++;
      return tk.v;
    }
    if (tk.t === "(") {
      pos++;
      const v = expr();
      if (peek() && peek().t === ")") pos++;
      return v;
    }
    if (tk.t === "id") {
      pos++;
      const name = tk.v;
      if (peek() && peek().t === "(") {
        pos++;
        const arg = expr();
        if (peek() && peek().t === ")") pos++;
        const fn = FUNCTIONS[name];
        return fn && arg != null ? fn(arg) : null;
      }
      return name in CONSTANTS ? CONSTANTS[name] : null;
    }
    return null;
  }

  const value = expr();
  if (pos !== tokens.length) return null;
  return Number.isFinite(value) ? value : null;
}

export function numbersClose(a, b, tolerance = 0.005) {
  if (a == null || b == null) return false;
  const diff = Math.abs(a - b);
  const scale = Math.max(Math.abs(a), Math.abs(b), 1e-9);
  return diff <= Math.max(1e-9, tolerance * scale);
}

const STOP = new Set(
  "a an the of is are was were be been being to it its in into on at by for from with without and or if then than that this these those as such so do does did not no can could should would will may might must you your we our they their he she his her there here about over under between within each every any all both more most less least very much many few also just only because while when where which who whom whose what how why".split(
    " "
  )
);

function stem(word) {
  if (word.length <= 4) return word;
  return word.replace(/(ing|ed|es|s)$/, "");
}

function contentTokens(text) {
  return String(text ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]+/g, " ")
    .split(/\s+/)
    .filter((t) => t && !STOP.has(t))
    .map(stem);
}

/** Conceptual match: every key idea of an accepted phrase appears in the answer. */
export function conceptMatch(response, accepted) {
  const answer = new Set(contentTokens(response));
  const key = contentTokens(accepted);
  if (key.length < 2 || answer.size < 2) return false;
  return key.every((t) => answer.has(t));
}

/**
 * Grade one answer.
 * q.kind: "mc" | "written" | "numeric"
 * q.accepted: list of correct forms (numbers, expressions or a key phrase)
 * q.units: unit spellings stripped before comparing ("mA", "kΩ", "V")
 * q.tolerance: relative tolerance for numeric answers (default 0.5%)
 */
export function gradeAnswer(q, raw) {
  const value = raw == null ? "" : String(raw);
  if (q.kind === "mc") {
    return { correct: value === q.answer, mode: "choice" };
  }
  const cleaned = stripUnits(value, q.units);
  const norm = normalizeAnswer(cleaned);
  if (!norm) return { correct: false, mode: "empty" };

  const accepted = q.accepted || [];
  for (const a of accepted) {
    if (norm === normalizeAnswer(a)) return { correct: true, mode: "exact" };
  }

  const numeric = toNumber(cleaned);
  if (numeric != null) {
    for (const a of accepted) {
      const target = toNumber(a);
      if (target != null && numbersClose(numeric, target, q.tolerance ?? 0.005)) {
        return { correct: true, mode: "numeric" };
      }
    }
  }

  if (q.kind !== "numeric") {
    for (const a of accepted) {
      if (conceptMatch(value, a)) return { correct: true, mode: "concept" };
    }
  }

  return { correct: false, mode: "miss" };
}

const SUPER = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻" };

/** Display form for the live preview: math glyphs, not a full typesetter. */
export function prettyMath(text) {
  return String(text ?? "")
    .replace(/\b sqrt\s*\(/gi, "√(")
    .replace(/\bpi\b/gi, "π")
    .replace(/\btheta\b/gi, "θ")
    .replace(/\blambda\b/gi, "λ")
    .replace(/\bmu\b/gi, "μ")
    .replace(/\bohm\b/gi, "Ω")
    .replace(/\bomega\b/gi, "ω")
    .replace(/\*/g, "×")
    .replace(/<=/g, "≤")
    .replace(/>=/g, "≥")
    .replace(/\^(-?\d+)/g, (_, digits) =>
      digits
        .split("")
        .map((d) => SUPER[d] || d)
        .join("")
    )
    .replace(/(?<=\d)-(?=\d)/g, "−");
}