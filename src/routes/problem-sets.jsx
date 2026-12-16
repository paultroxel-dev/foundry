import { createFileRoute, Link } from "@tanstack/react-router";
import WorkedProblem from "@/components/problemset/WorkedProblem";
import { PROBLEM_SETS, PROBLEM_SET_STATS } from "@/content/problem-sets";
import { TEXTBOOKS } from "@/content/syllabus";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/problem-sets")({
  validateSearch: (search) => ({ set: typeof search.set === "string" ? search.set : undefined }),
  head: () => ({
    meta: [
      { title: "Problem sets — Foundry" },
      {
        name: "description",
        content:
          "Chapter problem sets written the way they are examined: a statement, a hint, a full worked solution and the trap that costs marks.",
      },
    ],
  }),
  component: ProblemSetsPage,
});

function ProblemSetsPage() {
  const { set } = Route.useSearch();
  const shown = set ? PROBLEM_SETS.filter((s) => s.id === set) : PROBLEM_SETS;
  const sets = shown.length ? shown : PROBLEM_SETS;

  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-12 lg:px-10">
      <div className="max-w-3xl">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mint/70">
          practice · {PROBLEM_SET_STATS.sets} sets · {PROBLEM_SET_STATS.problems} problems
        </p>
        <h1 className="mt-3 font-heading text-[clamp(1.9rem,4vw,2.9rem)] font-medium leading-[1.06] tracking-[-0.03em] text-foreground">
          Problems, with the marks you would lose.
        </h1>
        <p className="mt-4 text-[14.5px] leading-relaxed text-foreground/65">
          Each set follows one textbook chapter. Work the problem on paper first, then open the working:
          every step shows its arithmetic, and every problem ends with the mistake that costs marks in
          an exam or a design review.
        </p>
      </div>

      <nav className="mt-6 flex flex-wrap items-center gap-1.5 border-y border-white/[0.06] py-3">
        <span className="mr-1 font-mono text-[9px] uppercase tracking-[0.18em] text-white/25">sets</span>
        <Link
          to="/problem-sets"
          className={cn(
            "rounded-full border px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-colors",
            set ? "border-white/10 text-white/40 hover:border-mint/30 hover:text-mint" : "border-mint/40 bg-mint/10 text-mint"
          )}
        >
          all
        </Link>
        {PROBLEM_SETS.map((s) => (
          <Link
            key={s.id}
            to="/problem-sets"
            search={{ set: s.id }}
            className={cn(
              "rounded-full border px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-colors",
              set === s.id
                ? "border-mint/40 bg-mint/10 text-mint"
                : "border-white/10 text-white/40 hover:border-mint/30 hover:text-mint"
            )}
          >
            {TEXTBOOKS[s.book]?.short || s.book} · {s.chapter}
          </Link>
        ))}
      </nav>

      <div className="mt-10 grid gap-12">
        {sets.map((set_) => (
          <section key={set_.id} id={`set-${set_.id}`} className="min-w-0 scroll-mt-24">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/[0.07] pb-3">
              <div>
                <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-mint/60">
                  {TEXTBOOKS[set_.book]?.author || set_.book} · {set_.chapter} · {set_.level}
                </p>
                <h2 className="mt-1.5 font-heading text-[21px] font-medium tracking-tight text-foreground">{set_.title}</h2>
              </div>
              <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
                {set_.problems.length} problems
              </span>
            </div>
            <div className="mt-4 grid min-w-0 gap-3">
              {set_.problems.map((problem, i) => (
                <WorkedProblem key={problem.id} problem={problem} index={i} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <p className="mt-12 border-t border-white/[0.06] pt-5 text-[12.5px] leading-relaxed text-white/30">
        Numbers are chosen so the arithmetic closes without a calculator: if your answer needs six
        significant figures, the method went wrong somewhere.
      </p>
    </div>
  );
}