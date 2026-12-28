'use client';

import { useRef, useState } from 'react';
import { trackEvent } from '@/lib/analytics-ga4';
import { kabirFilm } from '@/lib/kabir';
import { secondaryButton } from '@/components/homepage/styles';

export function StudyPlayer() {
  const player = useRef<HTMLVideoElement>(null);
  const counted = useRef(false);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState(false);
  function playFrom(seconds: number) {
    const video = player.current;
    if (!video) return;
    video.currentTime = seconds;
    setError(false);
    video.play().catch(() => setError(true));
  }
  function toggleSpeed() {
    const video = player.current;
    if (!video) return;
    video.playbackRate = slow ? 1 : 0.5;
    setSlow(!slow);
  }
  const control = 'min-h-11 rounded-lg border border-zinc-600 px-3 text-sm font-semibold text-white hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-orange-300';

  return (
    <div className="min-w-0">
      <video ref={player} src={kabirFilm.src} controls muted playsInline preload="none"
        poster={kabirFilm.poster} width={772} height={808} aria-label={kabirFilm.title}
        onPlaying={() => {
          if (!counted.current) trackEvent('kabir_video_play', { asset: 'walk_run' });
          counted.current = true;
        }}
        aria-describedby="kabir-playback" className="block w-full rounded-lg bg-zinc-950" />
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={control} onClick={() => playFrom(0)}>Walk · 0:00</button>
        <button type="button" className={control} onClick={() => playFrom(4)}>Run · 0:04</button>
        <button type="button" aria-label="½× Half speed" aria-pressed={slow}
          className={control + ' aria-pressed:border-orange-300 aria-pressed:text-orange-200'}
          onClick={toggleSpeed}>½×</button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-orange-200">Use the player controls or open the separate clips.</p>}
    </div>
  );
}

export function CopyText({ id, label }: { id: string; label: string }) {
  const [status, setStatus] = useState('');
  async function copy() {
    const block = document.getElementById(id);
    if (!block) return;
    try {
      await navigator.clipboard.writeText(block.textContent || '');
      setStatus('Copied');
      trackEvent('kabir_copy', { asset: id });
    } catch {
      const range = document.createRange();
      range.selectNodeContents(block);
      window.getSelection()?.removeAllRanges();
      window.getSelection()?.addRange(range);
      setStatus('Use Copy on the selected text');
    }
  }
  return (
    <button className={secondaryButton} type="button" aria-live="polite" onClick={copy}>
      {status || 'Copy ' + label}
    </button>
  );
}
