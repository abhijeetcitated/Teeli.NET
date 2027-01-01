'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { trackEvent } from '@/lib/analytics-ga4';

const frames = [
  [
    '01-fair',
    'College fair',
    'Ring toss stall and students on the college lawn',
    '100 Points   /   18 min   /   24 fps   /   14 parts',
  ],
  [
    '02-panel',
    'The bedroom',
    'Four coloured bars suspended beside the student',
    'A rule the viewer can see before anyone explains it.',
  ],
  [
    '03-gym',
    'The gym',
    'A student lifting a barbell with classmates gathered around',
    'A wide frame keeps the effort and the reactions together.',
  ],
  [
    '04-rope',
    'Tug of war',
    'Students pulling opposite ends of a rope on the field',
    'Watch how much space the rope needs.',
  ],
  [
    '05-spanner',
    'The throw',
    'A spanner in the throwing sequence',
    'For a fast action, check the object against the background.',
  ],
  ['06-coffee', 'Coffee', 'The coffee scene from 100 Points', 'A quieter beat from the same film.'],
];

export function FilmStills() {
  const [index, change] = useState(0);
  const [file, name, alt, caption] = frames[index];
  return (
    <figure aria-label="Production stills">
      <div className="picture">
        <Image
          src={'/blog/100-points/' + file + '.webp'}
          width={1360}
          height={765}
          alt={alt}
          unoptimized
          fetchPriority="high"
          loading="eager"
        />
        <span>
          0{index + 1} / 06 &nbsp; · &nbsp; {name.toUpperCase()}
        </span>
      </div>
      <figcaption className="caption">
        <span aria-live="polite">{caption}</span>
        <span className="switch">
          {[-1, 1].map((direction) => (
            <button
              key={direction}
              type="button"
              aria-label={direction < 0 ? 'Previous film still' : 'Next film still'}
              onClick={() => change((i) => (i + direction + frames.length) % frames.length)}
            >
              {direction < 0 ? '←' : '→'}
            </button>
          ))}
        </span>
      </figcaption>
    </figure>
  );
}

export function Contents({ headings }: { headings: { id: string; text: string }[] }) {
  const [active, mark] = useState(headings[0]?.id);
  const rail = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const media = window.matchMedia('(min-width: 851px)');
    function sync() {
      if (rail.current) rail.current.open = media.matches;
    }
    const sections = headings.map((h) => document.getElementById(h.id)).filter((s): s is HTMLElement => !!s);
    function scroll() {
      let id = sections[0]?.id;
      for (const section of sections) {
        if (section.getBoundingClientRect().top > 140) break;
        id = section.id;
      }
      if (id) mark(id);
    }
    sync();
    scroll();
    media.addEventListener('change', sync);
    window.addEventListener('scroll', scroll, { passive: true });
    return () => {
      media.removeEventListener('change', sync);
      window.removeEventListener('scroll', scroll);
    };
  }, [headings]);
  return (
    <details className="rail" ref={rail} open>
      <summary>On this page</summary>
      <nav aria-label="On this page">
        {headings.map((h) => (
          <a
            key={h.id}
            className={active === h.id ? 'on' : undefined}
            aria-current={active === h.id ? 'location' : undefined}
            href={'#' + h.id}
            onClick={() => {
              if (rail.current && window.innerWidth <= 850) rail.current.open = false;
            }}
          >
            {h.text}
          </a>
        ))}
      </nav>
    </details>
  );
}

export function Brief({ text }: { text: string }) {
  const [state, set] = useState('Copy brief');
  const manual = useRef<HTMLTextAreaElement>(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      set('Copied');
      trackEvent('brief_copy', { guide: location.pathname.split('/').pop() });
      window.setTimeout(() => set('Copy brief'), 2300);
    } catch {
      set('Select text');
      requestAnimationFrame(() => manual.current?.select());
    }
  }
  return (
    <div className="prompt">
      <div>
        <span className="over">Practice brief</span>
        <button className="copy" type="button" aria-live="polite" onClick={copy}>
          {state}
        </button>
      </div>
      {state === 'Select text' ? (
        <textarea readOnly ref={manual} value={text} aria-label="Select and copy the brief" />
      ) : (
        <p>{text}</p>
      )}
    </div>
  );
}

