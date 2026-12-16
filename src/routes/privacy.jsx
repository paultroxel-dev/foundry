import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import {
  HYGIENE,
  MYTHS,
  OS_GROUPS,
  PRIVACY_SOURCES,
  PRIVACY_STATS,
  SETUPS,
  TACTICS,
  THREAT_MODEL,
  TOOL_GROUPS,
} from "@/content/privacy";
import { AI_CAUTION, AI_GROUPS, AI_PRINCIPLES } from "@/content/privacy-ai";
import { BRAND_TABLE } from "@/content/privacy-brands";
import { SECURITY_GROUPS, SECURITY_SOURCES } from "@/content/security";
import SecurityGroup from "@/components/privacy/SecurityGroup";
import BrandTable from "@/components/privacy/BrandTable";
import AiGroup from "@/components/privacy/AiGroup";
import AiRanking from "@/components/privacy/AiRanking";
import ThreatLadder from "@/components/privacy/ThreatLadder";
import SectionHead from "@/components/privacy/SectionHead";
import WorksCited from "@/components/citations/WorksCited";
import PrivacyNav from "@/components/privacy/PrivacyNav";
import BrandGroup from "@/components/privacy/BrandGroup";
import StepList from "@/components/privacy/StepList";
import SetupCard from "@/components/privacy/SetupCard";
import TacticCard from "@/components/privacy/TacticCard";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy & security — Foundry" },
      {
        name: "description",
        content:
          "A practitioner's guide to privacy and security: a five-level threat model every recommendation is scored against, operating systems for phone and desktop, vetted brands for VPNs, browsers, mail and passwords, a ranked list of privacy-friendly AI tools from local models to hosted assistants, cybersecurity hygiene for accounts, computers, NFC badges and hardware keys, a 170-entry table of what each control is actually for, buildable setups and the tactics that change outcomes.",
      },
    ],
  }),
  component: PrivacyPage,
});

const STATS = [
  { value: PRIVACY_STATS.brands, label: "brands, each with its limit" },
  { value: PRIVACY_STATS.groups, label: "categories compared" },
  { value: PRIVACY_STATS.ai, label: "AI tools, ranked" },
  { value: PRIVACY_STATS.setups, label: "setups you can build" },
  { value: PRIVACY_STATS.tactics, label: "habits and tactics" },
  { value: PRIVACY_STATS.sources, label: "places to keep reading" },
];

