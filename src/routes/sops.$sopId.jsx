import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ShieldAlert, Wrench } from "lucide-react";
import Reader from "@/components/Reader";
import SopStepList from "@/components/sops/SopStepList";
import BeginnerRamp from "@/components/primer/BeginnerRamp";
import { SOP_PRIMERS } from "@/content/primers";
import ProcedureOrder from "@/components/sops/ProcedureOrder";
import WorksCited from "@/components/citations/WorksCited";
import VideoEmbed from "@/components/media/VideoEmbed";
import { sopVideo } from "@/content/media";
import { SOPS, getSop, sopText } from "@/content/sops";
import { getEntry } from "@/content/encyclopedia";

export const Route = createFileRoute("/sops/$sopId")({
  head: ({ params }) => {
    const s = getSop(params.sopId);
    return {
      meta: [
        { title: `${s ? `${s.tool}: ${s.variant}` : "Procedure"} — Foundry` },
        { name: "description", content: s ? s.purpose : "A Foundry tool procedure." },
      ],
    };
  },
  component: SopPage,
});

const RISK_TEXT = {
  low: "Low risk. Reading only, or a reversible change.",
  medium: "Medium risk. You are driving a bus or halting a core. A wrong connection can damage the target.",
  high: "High risk. Heat, faults, or writes. Work on a spare and confirm the recovery path first.",
};

function SopPage() {
  const { sopId } = Route.useParams();
  const sop = getSop(sopId);

  if (!sop) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-24 text-center">
        <p className="font-heading text-xl text-foreground">That procedure does not exist.</p>
        <Link to="/sops" className="mt-4 inline-block text-[13px] text-azure">
          Back to the procedures
        </Link>
      </div>
    );
  }

  const idx = SOPS.findIndex((s) => s.id === sop.id);
  const next = SOPS[(idx + 1) % SOPS.length];
  const related = sop.related
    .map((id) => ({ entry: getEntry(id), sop: getSop(id) }))
    .filter((r) => r.entry || r.sop);

  return (
    <div className="mx-auto max-w-[1080px] px-5 pb-24 pt-10 lg:px-10">
      <Link
        to="/sops"
        className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/35 hover:text-white/70"
      >
        <ArrowLeft className="h-3 w-3" /> procedures
      </Link>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-azure/70">
            <Wrench className="h-3 w-3" /> {sop.tool} · {sop.difficulty} · {sop.minutes} min
          </p>
          <h1 className="mt-3 font-heading text-[clamp(1.7rem,3.2vw,2.5rem)] font-medium leading-[1.06] tracking-[-0.03em] text-foreground">
            {sop.variant}
          </h1>
          <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-muted-foreground">
            {sop.purpose}
          </p>
        </div>
      </div>

      <BeginnerRamp text={sopText(sop)} topics={SOP_PRIMERS[sop.category]} className="mt-6" />

      <div
        className={`mt-6 flex items-start gap-3 rounded-2xl border p-4 ${
          sop.risk === "high"
            ? "border-ember/30 bg-ember/[0.07]"
            : sop.risk === "medium"
            ? "border-amber/30 bg-amber/[0.07]"
            : "border-mint/25 bg-mint/[0.06]"
        }`}
      >
        <ShieldAlert
          className={`mt-0.5 h-4 w-4 shrink-0 ${
            sop.risk === "high" ? "text-ember" : sop.risk === "medium" ? "text-amber" : "text-mint"
          }`}
        />
        <div>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/40">
            {sop.risk} risk
          </p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-foreground/70">
            {RISK_TEXT[sop.risk]} {sop.riskNote}
          </p>
        </div>
      </div>

      <VideoEmbed
        url={sopVideo(sop).url}
        caption={`External lecture · ${sopVideo(sop).channel} — ${sopVideo(sop).title}`}
      />

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_280px]">
        <div>
          <SopStepList sop={sop} />

          <ProcedureOrder sop={sop} />

          <div className="mt-8">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
              when it goes wrong
            </p>
            <div className="mt-3 divide-y divide-white/[0.06] rounded-2xl border border-white/[0.07] bg-panel/40">
              {sop.failures.map((f) => (
                <div key={f.symptom} className="p-4">
                  <p className="text-[13px] font-medium text-foreground/90">{f.symptom}</p>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-foreground/55">
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ember/70">
                      cause{" "}
                    </span>
                    {f.cause}
                  </p>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-foreground/70">
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-mint/70">
                      fix{" "}
                    </span>
                    {f.fix}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="grid content-start gap-4">
          <div className="rounded-2xl border border-white/[0.07] bg-panel/40 p-5">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
              kit
            </p>
            <ul className="mt-3 grid gap-2">
              {sop.kit.map((k) => (
                <li key={k} className="flex gap-2 text-[12px] leading-relaxed text-foreground/70">
                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-azure/60" />
                  {k}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-panel/40 p-5">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
              safety
            </p>
            <ul className="mt-3 grid gap-2">
              {sop.safety.map((s) => (
                <li key={s} className="flex gap-2 text-[12px] leading-relaxed text-foreground/70">
                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-ember/60" />
                  {s}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-panel/40 p-5">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
              read the theory
            </p>
            <div className="mt-3 grid gap-2.5">
              {related.map((r) =>
                r.entry ? (
                  <Link
                    key={r.entry.id}
                    to="/encyclopedia/$entryId"
                    params={{ entryId: r.entry.id }}
                    className="block text-[12.5px] leading-snug text-foreground/80 hover:text-violet"
                  >
                    {r.entry.title}
                  </Link>
                ) : (
                  <Link
                    key={r.sop.id}
                    to="/sops/$sopId"
                    params={{ sopId: r.sop.id }}
                    className="block text-[12.5px] leading-snug text-foreground/80 hover:text-azure"
                  >
                    {r.sop.tool}: {r.sop.variant}
                  </Link>
                )
              )}
            </div>
          </div>
        </aside>
      </div>

      <div className="mt-10">
        <Reader text={sopText(sop)} label={`Listen to this procedure`} />
      </div>

      <WorksCited kind="sop" entry={sop} />

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-8">
        <p className="max-w-md text-[12.5px] leading-relaxed text-white/30">
          Run it once with the checklist open. The second time you should not need it, and the third
          time you should be correcting the writeup.
        </p>
        <Link
          to="/sops/$sopId"
          params={{ sopId: next.id }}
          className="group inline-flex items-center gap-2 rounded-full border border-white/12 px-5 py-2.5 text-[12.5px] text-foreground/85 transition-colors hover:border-azure/40 hover:text-azure"
        >
          Next: {next.tool}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}