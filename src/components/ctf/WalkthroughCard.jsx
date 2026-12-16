import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Copy } from "lucide-react";

function Cmd({ cmd }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    navigator.clipboard
      .writeText(cmd)
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1400);
      })
      .catch(() => {});
  };
  return (
    <div className="mt-2 min-w-0 overflow-hidden rounded-lg border border-white/[0.08] bg-[#07080c]">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-3 py-1.5">
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/25">
          shell
        </span>
        <button
          onClick={copy}
          className="flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-white/30 hover:bg-white/[0.06] hover:text-white/70"
        >
          {copied ? <Check className="h-2.5 w-2.5 text-mint" /> : <Copy className="h-2.5 w-2.5" />}
          {copied ? "copied" : "copy"}
        </button>
      </div>
      <pre className="overflow-x-auto px-3 py-2.5">
        <code className="font-mono text-[11.5px] leading-[1.7] text-[#c8d3e0]">{cmd}</code>
      </pre>
    </div>
  );
}

export default function WalkthroughCard({ walkthrough }) {
  const w = walkthrough;
  return (
    <article
      id={w.id}
      className="min-w-0 scroll-mt-24 rounded-2xl border border-white/[0.08] bg-panel/40 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] text-ember/70">
            {String(w.order).padStart(2, "0")}
          </span>
          <h2 className="font-heading text-[17px] tracking-tight text-foreground">{w.title}</h2>
        </div>
        <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
          {w.tag}
        </span>
      </div>

      <p className="mt-2 max-w-2xl text-[12.5px] leading-relaxed text-white/40">{w.goal}</p>

      <ol className="mt-5 grid min-w-0 gap-4">
        {w.steps.map((s, i) => (
          <li key={i} className="min-w-0 border-l border-white/[0.08] pl-4">
            <p className="flex items-baseline gap-2">
              <span className="font-mono text-[10px] text-mint/60">{i + 1}</span>
              <span className="text-[13px] font-medium text-foreground/90">{s.title}</span>
            </p>
            <p className="mt-1.5 whitespace-pre-line text-[12.5px] leading-[1.75] text-white/50">
              {s.body}
            </p>
            {s.cmd && <Cmd cmd={s.cmd} />}
            {s.out && (
              <p className="mt-1.5 font-mono text-[11px] text-mint/70">
                <span className="text-white/25">→ </span>
                {s.out}
              </p>
            )}
          </li>
        ))}
      </ol>

      <div className="mt-5 rounded-xl border border-mint/20 bg-mint/[0.05] px-4 py-3">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-mint/60">
          what it teaches
        </p>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-foreground/75">{w.takeaway}</p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <Link
          to="/ctf/$challengeId"
          params={{ challengeId: w.challengeId }}
          className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ember/80 hover:text-ember"
        >
          open the challenge <ArrowRight className="h-3 w-3" />
        </Link>
        {w.next && (
          <Link
            to={w.next.to}
            className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/35 hover:text-mint"
          >
            {w.next.label} <ArrowRight className="h-3 w-3" />
          </Link>
        )}
      </div>
    </article>
  );
}