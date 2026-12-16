import { useEffect, useMemo, useState } from "react";
import { Check, RotateCcw, Sparkles } from "lucide-react";
import { FLASHCARDS, FLASHCARD_CATEGORIES, cardsIn } from "@/content/flashcards";
import { useFlashcards, dueIds } from "@/lib/flashcards";
import { cn } from "@/lib/utils";

const GRADES = [
  { id: "again", label: "again", hint: "in a minute", tone: "border-ember/40 text-ember hover:bg-ember/10" },
  { id: "hard", label: "hard", hint: "shorter interval", tone: "border-amber/40 text-amber hover:bg-amber/10" },
  { id: "good", label: "good", hint: "normal interval", tone: "border-mint/40 text-mint hover:bg-mint/10" },
  { id: "easy", label: "easy", hint: "long interval", tone: "border-violet/40 text-violet hover:bg-violet/10" },
];

export default function FlashcardRunner() {
  const { snapshot, review, reset } = useFlashcards();
  const [category, setCategory] = useState("All");
  const [session, setSession] = useState(null);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const pool = useMemo(() => cardsIn(category), [category]);
  const due = useMemo(
    () => dueIds(pool.map((c) => c.id), snapshot),
    [pool, snapshot]
  );

  // How many are due in each category, so the chips say where the work is.
  const dueByCategory = useMemo(() => {
    const counts = {};
    for (const c of ["All", ...FLASHCARD_CATEGORIES]) {
      counts[c] = dueIds(cardsIn(c).map((x) => x.id), snapshot).length;
    }
    return counts;
  }, [snapshot]);

  const start = () => {
    const ids = dueIds(pool.map((c) => c.id), snapshot).slice(0, 20);
    setSession(ids);
    setIndex(0);
    setRevealed(false);
  };

  const card = session ? FLASHCARDS.find((c) => c.id === session[index]) : null;
  const finished = session && index >= session.length;

  const grade = (g) => {
    if (!card) return;
    review(card.id, g);
    setRevealed(false);
    setIndex((i) => i + 1);
  };

  // Keyboard-first: space or enter reveals, 1–4 grades.
  useEffect(() => {
    if (!session || finished) return;
    const onKey = (e) => {
      if (e.target && /input|textarea|select/i.test(e.target.tagName)) return;
      if (!revealed) {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          setRevealed(true);
        }
        return;
      }
      const n = Number(e.key);
      if (n >= 1 && n <= GRADES.length) {
        e.preventDefault();
        grade(GRADES[n - 1].id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [session, finished, revealed, card]);

  const seen = snapshot.cards;
  const mature = Object.values(seen).filter((c) => c.interval >= 7).length;

  return (
    <div className="rounded-2xl border border-white/[0.09] bg-gradient-to-b from-panel/80 to-ink/70">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-3.5">
        <div>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-mint/70">
            spaced repetition
          </p>
          <p className="mt-0.5 font-heading text-[14px] text-foreground">
            {FLASHCARDS.length} cards, scheduled by what you forget
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/35">
            {due.length} due
          </span>
          <button
            onClick={reset}
            className="flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/40 hover:border-mint/30 hover:text-mint"
          >
            <RotateCcw className="h-3 w-3" /> reset
          </button>
        </div>
      </div>

      <div className="p-5">
        <div className="flex flex-wrap gap-1.5">
          {["All", ...FLASHCARD_CATEGORIES].map((c) => (
            <button
              key={c}
              onClick={() => {
                setCategory(c);
                setSession(null);
                setIndex(0);
                setRevealed(false);
              }}
              className={cn(
                "rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] transition-colors",
                category === c
                  ? "bg-mint/15 text-mint"
                  : "text-white/40 hover:bg-white/[0.06] hover:text-white/70"
              )}
            >
              {c}
              <span className="ml-1.5 text-[9px] text-white/25">{dueByCategory[c]}</span>
            </button>
          ))}
        </div>

        {!session && (
          <div className="mt-6 rounded-xl border border-white/[0.07] bg-white/[0.02] p-6 text-center">
            <Sparkles className="mx-auto h-5 w-5 text-mint/70" />
            <p className="mt-3 text-[14px] text-foreground/85">
              {due.length === 0
                ? "Nothing is due in this category."
                : `${due.length} card${due.length === 1 ? "" : "s"} ready in ${category === "All" ? "the glossary" : category}.`}
            </p>
            <p className="mx-auto mt-2 max-w-md text-[12.5px] leading-relaxed text-muted-foreground">
              Grade yourself honestly: the interval grows only when you say the answer was easy.
              Space reveals, 1–4 grade.
            </p>
            <button
              onClick={start}
              disabled={due.length === 0}
              className="mt-5 rounded-full bg-mint px-5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink transition-colors hover:bg-mint/85 disabled:opacity-30"
            >
              start a session
            </button>
          </div>
        )}

        {session && !finished && card && (
          <div className="mt-5">
            <div className="flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
              <span>
                card {index + 1} of {session.length}
              </span>
              <span>{card.category}</span>
            </div>
            <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-mint transition-all duration-300"
                style={{ width: `${((index + (revealed ? 1 : 0)) / session.length) * 100}%` }}
              />
            </div>

            <div className="mt-4 min-h-[150px] rounded-xl border border-white/[0.08] bg-[#07080c] p-5">
              <p className="font-heading text-[19px] leading-tight text-foreground">{card.front}</p>
              {revealed ? (
                <p className="mt-4 border-t border-white/[0.06] pt-4 text-[13px] leading-[1.75] text-foreground/70">
                  {card.back}
                </p>
              ) : (
                <p className="mt-4 text-[12.5px] text-white/25">
                  say the definition out loud, then reveal
                </p>
              )}
            </div>

            {!revealed ? (
              <button
                onClick={() => setRevealed(true)}
                className="mt-4 w-full rounded-full border border-mint/40 bg-mint/10 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-mint"
              >
                reveal the answer
              </button>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {GRADES.map((g, i) => (
                  <button
                    key={g.id}
                    onClick={() => grade(g.id)}
                    className={cn(
                      "rounded-lg border py-2 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors",
                      g.tone
                    )}
                  >
                    {g.label}
                    <span className="mt-0.5 block text-[8.5px] tracking-normal text-white/25">
                      {i + 1} · {g.hint}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {finished && (
          <div className="mt-6 rounded-xl border border-mint/25 bg-mint/[0.06] p-6 text-center">
            <Check className="mx-auto h-5 w-5 text-mint" />
            <p className="mt-3 text-[14px] text-foreground/85">
              {session.length} card{session.length === 1 ? "" : "s"} reviewed.
            </p>
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              {due.length} still due in this category. Come back when they are scheduled.
            </p>
            <button
              onClick={() => {
                setSession(null);
                setIndex(0);
              }}
              className="mt-4 rounded-full border border-white/12 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-foreground/70 hover:border-mint/40 hover:text-mint"
            >
              back to the deck
            </button>
          </div>
        )}
      </div>

      <div className="border-t border-white/[0.07] bg-white/[0.015] px-5 py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-white/30">
        {Object.keys(seen).length} cards seen · {mature} at a week or longer · {due.length} due now
      </div>
    </div>
  );
}