import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Clock, Target } from "lucide-react";
import Markdown from "@/components/Markdown";
import Simulator from "@/components/simulators";
import LabDiagram from "@/components/labs/LabDiagram";
import MeasurementTable from "@/components/labs/MeasurementTable";
import WorksheetForm from "@/components/labs/WorksheetForm";
import LabSheetButton from "@/components/labs/LabSheetButton";
import LabHardware from "@/components/labs/LabHardware";
import LabBomExport from "@/components/labs/LabBomExport";
import LabPhotoGuide from "@/components/labs/LabPhotoGuide";
import LabStepList from "@/components/labs/LabStepList";
import BeginnerRamp from "@/components/primer/BeginnerRamp";
import { LAB_PRIMERS } from "@/content/primers";
import WorksCited from "@/components/citations/WorksCited";
import StepSimulator from "@/components/labs/StepSimulator";
import VideoEmbed from "@/components/media/VideoEmbed";
import { Image } from "@/components/ui/image";
import Reader from "@/components/Reader";
import { labImage, labVideo } from "@/content/media";
import { LABS, LAB_CATEGORIES, getLab } from "@/content/labs";
import { getSubject } from "@/content/foundations";
import { labExtras } from "@/content/lab-extras";
import { labHardware } from "@/content/lab-hardware";
import { useProgress } from "@/lib/progress";

export const Route = createFileRoute("/labs/$labId")({
  head: ({ params }) => {
    const lab = getLab(params.labId);
    return {
      meta: [
        { title: `${lab ? lab.title : "Lab"} — Foundry` },
        { name: "description", content: lab ? lab.blurb : "A Foundry simulator lab." },
      ],
    };
  },
  component: LabPage,
});

function LabPage() {
  const { labId } = Route.useParams();
  const lab = getLab(labId);
  const { progress, markLab } = useProgress();

  if (!lab) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-24 text-center">
        <p className="font-heading text-xl text-foreground">That lab does not exist.</p>
        <Link to="/labs" className="mt-4 inline-block text-[13px] text-mint">
          Back to the bench
        </Link>
      </div>
    );
  }

  const done = Boolean(progress.labs[lab.id]?.done);
  const cat = LAB_CATEGORIES.find((c) => c.id === lab.category);
  const idx = LABS.findIndex((l) => l.id === lab.id);
  const next = LABS[(idx + 1) % LABS.length];
  const extras = labExtras(lab.id);
  const hardware = labHardware(lab.id);

  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-10 lg:px-10">
      <Link
        to="/labs"
        search={{ cat: undefined }}
        className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/35 hover:text-white/70"
      >
        <ArrowLeft className="h-3 w-3" /> lab bench
      </Link>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-mint/70">
            {cat?.label} · {lab.difficulty}
          </p>
          <h1 className="mt-3 font-heading text-[clamp(1.7rem,3.2vw,2.5rem)] font-medium leading-[1.06] tracking-[-0.03em] text-foreground">
            {lab.title}
          </h1>
          {lab.subject && (
            <Link
              to="/foundations/$subjectId"
              params={{ subjectId: lab.subject }}
              className="mt-3 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-violet/70 hover:text-violet"
            >
              foundations · {getSubject(lab.subject)?.title || lab.subject}
            </Link>
          )}
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/25">
            <Clock className="h-3 w-3" /> {lab.minutes} min
          </span>
          <LabSheetButton lab={lab} extras={extras} />
          <button
            onClick={() => markLab(lab.id, !done)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[12px] font-medium transition-colors ${
              done
                ? "border border-mint/40 bg-mint/12 text-mint"
                : "bg-foreground text-ink hover:bg-foreground/90"
            }`}
          >
            <Check className="h-3.5 w-3.5" />
            {done ? "Completed" : "Mark complete"}
          </button>
        </div>
      </div>

      <div className="media-motion mt-7 overflow-hidden rounded-2xl border border-white/[0.07]">
        <Image
          src={labImage(lab)}
          alt={`${lab.title} on the bench`}
          className="h-[210px] w-full object-cover sm:h-[280px]"
          fittingType="fill"
        />
      </div>

      <BeginnerRamp
        text={`${lab.title} ${lab.blurb} ${lab.brief} ${(lab.objectives || []).join(" ")}`}
        topics={LAB_PRIMERS[lab.category]}
        className="mt-7"
      />

      <div className="mt-9 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Markdown compact>{lab.brief}</Markdown>
        </div>
        <div className="grid content-start gap-4">
          <div className="rounded-2xl border border-white/[0.07] bg-panel/40 p-5">
            <p className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
              <Target className="h-3 w-3" /> objectives
            </p>
            <ul className="mt-3 grid gap-2">
              {lab.objectives.map((o) => (
                <li key={o} className="flex gap-2 text-[12.5px] leading-relaxed text-foreground/70">
                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-mint/60" />
                  {o}
                </li>
              ))}
            </ul>
          </div>

          <LabStepList lab={lab} />
        </div>
      </div>

      {extras && (
        <section className="mt-12 border-t border-white/[0.07] pt-8">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-violet/70">
              prelab · the theory before the bench
            </p>
            <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
              {extras.measurements.length} quantities to record
            </span>
          </div>
          <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_420px]">
            <div>
              <Markdown compact>{extras.prelab}</Markdown>
            </div>
            <div>
              <LabDiagram name={extras.diagram} />
            </div>
          </div>
          <div className="mt-6">
            <Reader text={extras.prelab} label="Listen to the prelab" />
          </div>
        </section>
      )}

      <LabHardware hardware={hardware} lab={lab} />

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <LabBomExport lab={lab} hardware={hardware} />
      </div>

      <LabPhotoGuide lab={lab} />

      <VideoEmbed
        url={labVideo(lab).url}
        caption={`External lecture · ${labVideo(lab).channel} — ${labVideo(lab).title}`}
      />

      <div className="mt-12 border-t border-white/[0.07] pt-8">
        <p className="mb-3 font-mono text-[9.5px] uppercase tracking-[0.18em] text-mint/70">
          bench · run the experiment
        </p>
        <Simulator name={lab.simulator} config={lab.config} />
      </div>

      <StepSimulator lab={lab} />

      {extras && (
        <div className="mt-8">
          <MeasurementTable labId={lab.id} rows={extras.measurements} />
        </div>
      )}

      <WorksheetForm lab={lab} rows={extras?.measurements || []} />

      <WorksCited kind="lab" entry={lab} />

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-8">
        <p className="max-w-md text-[12.5px] leading-relaxed text-white/30">
          Run the steps above in the simulator. When the behaviour matches the objectives, mark the
          lab complete and move on.
        </p>
        <Link
          to="/labs/$labId"
          params={{ labId: next.id }}
          className="group inline-flex items-center gap-2 rounded-full border border-white/12 px-5 py-2.5 text-[12.5px] text-foreground/85 transition-colors hover:border-mint/40 hover:text-mint"
        >
          Next: {next.title}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}