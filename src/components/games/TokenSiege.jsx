import { useState } from "react";
import { cn } from "@/lib/utils";
import GameShell from "./GameShell";
import { Panel, Readout, ActionButton, Verdict, Bar } from "./parts";
import { useGameBest } from "@/lib/gameScores";

const BUDGET = 12000;

const ROUNDS = [
  {
    question: "Which clock feeds the SPI kernel, and what does the errata say about it?",
    target: 2,
    options: ["PLL1Q divided by 2, with the errata workaround applied", "HSI divided by 4, no errata", "PLL2P divided by 8, errata unknown"],
    answer: 0,
    hint: "Search first: it names the section. Then read it, then check the quote.",
    sections: [
      { id: 1, title: "Reset and clocks", text: "SYSCLK is selected from HSI, HSE or PLL1P. The kernel clock for SPI1 defaults to PCLK2." },
      { id: 2, title: "SPI kernel clock", text: "SPI2 and SPI3 take PLL1Q divided by 2. Errata 2.1 requires EN cleared before the clock source is changed." },
      { id: 3, title: "Pin multiplexing", text: "PA5 is AF5 for SPI1_SCK. Alternate functions are configured in AFR[0]." },
      { id: 4, title: "Interrupt priority", text: "All interrupt priorities reset to 0, the highest priority, after a system reset." },
    ],
  },
  {
    question: "What is the DMA request number for SPI2_TX, and which stream carries it?",
    target: 3,
    options: ["Request 0 on stream 4", "Request 3 on stream 4", "Request 3 on stream 7"],
    answer: 1,
    hint: "Two sections mention DMA. Only one has the request number, and only a read proves it.",
    sections: [
      { id: 1, title: "DMA overview", text: "DMA1 has eight streams. Each stream selects a request through the channel-select field." },
      { id: 2, title: "SPI2 transmit path", text: "SPI2_TX is mapped to DMA1 stream 4, request 3. Stream 7 carries SPI2_RX." },
      { id: 3, title: "Stream arbitration", text: "Software priority is set per stream; equal priorities are resolved by stream number." },
      { id: 4, title: "Transfer sizes", text: "Memory and peripheral sizes are set independently per stream." },
    ],
  },
  {
    question: "A QFN32 build needs pin 14. What function does it carry, and is it safe to repurpose?",
    target: 2,
    options: ["SWDIO, shared with the debug port", "GPIO only, no alternate function", "SPI1_NSS, free in this build"],
    answer: 0,
    hint: "The section that mentions the package also mentions the debug port. Read both before answering.",
    sections: [
      { id: 1, title: "Package options", text: "LQFP48 exposes 37 GPIOs; QFN32 exposes 26. Pin numbering differs between the two." },
      { id: 2, title: "QFN32 pin 14", text: "Pin 14 is SWDIO on the QFN32 build, shared with the debug port. Repurposing it removes debug access." },
      { id: 3, title: "Alternate functions", text: "AF0 is system, AF5 is SPI1, AF7 is USART2 on the pins that expose it." },
      { id: 4, title: "Errata index", text: "Errata 2.1 covers SPI enable ordering; there is no errata entry for the debug port." },
    ],
  },
];

