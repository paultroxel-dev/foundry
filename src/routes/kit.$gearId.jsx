import { Link, createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Box,
  CheckCircle2,
  FileText,
  FlaskConical,
  Gauge,
} from "lucide-react";
import { datasheetsFor } from "@/content/datasheets";
import { KIT, KIT_CATEGORIES, getKit } from "@/content/kit";
import { labsUsingGear } from "@/content/lab-hardware";
import { getLab } from "@/content/labs";
import BeginnerRamp from "@/components/primer/BeginnerRamp";
import { KIT_PRIMERS } from "@/content/primers";
import WorksCited from "@/components/citations/WorksCited";

export const Route = createFileRoute("/kit/$gearId")({
  head: ({ params }) => {
    const gear = getKit(params.gearId);
    return {
      meta: [
        { title: `${gear ? gear.name : "Bench kit"} — Foundry` },
        { name: "description", content: gear ? gear.tagline : "An instrument from the Foundry bench." },
      ],
    };
  },
  component: GearPage,
});

function GearPage() {
  const { gearId } = Route.useParams();
  const gear = getKit(gearId);

  if (!gear) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-24 text-center">
        <p className="font-heading text-xl text-foreground">That instrument is not in the kit.</p>
        <Link to="/kit" className="mt-4 inline-block text-[13px] text-mint">
          Back to the bench kit
        </Link>
      </div>
    );
  }

  const cat = KIT_CATEGORIES.find((c) => c.id === gear.category);
  const idx = KIT.findIndex((k) => k.id === gear.id);
  const next = KIT[(idx + 1) % KIT.length];
  const used = labsUsingGear(gear.id);

  return (
    <div className="mx-auto max-w-[1180px] px-5 pb-24 pt-10 lg:px-10">
      <Link
        to="/kit"
        className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/35 hover:text-white/70"
      >
        <ArrowLeft className="h-3 w-3" /> bench kit
      </Link>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-mint/70">
            {cat?.label} · {gear.role}
          </p>
          <h1 className="mt-3 font-heading text-[clamp(1.7rem,3.2vw,2.5rem)] font-medium leading-[1.06] tracking-[-0.03em] text-foreground">
            {gear.name}
          </h1>
          <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-white/30">
            {gear.maker}
          </p>
        </div>
        <span className="rounded-full border border-mint/25 bg-mint/[0.06] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-mint/85">
          {gear.tier === "required" ? "required" : "optional"}
        </span>
      </div>

      <p className="mt-6 max-w-3xl text-[15px] leading-relaxed text-foreground/80">{gear.tagline}</p>
      <p className="mt-4 max-w-3xl text-[13.5px] leading-relaxed text-muted-foreground">{gear.summary}</p>

      <BeginnerRamp
        text={`${gear.name} ${gear.tagline} ${gear.summary}`}
        topics={KIT_PRIMERS[gear.category]}
        className="mt-6"
      />

      <div className="mt-9 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="grid content-start gap-6">
          <div className="rounded-2xl border border-white/[0.07] bg-panel/40 p-5">
            <p className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
              <Gauge className="h-3 w-3" /> what matters
            </p>
            <dl className="mt-3 grid gap-2.5">
              {gear.specs.map(([k, v]) => (
                <div key={k} className="grid gap-0.5 sm:grid-cols-[150px_1fr] sm:gap-4">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-white/35">
                    {k}
                  </dt>
                  <dd className="text-[12.5px] leading-relaxed text-foreground/75">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-panel/40 p-5">
            <p className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
              <Box className="h-3 w-3" /> in the box
            </p>
            <ul className="mt-3 grid gap-1.5">
              {gear.inTheBox.map((item) => (
                <li key={item} className="flex gap-2 text-[12.5px] leading-relaxed text-foreground/70">
                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-mint/60" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {datasheetsFor(gear.id).length > 0 && (
            <div className="rounded-2xl border border-white/[0.07] bg-panel/40 p-5">
              <p className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
                <FileText className="h-3 w-3" /> datasheets & documentation
              </p>
              <div className="mt-3 grid gap-2">
                {datasheetsFor(gear.id).map((d) => (
                  <a
                    key={d.url}
                    href={d.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.07] px-3 py-2 text-[12.5px] text-foreground/75 transition-colors hover:border-mint/35 hover:text-mint"
                  >
                    {d.label}
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-mint/70">
              first-time setup
            </p>
            <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
              Do these once, in order. A lab that fails on a device that was never verified is a
              wasted evening.
            </p>
            <ol className="mt-4 grid gap-3">
              {gear.setup.map((s, i) => (
                <li key={s} className="rounded-2xl border border-white/[0.07] bg-panel/40 p-5">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 font-mono text-[10px] text-mint/60">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <p className="min-w-0 text-[12.5px] leading-relaxed text-foreground/70">{s}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {gear.safety && (
            <div className="flex gap-3 rounded-2xl border border-ember/20 bg-ember/[0.05] p-4">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-ember/80" />
              <p className="text-[12.5px] leading-relaxed text-ember/80">{gear.safety}</p>
            </div>
          )}
        </div>

        <aside className="grid content-start gap-4">
          <div className="rounded-2xl border border-white/[0.07] bg-panel/40 p-5">
            <p className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
              <FlaskConical className="h-3 w-3" /> used in
            </p>
            {used.length === 0 ? (
              <p className="mt-3 text-[12.5px] leading-relaxed text-white/40">
                General bench use: it supports the labs rather than starring in one.
              </p>
            ) : (
              <ul className="mt-3 grid gap-2">
                {used.map((u) => {
                  const lab = getLab(u.labId);
                  if (!lab) return null;
                  return (
                    <li key={u.labId}>
                      <Link
                        to="/labs/$labId"
                        params={{ labId: u.labId }}
                        className="group flex items-start justify-between gap-2 text-[12.5px] leading-snug text-foreground/75 hover:text-mint"
                      >
                        {lab.title}
                        <span
                          className={`mt-0.5 shrink-0 font-mono text-[9px] uppercase tracking-[0.1em] ${
                            u.required ? "text-mint/60" : "text-white/20"
                          }`}
                        >
                          {u.required ? "req" : "opt"}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-panel/40 p-5">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
              checking it works
            </p>
            <p className="mt-2 flex gap-2 text-[12px] leading-relaxed text-white/45">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-mint/60" />
              A device is verified when a lab step's check passes, not when the software sees it. Do
              the first setup step in the lab that uses it.
            </p>
          </div>

          <Link
            to="/kit/$gearId"
            params={{ gearId: next.id }}
            className="group flex items-center justify-between gap-3 rounded-2xl border border-white/12 p-4 text-[12.5px] text-foreground/85 transition-colors hover:border-mint/40 hover:text-mint"
          >
            <span className="min-w-0">
              <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">
                next in the kit
              </span>
              <span className="mt-1 block truncate">{next.name}</span>
            </span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </aside>
      </div>

      <WorksCited kind="kit" entry={gear} />
    </div>
  );
}