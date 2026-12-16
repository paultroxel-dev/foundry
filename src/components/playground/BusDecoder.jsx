import { useState } from "react";
import { Binary } from "lucide-react";
import PageHead from "@/components/playground/PageHead";
import GameShell from "@/components/games/GameShell";
import { useRoundGame, useRoundReset } from "@/components/games/kit";
import { CAPTURES } from "@/content/playground";

function normalise(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "");
}

function matches(input, answer) {
  const a = normalise(input);
  const b = normalise(answer);
  if (!a) return false;
  if (a === b) return true;
  const strip = (v) => v.replace(/0x/g, "");
  if (strip(a) === strip(b)) return true;
  const hex = (v) => {
    const t = strip(v);
    return /^[0-9a-f]+$/.test(t) ? parseInt(t, 16) : NaN;
  };
  const na = hex(a);
  const nb = hex(b);
  return Number.isFinite(na) && Number.isFinite(nb) && na === nb;
}

/** Real bus frames, decoded by hand: address, register, value. */
export default function BusDecoder() {
  const game = useRoundGame("capture-decoder", CAPTURES.length, { lives: 4 });
  const round = Math.min(game.round, CAPTURES.length - 1);
  const capture = CAPTURES[round];
  const [values, setValues] = useState({});

  useRoundReset(game.round, () => setValues({}));

  const submit = () => {
    const wrong = capture.fields.filter((f) => !matches(values[f.label], f.answer));
    if (!wrong.length) {
      game.next(100, "frame decoded");
      return;
    }
    game.miss(`${wrong[0].label}: ${wrong[0].hint || "not what the bus carried"}`);
  };

  return (
    <PageHead
      kicker="real data"
      title="Capture decoder"
      blurb="Frames pulled off a device, with the awkward bits left in: repeated starts, NACKs, a command byte before an address. Decode each one."
      icon={Binary}
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <GameShell
          round={game.round}
          rounds={CAPTURES.length}
          score={game.score}
          best={game.best}
          status={game.status}
          hint={capture.fields[0]?.hint}
          debrief="Every capture is a real transaction. The bytes are not the puzzle, the framing is."
          onRestart={game.restart}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-mint/70">
              {capture.protocol} · {capture.device}
            </p>
            <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
              capture {round + 1} of {CAPTURES.length}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-1.5 rounded-xl border border-white/[0.08] bg-ink/60 p-3">
            {capture.frame.map((token, i) => {
              const special = /^(S|P|Sr|ACK|NACK|CS↓|CS↑|idle|start 0|stop 1)$/.test(token);
              return (
                <span
                  key={`${token}-${i}`}
                  className={
                    special
                      ? "rounded-md border border-white/[0.08] px-1.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/30"
                      : "rounded-md border border-mint/25 bg-mint/[0.07] px-2 py-1 font-mono text-[11px] text-mint/90"
                  }
                >
                  {token}
                </span>
              );
            })}
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {capture.fields.map((f) => (
              <label key={f.label} className="grid gap-1">
                <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">
                  {f.label}
                </span>
                <input
                  value={values[f.label] || ""}
                  onChange={(e) => setValues((v) => ({ ...v, [f.label]: e.target.value }))}
                  placeholder="0x00"
                  autoComplete="off"
                  spellCheck={false}
                  className="rounded-lg border border-white/10 bg-ink/60 px-2.5 py-2 font-mono text-[12px] text-foreground/85 outline-none placeholder:text-white/20 focus:border-mint/40"
                />
              </label>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              onClick={submit}
              disabled={game.status !== "playing"}
              className="rounded-full bg-mint px-4 py-1.5 text-[12.5px] font-medium text-ink transition-colors hover:bg-mint/85 disabled:opacity-40"
            >
              decode this frame
            </button>
            {game.msg && (
              <span
                className={
                  game.msg.ok
                    ? "font-mono text-[10px] uppercase tracking-[0.1em] text-mint/80"
                    : "font-mono text-[10px] uppercase tracking-[0.1em] text-ember/80"
                }
              >
                {game.msg.text}
              </span>
            )}
          </div>
        </GameShell>

        <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-4">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
            after you decode it
          </p>
          <p className="mt-3 text-[12.5px] leading-relaxed text-foreground/60">{capture.note}</p>
          <div className="mt-4 border-t border-white/[0.06] pt-3">
            <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
              conventions that trip people up
            </p>
            <ul className="mt-2 grid gap-1.5 text-[12px] leading-relaxed text-foreground/55">
              <li>I²C: the address shares its byte with the read/write flag.</li>
              <li>SPI: the command comes first, then the address, then the data.</li>
              <li>UART: bits arrive least significant first, and idle is high.</li>
            </ul>
          </div>
        </div>
      </div>
    </PageHead>
  );
}