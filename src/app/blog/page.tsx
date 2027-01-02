import Link from 'next/link';
import type { Metadata } from 'next';
import Image from 'next/image';
import { getAllBlogPosts } from '@/lib/blog';
import { isoDate } from '@/components/blog/dates';
import { presentation } from '@/components/blog/journal';
import { Bookmark, Icon } from '@/components/blog/ReadingList';
import GuideIndex from './GuideIndex';
import s from './index.module.css';

const title = 'Blender Animation, AI Workflows & 3D File Repair Guides';
const description =
  'Go inside a Blender film, download an editable camera scene, compare two character rigs or find a fix for a 3D print that won’t slice.';
const image = '/blog/100-points/ring-poster.webp';
const film = '/blog/claude-blender-animation#ring-breakdown';
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/blog' },
  openGraph: { type: 'website', url: 'https://teeli.net/blog', title, description, images: [image] },
  twitter: { card: 'summary_large_image', title, description, images: [image] },
};

const features = [
  [
    '/blog/claude-vs-gpt-astra-blender',
    '/blog/kabir/cover.webp',
    'The reference and two versions of Kabir',
    'Character test',
    'Claude vs Astra in Blender',
    'Compare the blinks, then see how steady each wrist stayed over 24 frames.',
  ],
  [
    '/kits/blender-camera',
    '/downloads/camera-practice/platform-02.webp',
    'Red suitcase on a station platform',
    'Free Blender file',
    'One suitcase, three camera moves',
    'Watch the reveal, push and orbit. Then open the scene and move the target yourself.',
  ],
  [
    '/blog/blender-animation-sound-sync',
    '/blog/100-points/sound-sync.webp',
    'A mosquito wakes the student before the alarm',
    'Sound edit  /  0:44',
    'Why the glass hit comes late',
    'Take the voice out of three scenes. Hear the gap between the wrist flick and the ring landing.',
  ],
];

export default function BlogPage() {
  const entries = getAllBlogPosts()
    .map(({ slug, title, category, excerpt, date, dateModified, language, image, thumbnail, topics }) => ({
      ...presentation({ slug, image, thumbnail }),
      tags: topics || [],
      slug,
      title,
      category,
      excerpt,
      language,
      iso: dateModified || isoDate(date) || '',
      date: dateModified
        ? new Date(dateModified).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            timeZone: 'UTC',
          })
        : date,
    }))
    .sort((a, b) => b.iso.localeCompare(a.iso));
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    url: 'https://teeli.net/blog',
    name: title,
    description,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: entries.length,
      itemListElement: entries.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: 'https://teeli.net/blog/' + item.slug,
        name: item.title,
      })),
    },
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />
      <GuideIndex entries={entries}>
        <section className={s.hero}>
          <div>
            <p className={s.tag}>
              <Icon name="film" />
              TEELI field notes &nbsp; / &nbsp; 100 Points
            </p>
            <h1>Inside a Blender film.</h1>
            <p className={s.dek}>
              On frame 3353 the ring is still in his hand. One frame later it’s in flight. See how the rig, camera
              and cut work together in our 18-minute animation.
            </p>
            <div className={s.actions}>
              <a className={s.primary} href={film}>
                Watch the breakdown <span>→</span>
              </a>
              <a className={s.more} href="#all-guides">
                All {entries.length} guides ↓
              </a>
            </div>
          </div>
          <figure>
            <a href={film} aria-label="Watch the 50-second Blender breakdown">
              <Image
                src={image}
                alt="Skeleton, wireframe and shaded material passes of the ring throw"
                width={1280}
                height={720}
                priority
                unoptimized
              />
              <span>▶ &nbsp; 0:50</span>
            </a>
            <figcaption>Three views of the same throw at the college fair.</figcaption>
          </figure>
        </section>
        <section className={s.shelf}>
          <div className={s.heading}>
            <h2>From the studio</h2>
            <Link prefetch={false} className={s.more} href="/blog/blender-ai-addons-agents-python">
              Inside the Blender AI agent →
            </Link>
          </div>
          <div className={s.cards}>
            {features.map(([url, picture, alt, tag, name, copy]) => (
              <div key={url}>
                <a href={url}>
                  <Image src={picture} alt={alt} width={640} height={360} unoptimized />
                  <div className={s.tag}>{tag}</div>
                  <h3>{name}</h3>
                  <p>{copy}</p>
                </a>
                {url.startsWith('/blog/') && <Bookmark slug={url.slice(6)} title={name} />}
              </div>
            ))}
          </div>
        </section>
        <nav className={s.paths} aria-label="Popular guides">
          <Link prefetch={false} href="/blog/ai-for-blender">
            Blender AI
          </Link>
          <Link prefetch={false} href="/blog/blender-camera-skill-preset">
            Camera moves
          </Link>
          <Link prefetch={false} href="/blog/blender-mcp-setup">
            Connect Blender MCP
          </Link>
          <Link prefetch={false} href="/blog/mesh-repair">
            Repair a mesh
          </Link>
          <Link prefetch={false} href="/blog/3d-product-rendering-process-tools-visualization">
            Product lighting
          </Link>
          <Link prefetch={false} href="/blog/blender-ki-claude-verbinden" lang="de">
            Anleitung auf Deutsch
          </Link>
        </nav>
      </GuideIndex>
    </>
  );
}
