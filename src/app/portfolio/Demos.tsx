/* eslint-disable @next/next/no-img-element -- Sized, locally encoded stills are shared with the film and landing page. */
'use client';

import { useRef, useState } from 'react';
import s from './portfolio.module.css';

export function Film() {
  const movie = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);
  function play() {
    const el = movie.current;
    if (!el) return;
    setStarted(true);
    el.controls = true;
    el.focus();
    el.play().catch(() => setFailed(true));
  }
  return (
    <figure>
      <div className={s.reel}>
        <video ref={movie} src="/portfolio/k1.mp4" poster="/portfolio/k1.webp"
          width="1280" height="720" preload="none" playsInline controls={started}
          aria-label="TEELI K1 product film, three shots of a camera with sound effects"
          onEnded={() => setStarted(false)} onError={() => setFailed(true)}>
          <track kind="captions" src="/portfolio/k1.vtt" srcLang="en" label="English" />
        </video>
        {!started && !failed && (
          <button className={s.play} onClick={play} aria-label="Play the 10-second K1 film with sound">
            <span><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M3 1 15 8 3 15z"/></svg>Play film</span>
          </button>
        )}
        {failed && <a className={s.fallback} href="/portfolio/k1.mp4">Open the film</a>}
      </div>
      <figcaption className={s.filmCaption}>
        <a href="#motion">TEELI K1 · Product film <span aria-hidden="true">↓</span></a>
        <span>00:10 / 24 fps</span>
      </figcaption>
    </figure>
  );
}

export function LensTest() {
  const [revised, setRevised] = useState(true);
  return (
    <figure>
      <div className={s.frame}>
        <img src="/portfolio/k1-before.webp" alt="K1 camera in its original framing" width="1280" height="720" loading="lazy" aria-hidden={revised}/>
        <img src="/portfolio/k1-after.webp" alt="The same camera fills more of the frame after the lens change" width="1280" height="720" loading="lazy" aria-hidden={!revised}/>
      </div>
      <figcaption className={s.lenses}>
        <div role="group" aria-label="Compare framing on frame 161">
          <button aria-pressed={!revised} onClick={() => setRevised(false)}>Before · 60 mm</button>
          <button aria-pressed={revised} onClick={() => setRevised(true)}>After · 66 mm</button>
        </div>
        <span>Frame 161</span>
      </figcaption>
    </figure>
  );
}

const shots = [
  ['Wide', '24 mm', 'Finn runs toward a red train on a seaside bridge.', 'Start wide. Can he catch the last train?'],
  ['Side track', '35 mm', 'Finn races beside the train with a sealed letter.', 'Match his stride so we can see what he’s carrying.'],
  ['Insert', '85 mm', 'A paw slips the letter into a brass mail slot.', 'Cut to the red seal as the letter slips through the slot.'],
  ['Close-up', '65 mm', 'Finn smiles as the red train pulls away.', 'Hold on his face. The letter made it.'],
];

export function Storyboard() {
  const [current, setCurrent] = useState(0);
  const shot = shots[current];
  return (
    <figure className={s.board}>
      <img className={s.still} src={'/landing/v4/cut-' + current + '.webp'} width="832" height="466" loading="lazy" alt={shot[2]}/>
      <div className={s.thumbs} role="group" aria-label="Choose a storyboard shot">
        {shots.map(([name, lens], index) => (
          <button key={name} aria-label={'Shot ' + (index + 1) + ', ' + name + ', ' + lens}
            aria-pressed={current === index} onClick={() => setCurrent(index)}>
            <img src={'/landing/v4/cut-' + index + '.webp'} width="832" height="466" loading="lazy" alt=""/>
          </button>
        ))}
      </div>
      <figcaption aria-live="polite"><b>{shot[0]} · {shot[1]}</b> {shot[3]}</figcaption>
    </figure>
  );
}

export function Estimate() {
  const [takes, setTakes] = useState(3);
  const format = (n: number) => (2000 * n).toLocaleString('en-US');
  return (
    <div className={s.estimate}>
      <label htmlFor="takes">Takes per shot <b>{takes}</b></label>
      <input type="range" id="takes" min="1" max="5" value={takes}
        onChange={event => setTakes(Number(event.target.value))} />
      <output htmlFor="takes">{format(takes)} credits</output>
      <div className={s.meter} aria-hidden="true"><div style={{width: 100 / takes + '%'}} /></div>
      <div className={s.legend}><span>First takes · 2,000</span><span>Retries · {format(takes - 1)}</span></div>
    </div>
  );
}
