import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Clock, Gamepad2, Trophy } from "lucide-react";
import { GAME_AREAS, GAMES } from "@/content/games";
import { allScores } from "@/lib/gameScores";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/games/")({
  head: () => ({
    meta: [
      { title: "Games — Foundry" },
      {
        name: "description",
        content:
          "Twenty-four scored simulations across logic, circuits, signals, firmware, buses, side-channel, cryptography, AI, fault injection and the foundations.",
      },
    ],
  }),
  component: GamesIndex,
});

const ACCENT = {
  mint: "text-mint border-mint/35 bg-mint/[0.07]",
  azure: "text-azure border-azure/35 bg-azure/[0.07]",
  violet: "text-violet border-violet/35 bg-violet/[0.07]",
  amber: "text-amber border-amber/35 bg-amber/[0.07]",
  ember: "text-ember border-ember/35 bg-ember/[0.07]",
};

function GamesIndex() {
  const [area, setArea] = useState("all");
  const [scores, setScores] = useState({});

  useEffect(() => {
    setScores(allScores());
  }, []);

  const list = area === "all" ? GAMES : GAMES.filter((g) => g.area === area);
  const cleared = GAMES.filter((g) => (scores[g.id]?.best || 0) > 0).length;

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-6">
        <div>
          <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-mint/70">
            <Gamepad2 className="h-3.5 w-3.5" /> the arcade
          </p>
          <h1 className="mt-2 font-heading text-[30px] font-medium tracking-tight text-foreground sm:text-[38px]">
            Games
          </h1>
          <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-foreground/55">
            Twenty-four scored simulations across thirteen subject areas, from glitching a boot check
            to converting a register between bases. Each is a small model of a real failure: change
            the parameters, the model answers, and the answer is the lesson.
          </p>
        </div>
        <div className="flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.12em] text-white/25">
          <span>
            cleared <span className="ml-1 text-mint/80">{cleared}/{GAMES.length}</span>
          </span>
          <span>
            areas <span className="ml-1 text-white/45">{GAME_AREAS.length}</span>
          </span>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-1.5">
        <button
          onClick={() => setArea("all")}
          className={cn(
            "rounded-full border px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-colors",
            area === "all"
              ? "border-mint/40 bg-mint/[0.08] text-mint"
              : "border-white/[0.08] text-white/30 hover:border-white/25"
          )}
        >
          all areas
        </button>
        {GAME_AREAS.map((a) => (
          <button
            key={a.id}
            onClick={() => setArea(a.id)}
            className={cn(
              "rounded-full border px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-colors",
              area === a.id
                ? "border-mint/40 bg-mint/[0.08] text-mint"
                : "border-white/[0.08] text-white/30 hover:border-white/25"
            )}
          >
            {a.label}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((g) => {
          const best = scores[g.id]?.best || 0;
          return (
            <Link
              key={g.id}
              to="/games/$gameId"
              params={{ gameId: g.id }}
              className="group flex flex-col justify-between rounded-xl border border-white/[0.08] bg-panel/40 p-4 transition-colors hover:border-white/20"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={cn(
                      "rounded-full border px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.14em]",
                      ACCENT[g.accent] || ACCENT.mint
                    )}
                  >
                    {g.areaLabel}
                  </span>
                  {best > 0 && (
                    <span className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.12em] text-mint/70">
                      <Trophy className="h-3 w-3" /> {best}
                    </span>
                  )}
                </div>
                <h2 className="mt-2.5 font-heading text-[17px] font-medium tracking-tight text-foreground">
                  {g.title}
                </h2>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-foreground/45">{g.blurb}</p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-2.5 font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
                <span className="flex items-center gap-2">
                  <span>{g.difficulty}</span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-2.5 w-2.5" /> {g.minutes} min
                  </span>
                </span>
                <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-mint" />
              </div>
            </Link>
          );
        })}
      </div>

      <p className="mt-8 border-t border-white/[0.06] pt-4 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/20">
        scores are kept in this browser · every game is playable without equipment
      </p>
    </div>
  );
}