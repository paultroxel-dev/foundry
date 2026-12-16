import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Wrench } from "lucide-react";
import { KIT, KIT_CATEGORIES } from "@/content/kit";
import { labsUsingGear } from "@/content/lab-hardware";
import { LABS } from "@/content/labs";

export const Route = createFileRoute("/required-hardware")({
  head: () => ({
    meta: [
      { title: "Required hardware — Foundry" },
      {
        name: "description",
        content:
          "Every instrument the lab bench assumes, grouped by what it does, with the labs that cannot be done without it and the optional upgrades beside it.",
      },
    ],
  }),
  component: RequiredHardware,
});

const labTitle = (id) => LABS.find((l) => l.id === id)?.title || id;

const REQUIRED = KIT.filter((k) => k.tier === "required");
const OPTIONAL = KIT.filter((k) => k.tier === "optional");

function RequiredHardware() {
  const groups = KIT_CATEGORIES.map((c) => ({
    ...c,
    items: REQUIRED.filter((k) => k.category === c.id),
  })).filter((g) => g.items.length);

  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-14 lg:px-10">
      <Link
        to="/labs"
        className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/35 hover:text-white/70"
      >
        <ArrowLeft className="h-3 w-3" /> lab bench
      </Link>

      <p className="mt-6 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-amber/80">
        <Wrench className="h-3.5 w-3.5" /> required hardware
      </p>
      <h1 className="mt-4 max-w-2xl font-heading text-[clamp(2rem,4vw,3.1rem)] font-medium leading-[1.03] tracking-[-0.03em] text-foreground">
        Everything the bench assumes, in one list.
      </h1>
      <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-muted-foreground">
        The labs are written against this kit. Anything marked required is assumed to be on the bench
        when the procedure starts, because the measurement in the procedure cannot be taken without
        it. Everything else is an upgrade: useful, never the reason a lab fails.
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-6 border-y border-white/[0.07] py-5">
        {[
          [`${REQUIRED.length}`, "required"],
          [`${OPTIONAL.length}`, "optional"],
          [`${groups.length}`, "categories"],
          [`${KIT.reduce((n, k) => n + labsUsingGear(k.id).length, 0)}`, "lab setups"],
        ].map(([v, l]) => (
          <div key={l}>
            <p className="font-heading text-xl text-foreground">{v}</p>
            <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
              {l}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-10">
        {groups.map((g) => (
          <section key={g.id}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-heading text-[17px] tracking-tight text-foreground">{g.label}</h2>
              <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/25">
                {g.items.length} required · {g.hint}
              </p>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {g.items.map((gear) => {
                const used = labsUsingGear(gear.id);
                return (
                  <Link
                    key={gear.id}
                    to="/kit/$gearId"
                    params={{ gearId: gear.id }}
                    className="group rounded-2xl border border-white/[0.07] bg-panel/40 p-5 transition-colors hover:border-amber/35 hover:bg-panel/70"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-heading text-[15px] leading-snug tracking-tight text-foreground">
                          {gear.name}
                        </h3>
                        <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
                          {gear.maker}
                        </p>
                      </div>
                      <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-white/20 transition-transform group-hover:translate-x-0.5 group-hover:text-amber" />
                    </div>

                    <p className="mt-3 text-[12.5px] leading-relaxed text-foreground/65">
                      {gear.role}
                    </p>

                    <p className="mt-3 font-mono text-[9.5px] uppercase tracking-[0.12em] text-amber/60">
                      {used.length
                        ? `${used.length} lab${used.length === 1 ? "" : "s"} · ${used
                            .slice(0, 2)
                            .map((u) => labTitle(u.labId))
                            .join(" · ")}`
                        : "bench support"}
                    </p>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <section className="mt-14">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-heading text-[17px] tracking-tight text-foreground">
            Optional, and worth it
          </h2>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/25">
            {OPTIONAL.length} upgrades
          </p>
        </div>
        <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
          No lab requires these. Each one removes a compromise: a cheaper probe, a faster capture, a
          better iron, a second meter so you stop moving the first.
        </p>

        <div className="mt-5 grid gap-1.5 md:grid-cols-2">
          {OPTIONAL.map((gear) => (
            <Link
              key={gear.id}
              to="/kit/$gearId"
              params={{ gearId: gear.id }}
              className="flex items-baseline justify-between gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-white/[0.04]"
            >
              <span className="min-w-0 truncate text-[12.5px] text-foreground/75">{gear.name}</span>
              <span className="shrink-0 font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/25">
                {gear.category}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <div className="mt-12 rounded-2xl border border-white/[0.07] bg-panel/30 p-6">
        <p className="font-heading text-[15px] text-foreground">If you own only part of this</p>
        <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
          Start with the capture and bench categories: a capture board, a multimeter, an iron and a
          supply carry the majority of the labs. Every lab page names the gear it needs at the top, so
          you can read the procedure first and buy for the one you intend to do.
        </p>
        <Link
          to="/kit"
          className="mt-4 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-amber/80 hover:text-amber"
        >
          the full bench kit <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}