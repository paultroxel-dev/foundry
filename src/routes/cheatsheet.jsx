import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, Terminal } from "lucide-react";
import CopyLine from "@/components/cheatsheet/CopyLine";
import { CHEATSHEET_COUNT, searchCheatsheet } from "@/content/cheatsheet";

export const Route = createFileRoute("/cheatsheet")({
  head: () => ({
    meta: [
      { title: "Cheat Sheet — Foundry" },
      {
        name: "description",
        content:
          "Copy-ready commands for firmware triage, extraction, binary analysis, memory work, serial probing, OpenOCD and shell text surgery.",
      },
    ],
  }),
  component: CheatSheet,
});

function CheatSheet() {
  const [query, setQuery] = useState("");
  const groups = useMemo(() => searchCheatsheet(query), [query]);
  const shown = groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-14 lg:px-10">
      <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-mint/80">
        <Terminal className="h-3.5 w-3.5" /> cheat sheet
      </p>
      <h1 className="mt-4 max-w-3xl font-heading text-[clamp(2rem,4vw,3.2rem)] font-medium leading-[1.02] tracking-[-0.03em] text-foreground">
        The commands you keep re-Googling.
      </h1>
      <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-muted-foreground">
        {CHEATSHEET_COUNT} commands, each with the reason it exists. One click copies. Every line here
        is something you would otherwise reconstruct from memory under time pressure.
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="search a command, a tool, a purpose"
            className="w-full rounded-full border border-white/10 bg-white/[0.03] py-3 pl-11 pr-4 text-[13.5px] text-foreground outline-none focus:border-mint/40"
          />
        </div>
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/25">
          {shown} {shown === 1 ? "command" : "commands"}
        </p>
      </div>

      <div className="mt-8 grid gap-5">
        {groups.map((g) => (
          <section
            key={g.id}
            className="overflow-hidden rounded-2xl border border-white/[0.07] bg-panel/40"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/[0.06] px-4 py-3">
              <h2 className="font-heading text-[14px] tracking-tight text-foreground">{g.title}</h2>
              <p className="text-[11.5px] text-white/30">{g.note}</p>
            </div>
            <div className="divide-y divide-white/[0.04]">
              {g.items.map((i) => (
                <CopyLine key={i.cmd} cmd={i.cmd} note={i.note} />
              ))}
            </div>
          </section>
        ))}
      </div>

      {groups.length === 0 && (
        <p className="mt-10 text-[13.5px] text-white/30">
          Nothing matches that. Try a tool name like flashrom, or a purpose like entropy.
        </p>
      )}
    </div>
  );
}