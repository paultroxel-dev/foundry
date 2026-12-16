const BANDS = [
  { min: 85, label: "forwarded", note: "a screener would pass this on with a note", tone: "text-mint" },
  { min: 70, label: "screen it", note: "specific and scoped correctly", tone: "text-mint" },
  { min: 50, label: "borderline", note: "relevant, but it reads like anyone's resume", tone: "text-amber" },
  { min: 30, label: "rewrite first", note: "claims without mechanism or numbers", tone: "text-ember" },
  { min: 0, label: "not yet", note: "the evidence of engineering work is missing", tone: "text-ember" },
];

function band(score) {
  return BANDS.find((b) => score >= b.min);
}

function Group({ label, items, tone }) {
  if (!items?.length) return null;
  return (
    <div>
      <p className={`font-mono text-[9px] uppercase tracking-[0.12em] ${tone}`}>{label}</p>
      <ul className="mt-1.5 grid gap-1 text-[12px] leading-relaxed text-foreground/65">
        {items.map((item) => (
          <li key={item}>· {item}</li>
        ))}
      </ul>
    </div>
  );
}

/** One graded resume: the decision, then the three things worth fixing. */
export default function ResumeGradeResult({ grade }) {
  const b = band(grade.score);

  return (
    <div className="grid gap-4">
      <div className="flex items-end justify-between gap-3 border-b border-white/[0.07] pb-3">
        <div>
          <p className={`font-heading text-[26px] leading-none ${b.tone}`}>{b.label}</p>
          <p className="mt-1.5 text-[12px] leading-relaxed text-foreground/55">{b.note}</p>
        </div>
        <p className="shrink-0 font-mono text-[26px] leading-none text-foreground/85">
          {grade.score}
          <span className="text-[12px] text-white/25">/100</span>
        </p>
      </div>

      {grade.verdict && (
        <p className="text-[13px] leading-relaxed text-foreground/85">{grade.verdict}</p>
      )}

      <Group label="the gap" items={grade.gaps} tone="text-ember/70" />
      <Group label="what held up" items={grade.strengths} tone="text-mint/60" />
      <Group label="breaks parsing" items={grade.ats_flags} tone="text-amber/70" />

      {grade.rewrites?.length > 0 && (
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-azure/60">
            rewritten lines
          </p>
          <div className="mt-2 grid gap-2">
            {grade.rewrites.map((r, i) => (
              <div
                key={`${r.before}-${i}`}
                className="rounded-lg border border-white/[0.07] bg-ink/40 p-3"
              >
                <p className="text-[11.5px] leading-relaxed text-foreground/45 line-through decoration-ember/40">
                  {r.before}
                </p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-foreground/85">
                  {r.after}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {grade.next && (
        <p className="border-t border-white/[0.07] pt-3 font-mono text-[10.5px] leading-relaxed text-mint/75">
          fix first: {grade.next}
        </p>
      )}
    </div>
  );
}