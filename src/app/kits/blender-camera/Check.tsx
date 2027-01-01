'use client';

import Image from 'next/image';
import { useState } from 'react';
import { trackEvent } from '@/lib/analytics-ga4';
import s from './kit.module.css';

const base = '/downloads/camera-practice/';
const briefs = {
  'Check cameras': 'Read the open Platform-02 practice copy only. Report the current frame. At frames 240, 241, 480 and 481 report the active render camera, focal length, tracking target and depth-of-field focus object. Use the evaluated scene at each frame. Restore the starting frame. If your tools cannot inspect a field, label it unknown. Make no edits and do not save.',
  'Retake the push': 'Only on my saved practice copy of Platform-02, confirm frame 480 uses Camera | Push and its tracking target is Aim | Push. If either differs, stop. Record the original position. Raise only Aim | Push by 0.10 m in world Z once. Leave the camera keys, lens, cuts, lights and shared focus object alone. Compare renders at 105, 480 and 610 to the originals. Report what changed and how to restore it. Do not overwrite any file.',
};

export default function Check() {
  const [raised, setRaised] = useState(false);
  const [step, setStep] = useState<keyof typeof briefs>('Check cameras');
  const [status, setStatus] = useState('');
  return (
    <section className={s.exercise} id="camera-check" aria-labelledby="compare-shot">
      <div>
        <p className={s.label}>Frame 480 &nbsp; / &nbsp; 56 mm</p>
        <h2 id="compare-shot">Watch the tag drop</h2>
        <figure>
          <Image unoptimized width={1280} height={720} src={base + (raised ? 'push-after' : 'push-before') + '.webp'}
            alt={raised ? 'Lower luggage tag with more room above the handle' : 'Luggage tag with the original framing'} />
          <figcaption aria-live="polite">{raised ? 'Target raised 10 cm. The suitcase stays put.' : 'Original push-in. Look at the top edge of the handle.'}</figcaption>
        </figure>
        <div role="group" aria-label="Frame 480 versions" className={s.switches}>
          <button type="button" aria-pressed={!raised} onClick={()=>setRaised(false)}>Original</button>
          <button type="button" aria-pressed={raised} onClick={()=>setRaised(true)}>Target +10 cm</button>
        </div>
      </div>
      <div>
        <h3>Try it with Codex or Claude Code</h3>
        <div role="group" aria-label="Practice briefs" className={s.switches}>
          {(Object.keys(briefs) as (keyof typeof briefs)[]).map(name=>(
            <button type="button" key={name} aria-pressed={name===step} onClick={()=>{setStep(name);setStatus('');}}>{name}</button>
          ))}
        </div>
        <p>{briefs[step]}</p>
        <div className={s.switches}>
          <button type="button" onClick={async()=>{
            try {
              await navigator.clipboard.writeText(briefs[step]);
              setStatus('Copied');
              trackEvent('brief_copy',{guide:'platform_02',brief:step});
            } catch {setStatus('Select the text above to copy it.');}
          }}>Copy brief</button>
          <span role="status">{status}</span>
        </div>
        <p>Expect a lens change from 33 to 56 mm at frame 241, then to 48 mm at 481. An answer that gives the selected object on all four frames misses both cuts.</p>
        <div className={s.links}>
          <a href={base + 'camera-report.txt'}>Read our camera report →</a>
          <a href={base + 'read-shot.py'} download>Get the Blender check ↓</a>
        </div>
        <p className={s.small}>For a local check, inspect the script first. In a fresh copy, choose Scripting, open the file in the Text Editor and run it. On Windows choose Window → Toggle System Console for the results.</p>
      </div>
    </section>
  );
}
