'use client';
import { useSyncExternalStore } from 'react';

const savedKey = 'teeli:journal:saved';
const historyKey = 'teeli:journal:recent';
const updated = 'teeli-journal';
const memory = new Map<string, string>();

// With browser storage disabled the catalogue and the current tab remain usable.
function snapshot(key: string) {
  if (memory.has(key)) return memory.get(key)!;
  try {
    return localStorage.getItem(key) || '[]';
  } catch {
    return '[]';
  }
}
function subscribe(update: () => void) {
  window.addEventListener('storage', update);
  window.addEventListener(updated, update);
  window.addEventListener('pageshow', update);
  return () => {
    window.removeEventListener('storage', update);
    window.removeEventListener(updated, update);
    window.removeEventListener('pageshow', update);
  };
}
function save(key: string, items: unknown[]) {
  const value = JSON.stringify(items);
  try {
    localStorage.setItem(key, value);
    memory.delete(key);
  } catch {
    memory.set(key, value);
  }
  window.dispatchEvent(new Event(updated));
}
function list(raw: string): unknown[] {
  try {
    const data = JSON.parse(raw);
    if (Array.isArray(data)) return data;
  } catch {}
  return [];
}
function useList(key: string) {
  return list(
    useSyncExternalStore(
      subscribe,
      () => snapshot(key),
      () => '[]'
    )
  );
}
export function useSaved() {
  return useList(savedKey).filter((item): item is string => typeof item === 'string');
}
type Visit = { slug: string; section: string };
function valid(item: unknown): item is Visit {
  return (
    !!item &&
    typeof item === 'object' &&
    'slug' in item &&
    typeof item.slug === 'string' &&
    'section' in item &&
    typeof item.section === 'string'
  );
}
export function useRecent() {
  return useList(historyKey).filter(valid);
}
export function clearRecent() {
  save(historyKey, []);
}
export function remember(slug: string, section: string) {
  const entries = list(snapshot(historyKey)).filter(valid);
  if (entries[0]?.slug === slug && entries[0].section === section) return;
  save(historyKey, [{ slug, section }, ...entries.filter((e) => e.slug !== slug)].slice(0, 3));
}
export function Icon({ name }: { name: 'save' | 'search' | 'film' | 'chevron' | 'link' | 'sparkle' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      stroke="currentColor"
      strokeWidth="1.8"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <use href={'#i-' + name} />
    </svg>
  );
}
export function Bookmark({ slug, title, label = false }: { slug: string; title: string; label?: boolean }) {
  const items = useSaved();
  const on = items.includes(slug);
  return (
    <button
      type="button"
      className="journalSave"
      aria-pressed={on}
      aria-label={(on ? 'Remove from saved: ' : 'Save: ') + title}
      title={on ? 'Remove from saved' : 'Save for later'}
      onClick={() => save(savedKey, on ? items.filter((s) => s !== slug) : [slug, ...items])}
    >
      <Icon name="save" />
      {label && <span>{on ? 'Saved' : 'Save'}</span>}
    </button>
  );
}
