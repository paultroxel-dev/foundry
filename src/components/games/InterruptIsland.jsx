import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";
import GameShell from "./GameShell";
import { Panel, ActionButton, Verdict } from "./parts";
import { useRoundGame, useRoundReset } from "./kit";

// Fixed-priority preemptive scheduling. Response time analysis iterates to the
// fixed point; a task set whose utilisation exceeds 1 can never be scheduled,
// and a set under 1 still can be — which is why the game brute-forces orders.
const ROUNDS = [
  {
    tasks: [
      { id: "A", c: 2, t: 10 },
      { id: "B", c: 3, t: 20 },
      { id: "C", c: 1, t: 5 },
    ],
    hint: "Shortest period first is the rate-monotonic order. Check whether every response time fits inside its own period.",
  },
  {
    tasks: [
      { id: "A", c: 4, t: 10 },
      { id: "B", c: 5, t: 20 },
      { id: "C", c: 1, t: 5 },
    ],
    hint: "Utilisation is 85%, so a schedule exists — but only one order will do.",
  },
  {
    tasks: [
      { id: "A", c: 3, t: 8 },
      { id: "B", c: 6, t: 20 },
      { id: "C", c: 2, t: 5 },
    ],
    hint: "Add the utilisations before you spend a life on ordering.",
  },
  {
    tasks: [
      { id: "A", c: 5, t: 10 },
      { id: "B", c: 6, t: 25 },
      { id: "C", c: 1, t: 4 },
    ],
    hint: "Under 100% utilisation does not guarantee a fixed-priority schedule exists. If no order works, say so.",
  },
];

function responseTimes(tasks, order) {
  const out = {};
  for (let i = 0; i < order.length; i++) {
    const task = tasks.find((t) => t.id === order[i]);
    const higher = order.slice(0, i).map((id) => tasks.find((t) => t.id === id));
    let R = task.c;
    for (let iter = 0; iter < 40; iter++) {
      const interference = higher.reduce((sum, h) => sum + Math.ceil(R / h.t) * h.c, 0);
      const next = task.c + interference;
      if (next === R) break;
      R = next;
    }
    out[task.id] = R;
  }
  return out;
}

function permutations(list) {
  if (list.length <= 1) return [list];
  return list.flatMap((x, i) =>
    permutations([...list.slice(0, i), ...list.slice(i + 1)]).map((rest) => [x, ...rest])
  );
}

export default function InterruptIsland() {
  const g = useRoundGame("interrupt-island", ROUNDS.length);
  const r = ROUNDS[g.round];
  const [order, setOrder] = useState(["A", "B", "C"]);
  const [shown, setShown] = useState(null);

  useRoundReset(g.round, () => {
    setOrder(r.tasks.map((t) => t.id));
    setShown(null);
  });

  const util = r.tasks.reduce((s, t) => s + t.c / t.t, 0);

  const best = useMemo(() => {
    const ids = r.tasks.map((t) => t.id);
    for (const perm of permutations(ids)) {
      const rt = responseTimes(r.tasks, perm);
      if (ids.every((id) => rt[id] <= r.tasks.find((t) => t.id === id).t)) return perm;
    }
    return null;
  }, [r]);

  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    setOrder(next);
    setShown(null);
  };

  const check = () => {
    const rt = responseTimes(r.tasks, order);
    setShown(rt);
    const late = r.tasks.filter((t) => rt[t.id] > t.t);
    if (late.length === 0) return g.next(100, `all deadlines met · +100`);
    g.miss(`${late.map((t) => `${t.id} needs ${rt[t.id]} ms in a ${t.t} ms period`).join(", ")}`);
  };

  const declare = () => {
    if (best) return g.miss(`there is a working order — ${best.join(" > ")} does it`);
    g.next(100, "correct: no fixed-priority order meets every deadline · +100");
  };

  return (
    <GameShell
      round={g.round}
      rounds={ROUNDS.length}
      score={g.score}
      best={g.best}
      status={g.status}
      hint={r.hint}
      debrief="Priority assignment is a schedule, not a preference. A task set can be under 100% utilisation and still have no fixed-priority order that meets every deadline."
      onRestart={g.restart}
    >
      <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <div className="grid gap-3">
          <Panel
            title="priority order"
            right={
              <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
                highest first
              </span>
            }
          >
            <div className="grid gap-1">
              {order.map((id, i) => {
                const t = r.tasks.find((x) => x.id === id);
                const rt = shown?.[id];
                const late = rt != null && rt > t.t;
                return (
                  <div
                    key={id}
                    className={cn(
                      "flex items-center gap-2 rounded-lg border px-2 py-1.5",
                      late ? "border-ember/40 bg-ember/[0.07]" : "border-white/[0.08] bg-white/[0.02]"
                    )}
                  >
                    <span className="font-mono text-[9px] text-white/20">{i + 1}</span>
                    <span className="font-mono text-[11px] text-white/70">task {id}</span>
                    <span className="font-mono text-[10px] text-white/30">
                      C={t.c} ms · T={t.t} ms
                    </span>
                    {rt != null && (
                      <span
                        className={cn(
                          "ml-auto font-mono text-[10px]",
                          late ? "text-ember" : "text-mint/80"
                        )}
                      >
                        R={rt} ms
                      </span>
                    )}
                    <div className={cn("flex gap-1", rt != null && "ml-2")}>
                      <button
                        onClick={() => move(i, -1)}
                        className="rounded border border-white/[0.1] p-1 text-white/35 hover:border-mint/40 hover:text-mint"
                      >
                        <ArrowUp className="h-2.5 w-2.5" />
                      </button>
                      <button
                        onClick={() => move(i, 1)}
                        className="rounded border border-white/[0.1] p-1 text-white/35 hover:border-mint/40 hover:text-mint"
                      >
                        <ArrowDown className="h-2.5 w-2.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>

          <div className="flex flex-wrap gap-1.5">
            <ActionButton onClick={check}>check schedule</ActionButton>
            <ActionButton onClick={declare} tone="plain">
              no order works
            </ActionButton>
          </div>
          {g.msg && <Verdict ok={g.msg.ok}>{g.msg.text}</Verdict>}
        </div>

        <Panel title="task set">
          <p className="font-mono text-[10.5px] leading-relaxed text-white/40">
            Utilisation {((util * 100) | 0)}% · deadline equals period for every task. Preemptive,
            fixed priority, no blocking.
          </p>
          <div className="mt-3 grid gap-1">
            {r.tasks.map((t) => (
              <div key={t.id} className="flex items-center justify-between font-mono text-[10px]">
                <span className="text-white/50">task {t.id}</span>
                <span className="text-white/30">
                  {t.c} ms every {t.t} ms
                </span>
              </div>
            ))}
          </div>
          <p className="mt-3 font-mono text-[9.5px] leading-relaxed text-white/25">
            R = C + Σ ⌈R / T_h⌉ · C_h over every higher-priority task, iterated until it stops
            growing.
          </p>
          <p className="mt-3 font-mono text-[9.5px] text-white/20">lives {g.lives}</p>
        </Panel>
      </div>
    </GameShell>
  );
}