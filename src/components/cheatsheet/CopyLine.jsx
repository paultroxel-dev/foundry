import { useState } from "react";
import { Check, Copy } from "lucide-react";

export default function CopyLine({ cmd, note }) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    navigator.clipboard.writeText(cmd).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1300);
    });
  };

  return (
    <div className="group flex items-start justify-between gap-3 px-4 py-3 transition-colors hover:bg-white/[0.025]">
      <div className="min-w-0 flex-1">
        <code className="block overflow-x-auto whitespace-pre font-mono text-[12.5px] leading-relaxed text-mint/90">
          {cmd}
        </code>
        <p className="mt-1.5 text-[12px] leading-relaxed text-foreground/50">{note}</p>
      </div>
      <button
        onClick={copy}
        className="mt-0.5 shrink-0 rounded-md p-1.5 text-white/25 transition-colors hover:bg-white/[0.06] hover:text-white/70"
        aria-label="Copy command"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-mint" /> : <Copy className="h-3.5 w-3.5" />}
      </button>
    </div>
  );
}