export default function TokenSiege() {
  const [best, submit] = useGameBest("token-siege");
  const [round, setRound] = useState(0);
  const [spent, setSpent] = useState(0);
  const [context, setContext] = useState(0);
  const [read, setRead] = useState([]);
  const [found, setFound] = useState(null);
  const [verified, setVerified] = useState(false);
  const [log, setLog] = useState([]);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [status, setStatus] = useState("playing");
  const [msg, setMsg] = useState(null);

  const r = ROUNDS[round];
  const left = BUDGET - spent;
  const pressure = context > 8000;

  const spend = (cost, line) => {
    if (cost > left) {
      setMsg({ ok: false, text: "not enough budget for that call" });
      return false;
    }
    setSpent((s) => s + cost);
    setLog((l) => [...l.slice(-4), line]);
    return true;
  };

  const search = () => {
    if (!spend(400, `search · 400 → section ${r.target} matches`)) return;
    setFound(r.target);
  };

  const readSection = (id) => {
    if (read.includes(id)) return;
    if (!spend(1200, `read section ${id} · 1200`)) return;
    setRead((x) => [...x, id]);
    setContext((c) => c + 1200);
  };

  const quoteCheck = () => {
    if (!spend(200, "quote-check · 200")) return;
    if (read.includes(r.target)) {
      setVerified(true);
      setLog((l) => [...l.slice(-4), "quote-check: verified against the section"]);
    } else {
      setLog((l) => [...l.slice(-4), "quote-check: nothing read, unverified"]);
    }
  };

  const compact = () => {
    if (!spend(300, "compact · 300")) return;
    setContext((c) => Math.max(0, c - 4000));
  };

  const answer = (i) => {
    const correct = i === r.answer;
    if (!correct || !verified || pressure) {
      const why = pressure
        ? "context pressure: too much unread text in the window degraded the answer"
        : !verified
          ? "unverified: no quote check, so the answer scores nothing"
          : "wrong section: the fluent answer came from the wrong place";
      const l = lives - 1;
      setLives(l);
      setMsg({ ok: false, text: why });
      if (l <= 0) {
        setStatus("lost");
        submit(score);
      }
      return;
    }
    const points = 100 + Math.floor(left / 200);
    const total = score + points;
    setScore(total);
    if (round + 1 >= ROUNDS.length) {
      setStatus("won");
      submit(total);
    } else {
      setRound(round + 1);
      setSpent(0);
      setContext(0);
      setRead([]);
      setFound(null);
      setVerified(false);
      setLog([]);
      setMsg({ ok: true, text: `verified answer · +${points}` });
    }
  };

  const restart = () => {
    setRound(0);
    setSpent(0);
    setContext(0);
    setRead([]);
    setFound(null);
    setVerified(false);
    setLog([]);
    setScore(0);
    setLives(3);
    setStatus("playing");
    setMsg(null);
  };

  return (
    <GameShell
      round={round}
      rounds={ROUNDS.length}
      score={score}
      best={best}
      status={status}
      hint={r.hint}
      debrief="The cost of an answer is everything you had to read to trust it. Budget for the verification, not just the retrieval."
      onRestart={restart}
    >
      <div className="grid gap-4 lg:grid-cols-[1.05fr_1fr]">
        <div className="grid gap-3">
          <div className="grid grid-cols-2 gap-1.5">
            <Readout label="budget left" value={left.toLocaleString("en-US")} unit="tok" tone={left < 3000 ? "bad" : "flat"} />
            <Readout
              label="context"
              value={context.toLocaleString("en-US")}
              unit="tok"
              tone={pressure ? "bad" : "flat"}
            />
          </div>
          <div className="grid gap-1">
            <Bar value={spent} max={BUDGET} tone="amber" />
            <Bar value={context} max={10000} tone={pressure ? "ember" : "mint"} />
          </div>

          <Panel title="question">
            <p className="text-[13px] leading-relaxed text-foreground/75">{r.question}</p>
          </Panel>

          <Panel title="tools">
            <div className="grid grid-cols-2 gap-1.5">
              <ActionButton onClick={search} tone="plain">search · 400</ActionButton>
              <ActionButton onClick={quoteCheck} tone="plain">quote-check · 200</ActionButton>
              <ActionButton onClick={compact} tone="plain">compact · 300</ActionButton>
              <ActionButton onClick={() => readSection(r.target)} tone="plain">
                read section {r.target} · 1200
              </ActionButton>
            </div>
            <p className="mt-2 font-mono text-[9.5px] leading-relaxed text-white/25">
              {found ? `search found section ${found}` : "no search yet"} ·{" "}
              {verified ? "quote verified" : "no quote yet"}
            </p>
          </Panel>
        </div>

        <div className="grid gap-3">
          <Panel title="corpus">
            <div className="grid gap-1">
              {r.sections.map((s) => {
                const isRead = read.includes(s.id);
                return (
                  <button
                    key={s.id}
                    onClick={() => readSection(s.id)}
                    className={cn(
                      "rounded-md border px-2 py-1.5 text-left transition-colors",
                      isRead
                        ? "border-mint/25 bg-mint/[0.05]"
                        : "border-white/[0.07] bg-white/[0.02] hover:border-white/20"
                    )}
                  >
                    <span className="font-mono text-[10px] text-white/55">
                      {s.id} · {s.title}
                    </span>
                    {isRead ? (
                      <p className="mt-1 text-[10.5px] leading-relaxed text-white/40">{s.text}</p>
                    ) : (
                      <p className="mt-1 font-mono text-[9.5px] text-white/20">unread · 1200 tokens</p>
                    )}
                  </button>
                );
              })}
            </div>
          </Panel>

          <Panel title="answer">
            <div className="grid gap-1">
              {r.options.map((o, i) => (
                <button
                  key={o}
                  onClick={() => answer(i)}
                  className="rounded-md border border-white/[0.08] bg-white/[0.02] px-2 py-1.5 text-left text-[11px] leading-snug text-white/55 transition-colors hover:border-mint/40 hover:text-mint"
                >
                  {o}
                </button>
              ))}
            </div>
          </Panel>

          {log.length > 0 && (
            <div className="grid gap-0.5">
              {log.map((l, i) => (
                <p key={i} className="font-mono text-[9.5px] text-white/25">
                  {l}
                </p>
              ))}
            </div>
          )}

          {msg && <Verdict ok={msg.ok}>{msg.text}</Verdict>}
        </div>
      </div>
    </GameShell>
  );
}