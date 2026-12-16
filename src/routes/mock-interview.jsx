import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import MockSession from "@/components/interview/MockSession";

export const Route = createFileRoute("/mock-interview")({
  head: () => ({
    meta: [
      { title: "Mock interview — Foundry" },
      {
        name: "description",
        content:
          "Answer real interview questions at your level and get each one marked as you go, with the gap, the stronger version and the follow-up they would ask next.",
      },
    ],
  }),
  component: MockInterviewPage,
});

function MockInterviewPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 pb-20 pt-10 lg:px-10">
      <Link
        to="/interview"
        className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30 transition-colors hover:text-mint"
      >
        <ArrowLeft className="h-3 w-3" />
        the question bank
      </Link>

      <div className="mt-5">
        <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-mint/70">
          career &amp; craft · the interview
        </p>
        <h1 className="mt-4 font-heading text-[clamp(2rem,4.4vw,3.2rem)] font-medium leading-[1.03] tracking-[-0.03em] text-foreground">
          Answer under the clock, and get the mark as you go.
        </h1>
        <p className="mt-4 max-w-3xl text-[14.5px] leading-relaxed text-foreground/65">
          Five questions drawn from the bank at the level you pick. You write the answer, it is
          marked against the reference answer for that question, and the running average tells you
          whether you are climbing or repeating the same gap. Reading the answers is study; this is
          the rehearsal.
        </p>
      </div>

      <div className="mt-8">
        <MockSession />
      </div>
    </div>
  );
}