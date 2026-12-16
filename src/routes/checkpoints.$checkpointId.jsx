import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import QuizRunner from "@/components/checkpoints/QuizRunner";
import WorksCited from "@/components/citations/WorksCited";
import { getCheckpoint } from "@/content/checkpoints";
import BeginnerRamp from "@/components/primer/BeginnerRamp";
import { COURSE_PRIMERS } from "@/content/primers";

export const Route = createFileRoute("/checkpoints/$checkpointId")({
  loader: ({ params }) => {
    const checkpoint = getCheckpoint(params.checkpointId);
    if (!checkpoint) throw notFound();
    return { id: checkpoint.id, title: checkpoint.title };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? "Checkpoint"} — Foundry` },
      { name: "description", content: "A graded question set with an explanation for every answer." },
    ],
  }),
  component: CheckpointPage,
});

function CheckpointPage() {
  const { checkpointId } = Route.useParams();
  const checkpoint = getCheckpoint(checkpointId);

  return (
    <div className="mx-auto max-w-[820px] px-5 pb-24 pt-14 lg:px-10">
      <Link
        to="/checkpoints"
        className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/35 hover:text-mint"
      >
        <ArrowLeft className="h-3 w-3" /> all checkpoints
      </Link>

      <h1 className="mt-5 max-w-2xl font-heading text-[clamp(1.9rem,3.6vw,2.8rem)] font-medium leading-[1.04] tracking-[-0.03em] text-foreground">
        {checkpoint.title}
      </h1>
      <p className="mt-3 max-w-xl text-[13.5px] leading-relaxed text-muted-foreground">
        {checkpoint.blurb ||
          "Pick one answer per question, then grade. Every question explains itself afterwards, right or wrong."}
      </p>

      <BeginnerRamp
        text={`${checkpoint.title} ${checkpoint.blurb || ""}`}
        topics={COURSE_PRIMERS[checkpoint.courseId]}
        className="mt-6"
      />

      <QuizRunner checkpoint={checkpoint} />

      <WorksCited kind="checkpoint" entry={checkpoint} />
    </div>
  );
}