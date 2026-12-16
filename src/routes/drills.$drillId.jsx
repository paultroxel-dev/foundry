import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import DrillRunner from "@/components/drills/DrillRunner";
import WorksCited from "@/components/citations/WorksCited";
import { DRILLS, getDrill } from "@/content/drills";
import BeginnerRamp from "@/components/primer/BeginnerRamp";
import { DRILL_PRIMERS } from "@/content/primers";

export const Route = createFileRoute("/drills/$drillId")({
  head: ({ params }) => {
    const d = getDrill(params.drillId);
    return {
      meta: [
        { title: `${d ? d.title : "Drill"} — Foundry` },
        { name: "description", content: d ? d.blurb : "A Foundry drill." },
      ],
    };
  },
  component: DrillPage,
});

function DrillPage() {
  const { drillId } = Route.useParams();
  const drill = getDrill(drillId);

  if (!drill) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-24 text-center">
        <p className="font-heading text-xl text-foreground">That drill does not exist.</p>
        <Link to="/drills" className="mt-4 inline-block text-[13px] text-amber">
          Back to the drills
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[820px] px-5 pb-24 pt-10 lg:px-10">
      <Link
        to="/drills"
        className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/35 hover:text-white/70"
      >
        <ArrowLeft className="h-3 w-3" /> drills
      </Link>

      <h1 className="mt-7 font-heading text-[clamp(1.7rem,3.2vw,2.4rem)] font-medium leading-[1.06] tracking-[-0.03em] text-foreground">
        {drill.title}
      </h1>
      <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-muted-foreground">{drill.blurb}</p>

      <BeginnerRamp
        text={`${drill.title} ${drill.blurb}`}
        topics={DRILL_PRIMERS[drill.icon]}
        className="mt-6"
      />

      <div className="mt-8">
        <DrillRunner drill={drill} />
      </div>

      <div className="mt-10 border-t border-white/[0.07] pt-6">
        <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
          other drills
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {DRILLS.filter((d) => d.id !== drill.id).map((d) => (
            <Link
              key={d.id}
              to="/drills/$drillId"
              params={{ drillId: d.id }}
              className="rounded-full border border-white/10 px-3.5 py-1.5 text-[12px] text-white/45 transition-colors hover:border-amber/40 hover:text-amber"
            >
              {d.title}
            </Link>
          ))}
        </div>
      </div>

      <WorksCited kind="drill" entry={drill} />
    </div>
  );
}