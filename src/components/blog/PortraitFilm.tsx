'use client';

import { useRef, useState } from 'react';
import type { BlogPost } from '@/lib/blog';

type Film = NonNullable<NonNullable<BlogPost['projectFiles']>['portraitFilm']>;

// Expose the player and captions in the initial HTML. The overlay doubles as a no-JS link.
export default function PortraitFilm({ film }: { film: Film }) {
  const [playing, setPlaying] = useState(false);
  const player = useRef<HTMLVideoElement>(null);
  return (
    <div className={`relative mx-auto aspect-[9/16] w-full overflow-hidden rounded-lg bg-zinc-900 sm:col-start-2 sm:row-span-2 sm:row-start-1 ${playing ? 'col-span-2 row-start-1 sm:col-span-1' : ''}`} style={{ maxWidth: 240 }}>
      <video id="product-film" ref={player} width={720} height={1280} className="block h-full w-full"
        controls={playing} preload="none" playsInline poster={film.poster} aria-label={film.title}>
        <source src={film.src} type="video/mp4" />
        <track kind="captions" src={film.captions} srcLang="en" label="English" />
      </video>
      {!playing && (
        <a href={film.src} aria-label={`Play ${film.title}`}
          className="absolute inset-0 block focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-orange-700"
          onClick={(event) => {
            const video = player.current;
            if (!video || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button !== 0) return;
            event.preventDefault();
            setPlaying(true);
            video.play().then(() => video.focus({ preventScroll: true })).catch(() => setPlaying(false));
          }}>
          <span className="absolute inset-x-0 bottom-2 mx-auto flex w-fit items-center gap-1 rounded-full bg-zinc-950 px-2 py-1.5 text-xs font-semibold text-white sm:bottom-3 sm:gap-2 sm:px-4 sm:py-2 sm:text-sm">
            <span aria-hidden="true">▶</span> 0:12
          </span>
        </a>
      )}
    </div>
  );
}
