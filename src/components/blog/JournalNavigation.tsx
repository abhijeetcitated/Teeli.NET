'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { mountNavigation } from '../landing/navigation';

type Result = { href: string; title: string; group: string; picture?: string };
const shortcuts: Result[] = [
  { title: 'AI for Blender', href: '/blog/ai-for-blender', group: 'Learn' },
  { title: 'Shot library', href: '/blog/claude-blender-animation#shot-library', group: 'Film' },
  { title: 'Camera moves', href: '/blog/blender-camera-skill-preset#camera-lab', group: 'Film' },
  { title: 'Video planner', href: '/#planner', group: 'Tools' },
  { title: 'Free tools', href: '/tools', group: 'Tools' },
  { title: 'Glossary', href: '/glossary', group: 'Learn' },
  { title: 'Creator kits', href: '/#assets', group: 'Store' },
  { title: 'Compare AI', href: '/#compare', group: 'Tools' },
  { title: '3D model checker', href: '/#free-check', group: 'Tools' },
  { title: 'Image to 3D brief', href: '/#image-to-3d', group: 'Tools' },
  { title: 'Rig check', href: '/#rig-check', group: 'Tools' },
  { title: 'All articles', href: '/blog', group: 'Blog' },
];
export default function JournalNavigation({ children, posts }: { children: ReactNode; posts: Result[] }) {
  const root = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const path = usePathname();
  useEffect(() => {
    const wrapper = root.current!,
      modal = dialog.current!,
      trigger = wrapper.querySelector<HTMLButtonElement>('.search')!;
    const menu = mountNavigation(wrapper, modal);
    const open = () => {
      menu.hideMenu();
      if (!modal.open) modal.showModal();
      modal.querySelector('input')?.focus();
    };
    function key(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        open();
      }
    }
    trigger.addEventListener('click', open);
    document.addEventListener('keydown', key);
    return () => {
      menu.destroy();
      trigger.removeEventListener('click', open);
      document.removeEventListener('keydown', key);
    };
  }, []);
  useEffect(() => {
    dialog.current?.close();
  }, [path]);
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const results = words.length
    ? [...posts, ...shortcuts.filter((item) => !posts.some((post) => post.href === item.href))].filter((r) =>
        words.every((w) => (r.title + ' ' + r.group + ' ' + r.href).toLowerCase().includes(w))
      )
    : shortcuts;
  return (
    <div className="teeliV4 journalNav" ref={root}>
      {children}
      <dialog
        ref={dialog}
        aria-labelledby="journal-search"
        className="journalDialog"
        onClose={() => setQuery('')}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div>
          <div className="searchHead">
            <h2 id="journal-search">Search Teeli</h2>
            <button
              type="button"
              className="round"
              aria-label="Close search"
              onClick={() => dialog.current?.close()}
            >
              ✕
            </button>
          </div>
          <input
            type="search"
            placeholder="Search articles and tools"
            aria-label="Search articles and tools"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && results.length) dialog.current?.querySelector('a')?.click();
            }}
          />
          <div className="journalResults">
            {results.map((r) => (
              <a key={r.href} href={r.href} onClick={() => dialog.current?.close()}>
                {r.picture && <Image src={r.picture} unoptimized alt="" width={84} height={48} />}
                <span>
                  <small>{r.group}</small>
                  {r.title}
                </span>
              </a>
            ))}
            {!results.length && <p role="status">No matches. Try a shorter phrase.</p>}
          </div>
        </div>
      </dialog>
    </div>
  );
}
