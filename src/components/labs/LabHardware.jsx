import { Link } from "@tanstack/react-router";
import { AlertTriangle, CheckCircle2, Cpu, ListOrdered, Wrench } from "lucide-react";
import Markdown from "@/components/Markdown";
import Reader from "@/components/Reader";
import LabSchematic from "@/components/labs/LabSchematic";
import LabSetupPhotos from "@/components/labs/LabSetupPhotos";
import { getKit } from "@/content/kit";

function GearChip({ id, optional }) {
  const gear = getKit(id);
  if (!gear) return null;
  return (
    <Link
      to="/kit/$gearId"
      params={{ gearId: gear.id }}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] transition-colors ${
        optional
          ? "border-white/[0.08] text-white/40 hover:border-white/20 hover:text-white/70"
          : "border-mint/25 bg-mint/[0.06] text-mint/90 hover:border-mint/50"
      }`}
    >
      <Cpu className="h-3 w-3 opacity-70" />
      {gear.name}
    </Link>
  );
}

export default function LabHardware({ hardware, lab }) {
  if (!hardware) return null;
  const { kit, optional = [], intro, wiring, setup = [], safety, deskOnly } = hardware;

  return (
    <section className="mt-12 border-t border-white/[0.07] pt-8">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-mint/70">
          {deskOnly ? "bench setup · no hardware" : "bench setup · the hardware"}
        </p>
        <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
          {setup.length} steps to a {deskOnly ? "running bench" : "wired bench"}
        </span>
      </div>

      {/* equipment */}
      {deskOnly ? (
        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-mint/20 bg-mint/[0.05] p-5">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-mint" />
          <p className="text-[12.5px] leading-relaxed text-mint/85">
            No equipment for this lab. Every reading is taken on the virtual bench below, which is
            the point: the arithmetic and the measurement are the lab, and neither needs a bench.
          </p>
        </div>
      ) : (
      <div className="mt-4 rounded-2xl border border-white/[0.07] bg-panel/40 p-5">
        <p className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/30">
          <Wrench className="h-3 w-3" /> equipment for this lab
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {kit.map((id) => (
            <GearChip key={id} id={id} />
          ))}
        </div>
        {optional.length > 0 && (
          <>
            <p className="mt-4 font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/25">
              nice to have
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {optional.map((id) => (
                <GearChip key={id} id={id} optional />
              ))}
            </div>
          </>
        )}
        <p className="mt-4 text-[12px] leading-relaxed text-white/30">
          Every item above is in the{" "}
          <Link to="/kit" className="text-mint/80 hover:text-mint">
            bench kit
          </Link>
          , with its own first-time setup steps. This lab assumes all of it is on the bench and
          working.
        </p>
      </div>
      )}

      {!deskOnly && <LabSetupPhotos lab={lab} />}

      {/* introduction */}
      <div className="mt-10">
        <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-violet/70">
          introduction · read before you power anything
        </p>
        <div className="mt-4">
          <Markdown compact>{intro}</Markdown>
        </div>
        <div className="mt-5">
          <Reader text={intro} label="Listen to the introduction" />
        </div>
      </div>

      {/* schematic */}
      {wiring && (
        <div className="mt-10">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-amber/70">
              schematic · every wire
            </p>
            <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
              {wiring.connections.length} connections
            </span>
          </div>
          <h3 className="mt-3 font-heading text-[15px] font-medium text-foreground">{wiring.title}</h3>
          {wiring.subtitle && (
            <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">{wiring.subtitle}</p>
          )}
          <div className="mt-4">
            <LabSchematic wiring={wiring} />
          </div>
        </div>
      )}

      {/* baby steps */}
      <div className="mt-10">
        <p className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-mint/70">
          <ListOrdered className="h-3 w-3" /> setup, in order
        </p>
        <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
          Do these in sequence. Each step has a check: do not move on until the check is true, or the
          next step will be diagnosing two faults at once.
        </p>
        <ol className="mt-4 grid gap-3">
          {setup.map((s, i) => (
            <li key={s.title} className="rounded-2xl border border-white/[0.07] bg-panel/40 p-5">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 font-mono text-[10px] text-mint/60">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <p className="font-heading text-[13.5px] font-medium text-foreground">{s.title}</p>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-foreground/65">{s.body}</p>
                  {s.check && (
                    <p className="mt-2.5 flex items-start gap-1.5 text-[12px] leading-relaxed text-mint/75">
                      <CheckCircle2 className="mt-[2px] h-3.5 w-3.5 shrink-0" />
                      {s.check}
                    </p>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {safety && (
        <div className="mt-6 flex gap-3 rounded-2xl border border-ember/20 bg-ember/[0.05] p-4">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-ember/80" />
          <p className="text-[12.5px] leading-relaxed text-ember/80">{safety}</p>
        </div>
      )}
    </section>
  );
}