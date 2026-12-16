/** Prose that carries inline code: `backticks` become monospace without a markdown parser. */
export default function CodeText({ children, className }) {
  const parts = String(children ?? "").split("`");
  return (
    <span className={className}>
      {parts.map((part, index) =>
        index % 2 ? (
          <code key={index} className="rounded bg-white/[0.06] px-1 py-0.5 font-mono text-[0.9em] text-mint/90">
            {part}
          </code>
        ) : (
          <span key={index}>{part}</span>
        )
      )}
    </span>
  );
}