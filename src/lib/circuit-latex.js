const MATH_BLOCK = /(\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$\$[\s\S]*?\$\$|\$[^$\n]+?\$)/g;
/** A fragment that is unmistakably TeX: a command, or a subscript/superscript. */
const FRAGMENT = /[^\s,;:()]*?(?:\\[a-zA-Z]+|[_^](?:\{[^}]*\}|[A-Za-z0-9]))[^\s,;:]*/g;
const EQUATION = /^[^.!?]*=[^.!?]*$/;

/** Wrap only the math fragments of a sentence, so its spaces and words survive. */
function wrapProse(line) {
  return line.replace(FRAGMENT, (token) => {
    const trailing = token.match(/[.,;:]+$/)?.[0] || "";
    const body = trailing ? token.slice(0, -trailing.length) : token;
    return body ? `\\(${body}\\)${trailing}` : token;
  });
}

/** A line with no sentence in it is an equation; anything longer is prose. */
function wrapLine(line) {
  const trimmed = line.trim();
  if (!trimmed) return line;
  const words = trimmed.split(/\s+/);
  if (words.length <= 8 && EQUATION.test(trimmed) && /\\[a-zA-Z]|[_^]/.test(trimmed)) return `\\(${trimmed}\\)`;
  return wrapProse(line);
}

/** Some answers omit delimiters around otherwise-valid TeX, especially in notes. */
export function normalizeCircuitLatex(value) {
  return String(value ?? "").split(MATH_BLOCK).map((part, index) => {
    if (index % 2) return part;
    return part.split("\n").map(wrapLine).join("\n");
  }).join("");
}