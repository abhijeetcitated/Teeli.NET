'use client';

import { useRef, useState } from 'react';
import { trackEvent } from '@/lib/analytics-ga4';
import styles from './sound-desk.module.css';

const modes = ['Full mix', 'Music & effects', 'Silent'];
const moments = [
  [0, 'Mosquito', 'The buzz moves as the hand covers one ear.'],
  [251, 'Three rings', 'Watch the spin and listen for the first swipe.'],
  [573, 'Wrist flick', 'The cut comes first. Glass follows seven frames later.'],
  [901, 'Light switch', 'A short swish, a click and then the dark room.'],
] as const;
const src = (m: number) => '/blog/100-points/sound-' + (m === 1 ? 'effects' : 'sync') + '.mp4';

export default function SoundDesk() {
  const ref = useRef<HTMLVideoElement>(null);
  const [mode, setMode] = useState(0);
  const [index, setIndex] = useState(0);
  const [message, setMessage] = useState('');
  const token = useRef(0);
  function play(v: HTMLVideoElement) {
    const id = token.current;
    v.play().catch(() => {
      if (token.current === id) setMessage('Press play to resume this mix.');
    });
  }
  function change(m: number) {
    const v = ref.current;
    if (!v) return;
    token.current++;
    const playing = !v.paused;
    const t = v.currentTime;
    setMessage('');
    if (src(m) !== src(mode)) {
      v.pause();
      v.src = src(m);
      v.load();
      v.currentTime = t;
    }
    v.muted = m === 2;
    if (playing && v.paused) play(v);
    setMode(m);
    trackEvent('sound_mix_change', {mix: ['full','effects','silent'][m]});
  }
  return (
    <div id="listen" className={styles.desk}>
      <div className={styles.modes} role="group" aria-label="Soundtrack">
        {modes.map((name, i) => <button key={name} type="button" aria-pressed={i === mode} onClick={() => change(i)}>{name}</button>)}
      </div>
      <video ref={ref} controls playsInline preload="none" width="1280" height="720" poster="/blog/100-points/sound-sync.webp"
        src={src(0)} aria-label="Three sound edits from 100 Points"
        onVolumeChange={e => {if (!e.currentTarget.muted && mode === 2) setMode(e.currentTarget.src.endsWith('effects.mp4') ? 1 : 0);}}
        onTimeUpdate={e => {
          const f = Math.floor(e.currentTarget.currentTime * 24 + 0.001);
          setIndex(f >= 901 ? 3 : f >= 573 ? 2 : f >= 251 ? 1 : 0);
        }}>
        <track kind="captions" label="English" srcLang="en" src={mode===0 ? '/blog/100-points/sound-sync.vtt' : '/blog/100-points/sound-effects.vtt'} />
      </video>
      <div className={styles.row} role="group" aria-label="Play a moment">
        {moments.map(([frame, name], i) => <button key={frame} type="button" aria-pressed={i===index} onClick={() => {
          const v=ref.current;
          if (!v) return;
          token.current++;
          setMessage('');
          v.currentTime=frame/24;
          play(v);
          trackEvent('timing_open',{clip_frame:frame + 1});
        }}><span>{'0:'+String(Math.floor(frame/24)).padStart(2,'0')}</span>{name}</button>)}
      </div>
      <div className={styles.note} role="status">{message || moments[index][2]}</div>
      <a download href="/downloads/100-points/sound-cues.csv" className="line">Download the cue sheet ↓</a>
    </div>
  );
}
