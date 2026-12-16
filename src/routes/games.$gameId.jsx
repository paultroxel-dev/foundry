import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Clock, Target } from "lucide-react";
import { GAMES, getGame } from "@/content/games";
import { GAME_COMPONENTS } from "@/components/games";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/games/$gameId")({
  loader: ({ params }) => {
    const game = getGame(params.gameId);
    if (!game) throw notFound();
    return { game };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.game?.title ?? "Game"} — Foundry` },
      { name: "description", content: loaderData?.game?.blurb ?? "A scored simulation." },
    ],
  }),
  component: GamePage,
});

const ACCENT = {
  mint: "text-mint border-mint/35 bg-mint/[0.07]",
  azure: "text-azure border-azure/35 bg-azure/[0.07]",
  violet: "text-violet border-violet/35 bg-violet/[0.07]",
  amber: "text-amber border-amber/35 bg-amber/[0.07]",
  ember: "text-ember border-ember/35 bg-ember/[0.07]",
};

function GamePage() {
  const { game } = Route.useLoaderData();
  const Game = GAME_COMPONENTS[game.id];
  const index = GAMES.findIndex((g) => g.id === game.id);
  const next = GAMES[(index + 1) % GAMES.length];

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8">
      <Link
        to="/games"
        className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30 hover:text-mint"
      >
        <ArrowLeft className="h-3 w-3" /> the arcade
      </Link>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_280px]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "rounded-full border px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.14em]",
                ACCENT[game.accent] || ACCENT.mint
              )}
            >
              {game.areaLabel}
            </span>
            <span className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
              <Clock className="h-2.5 w-2.5" /> {game.minutes} min
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
              {game.difficulty}
            </span>
          </div>

          <h1 className="mt-2 font-heading text-[28px] font-medium tracking-tight text-foreground sm:text-[34px]">
            {game.title}
          </h1>
          <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-foreground/55">{game.brief}</p>

          <div className="mt-6">
            {Game ? (
              <Game />
            ) : (
              <p className="rounded-xl border border-ember/30 bg-ember/[0.06] p-4 font-mono text-[11px] text-ember">
                this game is not wired up yet
              </p>
            )}
          </div>

          <Link
            to="/games/$gameId"
            params={{ gameId: next.id }}
            className="mt-5 flex items-center justify-between rounded-xl border border-white/[0.08] bg-panel/40 px-4 py-3 transition-colors hover:border-white/20"
          >
            <span>
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/25">
                next game
              </span>
              <span className="mt-0.5 block font-heading text-[15px] text-foreground/80">
                {next.title}
              </span>
            </span>
            <ArrowRight className="h-4 w-4 text-white/30" />
          </Link>
        </div>

        <aside className="grid gap-3 self-start">
          <div className="rounded-xl border border-white/[0.08] bg-panel/40 p-4">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">how it works</p>
            <ul className="mt-2 grid gap-2">
              {game.rules.map((rule) => (
                <li
                  key={rule}
                  className="relative pl-3.5 text-[11.5px] leading-relaxed text-foreground/50 before:absolute before:left-0 before:top-[0.55em] before:h-1 before:w-1 before:rounded-full before:bg-mint/60"
                >
                  {rule}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-panel/40 p-4">
            <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">
              <Target className="h-3 w-3" /> what you are practising
            </p>
            <ul className="mt-2 grid gap-2">
              {game.objectives.map((o) => (
                <li key={o} className="text-[11.5px] leading-relaxed text-foreground/50">
                  {o}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}