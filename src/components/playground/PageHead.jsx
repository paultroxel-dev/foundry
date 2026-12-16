import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

/** The shared frame for a playground screen: kicker, title, blurb, back link. */
export default function PageHead({ kicker, title, blurb, icon: Icon, right, children }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8">
      <Link
        to="/playground"
        className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30 hover:text-mint"
      >
        <ArrowLeft className="h-3 w-3" /> the playground
      </Link>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-6">
        <div>
          <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-mint/70">
            {Icon ? <Icon className="h-3.5 w-3.5" /> : null} {kicker}
          </p>
          <h1 className="mt-2 font-heading text-[30px] font-medium tracking-tight text-foreground sm:text-[38px]">
            {title}
          </h1>
          {blurb ? (
            <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-foreground/55">{blurb}</p>
          ) : null}
        </div>
        {right}
      </div>

      <div className="mt-6">{children}</div>
    </div>
  );
}