const checks = [
  [
    'S26',
    '28 mm',
    'The ring toss stall from above',
    '87 frames · 2118–2204',
    'The camera descends 2.20 m. Find the stall.',
  ],
  [
    'S27',
    '42 mm',
    'Two students looking to the right',
    '61 frames · 2205–2265',
    'A 53 cm push. Follow their gaze.',
  ],
  ['S28', '75 mm', 'The student facing the stall', 'Frame 2290', 'Her back is still to us.'],
  [
    'S28',
    '75 mm',
    'The same student turned towards the boys',
    'Frame 2316',
    'Same shot. Now we can see her expression.',
  ],
];

export function FairCut() {
  const [middle, toggle] = useState(true);
  const cut = middle ? 'fair-cut' : 'fair-short';
  return (
    <div className="fair">
      <div className="shotsbar">
        <strong aria-live="polite">
          {middle ? '3 shots · 208 frames · 8.67 s' : '2 shots · 147 frames · 6.13 s'}
        </strong>
        <button
          type="button"
          className="line"
          onClick={() => {
            toggle(!middle);
            trackEvent('shot_compare', {
              middle_shot: middle ? 'hidden' : 'shown',
            });
          }}
        >
          {middle ? 'Hide the middle shot' : 'Restore the middle shot'}
        </button>
      </div>
      <figure id="fair-playback">
        <video
          key={cut}
          width={1280}
          height={720}
          preload="none"
          controls
          playsInline
          aria-label={middle ? 'College fair with all three shots' : 'Silent cut from the fair straight to Aarushi'}
          poster={'/blog/100-points/' + cut + '.webp'}
          src={'/blog/100-points/' + cut + '.mp4'}
          onPlay={() => {
            document.querySelectorAll<HTMLVideoElement>('.ringLesson video').forEach((video) => video.pause());
            trackEvent('practice_play', { kit: cut });
          }}
        >
          <track kind="captions" src={'/blog/100-points/' + cut + '.vtt'} srcLang="en" label="English" />
        </video>
        <figcaption aria-live="polite">
          {middle
            ? 'Listen for the question. The two students look right before the narrator names Aarushi.'
            : 'Silent comparison. The cut skips 61 frames, including the question on the voice track. Where do you look now?'}
        </figcaption>
      </figure>
      <div className="proof">
        {checks.map(([id, lens, alt, time, cue], i) =>
          !middle && i === 1 ? null : (
            <figure key={time}>
              <Image
                src={'/blog/100-points/fair-' + (i + 1) + '.webp'}
                width={480}
                height={270}
                unoptimized
                alt={alt}
              />
              <figcaption>
                <b>
                  {id} · {lens}
                </b>{' '}
                &nbsp; {time}
                <span>{cue}</span>
              </figcaption>
            </figure>
          )
        )}
      </div>
      <p className="fine">
        Production check frames. S28 runs from 2266 to 2325. Both pictures at 75 mm belong to that single
        shot.
      </p>
    </div>
  );
}

export type Shot = [string, number, number, number, string, string, string, string];
const clock = (frame: number) => {
  const seconds = Math.floor((frame - 1) / 24);
  return (
    Math.floor(seconds / 60) +
    ':' +
    String(seconds % 60).padStart(2, '0') +
    ':' +
    String((frame - 1) % 24).padStart(2, '0')
  );
};

