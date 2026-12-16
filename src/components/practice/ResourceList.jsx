import { useState } from "react";
import { ExternalLink, FileText, GraduationCap, ListChecks, PlayCircle, BookOpen } from "lucide-react";
import VideoEmbed from "@/components/media/VideoEmbed";
import { cn } from "@/lib/utils";

const KIND = {
  video: { label: "Lecture", icon: PlayCircle, tone: "text-ember" },
  article: { label: "Reading", icon: FileText, tone: "text-azure" },
  textbook: { label: "Textbook", icon: BookOpen, tone: "text-mint" },
  problems: { label: "Problem set", icon: ListChecks, tone: "text-violet" },
  course: { label: "Course", icon: GraduationCap, tone: "text-amber" },
};

const isEmbeddable = (url) => /youtube\.com\/watch\?v=|youtu\.be\//.test(url || "");

export default function ResourceList({ resources = [], title = "go deeper", limit }) {
  const [openVideo, setOpenVideo] = useState(null);
  if (!resources.length) return null;

  const shown = limit ? resources.slice(0, limit) : resources;
  const video = shown.find((r) => r.kind === "video" && isEmbeddable(r.url));
  const rest = shown.filter((r) => r !== video);

  return (
    <section className="mt-10 rounded-2xl border border-white/[0.07] bg-panel/40 p-5">
      <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/30">{title}</p>

      {video && (
        <div className="mt-3">
          <VideoEmbed url={video.url} caption={`${video.source} — ${video.title}`} />
          <p className="mt-1 text-[12px] leading-relaxed text-white/40">{video.note}</p>
        </div>
      )}

      <div className="mt-4 grid gap-2">
        {rest.map((r) => {
          const kind = KIND[r.kind] || KIND.article;
          const Icon = kind.icon;
          return (
            <a
              key={`${r.kind}-${r.url || r.title}`}
              href={r.url || undefined}
              target={r.url ? "_blank" : undefined}
              rel={r.url ? "noopener noreferrer" : undefined}
              className={cn(
                "group flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.015] px-3.5 py-3 transition-colors",
                r.url ? "hover:border-mint/25 hover:bg-white/[0.04]" : "cursor-default"
              )}
            >
              <Icon className={cn("mt-0.5 h-3.5 w-3.5 shrink-0", kind.tone)} />
              <span className="min-w-0 flex-1">
                <span className="flex items-start gap-1.5">
                  <span className="text-[13px] leading-snug text-foreground/85">{r.title}</span>
                  {r.url && (
                    <ExternalLink className="mt-0.5 h-2.5 w-2.5 shrink-0 text-white/20 group-hover:text-mint" />
                  )}
                </span>
                <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.14em] text-white/25">
                  {kind.label} · {r.source}
                </span>
                {r.note && (
                  <span className="mt-1 block text-[11.5px] leading-relaxed text-white/40">
                    {r.note}
                  </span>
                )}
              </span>
            </a>
          );
        })}
      </div>
    </section>
  );
}