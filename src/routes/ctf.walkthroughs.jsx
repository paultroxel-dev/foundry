import { useEffect } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Flag, Wrench } from "lucide-react";
import WalkthroughCard from "@/components/ctf/WalkthroughCard";
import SolutionFallback from "@/components/ctf/SolutionFallback";
import { WALKTHROUGHS } from "@/content/walkthroughs";
import { CTF } from "@/content/ctf";

// Every challenge appears here. Authored walkthroughs come first, in their own
// order; the rest fall back to their own hint ladder and method, so no
// challenge is a dead end when you are stuck.
const ENTRIES = [
  ...WALKTHROUGHS.map((w) => ({
    id: w.id,
    title: w.title,
    walkthrough: w,
    challenge: CTF.find((c) => c.id === w.challengeId),
  })),
  ...CTF.filter((c) => !WALKTHROUGHS.some((w) => w.challengeId === c.id)).map((c) => ({
    id: c.id,
    title: c.title,
    walkthrough: null,
    challenge: c,
  })),
];

export const Route = createFileRoute("/ctf/walkthroughs")({
  head: () => ({
    meta: [
      { title: "CTF walkthroughs — Foundry" },
      {
        name: "description",
        content:
          "Every Foundry CTF challenge solved end to end: XOR, register fields, baud rates, stack offsets, glitch sweeps, flash dumps and a locked debug port.",
      },
    ],
  }),
  component: Walkthroughs,
});

function Walkthroughs() {
  useEffect(() => {
    const id = window.location.hash.replace(/^#/, "");
    if (!id) return;
    const el = document.getElementById(id);
    if (!el) return;
    requestAnimationFrame(() => el.scrollIntoView({ block: "start" }));
  }, []);

  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-14 lg:px-10">
      <Link
        to="/ctf"
        className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/35 hover:text-white/70"
      >
        <Flag className="h-3 w-3" /> ctf arena
      </Link>

      <h1 className="mt-6 max-w-2xl font-heading text-[clamp(2rem,4vw,3rem)] font-medium leading-[1.04] tracking-[-0.03em] text-foreground">
        All {ENTRIES.length}, solved step by step.
      </h1>
      <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-muted-foreground">
        Every walkthrough below shows the reasoning, the arithmetic and the command you would actually
        type, including the dead ends worth knowing about. Where a full walkthrough is still being
        written, the challenge's own hint ladder and method stand in its place, in order. They are
        here so that a challenge you cannot crack teaches you something instead of costing you an
        evening.
      </p>
      <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-white/30">
        Reading one does not mark the challenge solved. The score still comes from submitting the
        flag yourself.
      </p>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_220px]">
        <div className="grid min-w-0 gap-5">
          {ENTRIES.map((e) =>
            e.walkthrough ? (
              <WalkthroughCard key={e.id} walkthrough={e.walkthrough} />
            ) : (
              <SolutionFallback key={e.id} challenge={e.challenge} />
            )
          )}
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/30">
              all {ENTRIES.length}
            </p>
            <nav className="mt-3 grid max-h-[calc(100vh-10rem)] gap-1.5 overflow-y-auto border-l border-white/[0.08] pl-3">
              {ENTRIES.map((e) => (
                <a
                  key={e.id}
                  href={`#${e.id}`}
                  className="text-[12px] leading-snug text-white/40 transition-colors hover:text-mint"
                >
                  {e.title}
                </a>
              ))}
            </nav>

            <div className="mt-8 rounded-xl border border-white/[0.07] bg-panel/40 p-4">
              <p className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
                <Wrench className="h-3 w-3" /> the order
              </p>
              <p className="mt-2 text-[12px] leading-relaxed text-white/40">
                They escalate: two easy ones to fix the habits, then the frame arithmetic, then the
                sweep. The last one is the debug port that should not have answered.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}