const shotNotes: Record<string, string> = {
  S21: 'Start close enough that the cap reads as a separate object.',
  S22: 'Pull back far enough to see that he throws it without looking.',
  S23: 'Count the turns in the air against the spoken count.',
  S26: 'Let the fair fill the frame before choosing one stall.',
  S27: 'The two students give us a direction to look.',
  S28: 'Stay on her through the turn. The face comes late in this shot.',
  S40: 'Start with the three rings. Leave time to notice where the student is looking.',
  S41: 'An 82 mm answer to the question about his gaze.',
  S42: 'The first ring spins on his finger here, well before the throw.',
  S44a: 'Watch the wrist. The camera moves 10 cm to the left before the cut.',
  S44b: 'The cut comes at 3353 and the ring is in flight at 3354. Focus shifts through 3360.',
  S45: 'The crowd looks at the thrower. He is still looking at Aarushi.',
  S46: 'Two rings leave together this time.',
  S47: 'Stay on the bottle long enough to count all three.',
  S159: 'An almost still view of the ceiling from the bed.',
  S160: 'Five centimetres of travel brings the effort back to the face.',
  S161: 'Shorten the repeat. The audience already knows this ceiling.',
};

export function ShotFinder({ rows }: { rows: Shot[] }) {
  const [term, query] = useState('');
  const [move, filter] = useState('');
  const [size, frame] = useState('');
  const [page, jump] = useState(0);
  const needle = term.trim().toLowerCase();
  const matches = rows.filter(([id, , , , type, lens, framing, travel]) => {
    if ((move && type !== move) || (size && size !== framing)) return false;
    // A stem such as S44 includes its lettered shots, without also matching S440.
    if (/^s\d+$/.test(needle)) return id.toLowerCase().replace(/[a-z]$/, '') === needle;
    if (/^s\d+[a-z]$/.test(needle)) return id.toLowerCase() === needle;
    return [id, lens + ' mm', framing, travel, type].join(' ').toLowerCase().includes(needle);
  });
  const end = Math.min(matches.length, page + 6);
  return (
    <div className="finder">
      <div className="filters">
        <label>
          Search shots
          <input
            type="search"
            placeholder="S44, 75 mm, tilt…"
            value={term}
            onChange={(e) => {
              query(e.target.value);
              jump(0);
            }}
          />
        </label>
        <label>
          Move
          <select
            value={move}
            onChange={(e) => {
              filter(e.target.value);
              jump(0);
            }}
          >
            <option value="">All moves</option>
            {Array.from(new Set(rows.map((r) => r[4])))
              .sort()
              .map((v) => (
                <option key={v}>{v}</option>
              ))}
          </select>
        </label>
        <label>
          Frame
          <select
            value={size}
            onChange={(e) => {
              frame(e.target.value);
              jump(0);
            }}
          >
            <option value="">All sizes</option>
            {Array.from(new Set(rows.map((r) => r[6])))
              .sort()
              .map((v) => (
                <option key={v}>{v}</option>
              ))}
          </select>
        </label>
        <button
          className="line"
          type="button"
          onClick={() => {
            query('');
            filter('');
            frame('');
            jump(0);
          }}
        >
          Reset
        </button>
      </div>
      <div className="fine" role="status">
        {matches.length
          ? page + 1 + '–' + end + ' of ' + matches.length + ' shots'
          : 'No shots match. Clear a filter or reset the list.'}
      </div>
      {matches.slice(page, end).map(([id, part, a, b, type, lens, framing, travel]) => (
        <div className="shotrow" key={id}>
          <div>
            <strong>{id}</strong>
            <span className="fine">
              Part {part} · {clock(a)}
            </span>
          </div>
          <div>
            <b>{type.toLowerCase()}</b> · {lens} mm
            <span className="fine">{framing}</span>
          </div>
          <div>
            {travel}
            {shotNotes[id] && (
              <span className="fine">
                <em>{shotNotes[id]}</em>
              </span>
            )}
            <span className="fine">
              Frames {a}–{b} · {((b - a + 1) / 24).toFixed(2)} s
            </span>
          </div>
        </div>
      ))}
      <div className="shotsbar">
        <button type="button" className="line" disabled={!page} onClick={() => jump(page - 6)}>
          ← Previous
        </button>
        <button
          type="button"
          className="line"
          disabled={end >= matches.length}
          onClick={() => jump(page + 6)}
        >
          Next six →
        </button>
      </div>
    </div>
  );
}
