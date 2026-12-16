import { Link } from "@tanstack/react-router";
import { Camera } from "lucide-react";
import { Image } from "@/components/ui/image";
import { photosForLab } from "@/content/lab-photos";

// Photographic reference for a lab: the real setup, close up, next to what to
// check on your own bench once you have copied the pose. Sits alongside the
// diagrams and the vector figures rather than replacing them.
export default function LabPhotoGuide({ lab, className = "mt-10" }) {
  const photos = photosForLab(lab);
  if (!photos.length) return null;

  return (
    <section className={className}>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-mint/70">
          <Camera className="h-3 w-3" /> photographic reference · the real setup
        </p>
        <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
          {photos.length} close-ups
        </span>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {photos.map((p, i) => (
          <figure
            key={p.id}
            className={`overflow-hidden rounded-xl border border-white/[0.07] bg-[#07080c] ${
              i === 0 ? "sm:col-span-2" : ""
            }`}
          >
            <Image
              src={p.src}
              alt={p.title}
              fittingType="fill"
              className={`w-full object-cover ${i === 0 ? "h-[210px] sm:h-[300px]" : "h-[180px]"}`}
            />
            <figcaption className="border-t border-white/[0.06] px-4 py-3">
              <p className="text-[12.5px] font-medium text-foreground/90">{p.title}</p>
              <p className="mt-1 text-[12px] leading-relaxed text-white/45">{p.shows}</p>
              <p className="mt-2 flex gap-2 text-[12px] leading-relaxed text-white/55">
                <span className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-mint/60" />
                <span>
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-mint/60">
                    check
                  </span>{" "}
                  {p.check}
                </span>
              </p>
            </figcaption>
          </figure>
        ))}
      </div>

      <Link
        to="/lab-photos"
        className="mt-3 inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30 hover:text-mint"
      >
        the whole bench photo library →
      </Link>
    </section>
  );
}