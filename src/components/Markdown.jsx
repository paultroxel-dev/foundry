import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Check, Copy } from "lucide-react";

// [[3]] -> a superscript link to the third entry of the lesson's source list
function cite(md) {
  return md.replace(/\[\[(\d+)\]\]/g, "[$1](#src-$1)");
}

export function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function flat(node) {
  if (node == null) return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(flat).join("");
  if (node.props && node.props.children) return flat(node.props.children);
  return "";
}

function CodeBlock({ lang, code }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    });
  };
  return (
    <div className="group relative mt-5 overflow-hidden rounded-xl border border-white/[0.09] bg-[#07080c]">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/30">
          {lang || "text"}
        </span>
        <button
          onClick={copy}
          className="flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-white/35 transition-colors hover:bg-white/[0.06] hover:text-white/70"
        >
          {copied ? <Check className="h-3 w-3 text-mint" /> : <Copy className="h-3 w-3" />}
          {copied ? "copied" : "copy"}
        </button>
      </div>
      <pre className="overflow-x-auto px-4 py-4">
        <code className="font-mono text-[12.5px] leading-[1.7] text-[#c8d3e0]">{code}</code>
      </pre>
    </div>
  );
}

export default function Markdown({ children, compact = false }) {
  const text = useMemo(() => cite(String(children ?? "")), [children]);
  return (
    <div className={compact ? "text-[14px]" : "text-[15px]"}>
      <ReactMarkdown
        components={{
          h2: ({ children: c }) => (
            <h2
              id={slugify(flat(c))}
              className="mt-11 scroll-mt-28 border-t border-white/[0.06] pt-8 font-heading text-[21px] font-medium tracking-tight text-foreground"
            >
              {c}
            </h2>
          ),
          h3: ({ children: c }) => (
            <h3
              id={slugify(flat(c))}
              className="mt-8 scroll-mt-28 font-heading text-[17px] font-medium tracking-tight text-foreground"
            >
              {c}
            </h3>
          ),
          p: ({ children: c }) => (
            <p className="mt-4 leading-[1.78] text-foreground/72">{c}</p>
          ),
          strong: ({ children: c }) => (
            <strong className="font-semibold text-foreground/95">{c}</strong>
          ),
          em: ({ children: c }) => <em className="text-foreground/85">{c}</em>,
          ul: ({ children: c }) => <ul className="mt-4 grid gap-2.5 pl-1">{c}</ul>,
          ol: ({ children: c }) => (
            <ol className="mt-4 grid list-decimal gap-2.5 pl-6 text-foreground/72">{c}</ol>
          ),
          li: ({ children: c }) => (
            <li className="relative pl-5 leading-[1.72] text-foreground/72 before:absolute before:left-0 before:top-[0.62em] before:h-1 before:w-1 before:rounded-full before:bg-mint/60">
              {c}
            </li>
          ),
          blockquote: ({ children: c }) => (
            <blockquote className="mt-5 border-l-2 border-mint/40 pl-4 text-foreground/65 italic">
              {c}
            </blockquote>
          ),
          hr: () => <hr className="mt-8 border-white/[0.07]" />,
          a: ({ children: c, href }) =>
            href && href.startsWith("#src-") ? (
              <a
                href={href}
                className="ml-0.5 align-super font-mono text-[10px] text-mint/70 no-underline hover:text-mint"
                title="jump to the source"
              >
                [{c}]
              </a>
            ) : (
              <a href={href} className="text-mint underline decoration-mint/30 underline-offset-2">
                {c}
              </a>
            ),
          pre: ({ children: c }) => <>{c}</>,
          code: ({ className, children: c }) => {
            const text = String(c ?? "").replace(/\n$/, "");
            const lang = /language-(\w+)/.exec(className || "");
            if (lang || text.includes("\n")) {
              return <CodeBlock lang={lang?.[1]} code={text} />;
            }
            return (
              <code className="rounded border border-white/[0.07] bg-white/[0.05] px-1.5 py-0.5 font-mono text-[0.85em] text-mint/90">
                {c}
              </code>
            );
          },
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}