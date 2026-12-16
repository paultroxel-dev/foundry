import { createFileRoute, Link } from "@tanstack/react-router";
import FlashcardRunner from "@/components/flashcards/FlashcardRunner";
import { FLASHCARDS } from "@/content/flashcards";

export const Route = createFileRoute("/flashcards")({
  head: () => ({
    meta: [
      { title: "Flashcards — Foundry" },
      {
        name: "description",
        content:
          "The glossary as spaced-repetition cards. Grade yourself and each term comes back right before you would forget it.",
      },
    ],
  }),
  component: FlashcardsPage,
});

function FlashcardsPage() {
  return (
    <div className="mx-auto max-w-[900px] px-5 pb-24 pt-14 lg:px-10">
      <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-mint/70">
        flashcards
      </p>
      <h1 className="mt-4 max-w-2xl font-heading text-[clamp(2rem,4vw,3rem)] font-medium leading-[1.03] tracking-[-0.03em] text-foreground">
        Recall on a schedule, not on a whim.
      </h1>
      <p className="mt-4 max-w-xl text-[14px] leading-relaxed text-muted-foreground">
        {FLASHCARDS.length} cards: the glossary terms, plus the formulas, pinouts, commands and bench
        habits you have to recall without looking them up. Every card you grade moves to a new
        interval: minutes if you missed it, weeks if it was easy. Nothing here is a test.
      </p>

      <div className="mt-8">
        <FlashcardRunner />
      </div>

      <p className="mt-6 text-[12.5px] leading-relaxed text-white/30">
        The deck lives in this browser, like the rest of your progress.{" "}
        <Link to="/compendium" className="text-mint/80 underline decoration-mint/25 underline-offset-2">
          Read the glossary
        </Link>{" "}
        if you would rather browse than recall.
      </p>
    </div>
  );
}