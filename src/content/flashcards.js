import { COMPENDIUM } from "./compendium";
import { DRILL_CARDS } from "./flashcards-extra";

// Two kinds of card: the glossary terms, and the drills (formulas, constants,
// commands, bench habits) that never made it into a definition.
export const FLASHCARDS = [
  ...COMPENDIUM.map((e) => ({
    id: e.id,
    front: e.term,
    back: e.body,
    category: e.category,
    tags: e.tags,
  })),
  ...DRILL_CARDS,
];

export const FLASHCARD_CATEGORIES = Array.from(
  FLASHCARDS.reduce((set, e) => set.add(e.category), new Set())
);

export function getCard(id) {
  return FLASHCARDS.find((c) => c.id === id);
}

export function cardsIn(category) {
  if (!category || category === "All") return FLASHCARDS;
  return FLASHCARDS.filter((c) => c.category === category);
}