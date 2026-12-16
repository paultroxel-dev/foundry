import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, CornerDownRight, Mic, TriangleAlert } from "lucide-react";
import { INTERVIEW_ROLES, getRole } from "@/content/interview-roles";
import { ALL_QUESTIONS } from "@/content/interview";

export const Route = createFileRoute("/interview_/roles/$roleId")({
  head: () => ({
    meta: [{ title: "Role bank — Foundry" }],
  }),
  component: RolePage,
});

function RolePage() {
  const { roleId } = Route.useParams();
  const role = getRole(roleId);
  const byId = useMemo(() => new Map(ALL_QUESTIONS.map((q) => [q.id, q])), []);

  if (!role) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20">
        <p className="text-[13px] text-white/40">That role bank does not exist.</p>
        <Link to="/interview/roles" className="mt-4 inline-block text-[13px] text-mint">
          All role banks
        </Link>
      </div>
    );
  }

  const position = INTERVIEW_ROLES.findIndex((entry) => entry.id === role.id);
  const next = INTERVIEW_ROLES[position + 1] || null;

  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-14 lg:px-10">
      <Link
        to="/interview/roles"
        className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30 hover:text-mint"
      >
        <ArrowLeft className="h-3 w-3" /> role banks
      </Link>

      <div className="mt-5 max-w-3xl">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-mint/70">{role.kicker}</p>
        <h1 className="mt-2 font-heading text-[clamp(1.8rem,3.6vw,2.6rem)] font-medium leading-[1.06] tracking-[-0.03em] text-foreground">
          {role.title}
        </h1>
        <p className="mt-3 text-[14.5px] leading-relaxed text-foreground/65">{role.blurb}</p>
        <p className="mt-3 rounded-xl border border-violet/25 bg-violet/[0.05] px-3.5 py-3 text-[13px] leading-relaxed text-violet/80">
          <span className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-violet/60">
            what changes with level ·{" "}
          </span>
          {role.levelShift}
        </p>
      </div>

      <div className="mt-9 grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
        <div>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/35">the loop</p>
          <ol className="mt-3 grid gap-3">
            {role.rounds.map((round, index) => (
              <li key={round.name} className="rounded-2xl border border-white/[0.07] bg-panel/25 p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-heading text-[15px] font-medium text-foreground">
                    <span className="mr-2 font-mono text-[11px] text-mint/60">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {round.name}
                  </p>
                  <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">
                    {round.minutes} · {round.format}
                  </span>
                </div>

                <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/60">{round.focus}</p>
                <p className="mt-2 flex gap-2 text-[12px] leading-relaxed text-amber/75">
                  <TriangleAlert className="mt-0.5 h-3 w-3 shrink-0" />
                  {round.press}
                </p>

                <p className="mt-3 font-mono text-[8.5px] uppercase tracking-[0.14em] text-white/25">
                  have an answer ready for
                </p>
                <ul className="mt-1 grid gap-1">
                  {round.asks.map((id) => {
                    const question = byId.get(id);
                    return (
                      <li key={id}>
                        <Link
                          to="/interview"
                          hash={id}
                          className="group flex items-start gap-1.5 text-[12.5px] leading-relaxed text-foreground/60 hover:text-mint"
                        >
                          <CornerDownRight className="mt-[3px] h-3 w-3 shrink-0 text-white/20" />
                          <span className="min-w-0">{question ? question.q : id}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ol>
        </div>

        <div className="grid content-start gap-6">
          <section>
            <h2 className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/35">
              what they are buying
            </h2>
            <ul className="mt-2 grid gap-1.5">
              {role.looksFor.map((item) => (
                <li key={item} className="flex gap-2 text-[12.5px] leading-relaxed text-foreground/60">
                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-mint/60" />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section className="border-t border-white/[0.06] pt-5">
            <h2 className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/35">
              the stories to have ready
            </h2>
            <ul className="mt-2 grid gap-1.5">
              {role.storyToHave.map((item) => (
                <li key={item} className="flex gap-2 text-[12.5px] leading-relaxed text-foreground/60">
                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-violet/60" />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section className="border-t border-white/[0.06] pt-5">
            <h2 className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-ember/60">
              what sinks a candidate
            </h2>
            <ul className="mt-2 grid gap-1.5">
              {role.redFlags.map((item) => (
                <li key={item} className="flex gap-2 text-[12.5px] leading-relaxed text-ember/70">
                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-ember/50" />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section className="border-t border-white/[0.06] pt-5">
            <h2 className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/35">
              practise here
            </h2>
            <ul className="mt-2 grid gap-1.5">
              {role.prep.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="group inline-flex items-center gap-1.5 text-[12.5px] text-foreground/60 hover:text-mint"
                  >
                    {item.label}
                    <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <Link
            to="/mock-interview"
            className="flex items-center gap-2 rounded-xl border border-mint/25 bg-mint/[0.05] px-3.5 py-3 font-mono text-[9.5px] uppercase tracking-[0.12em] text-mint/85 transition-colors hover:border-mint/50"
          >
            <Mic className="h-3.5 w-3.5" /> rehearse this loop
          </Link>
        </div>
      </div>

      {next && (
        <div className="mt-10 border-t border-white/[0.06] pt-5">
          <Link
            to="/interview/roles/$roleId"
            params={{ roleId: next.id }}
            className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-mint/80 hover:text-mint"
          >
            next loop: {next.title} →
          </Link>
        </div>
      )}
    </div>
  );
}