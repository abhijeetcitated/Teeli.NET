'use client';

import { useEffect, useRef, useState } from 'react';
import { trackEvent } from '@/lib/analytics-ga4';
import character from './camera-character.json';
import first from './camera-first.json';
import moves from './camera-moves.json';
import styles from './CameraLab.module.css';

type Shot = (typeof moves)[number];
type Client = 'codex' | 'claude';
type SkillFiles = Record<Client, string>;
const clients = { codex: 'Codex', claude: 'Claude Code' };
const categories = Array.from(new Set(moves.map(move => move.category)));
const number = (index: number) => String(index + 1).padStart(2, '0');
const video = (shot: Shot) => '/camera-lab/' + shot.id + '.mp4';
const poster = (shot: Shot) => shot.id === 'dolly-in' ? '/camera-lab/opening.webp' : '/camera-lab/' + shot.id + '.webp';
const fragment = (shot: Shot) => '#shot-' + shot.id;
const watchPage = (shot: Shot) => '/blog/blender-camera-skill-preset/watch/' + shot.id;

function Arrow({ next = false }: { next?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={next ? 'M8 4l6 6-6 6' : 'M12 4l-6 6 6 6'} />
    </svg>
  );
}

// Keep the opening skill in the server HTML. Later selections load one pair each.
function useShotSkill(id: string) {
  const [cache, setCache] = useState<Record<string, SkillFiles | null | undefined>>({ [moves[0].id]: first });
  const files = cache[id];
  useEffect(() => {
    if (files !== undefined) return;
    const controller = new AbortController();
    async function load() {
      let result: SkillFiles | null = null;
      try {
        const response = await fetch('/camera-lab/skills/' + id + '.json', { signal: controller.signal });
        if (!response.ok) throw new Error('Skill unavailable');
        const pair = await response.json();
        if (typeof pair.codex === 'string' && pair.codex.trim() && typeof pair.claude === 'string' && pair.claude.trim()) {
          result = pair;
        }
      } catch {
        // A missing file still leaves playback, retry and both ZIP downloads usable.
      }
      if (!controller.signal.aborted) setCache(previous => ({ ...previous, [id]: result }));
    }
    void load();
    return () => controller.abort();
  }, [id, files]);
  return { files, retry: () => setCache(previous => ({ ...previous, [id]: undefined })) };
}

