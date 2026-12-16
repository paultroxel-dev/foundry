import { useRef } from "react";

/** A plain textarea with a line gutter, tab indenting and ctrl/cmd+enter to run. */
export default function JudgeEditor({ value, onChange, onRun, readOnly = false, minHeight = "min-h-[240px]" }) {
  const areaRef = useRef(null);
  const gutterRef = useRef(null);
  const lines = value.split("\n").length;

  const handleKeyDown = (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      onRun?.();
      return;
    }
    if (event.key === "Tab") {
      event.preventDefault();
      const element = event.target;
      const start = element.selectionStart;
      const next = `${value.slice(0, start)}  ${value.slice(element.selectionEnd)}`;
      onChange(next);
      requestAnimationFrame(() => {
        element.selectionStart = start + 2;
        element.selectionEnd = start + 2;
      });
    }
  };

  return (
    <div className="flex overflow-hidden rounded-xl border border-white/[0.08] bg-background">
      <div
        ref={gutterRef}
        aria-hidden="true"
        className="max-h-[460px] select-none overflow-hidden border-r border-white/[0.06] px-2 py-3 text-right font-mono text-[12px] leading-[1.7] text-white/20"
      >
        {Array.from({ length: lines }, (_, index) => (
          <div key={index}>{index + 1}</div>
        ))}
      </div>
      <textarea
        ref={areaRef}
        value={value}
        readOnly={readOnly}
        spellCheck={false}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        onScroll={(event) => {
          if (gutterRef.current) gutterRef.current.scrollTop = event.target.scrollTop;
        }}
        className={`max-h-[460px] flex-1 resize-y bg-transparent px-3 py-3 font-mono text-[12px] leading-[1.7] text-foreground/90 outline-none ${minHeight}`}
      />
    </div>
  );
}