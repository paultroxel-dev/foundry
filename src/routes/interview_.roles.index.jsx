import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Briefcase, MessagesSquare } from "lucide-react";
import { INTERVIEW_ROLES } from "@/content/interview-roles";
import { ALL_QUESTIONS } from "@/content/interview";

export const Route = createFileRoute("/interview_/roles/")({
  head: () => ({
    meta: [
      { title: "Interview role banks — Foundry" },
      {
        name: "description",
        content:
          "The same question bank, arranged as the loop you will actually sit: firmware, hardware security, validation, analog and power, product security.",
      },
    ],
  }),
  component: RolesPage,
});

function RolesPage() {
  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-14 lg:px-10">
      <Link
        to="/interview"
        className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30 hover:text-mint"
      >
        ← the interview
      </Link>

      <div className="mt-5 max-w-3xl">
        <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-mint/80">
          <Briefcase className="h-3.5 w-3.5" /> role banks · {INTERVIEW_ROLES.length} loops
        </p>
        <h1 className="mt-3 font-heading text-[clamp(1.9rem,4vw,2.9rem)] font-medium leading-[1.06] tracking-[-0.03em] text-foreground">
          The same bank, arranged the way the day goes.
        </h1>
        <p className="mt-4 text-[14.5px] leading-relaxed text-foreground/65">
          A role is a sequence of rounds, each with its own purpose. Pick the job you are actually
          applying for and rehearse in that order: what each round is for, what the interviewer pushes
          on, and the questions to have an answer ready for before you walk in.
        </p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {INTERVIEW_ROLES.map((role) => {
          const questionCount = role.rounds.reduce((n, round) => n + round.asks.length, 0);
          return (
            <Link
              key={role.id}
              to="/interview/roles/$roleId"
              params={{ roleId: role.id }}
              className="group flex flex-col rounded-2xl border border-white/[0.07] bg-panel/25 p-5 transition-colors hover:border-mint/30"
            >
              <p className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-white/30">
                {role.kicker}
              </p>
              <h2 className="mt-1.5 font-heading text-[17px] font-medium leading-tight tracking-tight text-foreground group-hover:text-mint">
                {role.title}
              </h2>
              <p className="mt-2 flex-1 text-[12.5px] leading-relaxed text-foreground/55">{role.blurb}</p>
              <div className="mt-3 flex items-center gap-3 font-mono text-[9px] uppercase tracking-[0.1em] text-white/30">
                <span>{role.rounds.length} rounds</span>
                <span>{questionCount} questions</span>
                <ArrowUpRight className="ml-auto h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5" />
              </div>
            </Link>
          );
        })}
      </div>

      <p className="mt-10 border-t border-white/[0.06] pt-5 text-[12.5px] leading-relaxed text-white/30">
        Every question links back into the full bank at {ALL_QUESTIONS.length} questions, where the
        answer, the follow-ups and the trap are written out.
      </p>
    </div>
  );
}