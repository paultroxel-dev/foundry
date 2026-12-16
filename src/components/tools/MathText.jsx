import { useEffect, useRef, useState } from "react";
import { typesetCircuitMath } from "@/lib/math-typesetting";
import { normalizeCircuitLatex } from "@/lib/circuit-latex";

export default function MathText({ children, className = "", inline = false }) {
  const ref = useRef(null);
  const text = normalizeCircuitLatex(children);
  const [status, setStatus] = useState("ready");
  const hasMath = /\\[([]|\$/.test(text);
  useEffect(() => {
    if (!hasMath) return;
    const node = ref.current;
    let current = true;
    setStatus("loading");
    node.textContent = text;
    typesetCircuitMath(node, () => current).then(() => { if (current) setStatus("ready"); }, () => { if (current) setStatus("error"); });
    return () => { current = false; window.MathJax?.typesetClear?.([node]); };
  }, [text, hasMath]);
  const Tag = inline ? "span" : "div";
  return (
    <Tag key={text} ref={ref} className={`circuit-math ${className}`} data-math-state={status} aria-busy={status === "loading"}>
      {text}
      {status === "error" && <span className="ml-2 text-destructive">Equation rendering unavailable.</span>}
    </Tag>
  );
}