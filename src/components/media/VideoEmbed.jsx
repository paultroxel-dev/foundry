import { ExternalLink, Play } from "lucide-react";
import { Image } from "@/components/ui/image";

// Every video in the app is an external lecture, so this is a card that opens
// the source rather than a player: it shows the real thumbnail, credits the
// channel, and never leaves a reader staring at an embed that the owner has
// blocked. The link under it is the same destination.
function parse(url) {
  const youtube =
    url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{6,})/i)?.[1] ||
    null;
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i)?.[1] || null;
  const file = /\.(mp4|webm|ogg)(\?.*)?$/i.test(url);
  return { youtube, vimeo, file };
}

export default function VideoEmbed({ url, caption, className = "" }) {
  if (!url) return null;

  const { youtube, vimeo, file } = parse(url);
  if (!youtube && !vimeo && !file) return null;

  const thumb = youtube
    ? `https://i.ytimg.com/vi/${youtube}/hqdefault.jpg`
    : vimeo
      ? null
      : null;

  if (file) {
    return (
      <figure className={`mt-6 ${className}`}>
        <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#07080c]">
          <video src={url} controls playsInline preload="metadata" className="aspect-video w-full" />
        </div>
        {caption && (
          <figcaption className="mt-2 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
            {caption}
          </figcaption>
        )}
      </figure>
    );
  }

  return (
    <figure className={`mt-6 ${className}`}>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="group block overflow-hidden rounded-xl border border-white/[0.08] bg-[#07080c]"
      >
        <span className="relative block aspect-video w-full">
          {thumb ? (
            <Image
              src={thumb}
              alt={caption || "External lecture"}
              fittingType="fill"
              className="h-full w-full opacity-80 transition-opacity group-hover:opacity-100"
            />
          ) : (
            <span className="block h-full w-full bg-gradient-to-br from-white/[0.07] to-transparent" />
          )}
          <span className="absolute inset-0 bg-gradient-to-t from-ink via-ink/25 to-transparent" />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-mint/40 bg-ink/70 backdrop-blur-sm transition-colors group-hover:border-mint group-hover:bg-mint/15">
              <Play className="ml-0.5 h-5 w-5 text-mint" />
            </span>
          </span>
          <span className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 p-4">
            <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/70">
              Watch at source
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-mint/80">
              external
            </span>
          </span>
        </span>
      </a>

      <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2">
        {caption && (
          <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
            {caption}
          </span>
        )}
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/35 hover:text-mint"
        >
          Open at source
          <ExternalLink className="h-3 w-3" />
        </a>
      </figcaption>
    </figure>
  );
}