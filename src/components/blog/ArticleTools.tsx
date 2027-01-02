'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Bookmark, Icon, remember } from './ReadingList';

const guides = [
  ['AI for Blender', '/blog/ai-for-blender'],
  ['Film guide', '/blog/claude-blender-animation'],
  ['Shot library', '/blog/claude-blender-animation#shot-library'],
  ['Studio Alpha', '/blog/blender-ai-addons-agents-python'],
  ['All guides', '/blog'],
];

export function ArticleTools({
  slug,
  title,
  showGuides,
  children,
}: {
  slug: string;
  title: string;
  showGuides: boolean;
  children: ReactNode;
}) {
  const [expanded, open] = useState(false);
  const [copied, mark] = useState(false);
  const [hash, setHash] = useState('');
  const trigger = useRef<HTMLButtonElement>(null);
  const path = '/blog/' + slug + (hash === '#shot-library' ? hash : '');
  useEffect(() => {
    function update() {
      setHash(location.hash);
    }
    update();
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  useEffect(() => {
    if (!expanded) return;
    function close(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        open(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [expanded]);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => mark(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);
  async function copy() {
    const link = location.origin + location.pathname + location.hash;
    try {
      await navigator.clipboard.writeText(link);
      mark(true);
    } catch {
      window.prompt('Copy this link', link);
    }
  }
  return (
    <div className="articleTools">
      <div className="toolLine">
        {showGuides && (
          <button
            type="button"
            ref={trigger}
            aria-controls="guide-panel"
            className="guideTrigger"
            aria-expanded={expanded}
            onClick={() => open(!expanded)}
          >
            <Icon name="film" />
            Blender guides
            <Icon name="chevron" />
          </button>
        )}
        <div className="journalCrumb">{children}</div>
        <div className="toolActions">
          <Bookmark slug={slug} title={title} label />
          <button type="button" aria-label={copied ? 'Link copied' : 'Copy link'} title="Copy link" onClick={copy}>
            <Icon name="link" />
            <span>Copy link</span>
          </button>
          <span role="status" className="copyNotice">
            {copied ? 'Link copied' : ''}
          </span>
        </div>
      </div>
      {showGuides && (
        <div id="guide-panel" inert={!expanded} aria-hidden={!expanded}>
          <div>
            <nav aria-label="Blender guides">
              {guides.map(([label, href]) => (
                <a
                  key={href}
                  href={href}
                  aria-current={path === href ? 'page' : undefined}
                  onClick={() => open(false)}
                >
                  {label}
                </a>
              ))}
            </nav>
          </div>
        </div>
      )}
    </div>
  );
}

type Heading = { id: string; text: string };
export function ReaderRail({
  slug,
  headings,
  title = 'On this page',
}: {
  slug: string;
  headings: Heading[];
  title?: string;
}) {
  const rail = useRef<HTMLDetailsElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(headings[0]?.id);
  useEffect(() => {
    const el = rail.current!;
    const desktop = matchMedia('(min-width: 981px)');
    function resize() {
      el.open = desktop.matches;
    }
    resize();
    const article = el.closest('article')!;
    const anchors = headings.map((h) => document.getElementById(h.id)).filter((e): e is HTMLElement => !!e);
    let frame = 0,
      last: string | undefined;
    function sync() {
      frame = 0;
      const distance = article.getBoundingClientRect().bottom + scrollY - innerHeight;
      if (progress.current)
        progress.current.style.transform = 'scaleX(' + Math.min(1, scrollY / Math.max(1, distance)) + ')';
      let current = '';
      for (const node of anchors) {
        if (node.getBoundingClientRect().top > Math.max(144, innerHeight * 0.3)) break;
        current = node.id;
      }
      if (last === current) return;
      last = current;
      setActive(current || anchors[0]?.id);
      if (document.visibilityState === 'visible') remember(slug, current);
      const activeLink =
        el.querySelectorAll('nav a')[
          Math.max(
            0,
            anchors.findIndex((node) => node.id === current)
          )
        ];
      if (desktop.matches && activeLink && el.open) {
        const parent = el.parentElement!;
        const rect = activeLink.getBoundingClientRect(),
          bounds = parent.getBoundingClientRect();
        if (rect.bottom > bounds.bottom) parent.scrollTop += rect.bottom - bounds.bottom;
        else if (rect.top < bounds.top) parent.scrollTop -= bounds.top - rect.top;
      }
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(sync);
    }
    function restore() {
      last = undefined;
      request();
    }
    request();
    desktop.addEventListener('change', resize);
    window.addEventListener('resize', request);
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('pageshow', restore);
    document.addEventListener('visibilitychange', restore);
    return () => {
      cancelAnimationFrame(frame);
      desktop.removeEventListener('change', resize);
      window.removeEventListener('resize', request);
      window.removeEventListener('scroll', request);
      window.removeEventListener('pageshow', restore);
      document.removeEventListener('visibilitychange', restore);
    };
  }, [headings, slug]);
  return (
    <>
      <div className="readProgress" ref={progress} aria-hidden="true" />
      <aside className="readerRail">
        <details ref={rail} open hidden={!headings.length}>
          <summary>{title}</summary>
          <nav aria-label={title}>
            {headings.map((h) => (
              <a
                href={'#' + h.id}
                key={h.id}
                aria-current={active === h.id ? 'location' : undefined}
                onClick={() => {
                  if (rail.current && innerWidth <= 980) rail.current.open = false;
                }}
              >
                {h.text}
              </a>
            ))}
          </nav>
        </details>
      </aside>
    </>
  );
}
