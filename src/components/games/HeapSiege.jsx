import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import GameShell from "./GameShell";
import { Panel, Select, ActionButton, Verdict } from "./parts";
import { useGameBest } from "@/lib/gameScores";

const CELLS = 12;

const ROUNDS = [
  { target: 11, prealloc: [], actions: 7, hint: "Three chunks of 3, 3 and 1 fill cells 0–9; overflow the last by two." },
  { target: 11, prealloc: [1, 1], actions: 7, hint: "Two small chunks hold 0–3. From cell 4: a 3 then a 2 ends a buffer at 10." },
  { target: 11, prealloc: [2, 2], actions: 7, hint: "Chunks at 0 and 3 leave 6–11 free. A size-3 chunk ends at 9; two bytes past it reaches 11." },
];

function place(cells, size) {
  for (let i = 0; i + size < CELLS; i++) {
    let free = true;
    for (let k = 0; k <= size; k++) if (cells[i + k].state !== "free") free = false;
    if (free) return i;
  }
  return -1;
}

function initial(prealloc) {
  const cells = Array.from({ length: CELLS }, () => ({ state: "free", id: null }));
  const chunks = [];
  let id = 1;
  for (const size of prealloc) {
    const at = place(cells, size);
    if (at < 0) continue;
    cells[at] = { state: "header", id };
    for (let k = 1; k <= size; k++) cells[at + k] = { state: "payload", id };
    chunks.push({ id, start: at, size });
    id += 1;
  }
  return { cells, chunks, nextId: id };
}

