import { Link, createFileRoute } from "@tanstack/react-router";
import { Check, Clock, FlaskConical, Play } from "lucide-react";
import { LABS, LAB_CATEGORIES } from "@/content/labs";
import { labImage } from "@/content/media";
import HardwareTile from "@/components/labs/HardwareTile";
import { Image } from "@/components/ui/image";
import { useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/labs/")({
  validateSearch: (search) => ({
    cat: typeof search.cat === "string" ? search.cat : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Lab bench — Foundry" },
      {
        name: "description",
        content:
          "A working lab bench: foundations labs on bases, dividers, transients, sampling and entropy, plus logic gates, K-maps, a four-register CPU, RC filters, stack overflows, heap chunks, bus decoders, a UART decode race, a wiring canvas, a scope playground and a correlation power attack.",
      },
    ],
  }),
  component: Labs,
});

const DIFF_TONE = {
  Intro: "border-mint/30 bg-mint/10 text-mint",
  Core: "border-azure/30 bg-azure/10 text-azure",
  Advanced: "border-violet/30 bg-violet/10 text-violet",
};

function Labs() {
  const { cat } = Route.useSearch();
  const { progress } = useProgress();
  const list = cat ? LABS.filter((l) => l.category === cat) : LABS;
  const activeCat = LAB_CATEGORIES.find((c) => c.id === cat);

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-14 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-mint/70">
            the lab bench
          </p>
          <h1 className="mt-4 max-w-2xl font-heading text-[clamp(2rem,4vw,3.2rem)] font-medium leading-[1.02] tracking-[-0.03em] text-foreground">
            {activeCat ? activeCat.label : `${LABS.length} instruments, no slides.`}
          </h1>
          <p className="mt-4 max-w-xl text-[14px] leading-relaxed text-muted-foreground">
            {activeCat
              ? activeCat.hint
              : "Every lab is interactive. Toggle inputs, overflow a buffer, sweep a glitch, run a correlation attack. The instrument responds, and that is the lesson."}
          </p>
        </div>
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-white/30">
          <FlaskConical className="h-3.5 w-3.5 text-mint" /> {LABS.length} labs
        </div>
      </div>

      <div className="mt-9 flex flex-wrap gap-2">
        <Link
          to="/labs"
          search={{ cat: undefined }}
          className={cn(
            "rounded-full border px-4 py-1.5 text-[12px] transition-colors",
            !cat
              ? "border-mint/40 bg-mint/12 text-mint"
              : "border-white/10 text-white/45 hover:border-white/25 hover:text-white/75"
          )}
        >
          All
        </Link>
        {LAB_CATEGORIES.map((c) => (
          <Link
            key={c.id}
            to="/labs"
            search={{ cat: c.id }}
            className={cn(
              "rounded-full border px-4 py-1.5 text-[12px] transition-colors",
              cat === c.id
                ? "border-mint/40 bg-mint/12 text-mint"
                : "border-white/10 text-white/45 hover:border-white/25 hover:text-white/75"
            )}
          >
            {c.label}
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {!cat && <HardwareTile />}
        {list.map((lab) => {
          const done = progress.labs[lab.id]?.done;
          return (
            <Link
              key={lab.id}
              to="/labs/$labId"
              params={{ labId: lab.id }}
              className="group flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-panel/40 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-mint/25 hover:bg-panel/70"
            >
              <div>
                <div className="media-motion mb-5 overflow-hidden rounded-xl border border-white/[0.06]">
                  <Image
                    src={labImage(lab)}
                    alt={`${lab.title} on the bench`}
                    className="h-[132px] w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    fittingType="fill"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] ${
                      DIFF_TONE[lab.difficulty] || DIFF_TONE.Intro
                    }`}
                  >
                    {lab.difficulty}
                  </span>
                  {done && (
                    <span className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.12em] text-mint">
                      <Check className="h-3 w-3" /> done
                    </span>
                  )}
                </div>
                <h2 className="mt-6 font-heading text-[16px] tracking-tight text-foreground">
                  {lab.title}
                </h2>
                <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">{lab.blurb}</p>
              </div>

              <div className="mt-6 flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
                  <Clock className="h-3 w-3" /> {lab.minutes} min
                </span>
                <span className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-mint/60 transition-colors group-hover:text-mint">
                  <Play className="h-3 w-3" /> open
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}