function PrivacyPage() {
  return (
    <div className="mx-auto max-w-[1440px] overflow-x-clip px-5 pt-14 lg:px-10">
      <div className="max-w-3xl">
        <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-mint/80">
          <ShieldCheck className="h-3.5 w-3.5" />
          Privacy &amp; security
        </p>
        <h1 className="mt-4 font-heading text-[34px] font-medium leading-[1.08] tracking-tight text-foreground sm:text-[46px]">
          Privacy and security are an engineering discipline, not a product you buy.
        </h1>
        <p className="mt-4 text-[14.5px] leading-relaxed text-foreground/65">
          The same method you apply to a target applies to your own life: model the threat, map the
          attack surface, close what matters, and accept the rest. This section covers the operating
          systems, the brands worth paying, the hygiene that holds up on a bad Tuesday, and five
          setups you can actually finish. Every recommendation states what it costs and what it
          cannot do.
        </p>
        <p className="mt-3 text-[12.5px] leading-relaxed text-foreground/40">
          No affiliate links, no sponsorships. Prices and jurisdictions change — verify before you
          pay, and prefer providers that publish independent audits.
        </p>
      </div>

      <div className="mt-9 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.06] sm:grid-cols-3 lg:grid-cols-6">
        {STATS.map((s) => (
          <div key={s.label} className="bg-ink px-4 py-5">
            <p className="font-heading text-[26px] font-medium tracking-tight text-foreground">
              {s.value}
            </p>
            <p className="mt-1 font-mono text-[9.5px] uppercase leading-tight tracking-[0.14em] text-white/35">
              {s.label}
            </p>
          </div>
        ))}
      </div>

      <PrivacyNav />

      <div className="grid gap-20 pb-8 pt-12">
        <section id="threat-model" className="scroll-mt-32">
          <SectionHead
            index="01"
            label="threat model"
            title={THREAT_MODEL.title}
            lede={THREAT_MODEL.body}
          />
          <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {THREAT_MODEL.questions.map((q, i) => (
              <div key={q.q} className="rounded-2xl border border-white/[0.07] bg-panel/40 p-5">
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-mint/60">
                  question {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-2 font-heading text-[15px] font-medium leading-snug tracking-tight text-foreground">
                  {q.q}
                </h3>
                <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/55">{q.detail}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {THREAT_MODEL.tiers.map((t) => (
              <div
                key={t.name}
                className="rounded-2xl border border-white/[0.07] bg-ink/60 p-5"
              >
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/30">
                  tier · {t.name}
                </p>
                <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/80">{t.who}</p>
                <p className="mt-2 text-[12px] leading-relaxed text-foreground/45">{t.what}</p>
              </div>
            ))}
          </div>
          <div className="mt-8">
            <ThreatLadder />
          </div>
        </section>

        <section id="operating-systems" className="scroll-mt-32">
          <SectionHead
            index="02"
            label="operating systems"
            title="Phones and computers, chosen for patch speed and attack surface."
            lede="The OS decides how much of your life the platform can see, and how fast a known bug stops being exploitable. Pick from this list before you spend money on anything else — a VPN cannot fix an unpatched phone."
          />
          <div className="mt-8 grid gap-12">
            {OS_GROUPS.map((g, i) => (
              <BrandGroup key={g.id} group={g} index={i + 1} />
            ))}
          </div>
        </section>

        <section id="tools" className="scroll-mt-32">
          <SectionHead
            index="03"
            label="tools & brands"
            title="The brands worth your money, and the honest limit of each."
            lede="Each category opens with what the tool class can and cannot do, because the most expensive mistakes here are category errors: buying a VPN to fix fingerprinting, or a password manager to fix a stalker."
          />
          <div className="mt-8 grid gap-14">
            {TOOL_GROUPS.map((g, i) => (
              <BrandGroup key={g.id} group={g} index={i + 1} />
            ))}
          </div>
        </section>

        <section id="ai" className="min-w-0 scroll-mt-32">
          <SectionHead
            index="04"
            label="privacy-friendly ai"
            title="Where the model runs decides almost everything about who can read your prompt."
            lede="Grouped by where inference actually happens and ranked by what stays yours. A local model answers to nobody; a hosted one answers to its operator and, through them, to whoever can compel that operator. Read the ranking, then the group that matches the hardware you have."
            tone="azure"
          />

          <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {AI_PRINCIPLES.map((p, i) => (
              <div key={p.q} className="rounded-2xl border border-white/[0.07] bg-panel/40 p-5">
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-azure/60">
                  ask {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-2 font-heading text-[15px] font-medium leading-snug tracking-tight text-foreground">
                  {p.q}
                </h3>
                <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/55">{p.detail}</p>
              </div>
            ))}
          </div>

          <AiRanking />

          <div className="mt-10 grid gap-12">
            {AI_GROUPS.map((g, i) => (
              <AiGroup key={g.id} group={g} index={i + 1} />
            ))}
          </div>

          <p className="mt-6 max-w-3xl border-l border-ember/40 pl-3 text-[12px] leading-relaxed text-foreground/50">
            {AI_CAUTION}
          </p>
        </section>

        <section id="hygiene" className="scroll-mt-32">
          <SectionHead
            index="05"
            label="hygiene"
            title="Six routines that do more than any single app."
            lede="Hygiene is what keeps a setup working after the novelty wears off. Each of these takes minutes, is checkable, and fails visibly rather than silently."
            tone="azure"
          />
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {HYGIENE.map((h) => (
              <article key={h.id} className="rounded-2xl border border-white/[0.07] bg-panel/40 p-5">
                <h3 className="font-heading text-[16px] font-medium tracking-tight text-foreground">
                  {h.title}
                </h3>
                <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/55">{h.body}</p>
                <div className="mt-4">
                  <StepList steps={h.steps} dense />
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="setups" className="scroll-mt-32">
          <SectionHead
            index="06"
            label="setups"
            title="Five builds, from two hours to a week of deliberate work."
            lede="Start at the tier that matches your adversary and your patience. Skipping tiers is how people end up with Qubes installed and their passwords still reused."
            tone="violet"
          />
          <div className="mt-6 grid gap-4 xl:grid-cols-2">
            {SETUPS.map((s, i) => (
              <SetupCard key={s.id} setup={s} index={i + 1} />
            ))}
          </div>
        </section>

        <section id="tactics" className="scroll-mt-32">
          <SectionHead
            index="07"
            label="tactics & techniques"
            title="What actually changes an outcome, in the order it matters."
            lede="These are the moves that survive contact with a real week: compartmentalisation, metadata, SIM hygiene, fingerprint blending and the physical layer."
            tone="amber"
          />
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {TACTICS.map((t, i) => (
              <TacticCard key={t.id} tactic={t} index={i + 1} />
            ))}
          </div>
        </section>

        <section id="myths" className="scroll-mt-32">
          <SectionHead
            index="08"
            label="myths"
            title="Six beliefs that quietly cost people their privacy."
            lede="Each of these is repeated by vendors who should know better. The correction is short; the habit it replaces is worth more than any subscription."
            tone="ember"
          />
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {MYTHS.map((m) => (
              <div key={m.claim} className="rounded-2xl border border-white/[0.07] bg-panel/40 p-5">
                <p className="text-[13px] font-medium leading-snug text-foreground/85">
                  “{m.claim}”
                </p>
                <p className="mt-2 border-l border-ember/30 pl-3 text-[12.5px] leading-relaxed text-foreground/55">
                  {m.reality}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section id="security" className="scroll-mt-32">
          <SectionHead
            index="09"
            label="security hygiene"
            title="The half that stops you being compromised, not just observed."
            lede="Privacy is about who can see you. Security is about who can act as you. These are the controls that stop an account takeover, a stolen laptop, a cloned badge and a lost key, in the order they pay off."
            tone="ember"
          />
          <div className="mt-6 grid gap-4 xl:grid-cols-2">
            {SECURITY_GROUPS.map((g, i) => (
              <SecurityGroup key={g.id} group={g} index={i + 1} />
            ))}
          </div>
        </section>

        <section id="brands-table" className="min-w-0 scroll-mt-32">
          <SectionHead
            index="10"
            label="privacy or security?"
            title="Every brand in one table, labelled with what it is for and how far it gets you."
            lede="Most lists blur the two. A VPN is a privacy tool that does nothing for a stolen laptop; a hardware key is a security tool that does nothing for your browsing history. Where a control serves both, it is marked both. The level column is the adversary tier the control still holds at on its own — read it against the ladder above, not as a score of quality."
            tone="violet"
          />
          <BrandTable rows={BRAND_TABLE} />
          <p className="mt-3 max-w-3xl text-[12px] leading-relaxed text-foreground/40">
            A note on Pop!_OS, since it is the question people ask most: yes, it is privacy-friendly.
            Full-disk encryption is offered at install, there is no telemetry and no account
            requirement, and it tracks Ubuntu's security updates rather than a hobbyist's fork. It is
            a good default rather than an anonymity or hardening answer, and the table marks it
            accordingly.
          </p>
        </section>

        <section id="reading" className="scroll-mt-32">
          <SectionHead
            index="11"
            label="reading"
            title="The sources worth trusting when this page is out of date."
            lede="Privacy guidance ages fast. These are the organisations that keep it current, and the ones worth contacting if you are already under attack."
            tone="azure"
          />
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {PRIVACY_SOURCES.map((s) => (
              <a
                key={s.title}
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="group rounded-2xl border border-white/[0.07] bg-panel/40 p-5 transition-colors hover:border-mint/30"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-heading text-[14.5px] font-medium leading-snug tracking-tight text-foreground">
                    {s.title}
                  </h3>
                  <span className="shrink-0 rounded-full border border-white/12 px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-white/40">
                    {s.kind}
                  </span>
                </div>
                <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/55">{s.note}</p>
                <span className="mt-3 inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30 group-hover:text-mint">
                  open at source
                  <ArrowUpRight className="h-3 w-3" />
                </span>
              </a>
            ))}
          </div>
        </section>

        <WorksCited
          kind="privacy"
          ids={[...SECURITY_SOURCES, "nist-genai-profile", "owasp-llm", "nist-ai-rmf"]}
          entry={{ title: "Privacy and security" }}
        />
      </div>
    </div>
  );
}