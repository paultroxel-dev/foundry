import { useState } from "react";
import { Package } from "lucide-react";
import PageHead from "@/components/playground/PageHead";
import { Panel, Pills } from "@/components/tools/fields";
import { Meter, Verdict } from "@/components/playground/kit";
import { PUZZLES, partOf } from "@/components/playground/partsPuzzles";

export default function PartsBin() {
  const [puzzleId, setPuzzleId] = useState(PUZZLES[0].id);
  const [picks, setPicks] = useState({});
  const puzzle = PUZZLES.find((p) => p.id === puzzleId);

  const chosen = Object.fromEntries(puzzle.slots.map((slot) => [slot.id, partOf(puzzle, picks[slot.id])]));
  const result = puzzle.evaluate(chosen);
  const filled = puzzle.slots.filter((slot) => chosen[slot.id]).length;

  const choose = (slotId, partId) =>
    setPicks((prev) => ({ ...prev, [slotId]: prev[slotId] === partId ? undefined : partId }));

  return (
    <PageHead
      kicker="parts bin"
      title="Meet the spec or find out why"
      blurb="Three real constraints, a bin of parts and no partial credit. Choose a part for every slot and the bench tells you the number that fails."
      icon={Package}
      right={
        <Pills
          options={PUZZLES.map((p) => ({ id: p.id, label: p.title }))}
          value={puzzleId}
          onChange={(id) => {
            setPuzzleId(id);
            setPicks({});
          }}
        />
      }
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="grid gap-3">
          <Panel kicker="the spec" title={puzzle.title}>
            <div className="flex flex-wrap gap-1.5">
              {puzzle.spec.map((line) => (
                <span
                  key={line}
                  className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.08em] text-foreground/60"
                >
                  {line}
                </span>
              ))}
            </div>
            <p className="mt-3 text-[12.5px] leading-relaxed text-foreground/55">{puzzle.brief}</p>
          </Panel>

          <div className="grid gap-2.5">
            {puzzle.slots.map((slot) => {
              const options = puzzle.bin.filter((part) => part.slot === slot.id);
              const picked = chosen[slot.id];
              return (
                <div key={slot.id} className="rounded-2xl border border-white/[0.08] bg-panel/40 p-3.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-mint/60">{slot.label}</p>
                    <p className="font-mono text-[10px] text-foreground/60">{picked ? picked.label : "empty"}</p>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {options.map((part) => (
                      <button
                        key={part.id}
                        onClick={() => choose(slot.id, part.id)}
                        className={
                          "rounded-lg border px-2.5 py-1.5 text-left text-[11.5px] transition-colors " +
                          (picked && picked.id === part.id
                            ? "border-mint/50 bg-mint/[0.1] text-mint"
                            : "border-white/10 text-foreground/60 hover:border-mint/30 hover:text-foreground")
                        }
                      >
                        {part.label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid gap-3">
          <Panel kicker="the bench" title={result.pass ? "It holds" : "It does not hold"}>
            <Verdict pass={result.pass}>
              {filled < puzzle.slots.length
                ? `Pick ${puzzle.slots.length - filled} more part${puzzle.slots.length - filled === 1 ? "" : "s"} to see the verdict.`
                : result.pass
                  ? "Every constraint is met with the parts you chose."
                  : "One of these numbers breaks the spec."}
            </Verdict>

            <div className="mt-3 grid gap-1.5">
              {result.reasons.map((reason) => (
                <div key={reason.text} className="flex items-start gap-2">
                  <span
                    className={
                      "mt-1 h-1.5 w-1.5 shrink-0 rounded-full " + (reason.ok ? "bg-mint" : "bg-ember")
                    }
                  />
                  <p className={"text-[12px] leading-relaxed " + (reason.ok ? "text-foreground/60" : "text-ember/85")}>
                    {reason.text}
                  </p>
                </div>
              ))}
            </div>

            {result.metrics.length > 0 ? (
              <div className="mt-3 grid grid-cols-2 gap-2">
                {result.metrics.map((metric) => (
                  <Meter key={metric.label} label={metric.label} value={metric.value} />
                ))}
              </div>
            ) : null}
          </Panel>

          <p className="rounded-xl border border-white/[0.06] px-3 py-2.5 font-mono text-[9px] leading-relaxed text-white/25">
            the maths is the same the datasheet uses: inductor ripple, capacitor ESR, ohms law. Nothing here is a rule of thumb.
          </p>
        </div>
      </div>
    </PageHead>
  );
}