export default function HeapSiege() {
  const [best, submit] = useGameBest("heap-siege");
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [status, setStatus] = useState("playing");
  const [log, setLog] = useState([]);
  const [msg, setMsg] = useState(null);

  const r = ROUNDS[round];
  const [heap, setHeap] = useState(() => initial(ROUNDS[0].prealloc));
  const [actions, setActions] = useState(0);
  const [freeId, setFreeId] = useState("");
  const [overId, setOverId] = useState("");
  const [overLen, setOverLen] = useState(1);

  const left = r.actions - actions;
  const chunkOptions = useMemo(
    () => heap.chunks.map((c) => ({ value: String(c.id), label: `chunk ${c.id} (${c.size + 1} cells)` })),
    [heap.chunks]
  );

  const resetRound = (nextRound, nextScore = score) => {
    const target = ROUNDS[nextRound];
    setRound(nextRound);
    setHeap(initial(target.prealloc));
    setActions(0);
    setFreeId("");
    setOverId("");
    setOverLen(1);
    setLog([]);
    setMsg(null);
  };

  const restart = () => {
    setScore(0);
    setLives(3);
    setStatus("playing");
    resetRound(0, 0);
  };

  const note = (text) => setLog((l) => [...l.slice(-4), text]);

  const alloc = (size) => {
    if (left <= 0) return;
    const at = place(heap.cells, size);
    if (at < 0) {
      note(`alloc ${size}: no run of ${size + 1} free cells`);
      return;
    }
    const cells = heap.cells.map((c) => ({ ...c }));
    cells[at] = { state: "header", id: heap.nextId };
    for (let k = 1; k <= size; k++) cells[at + k] = { state: "payload", id: heap.nextId };
    setHeap({
      cells,
      chunks: [...heap.chunks, { id: heap.nextId, start: at, size }],
      nextId: heap.nextId + 1,
    });
    setActions(actions + 1);
    note(`alloc ${size} → cells ${at}–${at + size}`);
  };

  const free = () => {
    const id = Number(freeId);
    const chunk = heap.chunks.find((c) => c.id === id);
    if (!chunk || left <= 0) return;
    const cells = heap.cells.map((c) => ({ ...c }));
    for (let k = 0; k <= chunk.size; k++) cells[chunk.start + k] = { state: "free", id: null };
    setHeap({ ...heap, cells, chunks: heap.chunks.filter((c) => c.id !== id) });
    setActions(actions + 1);
    setFreeId("");
    note(`free chunk ${id} → cells ${chunk.start}–${chunk.start + chunk.size} released`);
  };

  const overflow = () => {
    const id = Number(overId);
    const chunk = heap.chunks.find((c) => c.id === id);
    if (!chunk || left <= 0) return;

    const cells = heap.cells.map((c) => ({ ...c }));
    const start = chunk.start + 1 + chunk.size;
    let hitTarget = false;
    let corrupted = false;

    for (let k = 0; k < overLen; k++) {
      const idx = start + k;
      if (idx >= CELLS) break;
      if (cells[idx].state === "header") {
        corrupted = true;
        break;
      }
      if (idx === r.target) hitTarget = true;
      cells[idx] = { state: "written", id: null };
    }

    setHeap({ ...heap, cells });
    setActions(actions + 1);

    if (corrupted) {
      const l = lives - 1;
      setLives(l);
      setMsg({ ok: false, text: "header corrupted — heap abort" });
      note(`overflow ${overLen} from chunk ${id}: hit a header`);
      if (l <= 0) {
        setStatus("lost");
        submit(score);
      } else {
        setTimeout(() => resetRound(round), 400);
      }
      return;
    }

    if (hitTarget) {
      const points = 100 + 15 * Math.max(0, left - 1);
      const total = score + points;
      setScore(total);
      note(`overflow ${overLen} from chunk ${id}: target cell written`);
      if (round + 1 >= ROUNDS.length) {
        setStatus("won");
        submit(total);
      } else {
        setMsg({ ok: true, text: `target written · +${points}` });
        setTimeout(() => resetRound(round + 1), 400);
      }
      return;
    }

    setMsg({ ok: false, text: "the write landed short of the target" });
    note(`overflow ${overLen} from chunk ${id}: cells ${start}–${start + overLen - 1} only`);
  };

  const TONE = {
    free: "border-white/[0.06] bg-white/[0.015] text-white/15",
    header: "border-amber/40 bg-amber/[0.1] text-amber",
    payload: "border-white/[0.14] bg-white/[0.05] text-white/55",
    written: "border-ember/40 bg-ember/[0.12] text-ember",
  };

  return (
    <GameShell
      round={round}
      rounds={ROUNDS.length}
      score={score}
      best={best}
      status={status}
      hint={r.hint}
      debrief="Heap exploitation is placement before payload: the same overflow is harmless or fatal depending on what the allocator put next to the buffer."
      onRestart={restart}
    >
      <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
        <div className="grid gap-3">
          <Panel
            title="heap · 12 cells"
            right={
              <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
                target cell {r.target}
              </span>
            }
          >
            <div className="grid grid-cols-6 gap-1 sm:grid-cols-12">
              {heap.cells.map((c, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex h-12 flex-col items-center justify-center rounded-md border font-mono text-[9px]",
                    i === r.target
                      ? "border-mint/50 bg-mint/[0.08] text-mint"
                      : TONE[c.state]
                  )}
                >
                  <span className="text-[8px] opacity-60">{i}</span>
                  <span className="mt-0.5 text-[9.5px] uppercase">
                    {i === r.target ? "ptr" : c.state === "header" ? `h${c.id}` : c.state === "payload" ? `d${c.id}` : c.state === "written" ? "!!" : "·"}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-2 font-mono text-[9.5px] text-white/25">
              h = header · d = payload · !! = written past a chunk
            </p>
          </Panel>

          <Panel title={`actions left · ${left}`}>
            <div className="flex gap-1.5">
              {[1, 2, 3].map((s) => (
                <ActionButton key={s} onClick={() => alloc(s)} disabled={left <= 0} tone="plain" className="flex-1">
                  alloc {s}
                </ActionButton>
              ))}
            </div>

            <div className="mt-2 grid grid-cols-[1fr_auto] items-end gap-1.5">
              <Select label="free chunk" value={freeId} onChange={setFreeId} options={[{ value: "", label: "choose…" }, ...chunkOptions]} />
              <ActionButton onClick={free} disabled={!freeId || left <= 0} tone="plain">
                free
              </ActionButton>
            </div>

            <div className="mt-2 grid grid-cols-[1fr_auto_auto] items-end gap-1.5">
              <Select label="overflow chunk" value={overId} onChange={setOverId} options={[{ value: "", label: "choose…" }, ...chunkOptions]} />
              <Select
                label="bytes"
                value={overLen}
                onChange={(v) => setOverLen(Number(v))}
                options={[1, 2, 3, 4].map((n) => ({ value: n, label: String(n) }))}
              />
              <ActionButton onClick={overflow} disabled={!overId || left <= 0}>
                write
              </ActionButton>
            </div>
          </Panel>
        </div>

        <div className="grid gap-3">
          <Panel title="allocator log">
            <div className="grid gap-1">
              {log.length === 0 && (
                <p className="font-mono text-[10.5px] text-white/25">
                  first fit, headers in front. Nothing allocated yet.
                </p>
              )}
              {log.map((line, i) => (
                <p key={i} className="font-mono text-[10px] leading-relaxed text-white/40">
                  {line}
                </p>
              ))}
            </div>
          </Panel>

          {msg && <Verdict ok={msg.ok}>{msg.text}</Verdict>}

          <p className="font-mono text-[9.5px] leading-relaxed text-white/20">
            lives {lives} · crossing any header aborts the process · the target is a pointer, so a
            write that lands there is the whole exploit
          </p>
        </div>
      </div>
    </GameShell>
  );
}