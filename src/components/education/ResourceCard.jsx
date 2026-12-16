import { BookOpen, ExternalLink, FileText, GraduationCap, PlayCircle } from "lucide-react";
import { EDU_COST } from "@/content/further-education";
import { cn } from "@/lib/utils";

const KIND = {
  video: { label: "Video", icon: PlayCircle, tone: "text-ember" },
  article: { label: "Article", icon: FileText, tone: "text-azure" },
  textbook: { label: "Textbook", icon: BookOpen, tone: "text-mint" },
  course: { label: "Course", icon: GraduationCap, tone: "text-violet" },
};

const COST_TONE = {
  mint: "border-mint/30 bg-mint/[0.07] text-mint",
  amber: "border-amber/30 bg-amber/[0.07] text-amber",
  violet: "border-violet/30 bg-violet/[0.07] text-violet",
};

function Chapter({ chapter }) {
  const label = typeof chapter === "string" ? chapter : chapter.label;
  const url = typeof chapter === "string" ? null : chapter.url;
  if (!url) {
    return (
      <li className="flex gap-2 text-[11.5px] leading-relaxed text-foreground/55">
        <span className="mt-[0.5em] h-1 w-1 shrink-0 rounded-full bg-white/25" />
        {label}
      </li>
    );
  }
  return (
    <li className="flex gap-2 text-[11.5px] leading-relaxed">
      <span className="mt-[0.5em] h-1 w-1 shrink-0 rounded-full bg-mint/60" />
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-foreground/70 underline decoration-white/15 underline-offset-2 hover:text-mint"
      >
        {label}
      </a>
    </li>
  );
}

export default function ResourceCard({ resource, featured = false }) {
  const kind = KIND[resource.kind] || KIND.article;
  const cost = EDU_COST[resource.cost] || EDU_COST.free;
  const Icon = kind.icon;

  return (
    <div
      className={cn(
        "flex h-full flex-col rounded-2xl border border-white/[0.07] bg-panel/40 p-5 transition-colors hover:border-mint/25",
        featured && "border-mint/20 bg-mint/[0.03]"
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/40">
          <Icon className={cn("h-3 w-3", kind.tone)} />
          {kind.label}
        </span>
        <span
          className={cn(
            "rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em]",
            COST_TONE[cost.tone]
          )}
        >
          {cost.label}
        </span>
      </div>

      <a
        href={resource.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group mt-3 flex items-start gap-1.5"
      >
        <span
          className={cn(
            "font-heading text-[15px] font-medium leading-snug text-foreground decoration-mint/40 underline-offset-4 group-hover:underline",
            featured && "text-[17px]"
          )}
        >
          {resource.title}
        </span>
        <ExternalLink className="mt-1 h-3 w-3 shrink-0 text-white/20 group-hover:text-mint" />
      </a>

      <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-white/30">
        {resource.source}
      </p>

      <p className="mt-3 text-[12.5px] leading-relaxed text-foreground/60">{resource.note}</p>

      {resource.chapters?.length > 0 && (
        <div className="mt-4 border-t border-white/[0.06] pt-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/25">
            Worth reading first
          </p>
          <ul className="mt-2 grid gap-1.5">
            {resource.chapters.map((c) => (
              <Chapter key={typeof c === "string" ? c : c.label} chapter={c} />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}