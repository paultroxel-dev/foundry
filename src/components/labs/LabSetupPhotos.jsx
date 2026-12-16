import { Camera } from "lucide-react";
import { Image } from "@/components/ui/image";
import { labSetupPhotos } from "@/content/media";

// The physical side of a lab: two photographs of the bench, one showing the
// detail that diagrams get wrong (which way the clip goes on, where the iron
// sits) and one showing the whole setup. Captions are the instruction.
export default function LabSetupPhotos({ lab, className = "mt-8" }) {
  const photos = labSetupPhotos(lab);
  if (!photos.length) return null;

  return (
    <section className={className}>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-amber/70">
          <Camera className="h-3 w-3" /> what it looks like in the hand
        </p>
        <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
          {photos.length} reference shots
        </span>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {photos.map((p) => (
          <figure
            key={p.key}
            className="overflow-hidden rounded-xl border border-white/[0.07] bg-[#07080c]"
          >
            <Image
              src={p.src}
              alt={p.caption}
              fittingType="fill"
              className="h-[170px] w-full object-cover sm:h-[190px]"
            />
            <figcaption className="border-t border-white/[0.06] px-3 py-2 text-[10.5px] leading-snug text-white/40">
              {p.caption}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}