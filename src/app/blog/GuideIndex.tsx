'use client';

import { useState, type ReactNode } from 'react';
import Image from 'next/image';
import { topics, type Topic, type Format } from '@/components/blog/journal';
import { Bookmark, Icon, useRecent, useSaved, clearRecent } from '@/components/blog/ReadingList';
import s from './index.module.css';

type Entry = {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  date: string;
  iso: string;
  language?: string;
  tags: string[];
  picture: string;
  topic: Topic;
  format: Format;
};

export default function GuideIndex({ entries, children }: { entries: Entry[]; children: ReactNode }) {
  const [topic, setTopic] = useState('');
  const [format, setFormat] = useState('');
  const [query, setQuery] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const saved = useSaved().filter((slug) => entries.some((item) => item.slug === slug));
  const recent = useRecent().flatMap(({ slug, section }) => {
    const entry = entries.find((p) => p.slug === slug);
    return entry ? [{ entry, section }] : [];
  });
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const filtering = Boolean(savedOnly || format || topic || words.length);
  const items = entries.filter((p) => {
    if ((savedOnly && !saved.includes(p.slug)) || (topic && topic !== p.topic) || (format && format !== p.format))
      return false;
    const haystack = [
      p.slug,
      p.slug.replaceAll('-', ' '),
      p.category,
      p.title,
      p.excerpt,
      topics[p.topic],
      p.format,
      ...p.tags,
    ]
      .join(' ')
      .toLowerCase();
    return words.every((w) => haystack.includes(w));
  });
  function reset() {
    setTopic('');
    setFormat('');
    setQuery('');
    setSavedOnly(false);
  }
  return (
    <div className={s.wrap}>
      <div className={s.head}>
        <p className={s.masthead}>
          Field notes<span>.</span>
        </p>
        <div className={s.controls}>
          <label>
            <Icon name="search" />
            <input
              type="search"
              aria-label="Search guides"
              value={query}
              placeholder={'Search ' + entries.length + ' articles'}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <button
            type="button"
            aria-pressed={savedOnly}
            onClick={() => {
              reset();
              setSavedOnly(!savedOnly);
            }}
          >
            <Icon name="save" />
            Saved{saved.length ? ' (' + saved.length + ')' : ''}
          </button>
        </div>
      </div>
      <div className={s.groups} role="group" aria-label="Subject">
        {Object.entries({ '': 'All topics', ...topics }).map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={topic === key}
            onClick={(e) => {
              setTopic(key);
              e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {!filtering && (
        <>
          {children}
          {recent.length > 0 && (
            <section className={s.recent}>
              <div className={s.heading}>
                <h2>Recently read</h2>
                <button type="button" className={s.more} onClick={clearRecent}>
                  Clear history
                </button>
              </div>
              <div className={s.cards}>
                {recent.map(({ entry, section }) => (
                  <div key={entry.slug}>
                    <a href={'/blog/' + entry.slug + (section ? '#' + encodeURIComponent(section) : '')}>
                      <Image src={entry.picture} width={392} height={220} unoptimized alt="" />
                      <span className={s.tag}>{section ? 'Resume reading' : topics[entry.topic]}</span>
                      <h3 lang={entry.language}>{entry.title}</h3>
                    </a>
                    <Bookmark slug={entry.slug} title={entry.title} />
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
      <section className={s.index} id="all-guides" aria-label="Guide index">
        <div className={s.heading}>
          <div>
            <h2>{savedOnly ? 'Saved articles' : 'All articles'}</h2>
            <p aria-live="polite">
              {items.length} {items.length === 1 ? 'article' : 'articles'}
            </p>
          </div>
          <div className={s.select}>
            {filtering && (
              <button type="button" className={s.more} onClick={reset}>
                Clear filters
              </button>
            )}
            <select aria-label="Article format" value={format} onChange={(e) => setFormat(e.target.value)}>
              <option value="">All formats</option>
              {['Guide', 'Breakdown', 'Fix', 'Comparison', 'Explainer'].map((label) => (
                <option key={label}>{label}</option>
              ))}
            </select>
          </div>
        </div>
        {!items.length && (
          <div className={s.empty}>
            <h3>{savedOnly && !saved.length ? 'Your reading list is empty' : 'No matching articles'}</h3>
            <p>
              {savedOnly && !saved.length
                ? 'Use the bookmark on an article to keep it on this device.'
                : 'Try another topic or a shorter phrase.'}
            </p>
            <button className={s.primary} type="button" onClick={reset}>
              All articles
            </button>
          </div>
        )}
        <ul>
          {items.map((p) => (
            <li key={p.slug}>
              <a href={'/blog/' + p.slug}>
                <Image width={392} height={220} src={p.picture} alt="" unoptimized decoding="async" />
                <div>
                  <div className={s.meta}>
                    <strong>{topics[p.topic]}</strong> · {p.format}
                  </div>
                  <h3 lang={p.language}>{p.title}</h3>
                  <time dateTime={p.iso}>{p.date}</time>
                </div>
              </a>
              <Bookmark slug={p.slug} title={p.title} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
