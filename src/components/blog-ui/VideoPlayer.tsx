interface VideoPlayerProps {
  src: string;
  poster?: string;
  captions?: string;
  title?: string;
}

function embedUrl(src: string): string | null {
  const yt = src.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s?]+)/)?.[1];
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt}`;
  const vimeo = src.match(/vimeo\.com\/(\d+)/)?.[1];
  if (vimeo) return `https://player.vimeo.com/video/${vimeo}`;
  return null;
}

// Server component: YouTube/Vimeo links become a lazy iframe, hosted files a native <video> with controls
// (no autoplay, nothing downloaded until the reader presses play).
export default function VideoPlayer({ src, poster, title, captions }: VideoPlayerProps) {
  const embed = embedUrl(src);

  if (embed) {
    return (
      <div className="my-8 aspect-video overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100">
        <iframe
          src={embed}
          title={title || 'Video'}
          loading="lazy"
          className="h-full w-full"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <div className="my-8 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100">
      <video controls playsInline preload="none" poster={poster} className="h-auto w-full" aria-label={title}>
        <source src={src} type="video/mp4" />
        {captions && <track kind="captions" src={captions} srcLang="en" label="English" />}
      </video>
    </div>
  );
}
