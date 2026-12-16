import { useState } from "react";
import { ArrowDown, ArrowUp, ListOrdered, Play, RotateCcw } from "lucide-react";
import PageHead from "@/components/playground/PageHead";
import { BOOT_CASES } from "@/content/playground";
import { cn } from "@/lib/utils";

const rotate = (list) => [...list.slice(3), ...list.slice(0, 3)];

/** Ordering, then the cascade: the first stage out of place stops the boot. */
export default function BootChain() {
  const [caseIndex, setCaseIndex] = useState(0);
  const bootCase = BOOT_CASES[caseIndex];
  const [order, setOrder] = useState(() => rotate(bootCase.stages.map((s) => s.id)));
  const [result, setResult] = useState(null);
  const [dragging, setDragging] = useState(null);

  const correct = bootCase.stages.map((s) => s.id);
  const label = (id) => bootCase.stages.find((s) => s.id === id)?.label || id;
  const placed = order.filter((id, i) => correct[i] === id).length;

  const pickCase = (i) => {
    setCaseIndex(i);
    setOrder(rotate(BOOT_CASES[i].stages.map((s) => s.id)));
    setResult(null);
  };

  const move = (index, delta) => {
    setResult(null);
    setOrder((list) => {
      const next = [...list];
      const target = index + delta;
      if (target < 0 || target >= next.length) return list;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const drop = (targetIndex) => {
    if (!dragging || dragging === order[targetIndex]) return;
    setResult(null);
    setOrder((list) => {
      const from = list.indexOf(dragging);
      if (from < 0) return list;
      const next = [...list];
      next.splice(from, 1);
      next.splice(targetIndex, 0, dragging);
      return next;
    });
    setDragging(null);
  };

  const run = () => {
    const firstBad = order.findIndex((id, i) => correct[i] !== id);
    setResult({ firstBad });
  };

  return (
    <PageHead
      kicker="ordering"
      title="Build a boot chain"
      blurb="Put the stages in the order the silicon actually runs them, then run it. The boot stops at the first stage that cannot work yet, and everything after it never happens."
      icon={ListOrdered}
      right={
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/30">
          {placed}/{correct.length} in place
        </span>
      }
    >
      <div className="flex flex-wrap gap-1.5">
        {BOOT_CASES.map((c, i) => (
          <button
            key={c.id}
            onClick={() => pickCase(i)}
            className={cn(
              "rounded-full border px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-colors",
              i === caseIndex
                ? "border-mint/40 bg-mint/[0.08] text-mint"
                : "border-white/[0.08] text-white/30 hover:border-white/25"
            )}
          >
            {c.title}
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-4">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
            drag, or use the arrows
          </p>

          <div className="mt-3 grid gap-1.5">
            {order.map((id, i) => {
              const state = !result
                ? "idle"
                : i < result.firstBad
                  ? "ok"
                  : i === result.firstBad
                    ? "fail"
                    : "dead";
              return (
                <div
                  key={id}
                  draggable
                  onDragStart={() => setDragging(id)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => drop(i)}
                  className={cn(
                    "flex cursor-grab items-center gap-2.5 rounded-xl border px-3 py-2",
                    state === "ok" && "border-mint/30 bg-mint/[0.05]",
                    state === "fail" && "border-ember/45 bg-ember/[0.07]",
                    state === "dead" && "border-white/[0.06] opacity-45",
                    state === "idle" && "border-white/[0.09] bg-white/[0.02]"
                  )}
                >
                  <span className="font-mono text-[9px] text-white/25">{i + 1}</span>
                  <span className="min-w-0 flex-1 text-[12.5px] text-foreground/80">{label(id)}</span>
                  <button
                    onClick={() => move(i, -1)}
                    aria-label="Move stage earlier"
                    className="rounded p-1 text-white/25 hover:text-white/70"
                  >
                    <ArrowUp className="h-3 w-3" />
                  </button>
                  <button
                    onClick={() => move(i, 1)}
                    aria-label="Move stage later"
                    className="rounded p-1 text-white/25 hover:text-white/70"
                  >
                    <ArrowDown className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-4">
            <button
              onClick={run}
              className="flex items-center gap-1.5 rounded-full bg-mint px-4 py-1.5 text-[12.5px] font-medium text-ink hover:bg-mint/85"
            >
              <Play className="h-3.5 w-3.5" /> run the boot
            </button>
            <button
              onClick={() => pickCase(caseIndex)}
              className="flex items-center gap-1.5 rounded-full border border-white/12 px-3.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/45 hover:text-white/80"
            >
              <RotateCcw className="h-3 w-3" /> reset order
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-4">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
            boot log
          </p>
          {!result && (
            <p className="mt-3 text-[12.5px] leading-relaxed text-foreground/55">
              {bootCase.blurb} Nothing runs until you press it.
            </p>
          )}
          {result && (
            <div className="mt-3 grid gap-2">
              {result.firstBad === -1 ? (
                <p className="rounded-lg border border-mint/30 bg-mint/[0.06] px-3 py-2 font-mono text-[11px] leading-relaxed text-mint/85">
                  clean boot: every stage ran with what the one before it established.
                </p>
              ) : (
                <>
                  <p className="rounded-lg border border-ember/40 bg-ember/[0.07] px-3 py-2 font-mono text-[11px] leading-relaxed text-ember/85">
                    stage {result.firstBad + 1} fails: {bootCase.failure[order[result.firstBad]]}
                  </p>
                  <p className="font-mono text-[10px] leading-relaxed text-white/30">
                    {correct.length - result.firstBad - 1} stages after it never run.
                  </p>
                </>
              )}
              <p className="mt-1 text-[12px] leading-relaxed text-foreground/55">
                {placed === correct.length
                  ? "The order is right. The chain is only as good as its first stage, which is why the root of trust is immutable."
                  : "Every stage assumes the machine the earlier stages built. Move the failing one and run again."}
              </p>
            </div>
          )}
        </div>
      </div>
    </PageHead>
  );
}