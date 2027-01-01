'use client';

import { useState } from 'react';
import s from './index.module.css';

type Entry = { slug: string; title: string; category: string; excerpt: string; date: string; iso: string; language?: string };
const groups = ['All', 'Blender', '3D printing', 'Architecture', 'Design & careers'];

function group(category: string) {
  if (/Blender/.test(category)) return groups[1];
  if (/Printing|Mesh Repair/.test(category)) return groups[2];
  if (/Architect|Interior/.test(category)) return groups[3];
  return groups[4];
}

export default function GuideIndex({ entries }: { entries: Entry[] }) {
  const [filter, setFilter] = useState(groups[0]);
  const [query, setQuery] = useState('');
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const filtering = filter !== groups[0] || words.length > 0;
  const items = entries.filter(p => {
    const text = [p.title, p.category, p.slug.replaceAll('-', ' '), p.excerpt].join(' ').toLowerCase();
    return (filter === groups[0] || filter === group(p.category)) && words.every(word => text.includes(word));
  });
  return (
    <section className={s.index} id="all-guides" aria-label="Guide index">
      <div className={s.heading}>
        <h2>{filter === groups[0] ? 'All guides' : filter} <small aria-live="polite">{filtering ? items.length + ' of ' + entries.length : items.length}</small></h2>
        <input type="search" aria-label="Search guides" placeholder="Search guides, e.g. camera" value={query} onChange={e => setQuery(e.target.value)} />
      </div>
      <div className={s.groups} role="group" aria-label="Subject">
        {groups.map(name => <button type="button" key={name} aria-pressed={name===filter} onClick={()=>setFilter(name)}>{name}</button>)}
        {filtering && <button type="button" className={s.clear} onClick={() => { setFilter(groups[0]); setQuery(''); }}>Clear filters ×</button>}
      </div>
      {!items.length && <p>No guides match this search. Try a shorter phrase or clear the filters.</p>}
      <ul>{items.map(p => (
        <li key={p.slug}>
          <a href={'/blog/' + p.slug}>
            <span>{p.category}</span><h3 lang={p.language}>{p.title}</h3>
            <time dateTime={p.iso}>{p.date}</time><b aria-hidden="true">↗</b>
          </a>
        </li>
      ))}</ul>
    </section>
  );
}
