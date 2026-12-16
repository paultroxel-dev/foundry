import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, Camera } from "lucide-react";
import { Image } from "@/components/ui/image";
import { LAB_PHOTOS, labsForPhoto } from "@/content/lab-photos";
import { LABS } from "@/content/labs";
import WorksCited from "@/components/citations/WorksCited";

export const Route = createFileRoute("/lab-photos")({
  head: () => ({
    meta: [
      { title: "Bench photo library — Foundry" },
      {
        name: "description",
        content:
          "Photographs of the real bench setups: soldering a header, clipping a flash chip, probing a signal, hot air on a QFN.",
      },
    ],
  }),
  component: LabPhotosPage,
});

function LabPhotosPage() {
  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-10 lg:px-10">
      <Link
        to="/labs"
        search={{ cat: undefined }}
        className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/35 hover:text-white/70"
      >
        <ArrowLeft className="h-3 w-3" /> lab bench
      </Link>

      <p className="mt-8 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-mint/70">
        <Camera className="h-3 w-3" /> reference · photographs
      </p>
      <h1 className="mt-3 font-heading text-[clamp(1.7rem,3.2vw,2.4rem)] font-medium leading-[1.08] tracking-[-0.03em] text-foreground">
        What the setup actually looks like
      </h1>
      <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-foreground/70">
        Every lab shows the three of these that its own steps talk about. Here they all are in one
        place, each with what is in frame and what to check once you have copied it, so a step can
        be followed without the equipment and the equipment can be recognised when it arrives.
      </p>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {LAB_PHOTOS.map((p) => {
          const labs = labsForPhoto(p.id, LABS).slice(0, 3);
          return (
            <figure
              key={p.id}
              className="overflow-hidden rounded-2xl border border-white/[0.07] bg-panel/30"
            >
              <Image
                src={p.src}
                alt={p.title}
                fittingType="fill"
                className="h-[220px] w-full object-cover sm:h-[250px]"
              />
              <figcaption className="p-4">
                <p className="text-[13.5px] font-medium text-foreground">{p.title}</p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-white/45">{p.shows}</p>
                <p className="mt-2.5 flex gap-2 text-[12.5px] leading-relaxed text-white/60">
                  <span className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-mint/60" />
                  <span>
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-mint/60">
                      check
                    </span>{" "}
                    {p.check}
                  </span>
                </p>
                {labs.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 border-t border-white/[0.06] pt-2.5">
                    <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/25">
                      in these labs
                    </span>
                    {labs.map((lab) => (
                      <Link
                        key={lab.id}
                        to="/labs/$labId"
                        params={{ labId: lab.id }}
                        className="text-[11.5px] text-mint/70 underline decoration-mint/20 underline-offset-2 hover:text-mint"
                      >
                        {lab.title}
                      </Link>
                    ))}
                  </div>
                )}
              </figcaption>
            </figure>
          );
        })}
      </div>

      <WorksCited ids={["art-of-electronics", "ipc-jstd"]} heading="Works cited" />
    </div>
  );
}