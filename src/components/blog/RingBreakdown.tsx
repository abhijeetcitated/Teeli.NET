'use client';

import { useRef, useState } from 'react';
import { trackEvent } from '@/lib/analytics-ga4';

const startFrame = 2987;
const fps = 24;
const cues = [
  [3309, 'Wrist', 'S44a begins. Watch the throwing hand against the sleeve.'],
  [3352, 'Last close shot', 'Last frame at 48 mm. Remember where the ring sits against the hand.'],
  [3353, 'Cut', 'First frame at 44 mm. Find the green bottle in the middle.'],
  [3354, 'Release', 'First frame in flight. Compare the ring with the previous frame.'],
  [3360, 'Focus', 'The focus pull ends here. Look at the bottle neck, then back at the student.'],
  [3421, 'Reaction', 'S45 begins. Who is watching the thrower, and who is he watching?'],
] as const;

export default function RingBreakdown() {
  const edit = useRef<HTMLVideoElement>(null);
  const original = useRef<HTMLVideoElement>(null);
  const played = useRef(new Set<string>());
  const [pausedFrame, setPausedFrame] = useState<number>();
  const selected = cues.find(([frame]) => frame === pausedFrame);
  function pauseFair() {
    document.querySelector<HTMLVideoElement>('#fair-playback video')?.pause();
  }

  function firstPlay(kit: string) {
    if (played.current.has(kit)) return;
    played.current.add(kit);
    trackEvent('practice_play', { kit });
  }

  function inspect(frame: number) {
    const video = original.current;
    if (!video) return;
    pauseFair();
    edit.current?.pause();
    video.pause();
    // Setting currentTime alone can leave the poster up before the first play.
    if (video.readyState === 0 && video.preload === 'none') {
      video.preload = 'auto';
      video.load();
    }
    // This extract starts on film frame 2987. Aim at the centre of the requested frame.
    video.currentTime = (frame - startFrame + 0.5) / fps;
    trackEvent('practice_frame_seek', { kit: 'three_rings', frame });
  }

  return (
    <div className="ringLesson">
      <figure id="ring-breakdown">
        <video
          ref={edit}
          aria-label="Blender animation breakdown of the ring toss in 100 Points"
          controls
          playsInline
          preload="none"
          width={1280}
          height={720}
          poster="/blog/100-points/ring-poster.webp"
          src="/blog/100-points/ring-breakdown.mp4"
          onPlay={() => {
            pauseFair();
            original.current?.pause();
          }}
          onPlaying={() => firstPlay('ring_breakdown')}
          onEnded={() => trackEvent('practice_end', { kit: 'ring_breakdown' })}
        >
          <track kind="captions" src="/blog/100-points/ring-breakdown.vtt" srcLang="en" label="English" />
          <a href="/blog/100-points/ring-breakdown.mp4">Open the Blender breakdown</a>
        </video>
        <figcaption>
          100 Points · Part 2 · We rendered separate views of the animated scene in Blender and cut them
          together for this breakdown.
        </figcaption>
      </figure>
      <a href="#three-rings" className="line">
        Watch the scene at its original speed ↓
      </a>
      <h3>What to look for in each pass</h3>
      <p>
        We took the fair out of the studio views. Follow the forearm to the wrist on the skeleton. In
        wireframe, look for the space between the fingers and the ring. In solid shading, watch the outline of
        the hand. Can you still read the flick?
      </p>
      <p>
        In the material pass, check the ring against the sleeve and the backpack strap against the shoulder.
        Now bring the fair back. How soon can you pick out the neck of the green bottle between the two pale
        ones?
      </p>
      <h3 id="three-rings">Three rings, at the speed we cut it</h3>
      <p>
        A student has three rings and a row of bottles in front of him. He’s looking at Aarushi. Watch once
        for the throw and once for the moment everyone else starts looking at him.
      </p>
      <figure>
        <video
          ref={original}
          id="three-rings-player"
          aria-label="Original ring toss scene from 100 Points, frames 2987 to 3636"
          controls
          playsInline
          preload="none"
          width={1280}
          height={720}
          poster="/blog/100-points/three-rings.webp"
          src="/blog/100-points/three-rings.mp4"
          onPlay={() => {
            pauseFair();
            edit.current?.pause();
            setPausedFrame(undefined);
          }}
          onPlaying={() => firstPlay('three_rings')}
          onSeeked={({ currentTarget }) => {
            if (currentTarget.paused)
              setPausedFrame(startFrame + Math.floor(currentTarget.currentTime * fps));
          }}
          onEnded={() => trackEvent('practice_end', { kit: 'three_rings' })}
        >
          <track kind="captions" src="/blog/100-points/three-rings.vtt" srcLang="en" label="English" />
          <a href="/blog/100-points/three-rings.mp4">Open the ring toss scene</a>
        </video>
        <figcaption>
          S40–S47 · 650 frames at 24 fps · Use the film frame numbers below to pause this scene.
        </figcaption>
      </figure>
      <div role="group" aria-label="Inspect a film frame" className="ringCues">
        {cues.map(([frame, title]) => (
          <button
            type="button"
            key={frame}
            aria-controls="three-rings-player"
            aria-label={'Pause at frame ' + frame + ', ' + title}
            aria-pressed={frame === pausedFrame}
            onClick={() => inspect(frame)}
          >
            <b>{frame}</b> {title}
          </button>
        ))}
      </div>
      <p className="ringNote" role="status">
        {selected ? (
          <>
            <b>{selected[0]}</b> · {selected[2]}
          </>
        ) : (
          'Try 3353 and 3354 in turn. Only one frame separates the cut and the release.'
        )}
      </p>
    </div>
  );
}
