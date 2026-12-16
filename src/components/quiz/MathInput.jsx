import { useRef } from "react";
import { prettyMath } from "@/lib/quiz";
import { cn } from "@/lib/utils";

const KEYS = [
  { label: "x²", insert: "^2", title: "square" },
  { label: "xⁿ", insert: "^", title: "power" },
  { label: "√", insert: "sqrt()", title: "square root" },
  { label: "π", insert: "pi", title: "pi" },
  { label: "θ", insert: "theta", title: "theta" },
  { label: "μ", insert: "mu", title: "micro" },
  { label: "Ω", insert: "ohm", title: "ohm" },
  { label: "λ", insert: "lambda", title: "lambda" },
  { label: "×", insert: "*", title: "times" },
  { label: "÷", insert: "/", title: "divide" },
  { label: "≤", insert: "<=", title: "less or equal" },
  { label: "≥", insert: ">=", title: "greater or equal" },
  { label: "( )", insert: "()", title: "parentheses" },
  { label: "10⁻³", insert: "1e-3", title: "scientific notation" },
];

/**
 * A math entry field: plain text or LaTeX both work, a symbol pad writes the
 * common ones, and the preview shows how the grader reads what you typed.
 */
export default function MathInput({
  value,
  onChange,
  onSubmit,
  disabled = false,
  placeholder = "your answer — 4.7, 1/2, 3*10^4, sqrt(2), or a sentence",
  label = "your answer",
}) {
  const ref = useRef(null);

  const insert = (token) => {
    const el = ref.current;
    const text = value || "";
    if (!el) {
      onChange(text + token);
      return;
    }
    const start = el.selectionStart ?? text.length;
    const end = el.selectionEnd ?? start;
    const next = text.slice(0, start) + token + text.slice(end);
    onChange(next);
    const caret = start + token.length - (token.endsWith("()") ? 1 : 0);
    requestAnimationFrame(() => {
      if (!ref.current) return;
      ref.current.focus();
      ref.current.setSelectionRange(caret, caret);
    });
  };

  return (
    <div className="min-w-0">
      <div className="relative">
        <input
          ref={ref}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && onSubmit) {
              e.preventDefault();
              onSubmit();
            }
          }}
          disabled={disabled}
          spellCheck={false}
          autoComplete="off"
          aria-label={label}
          placeholder={placeholder}
          className={cn(
            "w-full rounded-xl border border-white/[0.12] bg-[#07080c] px-4 py-3 font-mono text-[14px] text-foreground outline-none transition-colors",
            "placeholder:font-body placeholder:text-[12.5px] placeholder:text-white/25",
            "focus:border-mint/50 focus:ring-2 focus:ring-mint/15",
            disabled && "opacity-60"
          )}
        />
        {value ? (
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center font-body text-[13px] text-mint/80">
            {prettyMath(value)}
          </span>
        ) : null}
      </div>

      <div className="mt-2 flex flex-wrap gap-1">
        {KEYS.map((k) => (
          <button
            key={k.label}
            type="button"
            onClick={() => insert(k.insert)}
            disabled={disabled}
            title={k.title}
            className="rounded-md border border-white/[0.09] bg-white/[0.03] px-2 py-1 font-mono text-[11px] text-white/55 transition-colors hover:border-mint/35 hover:text-mint disabled:opacity-40"
          >
            {k.label}
          </button>
        ))}
      </div>

      <p className="mt-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/20">
        graded on value, not formatting
      </p>
    </div>
  );
}