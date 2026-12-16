import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Cpu, ShieldCheck, Wrench } from "lucide-react";
import { KIT, KIT_CATEGORIES } from "@/content/kit";
import { labsUsingGear } from "@/content/lab-hardware";

export const Route = createFileRoute("/kit/")({
  head: () => ({
    meta: [
      { title: "Bench kit — Foundry" },
      {
        name: "description",
        content:
          "The hardware every Foundry lab assumes: ChipWhisperer Husky, Tigard, Bus Pirate, FaultyCat, logic analyser, scope, bench supply, meter, and the rest of the bench.",
      },
    ],
  }),
  component: KitPage,
});

function KitPage() {
  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-14 lg:px-10">
      <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-mint/70">the bench kit</p>
      <h1 className="mt-4 max-w-2xl font-heading text-[clamp(2rem,4vw,3.1rem)] font-medium leading-[1.03] tracking-[-0.03em] text-foreground">
        Everything the labs assume you already own.
      </h1>
      <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-muted-foreground">
        Every lab in Foundry is written against real hardware, and this is that hardware. Each item
        below has a role, the specs that matter, what is in the box, and the first-time setup steps
        that get it talking to your machine. Read the item before the lab that needs it, not during.
      </p>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          [KIT.length, "instruments"],
          [KIT_CATEGORIES.length, "categories"],
          ["3.3 V", "the rail everything runs on"],
          ["10 kHz", "the speed that fixes most scans"],
        ].map(([v, l]) => (
          <div key={l} className="rounded-2xl border border-white/[0.07] bg-panel/40 p-4">
            <p className="font-heading text-xl text-foreground">{v}</p>
            <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
              {l}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex gap-3 rounded-2xl border border-mint/20 bg-mint/[0.05] p-5">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-mint/80" />
        <div>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-mint/80">
            four rules that hold for every lab
          </p>
          <ul className="mt-2 grid gap-1.5 text-[12.5px] leading-relaxed text-foreground/70">
            <li>Ground first, rail second, signal third. Every time, on every board.</li>
            <li>Set the current limit before you set the voltage, not after.</li>
            <li>Measure the rail at the chip's own pins. The supply's display is not the chip's voltage.</li>
            <li>Write the number down. A reading you did not record is a measurement you will repeat.</li>
          </ul>
        </div>
      </div>

      {KIT_CATEGORIES.map((cat) => {
        const items = KIT.filter((k) => k.category === cat.id);
        if (items.length === 0) return null;
        return (
          <section key={cat.id} className="mt-12">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-heading text-[17px] font-medium text-foreground">{cat.label}</h2>
              <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/25">
                {items.length} · {cat.hint}
              </span>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {items.map((gear) => {
                const used = labsUsingGear(gear.id);
                return (
                  <Link
                    key={gear.id}
                    to="/kit/$gearId"
                    params={{ gearId: gear.id }}
                    className="group rounded-2xl border border-white/[0.07] bg-panel/40 p-5 transition-colors hover:border-mint/30"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-heading text-[14.5px] font-medium text-foreground">
                          {gear.name}
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/30">
                          {gear.maker}
                        </p>
                      </div>
                      <Cpu className="h-4 w-4 shrink-0 text-white/20 transition-colors group-hover:text-mint/60" />
                    </div>
                    <p className="mt-3 text-[12.5px] leading-relaxed text-muted-foreground">
                      {gear.tagline}
                    </p>
                    <p className="mt-3 flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-mint/60">
                      <Wrench className="h-3 w-3" />
                      {used.length === 0
                        ? "general bench use"
                        : `${used.length} ${used.length === 1 ? "lab" : "labs"}`}
                    </p>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-8">
        <p className="max-w-md text-[12.5px] leading-relaxed text-white/30">
          Nothing here is a suggestion. A lab that says Husky expects a Husky, because the timing,
          the gain stage and the software all assume it.
        </p>
        <Link
          to="/labs"
          search={{ cat: undefined }}
          className="group inline-flex items-center gap-2 rounded-full border border-white/12 px-5 py-2.5 text-[12.5px] text-foreground/85 transition-colors hover:border-mint/40 hover:text-mint"
        >
          Take it to the lab bench
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}