export function SkillBox({ files, label, id, retry }: {
  files: SkillFiles | undefined | null;
  label: string;
  id: string;
  retry?: () => void;
}) {
  const [client, setClient] = useState<Client>('codex');
  const [status, setStatus] = useState<{ source: string; message: string }>();
  const [expanded, setExpanded] = useState(false);
  const code = useRef<HTMLPreElement>(null);
  const source = files?.[client] ?? '';
  const name = source.match(/^name:\s*["']?([\w-]+)/m)?.[1];
  const path = (client === 'codex' ? '.agents' : '.claude') + '/skills/' + name + '/SKILL.md';

  async function copy() {
    const target = code.current;
    try {
      await navigator.clipboard.writeText(source);
      trackEvent('camera_skill_copy', { skill_name: name, assistant: client });
      if (code.current === target) setStatus({ source, message: 'Copied the full ' + clients[client] + ' skill.' });
    } catch {
      if (!target || code.current !== target) return;
      target.focus();
      window.getSelection()?.selectAllChildren(target);
      setStatus({ source, message: 'Use your device’s Copy command on the selected text.' });
    }
  }

  if (!files) {
    return (
      <section id={id} className={styles.skill} tabIndex={-1} aria-label={label + ' skill'}>
        <div role="status" className={styles.notice} data-loading={files === undefined}>
          {files === null ? (
            <>
              <p>The {label} skill could not load. Both ZIP files below include it.</p>
              <button type="button" className={styles.expand} onClick={retry}>Try again</button>
            </>
          ) : <p>Loading the {label} skill…</p>}
        </div>
      </section>
    );
  }

  return (
    <section id={id} aria-label={label + ' skill'} tabIndex={-1} className={styles.skill}>
      <div className={styles.toolbar}>
        <div role="group" aria-label="Choose your assistant" className={styles.clients}>
          {(Object.keys(clients) as Client[]).map(key => (
            <button type="button" key={key} aria-pressed={key === client}
              onClick={() => { setClient(key); setStatus(undefined); }}>
              {clients[key]}
            </button>
          ))}
        </div>
        <button type="button" aria-label={'Copy ' + label + ' skill for ' + clients[client]} onClick={copy} className={styles.copy}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
            <rect x="5" y="5" width="9" height="9" rx="1.5" /><path d="M10.5 3.5V3A1.5 1.5 0 009 1.5H3A1.5 1.5 0 001.5 3v6A1.5 1.5 0 003 10.5h.5" />
          </svg>
          Copy skill
        </button>
      </div>
      <p role="status" className={styles.status}>{status?.source === source ? status.message : ''}</p>
      {name && <p className={styles.path}>Save as <code>{path}</code></p>}
      <pre key={client + label} id={id + '-text'} ref={code} tabIndex={0} aria-label={label + ' SKILL.md for ' + clients[client]}
        className={styles.code} data-expanded={expanded}>{source}</pre>
      <button type="button" className={styles.expand} aria-controls={id + '-text'} aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}>{expanded ? 'Collapse skill' : 'Show full skill'}</button>
    </section>
  );
}

function Player({ shot }: { shot: Shot }) {
  const player = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  return (
    <div className={styles.screen}>
      <video ref={player} hidden={!started} controls={started} muted playsInline preload="none" src={video(shot)}
        width={960} height={540} aria-label={shot.title + ' in Blender'} aria-describedby="camera-description"
        onPlaying={event => {
          const media = event.currentTarget;
          if (!media.dataset.played) {
            media.dataset.played = 'yes';
            trackEvent('camera_video_play', { shot_id: shot.id, placement: 'gallery' });
          }
        }}
        onPlay={() => setStarted(true)} onError={() => setStarted(false)}>
        <a href={video(shot)}>Watch {shot.title}</a>
      </video>
      {!started && (
        <a href={video(shot)} className={styles.play} aria-label={'Play ' + shot.title + ' · 10 s'}
          onClick={event => {
            const element = player.current;
            if (!element || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) return;
            event.preventDefault();
            setStarted(true);
            element.play().then(() => element.focus({ preventScroll: true })).catch(() => setStarted(false));
          }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={poster(shot)} alt="" width={960} height={540} fetchPriority="high" />
          <span>
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M3 1l12 7-12 7z" /></svg>
            Play · 10 s
          </span>
        </a>
      )}
    </div>
  );
}

// Only mount one shelf of shots at a time. The index below links to every guide without JS.
function ShotList({ current, matches, choose }: { current: Shot; matches: Shot[]; choose: (shot: Shot) => void }) {
  const rail = useRef<HTMLOListElement>(null);
  const [limit, setLimit] = useState(8);
  const visible = Math.max(limit, matches.indexOf(current) + 2);
  function loadMore() {
    const root = rail.current;
    if (!root || matches.length <= visible) return;
    const remaining = Math.max(root.scrollHeight - root.clientHeight - root.scrollTop,
      root.scrollWidth - root.clientWidth - root.scrollLeft);
    if (remaining < 240) setLimit(visible + 8);
  }

  useEffect(() => {
    const root = rail.current;
    const active = root?.querySelector('[aria-current="true"]');
    if (!root || !active || (current === moves[0] && !root.scrollTop && !root.scrollLeft)) return;
    const box = root.getBoundingClientRect();
    const item = active.getBoundingClientRect();
    // scrollIntoView would also move the article while the visitor is typing.
    if (item.height && (item.top < box.top || item.bottom > box.bottom)) root.scrollTop += item.top - box.top;
    if (item.width && (item.left < box.left || item.right > box.right)) root.scrollLeft += item.left - box.left;
  }, [current]);

  return (
    <ol aria-label="Camera moves" ref={rail} className={styles.rail} onScroll={loadMore}>
      {matches.slice(0, visible).map((move, index) => (
        <li key={move.id} data-id={move.id} aria-posinset={index + 1} aria-setsize={matches.length}>
          <a href={fragment(move)} aria-current={move === current ? 'true' : undefined}
            onFocus={() => { if (index === visible - 1) setLimit(visible + 8); }}
            onClick={event => {
              if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) return;
              event.preventDefault();
              choose(move);
            }}>
            <span className={styles.thumb}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={'/camera-lab/thumbs/' + move.id + '.webp'} alt="" width={192} height={108} decoding="async" fetchPriority="low" loading={index < 6 ? 'eager' : 'lazy'} />
              <span>{number(moves.indexOf(move))}</span>
            </span>
            <span>{move.title}<span className={styles.detail}>{move.summary}</span></span>
          </a>
        </li>
      ))}
    </ol>
  );
}

const aliases: Record<string, string> = {
  'through-shot': 'pass through objects gate',
  'push-past': 'pass by',
  leading: 'walk and talk',
  'zoom-in': 'slow zoom in',
  'zoom-out': 'slow zoom out',
  'crash-zoom': 'crash zoom in',
  'pov-walk': 'first person view',
  'locked-off': 'static shot',
  'orbit-360': '360 orbit anti clockwise',
  following: 'follow character from behind',
};

export default function CameraLab() {
  const [shot, setShot] = useState(moves[0]);
  const skill = useShotSkill(shot.id);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const words = query.toLowerCase().trim().split(/[\s/-]+/);
  const matches = moves.filter(move => {
    if (category && move.category !== category) return false;
    const text = [move.id, move.title, aliases[move.id], move.category, move.summary, move.settings, move.watch].join(' ').toLowerCase();
    return words.every(word => text.includes(word));
  });
  const position = matches.indexOf(shot);
  const previous = position <= 0 ? matches.at(-1) : matches[position - 1];
  const next = matches[position + 1] ?? matches[0];

  function reset() {
    setQuery('');
    setCategory('');
  }

  useEffect(() => {
    function followLink() {
      const target = moves.find(move => fragment(move) === window.location.hash);
      if (target || !window.location.hash || window.location.hash === '#camera-lab') {
        setShot(target ?? moves[0]);
        reset();
      }
    }
    const initial = requestAnimationFrame(followLink);
    window.addEventListener('hashchange', followLink);
    window.addEventListener('popstate', followLink);
    return () => {
      cancelAnimationFrame(initial);
      window.removeEventListener('hashchange', followLink);
      window.removeEventListener('popstate', followLink);
    };
  }, []);

  function choose(move: Shot) {
    setShot(move);
    if (window.location.hash !== fragment(move)) window.history.pushState(null, '', fragment(move));
  }

  return (
    <section className={styles.lab} id="camera-lab" aria-label="Blender camera movement library">
      <link rel="preload" as="image" href={poster(moves[0])} fetchPriority="high" />
      {moves.map(move => <span className={styles.target} id={'shot-' + move.id} key={move.id} aria-hidden="true" />)}
      <div className={styles.viewer}>
        <div className={styles.finder}>
          <label className={styles.search}>
            <svg aria-hidden="true" width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7">
              <circle cx="8.5" cy="8.5" r="6" /><path d="m13 13 5 5" />
            </svg>
            <input type="search" aria-label="Search camera moves" placeholder="Find a shot" value={query}
              onChange={event => setQuery(event.target.value)}
              onKeyDown={event => { if (event.key === 'Enter' && matches[0]) choose(matches[0]); }} />
          </label>
          <span role="status" className={styles.count}>{matches.length} {matches.length === 1 ? 'shot' : 'shots'}</span>
          <select aria-label="Filter by camera move category" value={category} onChange={event => setCategory(event.target.value)}>
            <option value="">All moves</option>
            {categories.map(group => <option key={group}>{group}</option>)}
          </select>
        </div>
        <div className={styles.stage}>
          <Player key={shot.id} shot={shot} />
          <div className={styles.browser}>
            <a className={styles.skip} href="#camera-skill">Skip to the skill</a>
            <ShotList current={shot} matches={matches} choose={choose} />
            {!matches.length && (
              <div className={styles.empty}>No matching shots. <button type="button" onClick={reset}>Clear filters</button></div>
            )}
          </div>
        </div>
      </div>
      <div className={styles.caption}>
        <div className={styles.toolbar}>
          <div aria-live="polite">
            <p className={styles.meta}>{number(moves.indexOf(shot))} / {moves.length} · {shot.category} · 24&nbsp;fps</p>
            <h2>{shot.title}</h2>
          </div>
          <div className={styles.arrows}>
            <button type="button" aria-label="Previous camera move" disabled={!previous || previous === shot}
              onClick={() => previous && choose(previous)}><Arrow /></button>
            <button type="button" aria-label="Next camera move" disabled={!next || next === shot}
              onClick={() => next && choose(next)}><Arrow next /></button>
          </div>
        </div>
        <div id="camera-description">
          <p>{shot.summary}</p>
          <p className={styles.watch}>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path d="M1.5 12s4-7 10.5-7 10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12Z" /><circle cx="12" cy="12" r="3" />
            </svg>
            <span><span className="sr-only">What to watch. </span>{shot.watch}</span>
          </p>
        </div>
        <div className={styles.settings}>
          <span>{shot.settings}</span>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <a href={watchPage(shot)}>Open shot guide</a>
            <a href={video(shot)} download onClick={() => trackEvent('camera_download_click', { asset: 'mp4', shot_id: shot.id })}>Download MP4</a>
          </div>
        </div>
      </div>
      <SkillBox {...skill} label={shot.title} id="camera-skill" />
      <div className={styles.downloads}>
        <strong>Get all {moves.length} moves and the character skill</strong>
        <a href="/downloads/camera-lab/camera-tracks.blend" download onClick={() => trackEvent('camera_download_click', { asset: 'blend' })}>Camera .blend</a>
        <a href="/camera-lab/codex.zip" download onClick={() => trackEvent('camera_download_click', { asset: 'codex_zip' })}>Codex ZIP</a>
        <a href="/camera-lab/claude.zip" download onClick={() => trackEvent('camera_download_click', { asset: 'claude_zip' })}>Claude Code ZIP</a>
      </div>
      <details className="border-t border-zinc-200 px-4 text-sm sm:px-5">
        <summary className="cursor-pointer py-4 font-semibold">Browse all {moves.length} video guides</summary>
        <ol className="list-decimal space-y-2 pb-5 pl-6 sm:columns-2 lg:columns-3">
          {moves.map(move => (
            <li key={move.id} className="break-inside-avoid pr-3">
              <a className="text-orange-800 underline underline-offset-4 hover:text-orange-950" href={watchPage(move)}>{move.title}</a>
            </li>
          ))}
        </ol>
      </details>
    </section>
  );
}

export function CharacterLab() {
  return (
    <section id="character-lab" className={styles.lab} aria-label="Image to Blender character">
      <a href="/camera-lab/character.webp" className={styles.character} target="_blank" rel="noopener noreferrer">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/camera-lab/character.webp" width={1600} height={800} loading="lazy" decoding="async"
          alt="One front image of a blue-shirted athlete, a 3D blockout built from its outline, and the separate Hero v04 rig at rest and running." />
      </a>
      <SkillBox files={character} label="Image to character" id="character-skill" />
    </section>
  );
}
