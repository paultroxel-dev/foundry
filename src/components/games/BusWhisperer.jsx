import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import GameShell from "./GameShell";
import { Panel, Select, Segmented, ActionButton, Verdict } from "./parts";
import { useGameBest } from "@/lib/gameScores";

const JUNK = [1, 0, 1, 1, 0];

const ROUNDS = [
  { bytes: [0x50, 0x0f], junk: 0, order: "MSB", hint: "Trailing edge, MSB first, no offset. Start there and only move one setting at a time." },
  { bytes: [0xa5, 0x3c, 0x81], junk: 3, order: "MSB", hint: "Three junk bits at the front: the frame starts later than the capture does." },
  { bytes: [0xde, 0xad, 0xbe, 0xef], junk: 2, order: "LSB", hint: "This device sends the low bit first. Flip the order before you touch the offset." },
  { bytes: [0x01, 0x4b, 0xc0, 0x7e, 0x2d], junk: 5, order: "MSB", hint: "Five bits of preamble. A leading-edge sample shifts everything by one more." },
];

function encode(bytes, order) {
  return bytes.flatMap((b) => {
    const bits = Array.from({ length: 8 }, (_, i) => (b >> (7 - i)) & 1);
    return order === "LSB" ? [...bits].reverse() : bits;
  });
}

function decode(line, edge, order, offset) {
  const shift = edge === "leading" ? 1 : 0;
  const sampled = line.map((_, i) => (i - shift >= 0 ? line[i - shift] : 0)).slice(offset);
  const bytes = [];
  for (let i = 0; i + 8 <= sampled.length; i += 8) {
    const chunk = sampled.slice(i, i + 8);
    const bits = order === "MSB" ? chunk : [...chunk].reverse();
    bytes.push(parseInt(bits.join(""), 2));
  }
  return bytes;
}

const hex = (bytes) =>
  bytes.map((b) => b.toString(16).toUpperCase().padStart(2, "0")).join(" ");

export default function BusWhisperer() {
  const [best, submit] = useGameBest("bus-whisperer");
  const [round, setRound] = useState(0);
  const [edge, setEdge] = useState("trailing");
  const [order, setOrder] = useState("MSB");
  const [offset, setOffset] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [status, setStatus] = useState("playing");
  const [msg, setMsg] = useState(null);

  const r = ROUNDS[round];
  const line = useMemo(() => [...JUNK.slice(0, r.junk), ...encode(r.bytes, r.order)], [r]);
  const got = useMemo(() => decode(line, edge, order, offset), [line, edge, order, offset]);
  const wanted = hex(r.bytes);
  const passing = hex(got) === wanted;

  const restart = () => {
    setRound(0);
    setEdge("trailing");
    setOrder("MSB");
    setOffset(0);
    setScore(0);
    setLives(3);
    setStatus("playing");
    setMsg(null);
  };

  const verify = () => {
    if (passing) {
      const points = 100;
      const total = score + points;
      setScore(total);
      if (round + 1 >= ROUNDS.length) {
        setStatus("won");
        submit(total);
      } else {
        setRound(round + 1);
        setEdge("trailing");
        setOrder("MSB");
        setOffset(0);
        setMsg({ ok: true, text: "frame decoded · +100" });
      }
    } else {
      const left = lives - 1;
      setLives(left);
      setMsg({ ok: false, text: "that decode does not match the transaction" });
      if (left <= 0) {
        setStatus("lost");
        submit(score);
      }
    }
  };

  return (
    <GameShell
      round={round}
      rounds={ROUNDS.length}
      score={score}
      best={best}
      status={status}
      hint={r.hint}
      debrief="A bus is a timing contract: wrong edge, wrong order, wrong start — then the hardware. In that order."
      onRestart={restart}
    >
      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div className="grid gap-3">
          <Panel
            title="capture · MOSI levels"
            right={
              <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
                {line.length} bits
              </span>
            }
          >
            <div className="flex flex-wrap gap-1">
              {line.map((bit, i) => {
                const used = i >= offset + (edge === "leading" ? 1 : 0);
                return (
                  <span
                    key={i}
                    className={cn(
                      "flex h-7 w-6 items-center justify-center rounded border font-mono text-[10px]",
                      !used
                        ? "border-white/[0.05] bg-white/[0.01] text-white/15"
                        : bit
                          ? "border-mint/40 bg-mint/[0.1] text-mint"
                          : "border-white/[0.1] bg-white/[0.03] text-white/45"
                    )}
                  >
                    {bit}
                  </span>
                );
              })}
            </div>
            <div className="mt-2 flex flex-wrap gap-3 font-mono text-[9px] uppercase tracking-[0.1em] text-white/20">
              <span>grey = dropped by offset</span>
              <span>CLK {edge === "leading" ? "samples one bit early" : "samples on the trailing edge"}</span>
            </div>
          </Panel>

          <Panel title="decoder">
            <div className="grid gap-2 sm:grid-cols-3">
              <div>
                <p className="mb-1 font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">edge</p>
                <Segmented
                  options={[
                    { value: "trailing", label: "trailing" },
                    { value: "leading", label: "leading" },
                  ]}
                  value={edge}
                  onChange={setEdge}
                />
              </div>
              <div>
                <p className="mb-1 font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">order</p>
                <Segmented
                  options={[
                    { value: "MSB", label: "MSB first" },
                    { value: "LSB", label: "LSB first" },
                  ]}
                  value={order}
                  onChange={setOrder}
                />
              </div>
              <Select
                label="start offset"
                value={offset}
                onChange={(v) => setOffset(Number(v))}
                options={[0, 1, 2, 3, 4, 5].map((n) => ({ value: n, label: `${n} bits` }))}
              />
            </div>
          </Panel>
        </div>

        <div className="grid gap-3">
          <Panel title="decoded">
            <p className="font-mono text-[13px] tracking-[0.06em] text-mint/85">{hex(got) || "—"}</p>
            <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
              expected transaction
            </p>
            <p className="font-mono text-[13px] tracking-[0.06em] text-white/45">{wanted}</p>
            <p className="mt-2 font-mono text-[9.5px] text-white/20">
              {got.length} byte(s) decoded · {r.bytes.length} expected
            </p>
          </Panel>

          <ActionButton onClick={verify}>verify frame</ActionButton>
          {msg && <Verdict ok={msg.ok}>{msg.text}</Verdict>}
          <p className="font-mono text-[9.5px] text-white/20">lives {lives}</p>
        </div>
      </div>
    </GameShell>
  );
}